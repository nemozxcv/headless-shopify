import { NextRequest, NextResponse } from "next/server";
import { getPage, normalizePageSeo, updatePageSeo, type PageSeo } from "../../../../../lib/page-store";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ pageId: string }> };
const isLocal = () => process.env.NODE_ENV !== "production";

export async function GET(_request: NextRequest, context: RouteContext) {
  if (!isLocal()) return NextResponse.json({ error: "Local file-backed page settings are disabled in production." }, { status: 503 });
  try {
    const { pageId } = await context.params;
    const page = await getPage(pageId);
    if (!page) return NextResponse.json({ error: "Page not found." }, { status: 404 });
    return NextResponse.json({ seo: normalizePageSeo(page.seo) });
  } catch (error) {
    console.error("Read page SEO failed:", error);
    return NextResponse.json({ error: "Unable to load SEO settings." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  if (!isLocal()) return NextResponse.json({ error: "Local file-backed page settings are disabled in production." }, { status: 503 });
  try {
    const { pageId } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const stringFields: Array<Exclude<keyof PageSeo, "noIndex">> = ["metaTitle", "metaDescription", "canonicalUrl", "openGraphTitle", "openGraphDescription", "openGraphImage"];
    for (const field of stringFields) {
      if (body[field] !== undefined && typeof body[field] !== "string") return NextResponse.json({ error: `${field} must be a string.` }, { status: 400 });
    }
    if (body.noIndex !== undefined && typeof body.noIndex !== "boolean") return NextResponse.json({ error: "noIndex must be a boolean." }, { status: 400 });
    const canonicalUrl = typeof body.canonicalUrl === "string" ? body.canonicalUrl.trim() : "";
    if (canonicalUrl) {
      try { const url = new URL(canonicalUrl); if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Invalid protocol"); }
      catch { return NextResponse.json({ error: "Canonical URL must be a valid HTTP or HTTPS URL." }, { status: 400 }); }
    }
    const seo: Partial<PageSeo> = {
      metaTitle: typeof body.metaTitle === "string" ? body.metaTitle.slice(0, 180) : undefined,
      metaDescription: typeof body.metaDescription === "string" ? body.metaDescription.slice(0, 500) : undefined,
      canonicalUrl,
      openGraphTitle: typeof body.openGraphTitle === "string" ? body.openGraphTitle.slice(0, 180) : undefined,
      openGraphDescription: typeof body.openGraphDescription === "string" ? body.openGraphDescription.slice(0, 500) : undefined,
      openGraphImage: typeof body.openGraphImage === "string" ? body.openGraphImage.slice(0, 2048) : undefined,
      noIndex: typeof body.noIndex === "boolean" ? body.noIndex : undefined,
    };
    const page = await updatePageSeo(pageId, seo);
    if (!page) return NextResponse.json({ error: "Page not found." }, { status: 404 });
    return NextResponse.json({ seo: normalizePageSeo(page.seo), page });
  } catch (error) {
    console.error("Update page SEO failed:", error);
    return NextResponse.json({ error: "Unable to save SEO settings." }, { status: 500 });
  }
}
