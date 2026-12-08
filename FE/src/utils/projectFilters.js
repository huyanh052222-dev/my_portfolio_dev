export const SORT_OPTIONS = [
  { value: 'updated', label: 'Recently updated' },
  { value: 'stars', label: 'Most stars' },
  { value: 'alpha', label: 'Name (A–Z)' },
];

/**
 * Derives sorted language filter options directly from loaded repositories.
 * Orders by repository frequency descending, then alphabetically.
 */
export function extractAvailableLanguages(projects) {
  const counts = new Map();

  for (const repo of projects) {
    if (repo.language) {
      counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].localeCompare(b[0]);
    })
    .map(([language, count]) => ({ language, count }));
}

/**
 * Applies search query, language filter, and sorting without mutating input arrays.
 */
export function filterAndSortProjects(
  projects,
  { searchQuery = '', selectedLanguage = 'all', sortBy = 'updated' } = {}
) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = projects.filter((repo) => {
    // 1. Language filter
    if (selectedLanguage !== 'all') {
      const repoLang = (repo.language || '').toLowerCase();
      if (repoLang !== selectedLanguage.toLowerCase()) {
        return false;
      }
    }

    // 2. Search across name, description, primary language, and topics/tags
    if (normalizedQuery) {
      const haystack = [
        repo.name,
        repo.description,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];

  switch (sortBy) {
    case 'created':
      sorted.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
      break;
    case 'stars':
      sorted.sort((a, b) => {
        if (b.stars !== a.stars) return b.stars - a.stars;
        return (
          new Date(b.updatedAt || 0).getTime() -
          new Date(a.updatedAt || 0).getTime()
        );
      });
      break;
    case 'forks':
      sorted.sort((a, b) => {
        if (b.forks !== a.forks) return b.forks - a.forks;
        return (
          new Date(b.updatedAt || 0).getTime() -
          new Date(a.updatedAt || 0).getTime()
        );
      });
      break;
    case 'alpha':
      sorted.sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
      );
      break;
    case 'updated':
    default:
      sorted.sort(
        (a, b) =>
          new Date(b.updatedAt || 0).getTime() -
          new Date(a.updatedAt || 0).getTime()
      );
      break;
  }

  return sorted;
}
