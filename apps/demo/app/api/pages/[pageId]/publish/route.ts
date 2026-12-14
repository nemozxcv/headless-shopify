import { NextRequest, NextResponse } from "next/server";
import { publishPage, unpublishPage } from "../../../../../lib/page-store";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ pageId: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Local file-backed publishing is disabled in production. Configure a durable database adapter before production use." }, { status: 503 });
  try {
    const { pageId } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { title?: unknown; description?: unknown; data?: unknown };
    if (body.data !== undefined && (!body.data || typeof body.data !== "object" || Array.isArray(body.data) || !Array.isArray((body.data as { content?: unknown }).content))) {
      return NextResponse.json({ error: "Invalid page data." }, { status: 400 });
    }
    const page = await publishPage(pageId, {
      title: typeof body.title === "string" ? body.title : undefined,
      description: typeof body.description === "string" ? body.description : undefined,
      data: body.data as Record<string, unknown> | undefined,
    });
    return NextResponse.json({ page });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to publish page.";
    return NextResponse.json({ error: message }, { status: message === "Page not found." ? 404 : 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Local file-backed publishing is disabled in production." }, { status: 503 });
  try {
    const { pageId } = await context.params;
    const page = await unpublishPage(pageId);
    if (!page) return NextResponse.json({ error: "Page not found." }, { status: 404 });
    return NextResponse.json({ page });
  } catch (error) {
    console.error("Unpublish page failed:", error);
    return NextResponse.json({ error: "Unable to unpublish page." }, { status: 500 });
  }
}
