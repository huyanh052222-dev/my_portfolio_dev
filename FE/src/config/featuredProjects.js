/**
 * FEATURED PROJECTS — edit this file to change what the homepage highlights.
 *
 * This config is kept separate from GitHub API data. At read time the hook
 * (src/hooks/useFeaturedProjects.js) merges each entry onto its live repository
 * and screenshot metadata (src/config/projectScreenshots.json), so syncing with
 * GitHub never overwrites the text and links written here.
 *
 *  ADD      Append an object to FEATURED_PROJECTS (the repo must be public).
 *  REMOVE   Delete its object (or comment it out).
 *  REORDER  Change the `order` numbers (lowest first) or move the objects.
 *  LIMIT    Only 3 are ever shown. Extra entries are ignored (a dev warning appears).
 *
 * Fields (only `repo` is required):
 *  repo              GitHub repository name
 *  owner             defaults to DEFAULT_OWNER
 *  order             position among featured projects (number)
 *  title             overrides the repository name
 *  coverImage        optional manual cover path (/projects/...) or URL; sets
 *                    imageSource: 'manual' and overrides automatic screenshots.
 *                    (Alias: `cover` is also accepted.)
 *  imageSource       'manual' | 'automatic' (optional; inferred if coverImage is set)
 *  screenshotStatus  'pending' | 'processing' | 'completed' | 'failed' (optional)
 *  lastCapturedAt    ISO timestamp string (optional; usually from projectScreenshots.json)
 *  description       short custom text; overrides the GitHub description
 *  category          short label, e.g. "Web app"
 *  stack             array of technology tags
 *  liveUrl           demo link. Omit to use the repo's GitHub "homepage" field or
 *                    projectScreenshots.json, or set null to hide the Live demo button.
 *  githubUrl         defaults to the repository's html_url
 */
export const DEFAULT_OWNER = 'huyanh052222-dev';
export const MAX_FEATURED = 3;

export const FEATURED_PROJECTS = [
  {
    repo: 'game-test',
    order: 1,
    title: 'T-34-85 Tank Simulator',
    description:
      'A top-down tank game that runs in the browser, built with plain HTML, CSS and JavaScript.',
    category: 'Browser game',
    stack: ['JavaScript', 'HTML', 'CSS'],
  },
  {
    repo: '07-react-lesson',
    order: 2,
    title: 'User Manager',
    description:
      'CRUD interface over a REST API with server-side search and sorting, paged loading and a virtualized list.',
    category: 'Web app',
    stack: ['React', 'Vite', 'REST API'],
  },
  {
    repo: 'SNMY',
    order: 3,
    title: 'Firefly Heart',
    description:
      'An interactive canvas animation with a starfield, fireworks and a heart that pulses to music.',
    category: 'Creative coding',
    stack: ['JavaScript', 'Canvas', 'CSS'],
  },
];

/**
 * Returns validated entries: deduped by owner/repo, sorted by `order`, max 3.
 */
export function getFeaturedConfig(entries = FEATURED_PROJECTS) {
  const seen = new Set();
  const unique = [];
  entries.forEach((entry, index) => {
    if (!entry || typeof entry.repo !== 'string' || !entry.repo.trim()) return;
    const owner = entry.owner || DEFAULT_OWNER;
    const key = `${owner}/${entry.repo}`.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    unique.push({
      ...entry,
      owner,
      order: Number.isFinite(entry.order) ? entry.order : 1000 + index,
      _index: index,
    });
  });

  if (import.meta.env?.DEV && unique.length > MAX_FEATURED) {
    console.warn(
      `[featuredProjects] ${unique.length} entries configured; only ${MAX_FEATURED} are shown.`
    );
  }

  return unique
    .sort((a, b) => a.order - b.order || a._index - b._index)
    .slice(0, MAX_FEATURED);
}
