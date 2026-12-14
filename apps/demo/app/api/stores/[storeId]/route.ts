import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "../../../../lib/db";
import { shopConnections, auditLogs } from "../../../../lib/db/schema";
import { canManageWorkspace, getWorkspaceContext } from "../../../../lib/workspace-context";
import { randomUUID } from "node:crypto";

export async function DELETE(request: NextRequest, contextParams: { params: Promise<{ storeId: string }> }) {
  const context = await getWorkspaceContext(request.headers);
  if (!context.ok) return NextResponse.json({ error: context.message }, { status: context.status });
  if (!canManageWorkspace(context.role)) return NextResponse.json({ error: "Only workspace owners and admins can disconnect stores." }, { status: 403 });
  if (!db) return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  const { storeId } = await contextParams.params;
  const [removed] = await db.delete(shopConnections).where(and(eq(shopConnections.id, storeId), eq(shopConnections.organizationId, context.organizationId))).returning({ id: shopConnections.id, shopDomain: shopConnections.shopDomain });
  if (!removed) return NextResponse.json({ error: "Store not found in the active workspace." }, { status: 404 });
  await db.insert(auditLogs).values({ id: randomUUID(), organizationId: context.organizationId, actorUserId: context.userId, action: "shopify.store.disconnected", resourceType: "shop", resourceId: removed.id, metadata: { shopDomain: removed.shopDomain } });
  return NextResponse.json({ success: true });
}
