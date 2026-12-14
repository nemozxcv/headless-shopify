import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "../../../lib/db";
import { invitation, member, user } from "../../../lib/db/schema";
import { getWorkspaceContext } from "../../../lib/workspace-context";

export async function GET(request: NextRequest) {
  const context = await getWorkspaceContext(request.headers);
  if (!context.ok) return NextResponse.json({ error: context.message }, { status: context.status });
  if (!db) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const members = await db.select({
    id: member.id,
    userId: member.userId,
    name: user.name,
    email: user.email,
    role: member.role,
    createdAt: member.createdAt,
  }).from(member).innerJoin(user, eq(member.userId, user.id))
    .where(eq(member.organizationId, context.organizationId)).orderBy(asc(user.name));

  const invitations = await db.select({
    id: invitation.id,
    email: invitation.email,
    role: invitation.role,
    status: invitation.status,
    expiresAt: invitation.expiresAt,
    createdAt: invitation.createdAt,
  }).from(invitation).where(eq(invitation.organizationId, context.organizationId)).orderBy(asc(invitation.createdAt));

  return NextResponse.json({ members, invitations });
}
