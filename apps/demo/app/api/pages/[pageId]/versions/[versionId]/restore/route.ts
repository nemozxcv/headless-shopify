import { NextResponse } from "next/server";
import { restoreRevision } from "../../../../../../../lib/page-store";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ pageId: string; versionId: string }> };

export async function POST(_request: Request, context: RouteContext) {
  if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Local file-backed revision history is disabled in production." }, { status: 503 });
  try {
    const { pageId, versionId } = await context.params;
    const page = await restoreRevision(pageId, versionId);
    if (!page) return NextResponse.json({ error: "Page or revision not found." }, { status: 404 });
    return NextResponse.json({ page });
  } catch (error) {
    console.error("Restore revision failed:", error);
    return NextResponse.json({ error: "Unable to restore revision." }, { status: 500 });
  }
}
