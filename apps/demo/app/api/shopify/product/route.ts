import { NextRequest, NextResponse } from "next/server";
import { getConfiguredShopDomain, shopifyStorefrontRequest } from "../../../../lib/shopify-storefront-server";

type Money = { amount: string; currencyCode: string };
type ProductResult = {
  product: null | {
    id: string; title: string; description: string; handle: string; onlineStoreUrl: string | null; vendor: string;
    featuredImage: { url: string; altText: string | null } | null;
    images: { nodes: Array<{ url: string; altText: string | null }> };
    variants: { nodes: Array<{ id: string; title: string; availableForSale: boolean; price: Money; compareAtPrice: Money | null; selectedOptions: Array<{ name: string; value: string }> }> };
  };
};
const QUERY = `query ProductDetails($handle: String!) {
  product(handle: $handle) {
    id title description handle onlineStoreUrl vendor
    featuredImage { url altText }
    images(first: 20) { nodes { url altText } }
    variants(first: 100) { nodes { id title availableForSale price { amount currencyCode } compareAtPrice { amount currencyCode } selectedOptions { name value } } }
  }
}`;
export async function GET(request: NextRequest) {
  const handle = new URL(request.url).searchParams.get("handle")?.trim() || "";
  if (!/^[a-z0-9][a-z0-9-]*$/.test(handle)) return NextResponse.json({ success: false, error: "A valid product handle is required." }, { status: 400 });
  try {
    const data = await shopifyStorefrontRequest<ProductResult>(QUERY, { handle }, "no-store");
    if (!data.product) return NextResponse.json({ success: false, error: `Product "${handle}" was not found.` }, { status: 404 });
    const product = data.product;
    const optionMap = new Map<string, Set<string>>();
    product.variants.nodes.forEach((variant) => variant.selectedOptions.forEach((option) => { if (!optionMap.has(option.name)) optionMap.set(option.name, new Set()); optionMap.get(option.name)?.add(option.value); }));
    const domain = getConfiguredShopDomain();
    return NextResponse.json({ success: true, product: {
      id: product.id, title: product.title, description: product.description || "", handle: product.handle,
      productUrl: product.onlineStoreUrl || `https://${domain}/products/${product.handle}`, vendor: product.vendor || "",
      imageUrl: product.featuredImage?.url || "", imageAlt: product.featuredImage?.altText || product.title,
      images: product.images.nodes, options: Array.from(optionMap, ([name, values]) => ({ name, values: Array.from(values) })), variants: product.variants.nodes,
    } }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Shopify product detail API error:", error);
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Unable to load product details." }, { status: 502 });
  }
}
