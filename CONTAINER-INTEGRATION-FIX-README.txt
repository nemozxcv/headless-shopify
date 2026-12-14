SHOPIFY VISUAL OS — CONTAINER INTEGRATION FIX

Extract this ZIP directly into:
C:\Users\n3mov\Videos\puck-main

This overlay restores the Container widget files and registers Container in the TypeScript component map. It also retains the legacyComponentKey export used for migration of existing browser drafts.

Files:
- apps/demo/config/blocks/Container/index.tsx
- apps/demo/config/blocks/Container/styles.module.css
- apps/demo/config/types.ts
- apps/demo/config/index.tsx

After extraction, run in PowerShell:
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
pnpm --filter demo exec tsc --noEmit

Do not start another dev server if Shopify Visual OS is already running on port 3001. Refresh http://localhost:3001/edit after compilation succeeds.
