# Phase 8 database schema

The canonical schema is `../lib/db/schema.ts`.

For local development after setting `DATABASE_URL` and installing Phase 8 dependencies, run `pnpm db:push` from the `apps/demo` workspace package. This applies the current schema directly and is intended only for development databases.

For production, use `pnpm db:generate` to generate migration files, review them, and apply them with `pnpm db:migrate`. Back up production data before applying schema changes.


The `shop_connection` table stores encrypted expiring Shopify offline access/refresh token pairs. Keep the access and refresh token values, IVs, authentication tags, and expiry timestamps in sync using the app's server-only connection helper. Do not write token fields directly from client code.
