# Shopify Visual OS — Phase 7: Publishing Engine

This ZIP is an overlay for the existing project root:

`C:\Users\n3mov\Videos\puck-main`

Extract the archive directly into that folder. ZIP paths begin with `apps/`; do not extract into another nested `puck-main` directory.

## Included functionality

- Draft autosaves continue through the existing `/api/pages/[pageId]` endpoint.
- Publishing creates a revision checkpoint and stores an immutable `publishedData` snapshot.
- Editing a published page preserves the last published snapshot while a new draft is being edited.
- Publishing changes replaces the live snapshot; unpublishing removes the live snapshot.
- Dynamic storefront page rendering loads the published snapshot at `/{slug}` and uses its published SEO metadata.
- Draft preview links are random, snapshot-based tokens and expire after seven days.
- Version history supports manual checkpoints, a lightweight two-version comparison, and restore. Checkpoints are also created before publish, unpublish, and restore.
- SEO settings support meta title/description, canonical URL, Open Graph fields, and `noIndex`.
- Page Manager includes Preview, Publish/Publish changes, Unpublish, Version History, and SEO actions.
- Editor toolbar includes Preview, History, and SEO shortcuts.

## Local storage

Development data is stored under the Next.js app working directory:

- `.data/pages/` — page records and current drafts
- `.data/revisions/<pageId>/` — saved revision snapshots
- `.data/previews/` — temporary preview snapshots

Keep `.data/` ignored by Git. Do not commit local page data or secrets.

## Important production limitation

This milestone uses the repository's existing local JSON file store. The publishing APIs, revision APIs, SEO settings API, and preview-token creation API return `503` in `NODE_ENV=production` until a durable, authenticated database repository is configured. The dynamic renderer can read published snapshots from the file store, but local filesystem storage is not a production-safe multi-instance or serverless persistence layer.

Before deploying publicly, replace the file store with a durable database adapter, add workspace/store authorization, and persist preview-token records in that database. This ZIP establishes the publishing/rendering flow; it does not claim a production database or multi-tenant publishing system.

## Run on Windows / port 3001

If the existing Shopify Visual OS dev server is running, stop it with `Ctrl+C` in its terminal before restarting. Leave the other application on port 3000 untouched.

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
pnpm --filter demo exec tsc --noEmit
$env:PORT=3001
pnpm dev
```

Expected Node version: `v26.13.1`.

Open:

- Editor: `http://localhost:3001/edit`
- Page Manager: `http://localhost:3001/pages`
- Global Design System: `http://localhost:3001/design-system`

## Recommended consolidated checks

1. Open an existing page in `/edit`, make a change, and wait for the Saved indicator.
2. Use Preview in the editor. The new tab should open at `/preview/<token>` and show a fixed draft snapshot.
3. Open History, create a named checkpoint, compare two versions, then restore one.
4. Configure SEO settings. The page should show draft changes if a published snapshot exists.
5. Publish the page. Its public path `/{slug}` should render the published snapshot and published SEO metadata.
6. Edit the page again. The public URL should continue serving the old published snapshot until the draft is published.
7. Unpublish the page. The public URL should no longer serve that stored page.

No dependencies are added by this phase. Existing Shopify integration, editor widgets, responsive controls, Global Design System, Windows compatibility scripts, and `.env.local` are not included or replaced by this ZIP.
