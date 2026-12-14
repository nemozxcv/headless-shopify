# Shopify Visual OS — Responsive Slot Type Fix

## Purpose

This overlay fixes the Puck 0.24.x distinction between slot data and its render-time component, and adds the shared responsive/layout fields to Product Grid.

## Files replaced

- `apps/demo/config/blocks/Container/index.tsx`
- `apps/demo/config/blocks/Flex/index.tsx`
- `apps/demo/config/blocks/Grid/index.tsx`
- `apps/demo/config/shopify/components/ProductGrid/index.tsx`

## Technical changes

- `Slot` remains the stored slot data type in the component props schema.
- `SlotComponent` is used for the render-time component passed to the widget renderer. This is the type Puck supplies to a component's `render()` function.
- Grid now uses the documented `as="div"` slot API instead of an untyped custom component.
- Product Grid now uses the existing `WithLayout` / `withLayout` integration, which provides the responsive settings field and shared layout/design settings.

## Installation

Extract this ZIP directly into:

`C:\Users\n3mov\Videos\puck-main`

Allow the four files to merge/replace. No dependencies or environment files are changed.

## Verify in PowerShell

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
pnpm --filter demo exec tsc --noEmit
```

If a Shopify Visual OS dev server is already running on port 3001, do not start a second instance. Refresh `http://localhost:3001/edit`. To restart, stop the existing process first, then run:

```powershell
$env:PORT=3001
pnpm dev
```
