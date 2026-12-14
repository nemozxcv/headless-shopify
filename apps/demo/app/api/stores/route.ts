import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "../../../lib/db";
import { shopConnections } from "../../../lib/db/schema";
import { getWorkspaceContext } from "../../../lib/workspace-context";

export async function GET(request: NextRequest) {
  const context = await getWorkspaceContext(request.headers);
  if (!context.ok) return NextResponse.json({ error: context.message }, { status: context.status });
  if (!db) return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  const rows = await db.select({
    id: shopConnections.id,
    shopDomain: shopConnections.shopDomain,
    shopName: shopConnections.shopName,
    scopes: shopConnections.scopes,
    status: shopConnections.status,
    accessTokenExpiresAt: shopConnections.accessTokenExpiresAt,
    refreshTokenExpiresAt: shopConnections.refreshTokenExpiresAt,
    createdAt: shopConnections.createdAt,
  })
    .from(shopConnections)
    .where(eq(shopConnections.organizationId, context.organizationId))
    .orderBy(desc(shopConnections.createdAt));
  const stores = rows.map((store) => ({
    ...store,
    accessTokenExpiresAt: store.accessTokenExpiresAt?.toISOString() || null,
    refreshTokenExpiresAt: store.refreshTokenExpiresAt?.toISOString() || null,
  }));
  return NextResponse.json({ stores });
}
