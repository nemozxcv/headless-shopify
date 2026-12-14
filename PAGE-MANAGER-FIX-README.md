# Shopify Visual OS — Page Manager Route Fix

This is a small overlay ZIP for the existing monorepo. Extract directly into:

`C:\Users\n3mov\Videos\puck-main`

The archive paths begin with `apps/`. Do not extract into a nested `puck-main` folder.

## Adds / refreshes
- `apps/demo/app/pages/page.tsx` — static Next.js `/pages` route
- `apps/demo/app/pages/PagesClient.tsx` — page list, create, search, rename, duplicate, delete
- `apps/demo/app/pages/pages.module.css` — Page Manager styling
- `apps/demo/app/api/pages/route.ts` — list and create endpoints
- `apps/demo/app/api/pages/[pageId]/route.ts` — read, save, rename/status, delete endpoints
- `apps/demo/lib/page-store.ts` — local development JSON page store

The static `/pages` route should take precedence over the existing `[...puckPath]` catch-all route. Restart the Next.js dev server after extraction so Next can register the new route.

## Run on port 3001 (leave port 3000 untouched)

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
$env:PORT=3001
pnpm --filter demo exec tsc --noEmit
pnpm dev
```

Open `http://localhost:3001/pages`. The initial list can be empty until a page is created or an editor draft is autosaved to the local page store. Create a page with the form to test the workflow.

## Storage note
Page JSON files are stored under `apps/demo/.data/pages` for local development only. This is not production database persistence or a production publishing system. Keep `.data/` ignored by Git. Do not add `.env.local` or private tokens to this ZIP or Git.
