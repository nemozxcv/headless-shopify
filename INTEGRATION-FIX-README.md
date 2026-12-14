# Shopify Visual OS — Phase Integration Fix

This overlay fixes two integration issues reported after installing the previous phases.

## Fixes

1. `apps/demo/config/index.tsx` exports `legacyComponentKey` again. This preserves the previous Puck localStorage draft signature (excluding the newly added `Container` component) so `lib/use-demo-data.ts` can migrate old drafts.
2. `apps/demo/components/design-system/design-system.module.css` is added at the import location used by `DesignSystemClient.tsx`. The previous ZIP included this stylesheet under `app/design-system/`, but the component imports it from its own directory.

## Installation

Extract this ZIP directly into:

`C:\Users\n3mov\Videos\puck-main`

Allow the existing `apps` folder to merge. Do not delete `.env.local`, `.data`, `node_modules`, or the Windows compatibility scripts.

## Verify

PowerShell:

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
pnpm --filter demo exec tsc --noEmit
```

If the existing Next.js server is running on port 3001, refresh the browser. If it is stopped, start it with:

```powershell
$env:PORT=3001
pnpm dev
```

Routes to check:

- `http://localhost:3001/edit`
- `http://localhost:3001/design-system`

This patch does not change Shopify API credentials or server port configuration.
