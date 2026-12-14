import { NextResponse } from "next/server";
import { getPreviewSnapshot } from "../../../../lib/page-store";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ token: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { token } = await context.params;
    const preview = await getPreviewSnapshot(token);
    if (!preview) return NextResponse.json({ error: "Preview link is invalid or has expired." }, { status: 404 });
    return NextResponse.json({ preview });
  } catch (error) {
    console.error("Preview lookup failed:", error);
    return NextResponse.json({ error: "Unable to load preview." }, { status: 500 });
  }
}
