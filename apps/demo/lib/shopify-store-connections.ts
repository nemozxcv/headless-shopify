import type { PoolClient } from "pg";
import { pool } from "./db";
import { decryptShopifyToken, encryptShopifyToken } from "./shopify-token-crypto";

type ShopConnectionRow = {
  id: string;
  shop_domain: string;
  encrypted_access_token: string;
  access_token_iv: string;
  access_token_tag: string;
  access_token_expires_at: Date | null;
  encrypted_refresh_token: string | null;
  refresh_token_iv: string | null;
  refresh_token_tag: string | null;
  refresh_token_expires_at: Date | null;
  status: string;
  scopes: string;
};

type ShopifyRefreshResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  refresh_token_expires_in?: number;
  scope?: string;
  error?: string;
  error_description?: string;
};

const EXPIRY_SKEW_MS = 2 * 60 * 1000;
const STORE_COLUMNS = `
  id,
  shop_domain,
  encrypted_access_token,
  access_token_iv,
  access_token_tag,
  access_token_expires_at,
  encrypted_refresh_token,
  refresh_token_iv,
  refresh_token_tag,
  refresh_token_expires_at,
  status,
  scopes
`;

export class ShopifyReauthorizationRequiredError extends Error {
  constructor(message = "Reconnect this Shopify store from Settings → Stores to restore access.") {
    super(message);
    this.name = "ShopifyReauthorizationRequiredError";
  }
}

function positiveSeconds(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function decryptAccessToken(connection: ShopConnectionRow): string {
  return decryptShopifyToken({
    ciphertext: connection.encrypted_access_token,
    iv: connection.access_token_iv,
    tag: connection.access_token_tag,
  });
}

function hasUsableAccessToken(connection: ShopConnectionRow, now: number): boolean {
  return Boolean(connection.access_token_expires_at && connection.access_token_expires_at.getTime() > now + EXPIRY_SKEW_MS);
}

async function setReauthorizationRequired(client: PoolClient, storeId: string): Promise<void> {
  await client.query(
    `UPDATE shop_connection SET status = 'reauth_required', updated_at = NOW() WHERE id = $1`,
    [storeId],
  );
}

/**
 * Returns a valid Admin API token for an organization-owned store.
 * Valid tokens use a lock-free read path. Refreshes are serialized by a
 * PostgreSQL row lock and the rotated access/refresh pair is persisted in one
 * transaction before the new access token is returned.
 * This helper is server-only; never serialize its return value to a browser.
 */
export async function getShopifyAdminAccessToken(organizationId: string, shopDomain: string): Promise<string | null> {
  if (!pool) throw new Error("Database is not configured.");

  // Most API calls should not acquire a row lock. Only tokens near expiry use
  // the transactional refresh path below.
  const initialResult = await pool.query<ShopConnectionRow>(
    `SELECT ${STORE_COLUMNS}
     FROM shop_connection
     WHERE organization_id = $1 AND shop_domain = $2
     LIMIT 1`,
    [organizationId, shopDomain],
  );
  const initialConnection = initialResult.rows[0];

  if (!initialConnection) return null;
  if (initialConnection.status === "reauth_required") throw new ShopifyReauthorizationRequiredError();
  if (initialConnection.status !== "connected") return null;
  if (hasUsableAccessToken(initialConnection, Date.now())) return decryptAccessToken(initialConnection);

  const client = await pool.connect();
  let transactionOpen = false;

  try {
    await client.query("BEGIN");
    transactionOpen = true;

    // Re-read under the lock: another request may have refreshed the store
    // after the lock-free read above.
    const result = await client.query<ShopConnectionRow>(
      `SELECT ${STORE_COLUMNS}
       FROM shop_connection
       WHERE organization_id = $1 AND shop_domain = $2
       FOR UPDATE`,
      [organizationId, shopDomain],
    );
    const connection = result.rows[0];

    if (!connection) {
      await client.query("COMMIT");
      transactionOpen = false;
      return null;
    }

    if (connection.status !== "connected") {
      await client.query("COMMIT");
      transactionOpen = false;
      if (connection.status === "reauth_required") throw new ShopifyReauthorizationRequiredError();
      return null;
    }

    const now = Date.now();
    if (hasUsableAccessToken(connection, now)) {
      const token = decryptAccessToken(connection);
      await client.query("COMMIT");
      transactionOpen = false;
      return token;
    }

    const hasRefreshMaterial = Boolean(
      connection.encrypted_refresh_token &&
      connection.refresh_token_iv &&
      connection.refresh_token_tag &&
      connection.refresh_token_expires_at,
    );
    if (!hasRefreshMaterial || !connection.refresh_token_expires_at || connection.refresh_token_expires_at.getTime() <= now) {
      await setReauthorizationRequired(client, connection.id);
      await client.query("COMMIT");
      transactionOpen = false;
      throw new ShopifyReauthorizationRequiredError("The Shopify refresh token is missing or expired. Reconnect this store from Settings → Stores.");
    }

    const apiKey = process.env.SHOPIFY_API_KEY;
    const apiSecret = process.env.SHOPIFY_API_SECRET;
    if (!apiKey || !apiSecret) {
      await client.query("ROLLBACK");
      transactionOpen = false;
      throw new Error("SHOPIFY_API_KEY and SHOPIFY_API_SECRET are required to refresh Shopify access tokens.");
    }

    const refreshToken = decryptShopifyToken({
      ciphertext: connection.encrypted_refresh_token!,
      iv: connection.refresh_token_iv!,
      tag: connection.refresh_token_tag!,
    });

    const tokenResponse = await fetch(`https://${connection.shop_domain}/admin/oauth/access_token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({
        client_id: apiKey,
        client_secret: apiSecret,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });

    let tokenPayload: ShopifyRefreshResponse;
    try {
      tokenPayload = await tokenResponse.json() as ShopifyRefreshResponse;
    } catch {
      throw new Error(`Shopify token refresh returned invalid JSON (${tokenResponse.status}).`);
    }

    if (!tokenResponse.ok) {
      const terminalRefreshError = tokenResponse.status === 401 || tokenPayload.error === "invalid_request";
      if (terminalRefreshError) {
        await setReauthorizationRequired(client, connection.id);
        await client.query("COMMIT");
        transactionOpen = false;
        throw new ShopifyReauthorizationRequiredError("Shopify rejected the refresh token. Reconnect this store from Settings → Stores.");
      }
      throw new Error(tokenPayload.error_description || tokenPayload.error || `Shopify token refresh failed (${tokenResponse.status}).`);
    }

    if (
      !tokenPayload.access_token ||
      !tokenPayload.refresh_token ||
      !positiveSeconds(tokenPayload.expires_in) ||
      !positiveSeconds(tokenPayload.refresh_token_expires_in)
    ) {
      throw new Error("Shopify returned an incomplete refreshed token pair; the stored credentials were not changed.");
    }

    const encryptedAccess = encryptShopifyToken(tokenPayload.access_token);
    const encryptedRefresh = encryptShopifyToken(tokenPayload.refresh_token);
    const refreshedAt = new Date();
    const accessExpiresAt = new Date(refreshedAt.getTime() + tokenPayload.expires_in * 1000);
    const refreshExpiresAt = new Date(refreshedAt.getTime() + tokenPayload.refresh_token_expires_in * 1000);

    await client.query(
      `UPDATE shop_connection SET
        encrypted_access_token = $2,
        access_token_iv = $3,
        access_token_tag = $4,
        access_token_expires_at = $5,
        encrypted_refresh_token = $6,
        refresh_token_iv = $7,
        refresh_token_tag = $8,
        refresh_token_expires_at = $9,
        scopes = $10,
        status = 'connected',
        updated_at = $11
      WHERE id = $1`,
      [
        connection.id,
        encryptedAccess.ciphertext,
        encryptedAccess.iv,
        encryptedAccess.tag,
        accessExpiresAt,
        encryptedRefresh.ciphertext,
        encryptedRefresh.iv,
        encryptedRefresh.tag,
        refreshExpiresAt,
        tokenPayload.scope || connection.scopes,
        refreshedAt,
      ],
    );

    await client.query("COMMIT");
    transactionOpen = false;
    return tokenPayload.access_token;
  } catch (error) {
    if (transactionOpen) {
      await client.query("ROLLBACK").catch(() => undefined);
      transactionOpen = false;
    }
    throw error;
  } finally {
    client.release();
  }
}

/** Marks an invalidated Admin API access token for reconnection. */
export async function markShopifyStoreReauthorizationRequired(organizationId: string, shopDomain: string): Promise<void> {
  if (!pool) throw new Error("Database is not configured.");
  await pool.query(
    `UPDATE shop_connection
     SET status = 'reauth_required', updated_at = NOW()
     WHERE organization_id = $1 AND shop_domain = $2`,
    [organizationId, shopDomain],
  );
}
