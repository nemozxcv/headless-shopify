import { NextRequest, NextResponse } from "next/server";
import { deletePage, getPage, upsertPage, updatePage } from "../../../../lib/page-store";

export const runtime = "nodejs";

function isDevelopmentRequest() {
  return process.env.NODE_ENV !== "production";
}

type RouteContext = { params: Promise<{ pageId: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  if (!isDevelopmentRequest()) return NextResponse.json({ error: "File-backed page management is enabled only in local development." }, { status: 503 });
  try {
    const { pageId } = await context.params;
    const page = await getPage(pageId);
    if (!page) return NextResponse.json({ error: "Page not found." }, { status: 404 });
    return NextResponse.json({ page });
  } catch (error) {
    console.error("Get page failed:", error);
    return NextResponse.json({ error: "Unable to load page." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  if (!isDevelopmentRequest()) return NextResponse.json({ error: "File-backed page management is enabled only in local development." }, { status: 503 });
  try {
    const { pageId } = await context.params;
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      status?: "draft" | "published";
      data?: Record<string, unknown>;
    };
    if (body.status && body.status !== "draft" && body.status !== "published") {
      return NextResponse.json({ error: "Invalid page status." }, { status: 400 });
    }
    if (body.data !== undefined && (!body.data || typeof body.data !== "object" || Array.isArray(body.data) || !Array.isArray((body.data as { content?: unknown }).content))) {
      return NextResponse.json({ error: "Invalid page data." }, { status: 400 });
    }
    const page = await upsertPage(pageId, {
      title: typeof body.title === "string" ? body.title : undefined,
      description: typeof body.description === "string" ? body.description : undefined,
      status: body.status,
      data: body.data,
    });
    return NextResponse.json({ page });
  } catch (error) {
    console.error("Save page failed:", error);
    return NextResponse.json({ error: "Unable to save page." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!isDevelopmentRequest()) return NextResponse.json({ error: "File-backed page management is enabled only in local development." }, { status: 503 });
  try {
    const { pageId } = await context.params;
    const body = (await request.json()) as { title?: unknown; description?: unknown; status?: unknown };
    if (body.title !== undefined && typeof body.title !== "string") {
      return NextResponse.json({ error: "Page title must be a string." }, { status: 400 });
    }
    if (body.description !== undefined && typeof body.description !== "string") {
      return NextResponse.json({ error: "Page description must be a string." }, { status: 400 });
    }
    if (body.status !== undefined && body.status !== "draft" && body.status !== "published") {
      return NextResponse.json({ error: "Invalid page status." }, { status: 400 });
    }
    const page = await updatePage(pageId, {
      title: body.title as string | undefined,
      description: body.description as string | undefined,
      status: body.status as "draft" | "published" | undefined,
    });
    if (!page) return NextResponse.json({ error: "Page not found." }, { status: 404 });
    return NextResponse.json({ page });
  } catch (error) {
    console.error("Update page failed:", error);
    return NextResponse.json({ error: "Unable to update page." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  if (!isDevelopmentRequest()) return NextResponse.json({ error: "File-backed page management is enabled only in local development." }, { status: 503 });
  try {
    const { pageId } = await context.params;
    const deleted = await deletePage(pageId);
    if (!deleted) return NextResponse.json({ error: "Page not found." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete page failed:", error);
    return NextResponse.json({ error: "Unable to delete page." }, { status: 500 });
  }
}
