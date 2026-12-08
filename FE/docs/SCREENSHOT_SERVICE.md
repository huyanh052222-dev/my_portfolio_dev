# DevAtlas Automatic Website Screenshot Service

Local development-only Node.js + Playwright Chromium service that captures 16:9 (`1440×810`, JPEG quality `82`) website previews for DevAtlas productions and repositories, storing metadata in `src/config/projectScreenshots.json`.

## Architecture

- **`server/screenshotService.mjs`** — Reusable Playwright capture engine, SSRF URL/DNS/redirect validator, and atomic metadata store helpers.
- **`server/screenshotServer.mjs`** — Local dev-only HTTP server bound strictly to `127.0.0.1:4174` with `X-DevAtlas-Token` authentication.
- **`scripts/capture-screenshots.mjs`** — CLI script for batch or single-URL screenshot capture (reads `src/config/productions.js` if present and `src/config/projectScreenshots.json`).
- **`src/config/projectScreenshots.json`** — Metadata store keyed by lowercase `production/<id>` or `owner/repo` (`^[a-z0-9][a-z0-9._/-]*$`).
- **`public/screenshots/*`** — Captured 16:9 optimized JPEG previews (e.g. `production-<id>.jpg`, `<repo>.jpg`) and any uploaded manual covers.
- **`vite.config.js`** — Proxies `/api/screenshots/*` to `http://127.0.0.1:4174` **only** when `command === 'serve'` (never in production builds).

## Key & Filename Conventions

- **Production keys**: `production/<id>` -> default image `/screenshots/production-<id>.jpg`
- **Legacy repository keys**: `owner/repo` -> default image `/screenshots/<repo>.jpg`

## Browser Resolution & Fallback

`launchChromiumBrowser()` in `server/screenshotService.mjs` resolves Chromium in this order:
1. `PLAYWRIGHT_EXECUTABLE_PATH` environment variable (if set).
2. Playwright's bundled Chromium (`chromium.launch({ headless: true })`).
3. Auto-fallback to system Google Chrome / Chromium (including `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` on macOS) if Playwright's browser binary is not downloaded.

## Running Locally

### 1. Start the dev-only screenshot HTTP server

```bash
npm run screenshot:server
```

Optional environment variables:
- `SCREENSHOT_PORT` (default: `4174`)
- `DEVATLAS_SCREENSHOT_TOKEN` (default: `devatlas-local-dev-token`)
- `PLAYWRIGHT_EXECUTABLE_PATH` (optional custom Chromium/Chrome path)

### 2. Batch or single capture via CLI

Capture all productions in `src/config/productions.js` (with a `liveUrl` and no manual cover) and entries in `src/config/projectScreenshots.json`:

```bash
npm run screenshot:capture
```

Capture a single production or repository URL:

```bash
npm run screenshot:capture -- --key production/game-test --url https://game-test-wheat.vercel.app
```

(`--repo owner/repo` is also accepted as an alias for `--key`.) Add `--force` to override an entry whose `imageSource` is `"manual"`.

## Security Controls

1. **Dev-only binding & proxy**: `screenshotServer.mjs` binds strictly to `127.0.0.1` (loopback only), and `vite.config.js` only enables `/api/screenshots` proxy during `vite` dev server (`command === 'serve'`).
2. **Token authentication**: All `/api/screenshots/*` endpoints require `X-DevAtlas-Token` matching `DEVATLAS_SCREENSHOT_TOKEN` (compared with `crypto.timingSafeEqual`).
3. **SSRF protection**:
   - Allows only `http:` and `https:` URLs without embedded credentials.
   - Blocks `localhost`, `*.localhost`, `*.local`, `*.internal`, loopback (`127.0.0.0/8`, `::1`), private (`10/8`, `172.16/12`, `192.168/16`), link-local (`169.254/16`, `fe80::/10`), ULA (`fc00::/7`), CGNAT, multicast, and reserved ranges.
   - Performs `dns.lookup(..., { all: true })` prior to navigation and rejects if any resolved IP is private/reserved.
   - Intercepts all Playwright requests (`page.route`) and re-validates redirects/final URLs to prevent DNS-rebinding or open-redirect SSRF.
4. **Path traversal protection**: Keys (`^[a-z0-9][a-z0-9._/-]*$`) and filename slugs (`^[a-zA-Z0-9._-]+$`) reject `..` / `.` segments, and resolved paths are verified to stay strictly inside `public/screenshots/`.
5. **Manual cover protection**: Entries with `imageSource: "manual"` are never overwritten by automatic capture unless explicitly forced (`force: true`) or reset to automatic mode.

## HTTP API Reference

All endpoints require header `X-DevAtlas-Token`. Both `key` (preferred) and `repo` (backward-compatible alias) are accepted.

- `GET /api/screenshots/status` (optional `?key=production/<id>` or `?repo=owner/repo`)
- `POST /api/screenshots/capture` — Body: `{ key, liveUrl?, slug?, force? }`
- `POST /api/screenshots/manual` — Body: `{ key, coverImage?, dataUrl?, slug?, liveUrl?, resetToAutomatic? }`
