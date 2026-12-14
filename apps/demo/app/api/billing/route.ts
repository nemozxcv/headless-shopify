import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "../../../lib/db";
import { subscriptions } from "../../../lib/db/schema";
import { getWorkspaceContext } from "../../../lib/workspace-context";

export async function GET(request: NextRequest) {
  const context = await getWorkspaceContext(request.headers);
  if (!context.ok) return NextResponse.json({ error: context.message }, { status: context.status });
  if (!db) return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  const [subscription] = await db.select({ planKey: subscriptions.planKey, status: subscriptions.status, billingProvider: subscriptions.billingProvider, currentPeriodEnd: subscriptions.currentPeriodEnd, cancelAtPeriodEnd: subscriptions.cancelAtPeriodEnd })
    .from(subscriptions).where(eq(subscriptions.organizationId, context.organizationId)).limit(1);
  return NextResponse.json({ subscription: subscription ? { ...subscription, currentPeriodEnd: subscription.currentPeriodEnd?.toISOString() || null } : null, billingCredentialsPresent: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET) });
}
