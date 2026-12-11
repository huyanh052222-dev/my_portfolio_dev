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
 *           automatic screenshots (`imageSource: 'manual'`). Leave
 *           `coverImage` unset to use automatic screenshots keyed by `production/<id>`
 *           in `src/config/projectScreenshots.json`.
 *
 * SCHEMA:
 *  id                unique URL-safe slug (e.g. 'game-test'); screenshot key is `production/<id>`
 *  name              product display name
 *  description       short summary of what the production does
 *  liveUrl           deployed production URL (or null if offline/archived)
 *  repos             array of GitHub repository identifiers (`'owner/repo'`, 1..n)
 *  role              your role on the project
 *  responsibilities  array of key responsibilities
 *  stack             array of core technologies
 *  status            'live' | 'maintenance' | 'archived'
 *  order             display order (ascending)
 *  featured          true to display in the Production section on the homepage
 *  coverImage        optional manual cover path/URL (overrides automatic screenshots)
 *  imageSource       optional 'manual' | 'automatic' (inferred if coverImage is set)
 *
 * OWNER_CONFIRM: roles below assume solo authorship (personal-account repos).
 * Verify against contributor history before publishing; adjust wording freely.
 */
export const PRODUCTIONS = [
  {
    id: 'Historia',
    name: 'T-34-85 Simulator Game',
    description:
      'Top-down World War II tank combat simulator in the browser — campaign, tutorial and sandbox battles with armor, ballistics and infantry mechanics, rendered on HTML Canvas in plain JavaScript.',
    liveUrl: 'https://game-test-wheat.vercel.app',
    repos: ['huyanh052222-dev/Historia'],
    role: 'Solo Developer',
    responsibilities: [
      'Built the real-time game loop, top-down rendering and input handling with plain JavaScript and Canvas',
      'Designed tank ballistics, armor and infantry mechanics across campaign, tutorial and sandbox modes',
      'Shipped bilingual EN/VI interfaces and deployed iterative releases to Vercel',
    ],
    stack: ['JavaScript', 'Canvas', 'HTML', 'CSS'],
    status: 'maintenance',
    order: 1,
    featured: true,
    coverImage: '/screenshots/production-game-test.jpg',
  },
  {
    id: '07-react-lesson',
    name: 'User Manager',
    description:
      'CRUD interface over a REST API with server-side search and sorting, paged loading and a virtualized list.',
    liveUrl: 'https://07-react-lesson.vercel.app',
    repos: ['huyanh052222-dev/07-react-lesson'],
    role: 'Solo Developer',
    responsibilities: [
      'Implemented create, edit and delete flows for user records against a REST API',
      'Wired server-side search and multi-key sorting (ID, name) with debounced requests',
      'Built incremental list loading with a virtualized rendering window for large datasets',
    ],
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
      'Interactive canvas tribute: a galaxy starfield, firefly swarm that writes calligraphy, multi-type fireworks and a heart that pulses to music through Web Audio frequency analysis.',
    liveUrl: 'https://snmy-two.vercel.app',
    repos: ['huyanh052222-dev/SNMY'],
    role: 'Solo Developer',
    responsibilities: [
      'Programmed a multi-layer Canvas particle system: starfield, shooting stars, nebulas and firefly flocking',
      'Synchronized animation to music with the Web Audio API analyser (beat-driven heart pulse)',
      'Built scroll-driven storytelling scenes, including heart-path-clipped fluid fill and interactive fireworks',
    ],
    stack: ['JavaScript', 'Canvas', 'Web Audio API', 'CSS'],
    status: 'live',
    order: 3,
    featured: true,
    coverImage: null,
  },
];
