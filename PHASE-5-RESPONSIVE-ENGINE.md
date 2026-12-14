# Shopify Visual OS — Phase 5: Responsive Editing Engine

This archive is an overlay for the existing project root:

`C:\Users\n3mov\Videos\puck-main`

Extract the ZIP directly into that folder. The archive paths begin with `apps/`; do not extract into a second `puck-main` directory.

## Included capabilities

- Desktop, tablet, and mobile viewport presets in the editor toolbar.
- A custom viewport-width field (320–1920 px).
- Responsive breakpoint status in the Properties Inspector.
- Per-device visibility controls.
- Tablet and mobile style overrides with inherited values.
- Shared responsive design fields for dimensions, margin, padding, layout, typography, colors, backgrounds, borders, shadows, and positioning.
- Responsive internal layout rules for Container, Grid, Flex, and Shopify Product Grid.
- Responsive layout wrappers applied consistently in client and server component configurations.
- Backward compatibility with the older `design.tablet` and `design.mobile` values.

## Breakpoints and inheritance

- Desktop: 1025 px and wider.
- Tablet: 768–1024 px.
- Mobile: 767 px and narrower.

Desktop is the base style. Tablet values override the base at widths up to 1024 px. Mobile values override tablet at widths up to 767 px. An unset value inherits from the larger breakpoint. For example, a tablet gap continues to apply on mobile until a mobile-specific gap is set.

The toolbar presets are 1440 px (desktop), 1024 px (tablet), and 390 px (mobile). The custom width control accepts 320–1920 px.

## Files in this overlay

- `apps/demo/lib/responsive.ts` — breakpoint helpers and safe responsive layout rule generation.
- `apps/demo/config/components/Layout/index.tsx` — shared responsive fields, visibility and wrapper styling.
- `apps/demo/config/index.tsx` — client component registration with shared responsive wrappers.
- `apps/demo/config/server.tsx` — matching server component registration.
- `apps/demo/config/blocks/Grid/index.tsx` — responsive Grid child layout.
- `apps/demo/config/blocks/Flex/index.tsx` — responsive Flex child layout.
- `apps/demo/config/blocks/Container/index.tsx` — responsive Container child layout.
- `apps/demo/config/shopify/components/ProductGrid/ProductGridView.tsx` — responsive Shopify product grid layout.
- `apps/demo/components/editor/PropertiesInspector.tsx` — responsive inspector summary and tab grouping.
- `apps/demo/components/editor/editor-panels.module.css` — responsive inspector presentation.
- `apps/demo/app/[...puckPath]/client.tsx` — viewport presets and custom viewport width control.
- `apps/demo/app/[...puckPath]/client.module.css` — viewport control styling.

## Preserved project configuration

This overlay does not modify package manifests, lockfiles, environment files, credentials, or Windows lifecycle scripts. It does not change the selected development port.

## Local verification

From PowerShell:

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
pnpm --filter demo exec tsc --noEmit
```

For the next development server start, keep port 3000 for the other application:

```powershell
$env:PORT=3001
pnpm dev
```

If Shopify Visual OS is already running on port 3001, do not start a second `pnpm dev` process. Open `http://localhost:3001/edit` instead.

## Validation performed for this archive

- TypeScript/TSX syntax transpilation passed for all changed TS/TSX source files.
- Responsive helper checks passed for desktop/tablet/mobile breakpoint selection, width clamping, override counting, and responsive Grid/Product Grid CSS rule generation.
- ZIP structure and archive integrity were checked.

A full project TypeScript check, production build, and browser interaction test have not been run against the user's Windows installation. Perform those during the planned consolidated testing round.
