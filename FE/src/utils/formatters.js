const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#663399',
  SCSS: '#c6538c',
  Java: '#b07219',
  Python: '#3572a5',
  C: '#555555',
  'C++': '#f34b7d',
  'C#': '#178600',
  Go: '#00add8',
  Rust: '#dea584',
  PHP: '#4f5d95',
  Ruby: '#701516',
  Shell: '#89e051',
  Kotlin: '#a97bff',
  Swift: '#f05138',
  Dart: '#00b4ab',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  SQL: '#e38c00',
  Dockerfile: '#384d54',
};

/**
 * Returns a consistent dot color for a given programming language.
 */
export function getLanguageColor(language) {
  if (!language) return '#8a918a';
  return LANGUAGE_COLORS[language] || '#8a918a';
}

/**
 * Formats an ISO timestamp into a concise human-readable relative or short date.
 */
export function formatUpdatedDate(isoString) {
  if (!isoString) return 'Unknown';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Unknown';

  const now = Date.now();
  const diffMs = now - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months}mo ago`;
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats an ISO timestamp into a full accessible date string for tooltips/titles.
 */
export function formatExactDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Formats numeric counters cleanly with thousands separators.
 */
export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return 'N/A';
  }
  return new Intl.NumberFormat('en-US').format(Number(value));
}

/**
 * Formats repository size in kilobytes into a readable KB/MB label.
 */
export function formatRepoSize(sizeKb) {
  if (sizeKb === null || sizeKb === undefined || Number.isNaN(Number(sizeKb))) {
    return 'N/A';
  }
  if (sizeKb < 1024) {
    return `${formatNumber(sizeKb)} KB`;
  }
  return `${(sizeKb / 1024).toFixed(1)} MB`;
}

/**
 * Builds an internal project detail path for React Router.
 */
export function getProjectDetailPath(owner, repo) {
  return `/projects/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
}
