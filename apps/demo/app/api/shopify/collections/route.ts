import { NextRequest, NextResponse } from "next/server";
import { getConfiguredShopDomain, shopifyStorefrontRequest } from "../../../../lib/shopify-storefront-server";
type CollectionNode = { id: string; title: string; handle: string; description: string; image: { url: string; altText: string | null } | null };
type CollectionResult = { collections?: { nodes: CollectionNode[] }; collection?: CollectionNode | null };
export async function GET(request: NextRequest) {
  const params = new URL(request.url).searchParams;
  const handle = params.get("handle")?.trim() || "";
  const rawLimit = Number.parseInt(params.get("limit") || "12", 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(30, Math.max(1, rawLimit)) : 12;
  const domain = getConfiguredShopDomain();
  try {
    if (handle) {
      if (!/^[a-z0-9][a-z0-9-]*$/.test(handle)) return NextResponse.json({ success: false, error: "Invalid collection handle." }, { status: 400 });
      const query = `query CollectionDetails($handle:String!){collection(handle:$handle){id title handle description image{url altText}}}`;
      const data = await shopifyStorefrontRequest<CollectionResult>(query, { handle }, "no-store");
      if (!data.collection) return NextResponse.json({ success: false, error: `Collection "${handle}" was not found.` }, { status: 404 });
      const item = data.collection;
      return NextResponse.json({ success: true, collection: { id: item.id, title: item.title, handle: item.handle, description: item.description || "", imageUrl: item.image?.url || "", imageAlt: item.image?.altText || item.title, url: `https://${domain}/collections/${item.handle}` } }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
    }
    const query = `query Collections($limit:Int!){collections(first:$limit,sortKey:TITLE){nodes{id title handle description image{url altText}}}}`;
    const data = await shopifyStorefrontRequest<CollectionResult>(query, { limit }, "no-store");
    const collections = (data.collections?.nodes || []).map((item) => ({ id: item.id, title: item.title, handle: item.handle, description: item.description || "", imageUrl: item.image?.url || "", imageAlt: item.image?.altText || item.title, url: `https://${domain}/collections/${item.handle}` }));
    return NextResponse.json({ success: true, count: collections.length, collections }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
  } catch (error) {
    console.error("Shopify collections API error:", error);
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Unable to load collections." }, { status: 502 });
  }
}
