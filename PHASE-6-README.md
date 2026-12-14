# Shopify Visual OS — Phase 6: Advanced Widget Ecosystem

This archive is a direct-extract overlay for the existing Shopify Visual OS monorepo.

## Target project root

```text
C:\Users\n3mov\Videos\puck-main
```

Extract the ZIP directly into that folder. The archive starts with `apps/`, `packages/`, and `scripts/`; it does not contain an extra `puck-main` wrapper directory.

## Included widget categories

### Layout
- Container (nested Puck Slot content)
- Flex
- Grid
- Columns
- Spacer
- Divider

### Basic and content
- Heading
- Text and Rich Text
- Image
- Video
- Button
- Icon
- Icon Box
- Existing Hero, Card, CTA, Feature Grid, Feature Split, Bento, Steps, Logos and Stats components

### Marketing and social proof
- FAQ
- Accordion
- Tabs
- Countdown
- Testimonial
- Testimonials Carousel

### Shopify products
- Product Card
- Product Grid
- Product Carousel
- Product Gallery
- Variant Selector
- Add to Cart

### Collections
- Collection Grid
- Collection Banner
- Collection Products
- Collection Filters
- Collection Sorting

### Theme
- Header
- Footer
- Mega Menu
- Announcement Bar
- Cart Icon
- Cart Drawer

All registered widgets use the existing Puck configuration, shared layout/design wrapper and the existing responsive data model where supported. Both client and server Puck configurations register the same component set.

## Shopify commerce notes

- Product data is read through the server-side Storefront API helper and the configured server environment.
- The product-list API now returns the first available variant ID (from up to 20 queried variants) so live Product Grid cards can add a real variant to the cart.
- Product Card supports an explicit variant ID, a product handle (to load the first available variant), or a product URL fallback.
- Manual Product Grid entries support a Shopify variant GID and/or a product URL. An entry without either is deliberately disabled instead of pretending to add an item.
- Add to Cart uses the Storefront Cart API route. The Cart Drawer widget must also be present on the page for the open-cart event to display the drawer.
- The cart ID is stored in browser localStorage. It is an opaque cart identifier, not a Shopify private token.
- Collection filtering currently searches and filters the products loaded on the current cursor page. Sorting and cursor pagination use the server-side collection query.

The actual Shopify cart flow must be tested against the connected development store. This archive was not run against the user's Windows machine or live store during packaging.

## Windows compatibility

The archive retains the Node.js filesystem helpers used by the existing Windows package lifecycle scripts:
- `packages/core/scripts/cross-platform.mjs`
- `scripts/cross-platform.mjs`

It also includes the helper patch scripts for future maintenance. Do not restore the original Unix-only `cp` and `rm` lifecycle commands.

## Environment and secrets

Keep your existing `apps/demo/.env.local` unchanged. This archive does not include `.env`, `.env.local`, Shopify private tokens, `node_modules`, `.next`, `.turbo`, `.git`, or local `.data` storage.

The Shopify server-side environment expected by the existing API is:

```dotenv
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_STOREFRONT_PRIVATE_TOKEN=your-private-storefront-token
```

Never expose the private token to browser-side code or commit it to Git.

## Install and run

1. Stop the currently running Shopify Visual OS dev server with `Ctrl+C` if you are replacing files while it is running.
2. Extract the ZIP directly into `C:\Users\n3mov\Videos\puck-main`.
3. Open PowerShell and run:

```powershell
cd C:\Users\n3mov\Videos\puck-main
fnm use 26
node -v
pnpm --filter demo exec tsc --noEmit
```

Expected Node version: `v26.13.1`.

After the TypeScript check passes, start the app on port 3001 (port 3000 is reserved for another project):

```powershell
$env:PORT=3001
pnpm dev
```

Do not start a second dev server if Shopify Visual OS is already running. Open:
- http://localhost:3001/edit
- http://localhost:3001/pages
- http://localhost:3001/design-system

## Validation performed during packaging

- TypeScript/TSX transpile syntax pass for all app TS/TSX files.
- Relative import target check.
- Client/server Puck component registration parity check.
- Widget-library metadata coverage check.
- ZIP structure and secret/artifact exclusion check.

A full Windows TypeScript semantic check, production build, browser interaction test, and live Shopify cart test still need to be run in the user's local project.
