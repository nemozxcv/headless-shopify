import { getShopifyAdminAccessToken, markShopifyStoreReauthorizationRequired } from "./shopify-store-connections";
import { isValidShopDomain, normalizeShopDomain } from "./shopify-token-crypto";

type ShopifyGraphQLError = { message?: string; extensions?: Record<string, unknown> };
type ShopifyGraphQLResponse<TData> = {
  data?: TData;
  errors?: ShopifyGraphQLError[];
};

export class ShopifyAdminApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ShopifyAdminApiError";
  }
}

/**
 * Executes a Shopify Admin GraphQL request for a store owned by the supplied
 * workspace. This module is intended for server-side route handlers/actions only.
 * The decrypted token is used only in the outbound request header and is never
 * returned to the caller.
 */
export async function shopifyAdminGraphQL<TData, TVariables extends Record<string, unknown> = Record<string, unknown>>(
  organizationId: string,
  rawShopDomain: string,
  query: string,
  variables?: TVariables,
): Promise<TData> {
  const shopDomain = normalizeShopDomain(rawShopDomain);
  if (!isValidShopDomain(shopDomain)) throw new Error("A valid Shopify myshopify.com domain is required.");
  if (!query.trim()) throw new Error("A Shopify Admin GraphQL query is required.");

  const apiVersion = process.env.SHOPIFY_ADMIN_API_VERSION || "2026-10";
  if (!/^\d{4}-\d{2}$/.test(apiVersion)) throw new Error("SHOPIFY_ADMIN_API_VERSION must use YYYY-MM format.");

  const accessToken = await getShopifyAdminAccessToken(organizationId, shopDomain);
  if (!accessToken) throw new Error("This Shopify store is not connected to the active workspace.");

  const response = await fetch(`https://${shopDomain}/admin/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-Shopify-Access-Token": accessToken,
    },
    body: JSON.stringify({ query, variables: variables || {} }),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });

  let payload: ShopifyGraphQLResponse<TData>;
  try {
    payload = await response.json() as ShopifyGraphQLResponse<TData>;
  } catch {
    throw new ShopifyAdminApiError(`Shopify Admin API returned invalid JSON (${response.status}).`, response.status);
  }

  if (!response.ok) {
    if (response.status === 401) {
      await markShopifyStoreReauthorizationRequired(organizationId, shopDomain);
    }
    const detail = payload.errors?.map((error) => error.message).filter(Boolean).join("; ");
    throw new ShopifyAdminApiError(detail || `Shopify Admin API request failed (${response.status}).`, response.status);
  }
  if (payload.errors?.length) {
    const message = payload.errors.map((error) => error.message || "Unknown GraphQL error").join("; ");
    throw new ShopifyAdminApiError(message, response.status);
  }
  if (payload.data === undefined) throw new ShopifyAdminApiError("Shopify Admin API response did not contain data.", response.status);

  return payload.data;
}
