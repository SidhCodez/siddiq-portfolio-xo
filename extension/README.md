# Siddiq Links — browser extension

A small Chrome/Edge extension that pushes links straight into your portfolio's Links section through the authenticated ingestion API. The admin panel and manual batch import are unchanged.

- **Popup:** save the current page with an optional markdown note into any existing collection (defaults to `Inbox`).
- **Bookmark folders:** bookmarks saved inside a chosen folder sync automatically. A sub-folder becomes the collection (e.g. `Portfolio → Inbox`, `Portfolio/UI-UX-Design → UI-UX-Design`); everything outside the folder stays private and untouched.
- **Options page:** portfolio URL, bearer token, default collection, sync folder, and a "Test connection" check.

## 1. Configure the server

The backend already ships these routes and env vars (see `.env.example`):

| Env var | Purpose |
| --- | --- |
| `LINK_INGEST_TOKEN` | Bearer token(s), comma-separated for rotation. Generate with `openssl rand -hex 32`. |
| `ALLOWED_EXTENSION_ORIGINS` | Comma-separated extension origins allowed by CORS, e.g. `chrome-extension://<id>`. |

Endpoints: `POST /api/links/ingest`, `GET /api/links/collections`, `DELETE /api/links/ingest?id=<linkId>`.

If `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` are configured, saves go to the live Redis cache and `/links` updates immediately with no rebuild. Without Redis in production, saves commit `content/links.json` through GitHub (one commit/rebuild per save). Local dev writes the file directly.

## 2. Load the extension

The manifest pins a public key, so the extension ID stays the same on every device (`chrome-extension://aehmkiaglmeapmebnjfeiobdgjkfdioc`). Use the same portfolio URL and `LINK_INGEST_TOKEN` value on all devices.

1. Open `chrome://extensions` (or `edge://extensions`) and enable **Developer mode**.
2. Click **Load unpacked** and choose this `extension/` folder.
3. Open the extension's **Settings** (gear in the popup, or "Extension options").
4. Confirm the shown `chrome-extension://…` origin is in `ALLOWED_EXTENSION_ORIGINS` on the server (already `chrome-extension://aehmkiaglmeapmebnjfeiobdgjkfdioc`; update the deployment env and redeploy if needed).
5. Paste the portfolio URL and the `LINK_INGEST_TOKEN` value, pick a default collection and sync folder, then hit **Test connection**.

Create a `Portfolio` folder in your bookmarks bar, bookmark anything into it (or a sub-folder), and the badge shows `✓` on success or `!` on failure. The popup footer shows the last auto-saved bookmark.

## Notes

- Auto-sync fires on `chrome.bookmarks.onCreated`. Bookmarks moved between folders afterwards are not re-synced, and a large browser sync/import can produce many saves (the server rate-limits at 30 requests/minute per IP; failures are recorded in the popup footer).
- Duplicate URLs are detected server-side across all collections; re-saving returns the existing link instead of creating another.
- The UI uses the portfolio's Cabinet Grotesk / DM Mono fonts and saffron-on-charcoal palette.
