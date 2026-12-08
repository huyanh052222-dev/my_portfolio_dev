import { useCallback, useEffect, useState } from 'react';
import { fetchRepositoryReadme } from '../services/githubService';

/**
 * Fetches and decodes a repository's README via GitHub API.
 */
export function useRepositoryReadme(owner, repo) {
  const [state, setState] = useState({
    readme: null,
    loading: true,
    error: null,
  });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!owner || !repo) return undefined;

    const controller = new AbortController();
    let active = true;

    setState({ readme: null, loading: true, error: null });

    async function loadReadme() {
      try {
        const result = await fetchRepositoryReadme({
          owner,
          repo,
          signal: controller.signal,
          bypassCache: retryCount > 0,
        });
        if (!active) return;
        setState({ readme: result, loading: false, error: null });
      } catch (err) {
        if (!active || err?.name === 'AbortError') return;
        setState({
          readme: null,
          loading: false,
          error: {
            message: err?.message || 'Unable to load README file.',
            status: err?.status || 0,
            isRateLimit: Boolean(err?.isRateLimit),
          },
        });
      }
    }

    loadReadme();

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
