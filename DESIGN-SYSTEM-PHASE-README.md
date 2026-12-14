# Shopify Visual OS — Advanced Design System Phase

This archive is an overlay for the existing project root:

`C:\Users\n3mov\Videos\puck-main`

## Included changes

- Extends the shared `withLayout` component wrapper so all components using it receive one consistent design configuration.
- Adds reusable native color controls (color swatch plus editable CSS color value).
- Adds responsive design fields for desktop/base, tablet, and mobile styling.
- Adds individual margin and padding edges, dimensions, flex controls, grid controls, background gradients/images/overlays, border controls, typography, shadows, filters, position, and hover states.
- Generates scoped CSS rules on each component wrapper and applies tablet (`max-width: 1024px`) and mobile (`max-width: 767px`) overrides without replacing inherited desktop values.
- Adds a viewport context note to the properties inspector when the Style tab is active.

## Extraction

Extract the ZIP directly into the existing project root. The archive paths begin with `apps/` and do not contain another `puck-main` directory.

## Validation

The changed TSX files passed TypeScript transpilation/syntax validation in the packaging environment. A full monorepo type-check, production build, and browser interaction test must be run in the existing Windows development environment.

From PowerShell:

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
pnpm --filter demo exec tsc --noEmit
```

The expected Node version is `v26.13.1`. To run the development server on port 3001 while keeping port 3000 for another application:

```powershell
$env:PORT=3001
pnpm dev
```

Do not start a second Next.js dev server while one is already running. Open the existing server at `http://localhost:3001/edit`.

## Notes

- Existing Puck configuration and the existing `withLayout` architecture are preserved and extended.
- Shopify API routes, credentials, the Page Manager, and Windows package lifecycle patches are not replaced by this overlay.
- Image background values are restricted to HTTP(S) URLs. CSS values reject unsafe delimiter characters and script-like constructs; this is not a substitute for a production CSS policy if arbitrary untrusted users are later allowed to edit styles.
- Global design tokens and a reusable site-wide theme manager are not included in this phase; this phase implements per-element design properties and responsive overrides.
