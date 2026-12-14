import { randomUUID } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "../../../../../lib/db";
import { auditLogs, shopConnections, shopifyOAuthStates } from "../../../../../lib/db/schema";
import {
  encryptShopifyToken,
  hashOAuthState,
  isValidShopDomain,
  normalizeShopDomain,
  verifyShopifyOAuthHmac,
} from "../../../../../lib/shopify-token-crypto";

function redirectToStores(request: NextRequest, query: Record<string, string>) {
  const appUrl = (process.env.APP_URL || process.env.BETTER_AUTH_URL || request.nextUrl.origin).replace(/\/$/, "");
  const target = new URL("/settings/stores", appUrl);
  for (const [key, value] of Object.entries(query)) target.searchParams.set(key, value);
  const response = NextResponse.redirect(target);
  response.cookies.set("visos_shopify_oauth_state", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/shopify/oauth/callback",
    maxAge: 0,
  });
  return response;
}

type ShopifyTokenResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  refresh_token_expires_in?: number;
  scope?: string;
  error?: string;
  error_description?: string;
};

function isPositiveSeconds(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export async function GET(request: NextRequest) {
  if (!db) return redirectToStores(request, { error: "database_not_configured" });
  const apiSecret = process.env.SHOPIFY_API_SECRET;
  const apiKey = process.env.SHOPIFY_API_KEY;
  if (!apiSecret || !apiKey) return redirectToStores(request, { error: "shopify_oauth_not_configured" });

  const params = request.nextUrl.searchParams;
  const shopDomain = normalizeShopDomain(params.get("shop") || "");
  const state = params.get("state") || "";
  const code = params.get("code") || "";
  const timestamp = Number(params.get("timestamp") || 0);
  const cookieState = request.cookies.get("visos_shopify_oauth_state")?.value || "";

  if (!isValidShopDomain(shopDomain) || !code || !state || !cookieState || state !== cookieState) {
    return redirectToStores(request, { error: "invalid_oauth_state" });
  }
  if (!timestamp || Math.abs(Date.now() / 1000 - timestamp) > 10 * 60) {
    return redirectToStores(request, { error: "oauth_timestamp_expired" });
  }
  if (!verifyShopifyOAuthHmac(params, apiSecret)) {
    return redirectToStores(request, { error: "invalid_shopify_hmac" });
  }

  const stateHash = hashOAuthState(state);
  const [stateRecord] = await db.select().from(shopifyOAuthStates).where(and(
    eq(shopifyOAuthStates.stateHash, stateHash),
    eq(shopifyOAuthStates.shopDomain, shopDomain),
    gt(shopifyOAuthStates.expiresAt, new Date()),
  )).limit(1);
  if (!stateRecord) return redirectToStores(request, { error: "oauth_state_not_found_or_expired" });

  await db.delete(shopifyOAuthStates).where(eq(shopifyOAuthStates.id, stateRecord.id));

  try {
    const tokenResponse = await fetch(`https://${shopDomain}/admin/oauth/access_token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({
        client_id: apiKey,
        client_secret: apiSecret,
        code,
        // Shopify requires expiring offline tokens for new apps created from Dec 1, 2026.
        expiring: "1",
      }),
      cache: "no-store",
    });
    const tokenPayload = await tokenResponse.json() as ShopifyTokenResponse;
    if (!tokenResponse.ok) {
      throw new Error(tokenPayload.error_description || tokenPayload.error || `Shopify token exchange failed (${tokenResponse.status}).`);
    }
    if (
      !tokenPayload.access_token ||
      !tokenPayload.refresh_token ||
      !isPositiveSeconds(tokenPayload.expires_in) ||
      !isPositiveSeconds(tokenPayload.refresh_token_expires_in)
    ) {
      throw new Error("Shopify did not return a complete expiring offline token pair.");
    }

    const encryptedAccess = encryptShopifyToken(tokenPayload.access_token);
    const encryptedRefresh = encryptShopifyToken(tokenPayload.refresh_token);
    const now = new Date();
    const accessTokenExpiresAt = new Date(now.getTime() + tokenPayload.expires_in * 1000);
    const refreshTokenExpiresAt = new Date(now.getTime() + tokenPayload.refresh_token_expires_in * 1000);
    const storeId = randomUUID();

    await db.insert(shopConnections).values({
      id: storeId,
      organizationId: stateRecord.organizationId,
      shopDomain,
      shopName: shopDomain.replace(".myshopify.com", ""),
      encryptedAccessToken: encryptedAccess.ciphertext,
      accessTokenIv: encryptedAccess.iv,
      accessTokenTag: encryptedAccess.tag,
      accessTokenExpiresAt,
      encryptedRefreshToken: encryptedRefresh.ciphertext,
      refreshTokenIv: encryptedRefresh.iv,
      refreshTokenTag: encryptedRefresh.tag,
      refreshTokenExpiresAt,
      scopes: tokenPayload.scope || "",
      status: "connected",
      connectedByUserId: stateRecord.userId,
      createdAt: now,
      updatedAt: now,
    }).onConflictDoUpdate({
      target: [shopConnections.organizationId, shopConnections.shopDomain],
      set: {
        shopName: shopDomain.replace(".myshopify.com", ""),
        encryptedAccessToken: encryptedAccess.ciphertext,
        accessTokenIv: encryptedAccess.iv,
        accessTokenTag: encryptedAccess.tag,
        accessTokenExpiresAt,
        encryptedRefreshToken: encryptedRefresh.ciphertext,
        refreshTokenIv: encryptedRefresh.iv,
        refreshTokenTag: encryptedRefresh.tag,
        refreshTokenExpiresAt,
        scopes: tokenPayload.scope || "",
        status: "connected",
        connectedByUserId: stateRecord.userId,
        updatedAt: now,
      },
    });

    await db.insert(auditLogs).values({
      id: randomUUID(),
      organizationId: stateRecord.organizationId,
      actorUserId: stateRecord.userId,
      action: "shopify.store.connected",
      resourceType: "shop",
      resourceId: shopDomain,
      metadata: {
        scopes: tokenPayload.scope || "",
        accessTokenExpiresAt: accessTokenExpiresAt.toISOString(),
        refreshTokenExpiresAt: refreshTokenExpiresAt.toISOString(),
        tokenType: "expiring_offline",
      },
    });

    return redirectToStores(request, { connected: "1" });
  } catch (error) {
    console.error("Shopify OAuth callback failed:", error instanceof Error ? error.message : "Unknown error");
    return redirectToStores(request, { error: "token_exchange_failed" });
  }
}
