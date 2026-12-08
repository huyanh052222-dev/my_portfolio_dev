import { useCallback, useEffect, useState } from 'react';
import {
  fetchRepositoryContributors,
  fetchRepositoryDetails,
  fetchRepositoryLanguages,
} from '../services/githubService';

/**
 * Fetches full repository details, language distribution, and contributors
 * for `/projects/:owner/:repo`. Supports instant cached fallback while hydrating.
 */
export function useProjectDetails(owner, repo, cachedRepo = null) {
  const [state, setState] = useState({
    repository: cachedRepo,
    languages: [],
    contributors: [],
    loading: !cachedRepo,
    metaLoading: true,
    error: null,
  });

  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!owner || !repo) return undefined;

    const controller = new AbortController();
    let active = true;

    setState((prev) => ({
      repository:
        cachedRepo &&
        cachedRepo.owner?.toLowerCase() === owner.toLowerCase() &&
        cachedRepo.name?.toLowerCase() === repo.toLowerCase()
          ? cachedRepo
          : prev.repository?.name?.toLowerCase() === repo.toLowerCase()
            ? prev.repository
            : null,
      languages: [],
      contributors: [],
      loading: !cachedRepo,
      metaLoading: true,
      error: null,
    }));

    async function loadDetails() {
      const bypassCache = retryCount > 0;

      const [repoResult, langResult, contribResult] = await Promise.allSettled([
        fetchRepositoryDetails({
          owner,
          repo,
          signal: controller.signal,
          bypassCache,
        }),
        fetchRepositoryLanguages({
          owner,
          repo,
          signal: controller.signal,
          bypassCache,
        }),
        fetchRepositoryContributors({
          owner,
          repo,
          signal: controller.signal,
          bypassCache,
        }),
      ]);

      if (!active) return;

      if (
        repoResult.status === 'rejected' &&
        repoResult.reason?.name === 'AbortError'
      ) {
        return;
      }

      if (repoResult.status === 'rejected') {
        const err = repoResult.reason;
        setState((prev) => ({
          ...prev,
          loading: false,
          metaLoading: false,
          error: {
            message:
              err?.message ||
              `Could not load repository details for ${owner}/${repo}.`,
            status: err?.status || 0,
            isRateLimit: Boolean(err?.isRateLimit),
          },
        }));
        return;
      }

      setState({
        repository: repoResult.value,
        languages:
          langResult.status === 'fulfilled' ? langResult.value : [],
        contributors:
          contribResult.status === 'fulfilled' ? contribResult.value : [],
        loading: false,
        metaLoading: false,
        error: null,
      });
    }

    loadDetails();

    return () => {
      active = false;
      controller.abort();
    };
  }, [owner, repo, cachedRepo, retryCount]);

  const retry = useCallback(() => {
    setRetryCount((c) => c + 1);
  }, []);

  return {
    ...state,
    retry,
  };
}
