# Phase 8 changelog — SaaS infrastructure foundation

## Added
- Better Auth authentication server/client and Next.js catch-all route.
- PostgreSQL + Drizzle connection, schema and Drizzle Kit config.
- Organization/workspace client, dashboard and membership-based workspace context.
- Resend transactional email adapter for verification, reset and invitations.
- Shopify OAuth start/callback with signed HMAC validation, one-time state, encrypted token storage and organization-scoped store APIs.
- Team member and invitation views.
- Provider-neutral subscription schema, plan catalogue and billing status UI.
- Dependency merge script and Phase 8 environment/setup guide.

## Not included
- Page-store migration from local JSON to organization-scoped PostgreSQL.
- Per-store Storefront API token provisioning and data routing.
- Stripe checkout, webhooks, customer portal or real payment collection.
- Production email sending until Resend environment variables are configured.


## Shopify expiring offline token support

- OAuth authorization-code exchange now requests `expiring=1` and uses form-encoded request bodies.
- Access and refresh tokens are encrypted independently with AES-256-GCM.
- `shop_connection` stores both token pairs and expiry timestamps from Shopify's response.
- Server-only token retrieval refreshes near-expiry access tokens and stores rotated token pairs atomically under a PostgreSQL row lock.
- Terminal refresh failures mark the store `reauth_required`; the store settings UI shows a reconnect action.
- Added direct `@next/env` dependency for the Drizzle config's environment loader.
- Added a server-side Shopify Admin GraphQL helper that uses the organization-scoped token resolver and refresh logic.
