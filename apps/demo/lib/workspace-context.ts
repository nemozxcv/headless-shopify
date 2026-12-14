import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "./auth";
import { db } from "./db";
import { member } from "./db/schema";

export type WorkspaceContext = {
  ok: true;
  userId: string;
  userEmail: string;
  userName: string;
  organizationId: string;
  role: string;
};

export type WorkspaceContextError = {
  ok: false;
  status: 401 | 403 | 503;
  message: string;
};

export async function getWorkspaceContext(headerOverride?: HeadersInit): Promise<WorkspaceContext | WorkspaceContextError> {
  if (!db) return { ok: false, status: 503, message: "Database is not configured. Add DATABASE_URL and run the Phase 8 database setup." };

  const requestHeaders = headerOverride ? new Headers(headerOverride) : new Headers(await headers());
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) return { ok: false, status: 401, message: "Sign in is required." };

  const organizationId = session.session.activeOrganizationId;
  if (!organizationId) return { ok: false, status: 403, message: "Select or create a workspace first." };

  const membership = await db
    .select({ role: member.role })
    .from(member)
    .where(and(eq(member.organizationId, organizationId), eq(member.userId, session.user.id)))
    .limit(1);

  if (!membership[0]) return { ok: false, status: 403, message: "You do not have access to the active workspace." };

  return {
    ok: true,
    userId: session.user.id,
    userEmail: session.user.email,
    userName: session.user.name,
    organizationId,
    role: membership[0].role,
  };
}

export function canManageWorkspace(role: string): boolean {
  return role === "owner" || role === "admin";
}
