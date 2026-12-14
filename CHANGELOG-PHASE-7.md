# Changelog — Phase 7: Publishing Engine

## Added
- File-backed revision history with manual checkpoints and automatic pre-publish/pre-unpublish/pre-restore snapshots.
- Version detail and restore APIs.
- Publish/unpublish API with separate published content and SEO snapshots.
- Seven-day, random-token draft preview snapshots and preview route.
- SEO settings API and editor screen.
- Dynamic public page rendering from the last published snapshot.
- Published metadata: title, description, canonical URL, Open Graph and robots noindex.
- Page Manager actions for preview, publishing, unpublishing, history and SEO.
- Editor toolbar shortcuts for preview, history and SEO.

## Changed
- Page storage preserves existing drafts and published snapshots independently.
- Page list API returns lightweight summaries rather than sending all page content and published data to the client.
- Editing a published page keeps the last published page live until new changes are published.

## Notes
- Local JSON persistence remains development-only. Publishing and page-management APIs are disabled in production until a durable authorized repository is connected.
