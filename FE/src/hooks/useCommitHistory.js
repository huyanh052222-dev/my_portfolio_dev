import { useCallback, useEffect, useState } from 'react';
import { fetchRepositoryCommits } from '../services/githubService';

const COMMITS_PER_PAGE = 10;

/**
 * Fetches paginated commit history for a repository.
 */
export function useCommitHistory(owner, repo) {
  const [commits, setCommits] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  // Reset pagination whenever owner/repo changes
  useEffect(() => {
    setCommits([]);
    setPage(1);
    setHasMore(false);
    setError(null);
    setLoading(true);
    setLoadingMore(false);
  }, [owner, repo]);

  useEffect(() => {
    if (!owner || !repo) return undefined;

    const controller = new AbortController();
    let active = true;

    if (page === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError(null);

    async function loadCommits() {
      try {
        const result = await fetchRepositoryCommits({
          owner,
          repo,
          page,
          perPage: COMMITS_PER_PAGE,
          signal: controller.signal,
          bypassCache: retryCount > 0,
        });

        if (!active) return;

        setCommits((prev) => {
          if (page === 1) return result.commits;
          const seen = new Set(prev.map((c) => c.sha));
          const merged = [...prev];
          for (const commit of result.commits) {
            if (!seen.has(commit.sha)) {
              seen.add(commit.sha);
              merged.push(commit);
            }
          }
          return merged;
        });
        setHasMore(result.hasMore);
        setLoading(false);
        setLoadingMore(false);
      } catch (err) {
        if (!active || err?.name === 'AbortError') return;
        setError({
          message: err?.message || 'Unable to load commit history.',
          status: err?.status || 0,
          isRateLimit: Boolean(err?.isRateLimit),
        });
        setLoading(false);
        setLoadingMore(false);
      }
    }

    loadCommits();

    return () => {
      active = false;
      controller.abort();
    };
  }, [owner, repo, page, retryCount]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    setPage((prev) => prev + 1);
  }, [loading, loadingMore, hasMore]);

  const retry = useCallback(() => {
    setRetryCount((c) => c + 1);
  }, []);

  return {
    commits,
    hasMore,
    loading,
    loadingMore,
    error,
    loadMore,
    retry,
  };
}
