import { NextRequest, NextResponse } from "next/server";
import { createPage, listPages } from "../../../lib/page-store";

export const runtime = "nodejs";
const isLocal = () => process.env.NODE_ENV !== "production";

export async function GET() {
  if (!isLocal()) return NextResponse.json({ error: "File-backed page management is enabled only in local development." }, { status: 503 });
  try {
    const pages = await listPages();
    const summaries = pages.map((page) => ({
      id: page.id,
      slug: page.slug,
      title: page.title,
      description: page.description,
      status: page.status,
      createdAt: page.createdAt,
      updatedAt: page.updatedAt,
      publishedAt: page.publishedAt,
      hasPublishedVersion: Boolean(page.publishedData),
    }));
    return NextResponse.json({ pages: summaries });
  } catch (error) {
    console.error("List pages failed:", error);
    return NextResponse.json({ error: "Unable to load pages." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!isLocal()) return NextResponse.json({ error: "File-backed page management is enabled only in local development." }, { status: 503 });
  try {
    const body = (await request.json()) as { title?: unknown; slug?: unknown; description?: unknown; data?: unknown };
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) return NextResponse.json({ error: "Page title is required." }, { status: 400 });
    if (body.data !== undefined && (!body.data || typeof body.data !== "object" || Array.isArray(body.data) || !Array.isArray((body.data as { content?: unknown }).content))) {
      return NextResponse.json({ error: "Invalid page data." }, { status: 400 });
    }
    const page = await createPage({
      title,
      slug: typeof body.slug === "string" ? body.slug : undefined,
      description: typeof body.description === "string" ? body.description : undefined,
      data: body.data as Record<string, unknown> | undefined,
    });
    return NextResponse.json({ page }, { status: 201 });
  } catch (error) {
    console.error("Create page failed:", error);
    return NextResponse.json({ error: "Unable to create page." }, { status: 500 });
  }
}
