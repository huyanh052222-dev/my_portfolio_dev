/**
 * PRODUCTIONS — manually curated live products and showcase systems.
 *
 * This file is completely separate from GitHub repository sync. Repositories are
 * NEVER auto-classified as productions, and GitHub data is NEVER copied into
 * this config. Each production only references its source repositories by
 * `"owner/repo"` strings in `repos`.
 *
 * HOW TO MANAGE:
 *  ADD      Append a new object to `PRODUCTIONS` with a unique slug `id`.
 *  REMOVE   Delete the object (or set `featured: false` to hide it from the homepage).
 *  REORDER  Adjust `order` numbers (lowest number appears first).
 *  PREVIEW  Optional `coverImage` (local path under `/projects/` or URL) overrides
 *           automatic Playwright screenshots (`imageSource: 'manual'`). Leave
 *           `coverImage` unset to use automatic screenshots keyed by `production/<id>`
 *           in `src/config/projectScreenshots.json`.
 *
 * SCHEMA:
 *  id                unique URL-safe slug (e.g. 'game-test'); screenshot key is `production/<id>`
 *  name              product display name
 *  description       short summary of what the production does
 *  liveUrl           deployed production URL (or null if offline/archived)
 *  repos             array of GitHub repository identifiers (`'owner/repo'`, 1..n)
 *  role              your role on the project (leave '' until filled; omitted when empty)
 *  responsibilities  array of key responsibilities (leave [] until filled; omitted when empty)
 *  stack             array of core technologies
 *  status            'live' | 'maintenance' | 'archived'
 *  order             display order (ascending)
 *  featured          true to display in the Production section on the homepage
 *  coverImage        optional manual cover path/URL (overrides automatic screenshots)
 *  imageSource       optional 'manual' | 'automatic' (inferred if coverImage is set)
 */
export const PRODUCTIONS = [
  {
    id: 'game-test',
    name: 'Historia - Vietnam History Discovery',
    description:
      'A top-down tank game that runs in the browser, built with plain HTML, CSS and JavaScript.',
    liveUrl: 'https://game-test-wheat.vercel.app',
    repos: ['huyanh052222-dev/Historia'],
    // OWNER_TODO: fill in your role and key responsibilities (omitted from UI while empty)
    role: '',
    responsibilities: [],
    stack: ['JavaScript', 'HTML', 'CSS'],
    status: 'live',
    order: 1,
    featured: true,
    coverImage: null,
  },
  {
    id: '07-react-lesson',
    name: 'User Manager',
    description:
      'CRUD interface over a REST API with server-side search and sorting, paged loading and a virtualized list.',
    liveUrl: 'https://07-react-lesson.vercel.app',
    repos: ['huyanh052222-dev/07-react-lesson'],
    // OWNER_TODO: fill in your role and key responsibilities (omitted from UI while empty)
    role: '',
    responsibilities: [],
    stack: ['React', 'Vite', 'REST API'],
    status: 'live',
    order: 2,
    featured: true,
    coverImage: null,
  },
  {
    id: 'snmy',
    name: 'Firefly Heart',
    description:
      'An interactive canvas animation with a starfield, fireworks and a heart that pulses to music.',
    liveUrl: 'https://snmy-two.vercel.app',
    repos: ['huyanh052222-dev/SNMY'],
    // OWNER_TODO: fill in your role and key responsibilities (omitted from UI while empty)
    role: '',
    responsibilities: [],
    stack: ['JavaScript', 'Canvas', 'CSS'],
    status: 'live',
    order: 3,
    featured: true,
    coverImage: null,
  },
];
