import { NextRequest, NextResponse } from "next/server";
import { createRevision, listRevisions } from "../../../../../lib/page-store";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ pageId: string }> };
const isLocal = () => process.env.NODE_ENV !== "production";

export async function GET(_request: NextRequest, context: RouteContext) {
  if (!isLocal()) return NextResponse.json({ error: "Local file-backed revision history is disabled in production." }, { status: 503 });
  try {
    const { pageId } = await context.params;
    return NextResponse.json({ versions: await listRevisions(pageId) });
  } catch (error) {
    console.error("List page revisions failed:", error);
    return NextResponse.json({ error: "Unable to load revision history." }, { status: 500 });
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  if (!isLocal()) return NextResponse.json({ error: "Local file-backed revision history is disabled in production." }, { status: 503 });
  try {
    const { pageId } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { message?: unknown };
    const message = typeof body.message === "string" ? body.message.slice(0, 180) : "Manual checkpoint";
    const revision = await createRevision(pageId, message);
    return NextResponse.json({ revision: { id: revision.id, pageId: revision.pageId, title: revision.title, message: revision.message, createdAt: revision.createdAt } }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create revision.";
    return NextResponse.json({ error: message }, { status: message === "Page not found." ? 404 : 500 });
  }
}
