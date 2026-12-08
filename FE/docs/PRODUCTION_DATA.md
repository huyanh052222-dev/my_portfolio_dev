# Production Data Architecture

DevAtlas separates **Production** (curated live products) from **Repositories** (live GitHub API data).

- **Production** entries live in `src/config/productions.js` and are loaded through the thin async service layer `src/services/productionService.js`.
- **Repositories** are fetched live from the GitHub API and are never auto-classified as productions.
- A production references its source repositories only by `"owner/repo"` strings in `repos`. Live repository metadata (such as stars or primary language) is resolved at read time in `src/hooks/useProductions.js` when already loaded, never duplicated into the production config.

## Schema (`src/config/productions.js`)

Each entry in `PRODUCTIONS` has the following shape:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique lowercase slug (e.g. `game-test`). Screenshot metadata key is `production/<id>`. |
| `name` | `string` | Yes | Product display name. |
| `description` | `string` | Yes | Short summary of what the product does. |
| `liveUrl` | `string \| null` | No | Deployed production URL. Omit or set `null` if unavailable. |
| `repos` | `string[]` | Yes | One or more `"owner/repo"` GitHub references. |
| `role` | `string` | No | Your role on the project. Omitted from UI while empty. |
| `responsibilities` | `string[]` | No | Key responsibilities. Omitted from UI while empty. |
| `stack` | `string[]` | No | Core technologies shown as mono tags. |
| `status` | `'live' \| 'maintenance' \| 'archived'` | Yes | Rendered as text + dot status indicator. |
| `order` | `number` | Yes | Ascending display order on the homepage. |
| `featured` | `boolean` | Yes | Only entries with `featured: true` appear in the Production section. |
| `coverImage` | `string \| null` | No | Optional manual cover path (`/projects/...`) or URL. |
| `imageSource` | `'manual' \| 'automatic'` | No | Inferred as `'manual'` if `coverImage` is set. |

### Preview Image Priority

For productions (`allowOpenGraph: false`), `resolveProjectImage` enforces:

1. **Manual cover** (`imageSource === 'manual'` and `coverImage` set via config or `ProjectImageManager`)
2. **Playwright screenshot** of `liveUrl` keyed by `production/<id>` in `src/config/projectScreenshots.json` (`screenshotStatus === 'completed'`)
3. **Neutral typographic fallback** (`ProjectCover`) — GitHub Open Graph images are never used for productions.

## How to Add, Remove, or Reorder

1. Open `src/config/productions.js`.
2. **Add**: Append an object to `PRODUCTIONS` with a unique `id`, `repos: ['owner/repo']`, `featured: true`, and `order`.
3. **Remove / Hide**: Delete the object or set `featured: false`.
4. **Reorder**: Change the `order` integers (lowest renders first, with the first item highlighted as the lead feature).
5. **Capture screenshot**: Run `npm run screenshot:capture` locally to capture 16:9 previews for every production with a `liveUrl` and no manual cover.

## Future Backend Migration (Spring Boot / Supabase)

UI components and hooks consume only `fetchProductions()` and `fetchProductionById()` from `src/services/productionService.js`. To move off the static config file later, replace the implementation of `productionService.js` with `fetch('/api/productions')` (Spring Boot) or `supabase.from('production').select('*, production_repository(*)')`.

### Suggested Relational Tables

```sql
CREATE TABLE production (
  id                TEXT PRIMARY KEY,
  name              TEXT NOT NULL,
  description       TEXT NOT NULL DEFAULT '',
  live_url          TEXT,
  role              TEXT NOT NULL DEFAULT '',
  responsibilities  TEXT[] NOT NULL DEFAULT '{}',
  stack             TEXT[] NOT NULL DEFAULT '{}',
  status            TEXT NOT NULL CHECK (status IN ('live', 'maintenance', 'archived')),
  display_order     INTEGER NOT NULL DEFAULT 1000,
  featured          BOOLEAN NOT NULL DEFAULT FALSE,
  cover_image       TEXT,
  image_source      TEXT CHECK (image_source IN ('manual', 'automatic')),
  screenshot_status TEXT CHECK (screenshot_status IN ('pending', 'processing', 'completed', 'failed')),
  last_captured_at  TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE production_repository (
  production_id     TEXT NOT NULL REFERENCES production(id) ON DELETE CASCADE,
  repo_full_name    TEXT NOT NULL,
  display_order     INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (production_id, repo_full_name)
);
```
