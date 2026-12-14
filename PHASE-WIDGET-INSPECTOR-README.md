# Shopify Visual OS — Widget Library & Inspector Phase

This is an overlay ZIP for the existing project root:

`C:\Users\n3mov\Videos\puck-main`

## Included changes

- Replaces the generic Puck component drawer with a searchable, categorized draggable widget library.
- Adds widget descriptions, icons, category filters, permission-aware drag states, and empty search feedback.
- Replaces the default fields wrapper with a custom properties inspector.
- Groups available component fields into Content, Data, Layout, Style, and Advanced tabs.
- Adds inspector field search and selected-component context.
- Uses Puck's existing `Drawer.Item`, `fields` override, component registry, selection state, and field nodes. No new packages are required.

## Files in this archive

- `apps/demo/app/[...puckPath]/client.tsx` (complete replacement)
- `apps/demo/components/editor/WidgetLibrary.tsx` (new)
- `apps/demo/components/editor/PropertiesInspector.tsx` (new)
- `apps/demo/components/editor/editor-panels.module.css` (new)

## Installation

Extract the ZIP directly into:

`C:\Users\n3mov\Videos\puck-main`

Allow folders to merge and replace the one existing `client.tsx` file. Do not extract into a second `puck-main` folder.

No `.env.local`, Shopify token, `node_modules`, `.next`, or `.turbo` files are included.

## Start the existing app

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
$env:PORT=3001
pnpm dev
```

Open `http://localhost:3001/edit`.

## Notes

- Existing Puck drag-and-drop is retained; the drawer items remain real Puck draggable items.
- The inspector renders the active component's actual Puck field nodes, grouped by field name. Changes continue to use Puck's normal field update pipeline.
- The current registered widget set is presented in the library; this phase does not claim to add new Shopify commerce APIs or production publishing.
- Full local type/build/browser testing must be run in the user's Windows workspace. This environment only ran TypeScript TSX syntax transpilation and source-path checks.
