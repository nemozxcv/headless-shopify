import { NextRequest, NextResponse } from "next/server";
export const revalidate = 60;
const SHOPIFY_API_VERSION = "2026-10";
type ShopifyMoney = { amount: string; currencyCode: string };
type ShopifyProductNode = {
  id: string; title: string; description: string; handle: string; vendor: string; createdAt: string; availableForSale: boolean;
  onlineStoreUrl: string | null; featuredImage: { url: string; altText: string | null } | null;
  variants: { nodes: Array<{ id: string; availableForSale: boolean }> };
  priceRange: { minVariantPrice: ShopifyMoney }; compareAtPriceRange: { maxVariantPrice: ShopifyMoney };
};
type ShopifyProductConnection = { edges: Array<{ cursor: string; node: ShopifyProductNode }>; pageInfo: { hasNextPage: boolean; endCursor: string | null } };
type ShopifyGraphQLResponse = { data?: { products?: ShopifyProductConnection; collection?: { products: ShopifyProductConnection } | null }; errors?: Array<{ message: string }> };
const PRODUCT_FIELDS = `edges { cursor node { id title description handle vendor createdAt availableForSale onlineStoreUrl featuredImage { url altText } priceRange { minVariantPrice { amount currencyCode } } compareAtPriceRange { maxVariantPrice { amount currencyCode } } variants(first: 100) { nodes { id availableForSale } } } } pageInfo { hasNextPage endCursor }`;
const COLLECTION_SORT_KEYS: Record<string, string> = { best: "BEST_SELLING", title: "TITLE", "title-desc": "TITLE", price: "PRICE", "price-desc": "PRICE", newest: "CREATED" };
const PRODUCT_SORT_KEYS: Record<string, string> = { best: "BEST_SELLING", title: "TITLE", "title-desc": "TITLE", price: "PRICE", "price-desc": "PRICE", newest: "CREATED_AT" };
function formatMoney(money: ShopifyMoney): string {
  const amount = Number(money.amount);
  if (!Number.isFinite(amount)) return money.amount;
  try { return new Intl.NumberFormat("en-IN", { style: "currency", currency: money.currencyCode, maximumFractionDigits: 2 }).format(amount); }
  catch { return `${money.currencyCode} ${amount.toFixed(2)}`; }
}
function normalizeDomain(value: string): string { return value.trim().replace(/^https?:\/\//i, "").replace(/\/$/, "").toLowerCase(); }
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const requestedDomain = normalizeDomain(searchParams.get("storeDomain") || "");
  const configuredDomain = normalizeDomain(process.env.SHOPIFY_STORE_DOMAIN || "");
  const storeDomain = configuredDomain;
  const collectionHandle = (searchParams.get("collection") || "").trim();
  const requestedLimit = Number.parseInt(searchParams.get("limit") || "8", 10);
  const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 50) : 8;
  const after = (searchParams.get("after") || "").trim();
  const sort = searchParams.get("sort") || "best";
  const reverse = sort === "title-desc" || sort === "price-desc" || sort === "newest";
  const sortKey = collectionHandle ? COLLECTION_SORT_KEYS[sort] || COLLECTION_SORT_KEYS.best : PRODUCT_SORT_KEYS[sort] || PRODUCT_SORT_KEYS.best;
  const privateToken = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
  if (!configuredDomain) return NextResponse.json({ success: false, error: "SHOPIFY_STORE_DOMAIN must be configured on the server." }, { status: 500 });
  if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(storeDomain)) return NextResponse.json({ success: false, error: "A valid Shopify .myshopify.com store domain is required." }, { status: 400 });
  if (requestedDomain && requestedDomain !== configuredDomain) return NextResponse.json({ success: false, error: "The requested store does not match the configured Shopify store." }, { status: 403 });
  if (!privateToken) return NextResponse.json({ success: false, error: "Shopify Storefront private token is not configured on the server." }, { status: 500 });
  if (after.length > 2048) return NextResponse.json({ success: false, error: "The pagination cursor is invalid." }, { status: 400 });
  const query = collectionHandle
    ? `query CollectionProducts($handle: String!, $limit: Int!, $reverse: Boolean!, $after: String) { collection(handle: $handle) { products(first: $limit, after: $after, sortKey: ${sortKey}, reverse: $reverse) { ${PRODUCT_FIELDS} } } }`
    : `query AllProducts($limit: Int!, $reverse: Boolean!, $after: String) { products(first: $limit, after: $after, sortKey: ${sortKey}, reverse: $reverse) { ${PRODUCT_FIELDS} } }`;
  const variables = collectionHandle ? { handle: collectionHandle, limit, reverse, after: after || null } : { limit, reverse, after: after || null };
  try {
    const response = await fetch(`https://${storeDomain}/api/${SHOPIFY_API_VERSION}/graphql.json`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", "Shopify-Storefront-Private-Token": privateToken }, body: JSON.stringify({ query, variables }), next: { revalidate: 60 } });
    const result = await response.json() as ShopifyGraphQLResponse;
    if (!response.ok || result.errors?.length) {
      const message = result.errors?.map((item) => item.message).join("; ") || `Shopify returned HTTP ${response.status}.`;
      return NextResponse.json({ success: false, error: message }, { status: 502 });
    }
    if (collectionHandle && !result.data?.collection) return NextResponse.json({ success: false, error: `Collection "${collectionHandle}" was not found or is not publicly available.` }, { status: 404 });
    const connection = collectionHandle ? result.data?.collection?.products : result.data?.products;
    const edges = connection?.edges || [];
    const products = edges.map(({ node: product }) => {
      const price = product.priceRange.minVariantPrice;
      const compareAt = product.compareAtPriceRange.maxVariantPrice;
      const availableVariant = product.variants.nodes.find((variant) => variant.availableForSale);
      return { id: product.id, title: product.title, description: product.description || "", handle: product.handle, vendor: product.vendor || "", createdAt: product.createdAt, availableForSale: product.availableForSale, variantId: availableVariant?.id || "", variantAvailable: Boolean(availableVariant), priceAmount: price.amount, currencyCode: price.currencyCode, imageUrl: product.featuredImage?.url || "", imageAlt: product.featuredImage?.altText || product.title, price: formatMoney(price), compareAtPrice: Number(compareAt.amount) > Number(price.amount) ? formatMoney(compareAt) : "", badge: "", buttonLabel: availableVariant ? "ADD TO CART" : "VIEW PRODUCT", productUrl: product.onlineStoreUrl || `https://${storeDomain}/products/${product.handle}` };
    });
    return NextResponse.json({ success: true, count: products.length, products, pageInfo: connection?.pageInfo || { hasNextPage: false, endCursor: null } }, { headers: { "Cache-Control": "private, max-age=0, must-revalidate" } });
  } catch (error) {
    console.error("Shopify Product Grid API error:", error);
    return NextResponse.json({ success: false, error: "Unable to connect to Shopify. Check the store configuration and try again." }, { status: 500 });
  }
}
