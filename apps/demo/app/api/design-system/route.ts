import { NextRequest, NextResponse } from "next/server";
import { getDesignSystem, resetDesignSystem, saveDesignSystem } from "../../../lib/design-system-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function developmentOnly() {
  return process.env.NODE_ENV === "development";
}

export async function GET() {
  if (!developmentOnly()) {
    return NextResponse.json({ error: "Local design-system storage is available in development only." }, { status: 503 });
  }
  try {
    return NextResponse.json({ designSystem: await getDesignSystem() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Get design system failed:", error);
    return NextResponse.json({ error: "Unable to load design settings." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!developmentOnly()) {
    return NextResponse.json({ error: "Local design-system storage is available in development only." }, { status: 503 });
  }
  try {
    const body = await request.json() as { designSystem?: unknown };
    if (!body || typeof body !== "object" || !body.designSystem || typeof body.designSystem !== "object") {
      return NextResponse.json({ error: "A valid designSystem object is required." }, { status: 400 });
    }
    const designSystem = await saveDesignSystem(body.designSystem);
    return NextResponse.json({ designSystem });
  } catch (error) {
    console.error("Save design system failed:", error);
    return NextResponse.json({ error: "Unable to save design settings." }, { status: 500 });
  }
}

export async function DELETE() {
  if (!developmentOnly()) {
    return NextResponse.json({ error: "Local design-system storage is available in development only." }, { status: 503 });
  }
  try {
    return NextResponse.json({ designSystem: await resetDesignSystem() });
  } catch (error) {
    console.error("Reset design system failed:", error);
    return NextResponse.json({ error: "Unable to reset design settings." }, { status: 500 });
  }
}
