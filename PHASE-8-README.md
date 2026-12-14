# Shopify Visual OS — Phase 8: SaaS Infrastructure Foundation

This is a direct-extract overlay for the existing project root:

`C:\Users\n3mov\Videos\puck-main`

It adds authentication, organization/workspace management, workspace membership and invitations, PostgreSQL/Drizzle infrastructure, encrypted Shopify OAuth installations, a subscription record/catalog foundation, and SaaS settings screens.

## What this phase implements

- Better Auth email/password authentication with Next.js App Router handler.
- Better Auth Organization plugin: create/list/switch workspaces, owner/admin/member roles, invitations and membership.
- PostgreSQL connection pool and Drizzle schema for Better Auth, workspaces, store connections, OAuth state, subscriptions, and audit logs.
- Workspace context helper that checks the authenticated user is a member of the selected organization before accessing workspace-scoped routes.
- Shopify OAuth authorization-code flow with HMAC verification, one-time state binding, timestamp checks, and AES-256-GCM encrypted **expiring offline access and refresh tokens**.
- Shopify expiring offline token refresh with PostgreSQL row locking, atomic refresh-token rotation, token expiry tracking, and a reconnect-required state when Shopify rejects/ages out the refresh token.
- Server-side Shopify Admin GraphQL helper that resolves a workspace-scoped store token, refreshes it when needed, and never returns the decrypted token to browser code.
- Workspace-scoped store listing and disconnect APIs.
- Dashboard, sign-in, sign-up, store settings, team/invitations and billing foundation pages.
- Resend-based transactional email adapter for email verification, password reset and organization invitations.
- Drizzle config and dependency installer that merges the required packages/scripts into the existing `apps/demo/package.json` without replacing other fields.

## Important limitations

This is a SaaS infrastructure foundation, not a fully production-ready multi-tenant launch.

1. **PostgreSQL must be configured.** The ZIP does not contain a database URL or credentials.
2. **Existing Phase 7 page content still uses local JSON storage.** The Page Manager/page API and published page store have not yet been migrated to organization-scoped PostgreSQL records or fully protected by workspace authorization. Do not expose multi-user production page data until that migration is completed.
3. **Shopify OAuth stores expiring Admin API offline token pairs encrypted at rest.** The authorization-code exchange requests `expiring=1`; the app stores both access and refresh tokens, calculates expiries from Shopify's response, and rotates both values atomically under a database row lock when the access token is near expiry. Existing Storefront API requests continue to use the existing environment-based Storefront token. Per-store Storefront token provisioning/data routing is a subsequent integration step.
4. **Existing Shopify connections may need reconnection.** Any connection created by an earlier Phase 8 build that has no refresh-token pair will be marked `reauth_required` when an Admin API token is requested. Reconnect it from Settings → Stores to obtain the expiring token pair.
5. **Shopify token refresh depends on server credentials and database availability.** Keep `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_TOKEN_ENCRYPTION_KEY`, and PostgreSQL configured. The Admin API helper is server-only and must never return decrypted tokens to browser code. Use `shopifyAdminGraphQL<TData>(organizationId, shopDomain, query, variables)` from server-only routes/actions for Admin GraphQL calls; it resolves and refreshes the workspace-scoped token automatically.
6. **Email invitations and verification require Resend configuration.** If `RESEND_API_KEY` and `EMAIL_FROM` are missing, invitation delivery fails explicitly rather than pretending an email was sent.
7. **Billing is a schema, plan catalogue and UI foundation only.** Stripe checkout, signed webhook processing, customer portal, tax handling and subscription lifecycle automation are not implemented. No payments are collected by this phase.
8. **Production email verification is optional through `AUTH_REQUIRE_EMAIL_VERIFICATION=true`; enable it before a public launch and configure transactional email first.**

## Installation

1. Stop the existing Shopify Visual OS development server with `Ctrl + C` if it is running.
2. Extract this ZIP directly into `C:\Users\n3mov\Videos\puck-main`. The archive paths begin with `apps/` and `scripts/`; do not extract into another nested `puck-main` folder.
3. Open PowerShell in the project root and run:

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
node .\scripts\install-phase8-dependencies.mjs
pnpm install
```

The dependency installer merges these dependencies and database scripts into the existing demo manifest. It does not replace the manifest or lockfile.

## Configure environment variables

Open `apps/demo/PHASE8-ENV.example` and copy the required entries into your existing `apps/demo/.env.local` manually. **Do not replace the existing `.env.local`**, because it contains the existing Shopify Storefront configuration.

Required for authentication/workspaces:

- `DATABASE_URL`
- `BETTER_AUTH_SECRET` (at least 32 characters; generate a separate secret)
- `BETTER_AUTH_URL=http://localhost:3001`
- `APP_URL=http://localhost:3001`

Required for Shopify OAuth:

- `SHOPIFY_API_KEY`
- `SHOPIFY_API_SECRET`
- `SHOPIFY_SCOPES`
- `SHOPIFY_OAUTH_REDIRECT_URI`
- `SHOPIFY_ADMIN_API_VERSION` (optional; defaults to `2026-10`)
- `SHOPIFY_TOKEN_ENCRYPTION_KEY` (exactly 32 random bytes encoded as base64 or 64 hex characters)

Required for email delivery:

- `RESEND_API_KEY`
- `EMAIL_FROM` using a sender/domain verified with Resend

Generate independent secrets in PowerShell with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Run it separately for `BETTER_AUTH_SECRET` and `SHOPIFY_TOKEN_ENCRYPTION_KEY`. Do not reuse the same value for both.

For Shopify OAuth, register the exact redirect URI in the Shopify app configuration. This implementation always requests expiring offline tokens using `expiring=1`. Shopify returns `expires_in`, `refresh_token`, and `refresh_token_expires_in`; the app stores those values and computes expiry timestamps from the response rather than hard-coding token lifetimes. Shopify requires expiring offline tokens for new custom/merchant-created apps from December 1, 2026. See the official [access token documentation](https://shopify.dev/docs/apps/build/authentication-authorization/access-tokens) and [expiring offline token guide](https://shopify.dev/docs/apps/build/security/credentials-and-data/use-expiring-offline-access-tokens). If Shopify does not accept a localhost callback in your app configuration, use a public HTTPS development tunnel and set both `APP_URL` and `SHOPIFY_OAUTH_REDIRECT_URI` to the matching tunnel URL. The start and callback URLs must match the configured Shopify app redirect.

## Initialize the database

After setting `DATABASE_URL`, for a **local development database only**, run:

```powershell
pnpm --filter demo db:push
```

This synchronizes the Drizzle schema directly to the database and is intended for development, not production.

For production migrations, use the migration workflow:

```powershell
pnpm --filter demo db:generate
```

Review the generated SQL in `apps/demo/drizzle/`, commit it, and apply it with:

```powershell
pnpm --filter demo db:migrate
```

Back up production data and review generated SQL before applying migrations.

## Start on port 3001

Port 3000 belongs to another application. Keep Shopify Visual OS on port 3001:

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
pnpm --filter demo exec tsc --noEmit
$env:PORT=3001
pnpm dev
```

Do not start a second development server if port 3001 is already running.

## New routes

- `/sign-up` — create a user account.
- `/sign-in` — sign in.
- `/dashboard` — workspaces and shortcuts.
- `/settings/stores` — connect and manage Shopify app installations.
- `/settings/team` — invite teammates and view workspace members/invitations.
- `/billing` — plan/subscription foundation; no checkout is active.
- `/accept-invitation?invitationId=...` — accept a workspace invitation.
- `/api/saas/status` — safe configuration readiness booleans (no secret values).

## Using the Shopify Admin API token helper

Server-side route handlers/actions can use the workspace-scoped Admin GraphQL helper:

```ts
import { shopifyAdminGraphQL } from "@/lib/shopify-admin-api";

type ShopNameQuery = { shop: { name: string } };

const data = await shopifyAdminGraphQL<ShopNameQuery>(
  organizationId,
  "your-store.myshopify.com",
  `query ShopName { shop { name } }`,
);
```

The helper loads the store's encrypted token pair, refreshes an expiring access token when needed, persists the rotated pair, then sends the decrypted token only in the server-to-Shopify request header. Never call it from a Client Component or return the token itself from an API route. A Shopify `401` marks the store as `reauth_required`; the Settings → Stores screen then offers a reconnect action.

## Security notes

- Admin API access tokens are encrypted with AES-256-GCM before database storage.
- OAuth state is random, hashed in the database, bound to the workspace/user, time-limited and also checked against an HttpOnly SameSite=Lax cookie.
- Shopify OAuth HMAC is validated with a timing-safe comparison and the callback timestamp is checked.
- Store APIs return metadata only; no access token or refresh token is returned to the browser.
- Both Shopify tokens use AES-256-GCM encryption with independent random IVs/tags.
- Refresh-token rotation runs inside a PostgreSQL transaction with `SELECT … FOR UPDATE`; the new encrypted token pair and both expiries are committed together. Concurrent requests for the same store serialize on the row lock.
- A transport/temporary Shopify error rolls back the transaction so the current refresh token remains available for retry. A terminal `401`/`invalid_request` marks the connection `reauth_required`.
- Store reads are scoped to the active organization; connection/disconnect actions require owner/admin membership.
- Never commit `.env.local`, database credentials, Better Auth secrets, Resend keys, Shopify app secrets or token-encryption keys.

## ZIP overlay contents

Only new Phase 8 source/configuration/documentation files are included. Existing `.env.local`, Node modules, `.next`, `.turbo`, Git metadata, prior Shopify routes, page data and Windows compatibility scripts are not included or overwritten.
