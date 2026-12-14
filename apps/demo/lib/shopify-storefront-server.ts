const API_VERSION = "2026-10";
type GraphQLError = { message: string };
export async function shopifyStorefrontRequest<T>(query: string, variables: Record<string, unknown> = {}, cache: RequestCache = "no-store"): Promise<T> {
  const domain = (process.env.SHOPIFY_STORE_DOMAIN || "").trim().replace(/^https?:\/\//i, "").replace(/\/$/, "").toLowerCase();
  const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
  if (!domain || !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(domain)) throw new Error("SHOPIFY_STORE_DOMAIN is missing or invalid.");
  if (!token) throw new Error("SHOPIFY_STOREFRONT_PRIVATE_TOKEN is not configured.");
  const response = await fetch(`https://${domain}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", "Shopify-Storefront-Private-Token": token },
    body: JSON.stringify({ query, variables }),
    cache,
  });
  const payload = await response.json() as { data?: T; errors?: GraphQLError[] };
  if (!response.ok || payload.errors?.length || !payload.data) {
    const message = payload.errors?.map((error) => error.message).join("; ") || `Shopify returned HTTP ${response.status}.`;
    throw new Error(message);
  }
  return payload.data;
}
export function getConfiguredShopDomain(): string {
  return (process.env.SHOPIFY_STORE_DOMAIN || "").trim().replace(/^https?:\/\//i, "").replace(/\/$/, "").toLowerCase();
}
