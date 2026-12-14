# Shopify Visual OS — Columns Type Export Fix

## Fix

The Phase 6 `config/types.ts` imports `ColumnsProps` from `./blocks/Columns`, but the Columns module declared the type locally without exporting it. This overlay exports `ColumnsProps` and otherwise preserves the existing component implementation.

## Install

Extract this ZIP directly into:
`C:\Users\n3mov\Videos\puck-main`

The archive contains the path `apps/demo/config/blocks/Columns/index.tsx`. Allow it to replace the existing file.

## Verify

Run in PowerShell:

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
pnpm --filter demo exec tsc --noEmit
```

Do not start a second development server if Shopify Visual OS is already running on port 3001.
