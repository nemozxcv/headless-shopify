import { NextRequest, NextResponse } from "next/server";
import { getRevision } from "../../../../../../lib/page-store";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ pageId: string; versionId: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Local file-backed revision history is disabled in production." }, { status: 503 });
  try {
    const { pageId, versionId } = await context.params;
    const revision = await getRevision(pageId, versionId);
    if (!revision) return NextResponse.json({ error: "Revision not found." }, { status: 404 });
    return NextResponse.json({ revision });
  } catch (error) {
    console.error("Read revision failed:", error);
    return NextResponse.json({ error: "Unable to read revision." }, { status: 500 });
  }
}
