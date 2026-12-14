import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "../../../../lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    databaseConfigured: isDatabaseConfigured,
    authSecretConfigured: Boolean(process.env.BETTER_AUTH_SECRET),
    emailDeliveryConfigured: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
    shopifyOAuthConfigured: Boolean(process.env.SHOPIFY_API_KEY && process.env.SHOPIFY_API_SECRET && process.env.SHOPIFY_TOKEN_ENCRYPTION_KEY),
    shopifyRedirectConfigured: Boolean(process.env.SHOPIFY_OAUTH_REDIRECT_URI),
    billingCredentialsPresent: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET),
    billingCheckoutImplemented: false,
  });
}
