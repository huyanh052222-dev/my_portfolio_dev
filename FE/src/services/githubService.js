import { getProjectPresentationMeta } from '../config/portfolioConfig';

export const GITHUB_USERNAME = 'huyanh052222-dev';
export const GITHUB_PROFILE_URL = `https://github.com/${GITHUB_USERNAME}`;
export const REPOS_PER_PAGE = 15;

const API_BASE = 'https://api.github.com';
const DEFAULT_HEADERS = {
  Accept: 'application/vnd.github+json',
};

// In-memory response cache and in-flight request deduplication
const responseCache = new Map();
const inflightRequests = new Map();

/**
 * Custom error class carrying GitHub HTTP & rate-limit context.
 */
export class GitHubApiError extends Error {
  constructor(message, { status = 0, isRateLimit = false, resetAt = null } = {}) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
    this.isRateLimit = isRateLimit;
    this.resetAt = resetAt;
  }
}

/**
 * Normalizes a safe external URL for optional live demo links.
 */
function normalizeHomepageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Decodes GitHub Base64 UTF-8 file content safely (supports full Unicode).
 */
function decodeBase64Utf8(base64Content) {
  if (!base64Content) return '';
  const cleaned = base64Content.replace(/\s/g, '');
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8').decode(bytes);
}

/**
 * Normalizes a raw GitHub repository payload into a consistent presentation model,
 * merging configurable metadata (`is_featured`, `coverImage`, `extraTags`).
 */
export function normalizeRepository(raw) {
  const topics = Array.isArray(raw.topics) ? raw.topics.filter(Boolean) : [];
  const name = raw.name || 'untitled-repository';
  const owner = raw.owner?.login || GITHUB_USERNAME;
  const meta = getProjectPresentationMeta(name);

  return {
    id: raw.id,
    owner,
    ownerAvatarUrl: raw.owner?.avatar_url || null,
    ownerUrl: raw.owner?.html_url || `https://github.com/${owner}`,
    name,
    fullName: raw.full_name || `${owner}/${name}`,
    description: raw.description ? raw.description.trim() : '',
    language: raw.language || null,
    topics,
    extraTags: meta.extraTags,
    is_featured: Boolean(meta.is_featured),
    featuredSummary: meta.featuredSummary,
    coverImage: meta.coverImage,
    stars: Number.isFinite(raw.stargazers_count) ? raw.stargazers_count : 0,
    forks: Number.isFinite(raw.forks_count) ? raw.forks_count : 0,
    watchers: Number.isFinite(raw.watchers_count) ? raw.watchers_count : 0,
    openIssues: Number.isFinite(raw.open_issues_count)
      ? raw.open_issues_count
      : 0,
    sizeKb: Number.isFinite(raw.size) ? raw.size : null,
    visibility: raw.visibility || (raw.private ? 'private' : 'public'),
    createdAt: raw.created_at || null,
    updatedAt: raw.updated_at || raw.pushed_at || null,
    pushedAt: raw.pushed_at || raw.updated_at || null,
    htmlUrl: raw.html_url || `https://github.com/${owner}/${name}`,
    homepage: normalizeHomepageUrl(raw.homepage),
    isFork: Boolean(raw.fork),
    isArchived: Boolean(raw.archived),
    defaultBranch: raw.default_branch || 'main',
    license:
      raw.license?.spdx_id && raw.license.spdx_id !== 'NOASSERTION'
        ? raw.license.spdx_id
        : raw.license?.name || null,
  };
}

/**
 * Parses Link header to determine whether a subsequent page exists.
 */
function hasNextLink(linkHeader) {
  if (!linkHeader) return false;
  return /<[^>]+>;\s*rel="next"/i.test(linkHeader);
}

/**
 * Core fetch helper with caching, deduplication, rate-limit handling, and AbortController support.
 */
async function requestJson(
  url,
  { signal, useCache = true, allow204 = false, notFoundMessage } = {}
) {
  if (useCache && responseCache.has(url)) {
    return responseCache.get(url);
  }

  if (inflightRequests.has(url) && !signal) {
    return inflightRequests.get(url);
  }

  const fetchPromise = (async () => {
    let response;
    try {
      response = await fetch(url, {
        headers: DEFAULT_HEADERS,
        signal,
      });
    } catch (err) {
      if (err?.name === 'AbortError') {
        throw err;
      }
      throw new GitHubApiError(
        'Unable to reach GitHub API. Check your network connection and retry.',
        { status: 0 }
      );
    }

    if (allow204 && response.status === 204) {
      const emptyResult = { data: [], linkHeader: '' };
      if (useCache) responseCache.set(url, emptyResult);
      return emptyResult;
    }

    const remaining = response.headers.get('x-ratelimit-remaining');
    const resetHeader = response.headers.get('x-ratelimit-reset');
    const resetAt = resetHeader ? Number(resetHeader) * 1000 : null;

    if (!response.ok) {
      const isRateLimit =
        response.status === 429 ||
        (response.status === 403 && remaining === '0');

      if (isRateLimit) {
        const resetTimeText = resetAt
          ? ` Rate limit resets at ${new Date(resetAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}.`
          : '';
        throw new GitHubApiError(
          `GitHub API rate limit reached for unauthenticated requests.${resetTimeText}`,
          { status: response.status, isRateLimit: true, resetAt }
        );
      }

      if (response.status === 404) {
        throw new GitHubApiError(
          notFoundMessage || 'Requested GitHub resource was not found.',
          { status: 404 }
        );
      }

      let apiMessage = '';
      try {
        const errBody = await response.json();
        apiMessage = errBody?.message || '';
      } catch {
        // Ignore JSON parse errors on non-JSON responses
      }

      throw new GitHubApiError(
        apiMessage || `GitHub API responded with status ${response.status}.`,
        { status: response.status }
      );
    }

    const data = await response.json();
    const result = {
      data,
      linkHeader: response.headers.get('link') || '',
    };

    if (useCache) {
      responseCache.set(url, result);
    }

    return result;
  })();

  if (!signal) {
    inflightRequests.set(url, fetchPromise);
  }

  try {
    return await fetchPromise;
  } finally {
    if (!signal) {
      inflightRequests.delete(url);
    }
  }
}

/**
 * Fetches a single page of public repositories (incremental pagination).
 */
export async function fetchUserRepos({
  username = GITHUB_USERNAME,
  page = 1,
  perPage = REPOS_PER_PAGE,
  sort = 'updated',
  signal,
  bypassCache = false,
} = {}) {
  const params = new URLSearchParams({
    per_page: String(perPage),
    page: String(page),
    sort,
  });

  const url = `${API_BASE}/users/${encodeURIComponent(username)}/repos?${params.toString()}`;
  const { data, linkHeader } = await requestJson(url, {
    signal,
    useCache: !bypassCache,
    notFoundMessage: `GitHub user "${username}" was not found.`,
  });

  const list = Array.isArray(data) ? data : [];
  const repositories = list.map(normalizeRepository);

  const hasMore = linkHeader
    ? hasNextLink(linkHeader)
    : repositories.length === perPage;

  return {
    repositories,
    page,
    hasMore,
  };
}

const REPOS_CACHE_KEY = `devatlas:repos:${GITHUB_USERNAME}`;
const REPOS_CACHE_TTL_MS = 10 * 60 * 1000;
const ALL_REPOS_PAGE_SIZE = 100;

function readReposCache() {
  try {
    const raw = window.localStorage.getItem(REPOS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.repos) || !parsed.savedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeReposCache(repos) {
  try {
    window.localStorage.setItem(
      REPOS_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), repos })
    );
  } catch {
    // Storage full or unavailable: caching is best-effort
  }
}

/**
 * Fetches EVERY public repository (per_page=100, follows pages until exhausted).
 * Fresh cache (<10 min) is reused. On rate-limit/network failure the last good
 * response is returned as `{ stale: true, error }` so the page can still render.
 * Throws only when there is nothing cached to fall back on.
 */
export async function fetchAllUserRepos({
  username = GITHUB_USERNAME,
  signal,
  force = false,
} = {}) {
  const cached = readReposCache();
  if (cached && !force && Date.now() - cached.savedAt < REPOS_CACHE_TTL_MS) {
    return {
      repositories: cached.repos.map(normalizeRepository),
      stale: false,
      error: null,
      fromCache: true,
    };
  }

  try {
    const raw = [];
    for (let page = 1; page < 50; page += 1) {
      const params = new URLSearchParams({
        per_page: String(ALL_REPOS_PAGE_SIZE),
        page: String(page),
        sort: 'updated',
      });
      const url = `${API_BASE}/users/${encodeURIComponent(username)}/repos?${params}`;
      const { data, linkHeader } = await requestJson(url, {
        signal,
        useCache: false,
        notFoundMessage: `GitHub user "${username}" was not found.`,
      });
      const list = Array.isArray(data) ? data : [];
      raw.push(...list);
      const more = linkHeader
        ? hasNextLink(linkHeader)
        : list.length === ALL_REPOS_PAGE_SIZE;
      if (!more) break;
    }
    writeReposCache(raw);
    return {
      repositories: raw.map(normalizeRepository),
      stale: false,
      error: null,
      fromCache: false,
    };
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    if (cached) {
      return {
        repositories: cached.repos.map(normalizeRepository),
        stale: true,
        savedAt: cached.savedAt,
        error: err,
        fromCache: true,
      };
    }
    throw err;
  }
}

/**
 * Fetches public GitHub user metadata.
 */
export async function fetchUserProfile({
  username = GITHUB_USERNAME,
  signal,
} = {}) {
  const url = `${API_BASE}/users/${encodeURIComponent(username)}`;
  const { data } = await requestJson(url, {
    signal,
    useCache: true,
    notFoundMessage: `GitHub user "${username}" was not found.`,
  });

  return {
    login: data.login || username,
    name: data.name || data.login || username,
    avatarUrl: data.avatar_url || null,
    htmlUrl: data.html_url || GITHUB_PROFILE_URL,
    bio: data.bio || '',
    location: data.location || '',
    blog: normalizeHomepageUrl(data.blog),
    publicRepos: Number.isFinite(data.public_repos) ? data.public_repos : 0,
    followers: Number.isFinite(data.followers) ? data.followers : 0,
    following: Number.isFinite(data.following) ? data.following : 0,
    createdAt: data.created_at || null,
  };
}

/**
 * Fetches recent public user events to calculate real push/commit activity.
 */
export async function fetchUserPushActivity({
  username = GITHUB_USERNAME,
  signal,
} = {}) {
  const url = `${API_BASE}/users/${encodeURIComponent(username)}/events/public?per_page=100`;
  const { data } = await requestJson(url, { signal, useCache: true });

  const events = Array.isArray(data) ? data : [];
  let pushEventCount = 0;
  let commitCount = 0;

  for (const event of events) {
    if (event?.type === 'PushEvent') {
      pushEventCount += 1;
      const size = event?.payload?.size;
      const commitsLen = Array.isArray(event?.payload?.commits)
        ? event.payload.commits.length
        : 0;
      if (Number.isFinite(size) && size > 0) {
        commitCount += size;
      } else if (commitsLen > 0) {
        commitCount += commitsLen;
      } else {
        commitCount += 1;
      }
    }
  }

  return {
    totalPushEvents: pushEventCount,
    totalCommits: commitCount,
    totalPublicEvents: events.length,
  };
}

/**
 * GET /repos/{owner}/{repo}
 */
export async function fetchRepositoryDetails({
  owner,
  repo,
  signal,
  bypassCache = false,
}) {
  const url = `${API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const { data } = await requestJson(url, {
    signal,
    useCache: !bypassCache,
    notFoundMessage: `Repository "${owner}/${repo}" was not found or is private.`,
  });

  return normalizeRepository(data);
}

/**
 * GET /repos/{owner}/{repo}/readme
 * Gracefully handles repositories without a README (returns { exists: false }).
 */
export async function fetchRepositoryReadme({
  owner,
  repo,
  signal,
  bypassCache = false,
}) {
  const url = `${API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`;
  try {
    const { data } = await requestJson(url, {
      signal,
      useCache: !bypassCache,
      notFoundMessage: 'README not found.',
    });

    const content =
      data?.encoding === 'base64' && data?.content
        ? decodeBase64Utf8(data.content)
        : '';

    return {
      exists: Boolean(content.trim()),
      name: data?.name || 'README.md',
      path: data?.path || 'README.md',
      htmlUrl: data?.html_url || null,
      content,
    };
  } catch (err) {
    if (err instanceof GitHubApiError && err.status === 404) {
      return {
        exists: false,
        name: null,
        path: null,
        htmlUrl: null,
        content: '',
      };
    }
    throw err;
  }
}

/**
 * GET /repos/{owner}/{repo}/commits
 * Supports pagination and handles empty repositories (409) gracefully.
 */
export async function fetchRepositoryCommits({
  owner,
  repo,
  page = 1,
  perPage = 10,
  signal,
  bypassCache = false,
}) {
  const params = new URLSearchParams({
    per_page: String(perPage),
    page: String(page),
  });
  const url = `${API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?${params.toString()}`;

  try {
    const { data, linkHeader } = await requestJson(url, {
      signal,
      useCache: !bypassCache,
    });

    const list = Array.isArray(data) ? data : [];
    const commits = list.map((item) => {
      const fullMessage = item.commit?.message || 'No commit message';
      const [headline, ...rest] = fullMessage.split('\n');
      return {
        sha: item.sha,
        shortSha: item.sha ? item.sha.slice(0, 7) : '',
        headline: headline.trim(),
        body: rest.join('\n').trim(),
        authorName:
          item.commit?.author?.name || item.author?.login || 'Unknown author',
        authorLogin: item.author?.login || null,
        authorAvatarUrl: item.author?.avatar_url || null,
        authorUrl: item.author?.html_url || null,
        date: item.commit?.author?.date || item.commit?.committer?.date || null,
        htmlUrl:
          item.html_url ||
          `https://github.com/${owner}/${repo}/commit/${item.sha}`,
      };
    });

    const hasMore = linkHeader
      ? hasNextLink(linkHeader)
      : commits.length === perPage;

    return {
      commits,
      page,
      hasMore,
    };
  } catch (err) {
    // 409 Conflict is returned by GitHub when a repository is completely empty
    if (err instanceof GitHubApiError && err.status === 409) {
      return { commits: [], page, hasMore: false };
    }
    throw err;
  }
}

/**
 * GET /repos/{owner}/{repo}/branches
 */
export async function fetchRepositoryBranches({
  owner,
  repo,
  perPage = 30,
  signal,
  bypassCache = false,
}) {
  const url = `${API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches?per_page=${perPage}`;
  const { data } = await requestJson(url, {
    signal,
    useCache: !bypassCache,
  });

  const list = Array.isArray(data) ? data : [];
  return list.map((branch) => ({
    name: branch.name,
    sha: branch.commit?.sha || '',
    shortSha: branch.commit?.sha ? branch.commit.sha.slice(0, 7) : '',
    isProtected: Boolean(branch.protected),
    htmlUrl: `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/tree/${encodeURIComponent(branch.name)}`,
  }));
}

/**
 * GET /repos/{owner}/{repo}/languages
 */
export async function fetchRepositoryLanguages({
  owner,
  repo,
  signal,
  bypassCache = false,
}) {
  const url = `${API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/languages`;
  const { data } = await requestJson(url, {
    signal,
    useCache: !bypassCache,
  });

  if (!data || typeof data !== 'object') {
    return [];
  }

  const entries = Object.entries(data).filter(
    ([, bytes]) => Number.isFinite(bytes) && bytes > 0
  );
  const totalBytes = entries.reduce((sum, [, bytes]) => sum + bytes, 0);

  return entries
    .sort((a, b) => b[1] - a[1])
    .map(([language, bytes]) => ({
      language,
      bytes,
      percentage: totalBytes > 0 ? Number(((bytes / totalBytes) * 100).toFixed(1)) : 0,
    }));
}

/**
 * GET /repos/{owner}/{repo}/contributors
 */
export async function fetchRepositoryContributors({
  owner,
  repo,
  perPage = 8,
  signal,
  bypassCache = false,
}) {
  const url = `${API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contributors?per_page=${perPage}`;
  try {
    const { data } = await requestJson(url, {
      signal,
      useCache: !bypassCache,
      allow204: true,
    });

    const list = Array.isArray(data) ? data : [];
    return list.map((person) => ({
      id: person.id,
      login: person.login,
      avatarUrl: person.avatar_url || null,
      htmlUrl: person.html_url || `https://github.com/${person.login}`,
      contributions: Number.isFinite(person.contributions)
        ? person.contributions
        : 0,
    }));
  } catch (err) {
    if (err instanceof GitHubApiError && (err.status === 404 || err.status === 409)) {
      return [];
    }
    throw err;
  }
}

/**
 * Clears cached repository responses (used on manual refresh / reset).
 */
export function clearGitHubCache() {
  responseCache.clear();
}
