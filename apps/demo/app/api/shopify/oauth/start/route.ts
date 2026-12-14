import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "../../../../../lib/db";
import { shopifyOAuthStates } from "../../../../../lib/db/schema";
import { createOAuthState, hashOAuthState, isValidShopDomain, normalizeShopDomain } from "../../../../../lib/shopify-token-crypto";
import { canManageWorkspace, getWorkspaceContext } from "../../../../../lib/workspace-context";

export async function GET(request: NextRequest) {
  const context = await getWorkspaceContext(request.headers);
  if (!context.ok) return NextResponse.json({ error: context.message }, { status: context.status });
  if (!canManageWorkspace(context.role)) return NextResponse.json({ error: "Only workspace owners and admins can connect a Shopify store." }, { status: 403 });
  if (!db) return NextResponse.json({ error: "Database not configured." }, { status: 503 });

  const apiKey = process.env.SHOPIFY_API_KEY;
  const apiSecret = process.env.SHOPIFY_API_SECRET;
  const appUrl = (process.env.APP_URL || process.env.BETTER_AUTH_URL || "http://localhost:3001").replace(/\/$/, "");
  const redirectUri = process.env.SHOPIFY_OAUTH_REDIRECT_URI || `${appUrl}/api/shopify/oauth/callback`;
  const scopes = process.env.SHOPIFY_SCOPES || "read_products,read_content,read_themes";
  if (!apiKey || !apiSecret) return NextResponse.json({ error: "Shopify OAuth is not configured. Add SHOPIFY_API_KEY and SHOPIFY_API_SECRET." }, { status: 503 });
  if (!process.env.SHOPIFY_TOKEN_ENCRYPTION_KEY) return NextResponse.json({ error: "SHOPIFY_TOKEN_ENCRYPTION_KEY must be configured before connecting a store." }, { status: 503 });

  const shopDomain = normalizeShopDomain(request.nextUrl.searchParams.get("shop") || "");
  if (!isValidShopDomain(shopDomain)) return NextResponse.json({ error: "Enter a valid *.myshopify.com domain." }, { status: 400 });

  const state = createOAuthState();
  await db.insert(shopifyOAuthStates).values({
    id: randomUUID(),
    stateHash: hashOAuthState(state),
    shopDomain,
    organizationId: context.organizationId,
    userId: context.userId,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });

  const authorizeUrl = new URL(`https://${shopDomain}/admin/oauth/authorize`);
  authorizeUrl.searchParams.set("client_id", apiKey);
  authorizeUrl.searchParams.set("scope", scopes);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("state", state);
  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set("visos_shopify_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/shopify/oauth/callback",
    maxAge: 10 * 60,
  });
  return response;
}
