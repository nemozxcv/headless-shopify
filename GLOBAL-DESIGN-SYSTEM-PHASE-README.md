# Shopify Visual OS — Phase 4: Global Design System

This ZIP is an overlay for the existing project root:

`C:\Users\n3mov\Videos\puck-main`

The archive paths begin with `apps/`. Extract directly into the project root; do not create another nested `puck-main` folder.

## Included functionality

- Dedicated `/design-system` workspace reachable from the editor toolbar.
- Editable brand identity, semantic color palette, typography settings, primary/secondary button presets, and spacing/radius/shadow/container tokens.
- Live local preview of the global tokens while editing.
- Save, reset-to-defaults, JSON export and JSON import.
- Server-side local JSON persistence at `apps/demo/.data/design-system.json`.
- Global CSS custom properties emitted by the root application layout so they are available to editor and storefront rendering contexts.
- Reusable utility classes: `.vos-theme-heading`, `.vos-theme-body`, `.vos-theme-mono`, `.vos-button`, `.vos-button--primary`, and `.vos-button--secondary`.
- Global color token selector in the shared Layout design color controls. A component can reference tokens such as `var(--vos-color-primary)` and font tokens such as `var(--vos-font-heading)`.
- Editor toolbar shortcut to `/design-system`.

## Global token names

Colors: `--vos-color-primary`, `--vos-color-primary-hover`, `--vos-color-secondary`, `--vos-color-accent`, `--vos-color-text`, `--vos-color-text-muted`, `--vos-color-background`, `--vos-color-surface`, `--vos-color-border`, `--vos-color-success`, `--vos-color-warning`, `--vos-color-danger`.

Fonts: `--vos-font-heading`, `--vos-font-body`, `--vos-font-mono`, `--vos-font-size-base`, `--vos-body-line-height`, `--vos-heading-weight`, `--vos-body-weight`, `--vos-letter-spacing`.

Buttons: `--vos-button-primary-bg`, `--vos-button-primary-text`, `--vos-button-primary-border`, `--vos-button-primary-radius`, `--vos-button-primary-padding-x`, `--vos-button-primary-padding-y`, plus the corresponding `--vos-button-secondary-*` variables.

Spacing: `--vos-space-xs`, `--vos-space-sm`, `--vos-space-md`, `--vos-space-lg`, `--vos-space-xl`, `--vos-space-2xl`.

Radii: `--vos-radius-sm`, `--vos-radius-md`, `--vos-radius-lg`, `--vos-radius-full`.

Shadows: `--vos-shadow-sm`, `--vos-shadow-md`, `--vos-shadow-lg`. Container: `--vos-container-width`.

## Persistence and deployment notes

This milestone uses the same local-development file-backed pattern as the current Page Manager. The API deliberately returns HTTP 503 outside `NODE_ENV=development`. The JSON file is stored below the existing `apps/demo/.data/` directory, which should already be ignored by Git. This is a local single-project settings store, not a production multi-user database.

Typography values accept CSS font stacks. Selecting a font family does not automatically download or host that font. Add a licensed local font or a trusted font-loading integration before relying on non-system fonts in production.

The global design system defines shared tokens and utility classes. Existing components only consume a token when their field value references the token (for example, `var(--vos-color-primary)`) or their markup uses one of the provided `.vos-*` utility classes. This avoids unexpectedly changing every existing component's styling.

## Files included

- `apps/demo/lib/design-system.ts`
- `apps/demo/lib/design-system-store.ts`
- `apps/demo/app/api/design-system/route.ts`
- `apps/demo/app/design-system/page.tsx`
- `apps/demo/app/design-system/design-system.module.css`
- `apps/demo/components/design-system/DesignSystemClient.tsx`
- `apps/demo/app/layout.tsx`
- `apps/demo/app/[...puckPath]/client.tsx`
- `apps/demo/config/components/Layout/index.tsx`

## Installation and checks (Windows PowerShell)

1. Stop the current dev server with `Ctrl+C`.
2. Extract this ZIP directly into `C:\Users\n3mov\Videos\puck-main` and allow the listed files to be replaced.
3. Preserve the existing `.env.local`, Windows compatibility scripts, package-script patches, Page Manager files and Shopify API routes.
4. Run:

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
pnpm --filter demo exec tsc --noEmit
$env:PORT=3001
pnpm dev
```

Do not start a second Next.js dev server while one is already running. Keep your other application on port 3000; Visual OS should use port 3001.

Open:

- Editor: `http://localhost:3001/edit`
- Global Design System: `http://localhost:3001/design-system`
- Page Manager: `http://localhost:3001/pages`

## Validation performed for this archive

- ZIP integrity and overlay paths checked.
- TS/TSX syntax transpilation checked for all included TypeScript and TSX files.
- Global design token normalization and CSS-variable generation smoke-tested.
- Full Windows monorepo type-check, production build, and browser testing must still be run on the user's local machine. This environment does not contain the live `C:\Users\n3mov\Videos\puck-main` checkout.
