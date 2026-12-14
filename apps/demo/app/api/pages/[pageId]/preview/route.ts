import { NextRequest, NextResponse } from "next/server";
import { createPreviewSnapshot } from "../../../../../lib/page-store";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ pageId: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Local file-backed preview links are disabled in production." }, { status: 503 });
  try {
    const { pageId } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { data?: unknown };
    if (body.data !== undefined && (!body.data || typeof body.data !== "object" || Array.isArray(body.data) || !Array.isArray((body.data as { content?: unknown }).content))) {
      return NextResponse.json({ error: "Invalid page data." }, { status: 400 });
    }
    const snapshot = await createPreviewSnapshot(pageId, body.data as Record<string, unknown> | undefined);
    return NextResponse.json({ url: `/preview/${snapshot.token}`, expiresAt: snapshot.expiresAt });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create preview link.";
    return NextResponse.json({ error: message }, { status: message === "Page not found." ? 404 : 500 });
  }
}
