# Shopify Visual OS — TypeScript Integration Fixes

This is a source-overlay patch for the TypeScript errors reported after merging the editor, widget inspector, and advanced design system phases.

## Files included

- `apps/demo/lib/use-demo-data.ts` — accepts optional server-provided `savedData` and uses it as the fallback after a browser draft.
- `apps/demo/components/editor/WidgetLibrary.tsx` — explicitly types the widget category-count dictionary as `Record<string, number>`.
- `apps/demo/config/components/Layout/index.tsx` — types custom color fields as `CustomField<string | undefined>`, matching optional component properties.

## Extract into

`C:\Users\n3mov\Videos\puck-main`

The ZIP paths are relative to the project root. It does not contain a nested project folder, dependencies, build output, `.env` files, or Shopify secrets.

## Verify

Stop only the current Shopify Visual OS server if you need to restart it. Leave the other app on port 3000 untouched.

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
pnpm --filter demo exec tsc --noEmit
```

If TypeScript passes and the old dev server is still running on port 3001, open `http://localhost:3001/edit` without starting another dev server. If a restart is required, stop the existing Shopify Visual OS process first, then:

```powershell
$env:PORT=3001
pnpm dev
```
