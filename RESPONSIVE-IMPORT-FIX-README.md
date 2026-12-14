# Shopify Visual OS — Responsive Import Fix

The responsive helper exists at `apps/demo/lib/responsive.ts`, but this repository's tsconfig does not define an `@/lib/*` alias. This overlay fixes every affected import using correct relative paths and includes the helper file itself.

## Extract location
Extract directly into `C:\Users\n3mov\Videos\puck-main`. Do not create another nested project folder.

## Verify
```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
pnpm --filter demo exec tsc --noEmit
```

No `.env.local`, secrets, node_modules, or build output are included. The existing running server on port 3001 need not be started again; refresh after successful compilation.
