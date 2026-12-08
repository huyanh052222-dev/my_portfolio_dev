import { PRODUCTIONS } from '../config/productions';

const VALID_STATUSES = new Set(['live', 'maintenance', 'archived']);

function normalizeProduction(entry, index) {
  if (!entry || typeof entry.id !== 'string' || !entry.id.trim()) {
    return null;
  }

  const id = entry.id.trim().toLowerCase();
  const status = VALID_STATUSES.has(entry.status) ? entry.status : 'live';
  const repos = Array.isArray(entry.repos)
    ? entry.repos
        .filter((item) => typeof item === 'string' && item.includes('/'))
        .map((item) => item.trim())
    : [];

  return {
    id,
    kind: 'production',
    screenshotKey: `production/${id}`,
    name: entry.name || id,
    description: typeof entry.description === 'string' ? entry.description.trim() : '',
    liveUrl: typeof entry.liveUrl === 'string' && entry.liveUrl.trim() ? entry.liveUrl.trim() : null,
    repos,
    role: typeof entry.role === 'string' ? entry.role.trim() : '',
    responsibilities: Array.isArray(entry.responsibilities)
      ? entry.responsibilities
          .filter((item) => typeof item === 'string' && item.trim())
          .map((item) => item.trim())
      : [],
    stack: Array.isArray(entry.stack)
      ? entry.stack.filter((item) => typeof item === 'string' && item.trim())
      : [],
    status,
    order: Number.isFinite(entry.order) ? entry.order : 1000 + index,
    featured: Boolean(entry.featured),
    coverImage: entry.coverImage || null,
    imageSource: entry.imageSource || (entry.coverImage ? 'manual' : null),
    screenshotStatus: entry.screenshotStatus || null,
    lastCapturedAt: entry.lastCapturedAt || null,
    _index: index,
  };
}

/**
 * Thin async service layer over static `src/config/productions.js`.
 * Designed so a Spring Boot or Supabase backend can replace this implementation
 * later without modifying hooks or UI components.
 */
export async function fetchProductions({ featuredOnly = true } = {}) {
  const seen = new Set();
  const normalized = [];

  PRODUCTIONS.forEach((raw, index) => {
    const item = normalizeProduction(raw, index);
    if (!item || seen.has(item.id)) return;
    seen.add(item.id);
    if (featuredOnly && !item.featured) return;
    normalized.push(item);
  });

  return normalized
    .sort((a, b) => a.order - b.order || a._index - b._index)
    .map((item) => {
      const copy = { ...item };
      delete copy._index;
      return copy;
    });
}

export async function fetchProductionById(id) {
  if (!id || typeof id !== 'string') return null;
  const target = id.trim().toLowerCase();
  const all = await fetchProductions({ featuredOnly: false });
  return all.find((item) => item.id === target) || null;
}
