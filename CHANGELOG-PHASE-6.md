# Phase 6 changelog

## Advanced Widget Ecosystem

- Added reusable layout, content, marketing, Shopify product, collection, and theme widgets.
- Registered the new widgets in both client and server Puck configurations and added matching TypeScript component props.
- Expanded custom Widget Library metadata and categories.
- Added a standalone Icon widget using the existing curated Lucide icon picker/renderer.
- Extended Product Grid manual items with Shopify variant IDs and product URL fallbacks.
- Updated the Shopify product-list API to return the first available variant ID for live product cards.
- Connected Product Grid and Product Card calls to the existing Storefront Cart API client; unavailable or unconfigured actions are disabled or link to product details instead of displaying inert Add to Cart buttons.
- Preserved the shared design system, responsive helpers, Page Manager, Shopify server helper, and Windows-compatible lifecycle scripts.
