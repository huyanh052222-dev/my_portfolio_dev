import { useCallback, useEffect, useState } from 'react';
import { fetchRepositoryBranches } from '../services/githubService';

/**
 * Fetches repository branches via GitHub API.
 */
export function useBranches(owner, repo) {
  const [state, setState] = useState({
    branches: [],
    loading: true,
    error: null,
  });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!owner || !repo) return undefined;

    const controller = new AbortController();
    let active = true;

    setState({ branches: [], loading: true, error: null });

    async function loadBranches() {
      try {
        const branches = await fetchRepositoryBranches({
          owner,
          repo,
          signal: controller.signal,
          bypassCache: retryCount > 0,
        });
        if (!active) return;
        setState({ branches, loading: false, error: null });
      } catch (err) {
        if (!active || err?.name === 'AbortError') return;
        setState({
          branches: [],
          loading: false,
          error: {
            message: err?.message || 'Unable to load repository branches.',
            status: err?.status || 0,
            isRateLimit: Boolean(err?.isRateLimit),
          },
        });
      }
    }

    loadBranches();

    return () => {
      active = false;
      controller.abort();
    };
  }, [owner, repo, retryCount]);

  const retry = useCallback(() => {
    setRetryCount((c) => c + 1);
  }, []);

  return { ...state, retry };
}
