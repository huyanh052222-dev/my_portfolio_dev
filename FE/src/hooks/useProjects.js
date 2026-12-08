import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import {
  BATCH_SIZE,
  initialState,
  PROJECT_ACTIONS,
  projectReducer,
} from '../reducers/projectReducer';
import { fetchAllUserRepos } from '../services/githubService';
import {
  extractAvailableLanguages,
  filterAndSortProjects,
} from '../utils/projectFilters';

function toErrorPayload(err) {
  return {
    message:
      err?.message || 'Failed to load repositories from GitHub. Please try again.',
    isRateLimit: Boolean(err?.isRateLimit),
    status: err?.status || 0,
    resetAt: err?.resetAt || null,
  };
}

/**
 * Loads every public repository once (paginated at 100), then filters, sorts
 * and reveals results client-side in batches of 15.
 */
export function useProjects() {
  const [state, dispatch] = useReducer(projectReducer, initialState);
  const [requestCycle, setRequestCycle] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let isCurrent = true;

    async function load() {
      dispatch({ type: PROJECT_ACTIONS.FETCH_START });
      try {
        const result = await fetchAllUserRepos({
          signal: controller.signal,
          force: requestCycle > 0,
        });
        if (!isCurrent) return;
        dispatch({
          type: PROJECT_ACTIONS.FETCH_SUCCESS,
          payload: {
            repositories: result.repositories,
            notice: result.stale
              ? { ...toErrorPayload(result.error), savedAt: result.savedAt }
              : null,
          },
        });
      } catch (err) {
        if (!isCurrent || err?.name === 'AbortError') return;
        dispatch({ type: PROJECT_ACTIONS.FETCH_ERROR, payload: toErrorPayload(err) });
      }
    }

    load();
    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [requestCycle]);

  const setSearchQuery = useCallback(
    (value) => dispatch({ type: PROJECT_ACTIONS.SET_SEARCH, payload: value }),
    []
  );
  const setSelectedLanguage = useCallback(
    (language) =>
      dispatch({ type: PROJECT_ACTIONS.SET_LANGUAGE, payload: language }),
    []
  );
  const setSortBy = useCallback(
    (sortValue) => dispatch({ type: PROJECT_ACTIONS.SET_SORT, payload: sortValue }),
    []
  );
  const loadMore = useCallback(
    () => dispatch({ type: PROJECT_ACTIONS.LOAD_MORE }),
    []
  );
  const showLess = useCallback(
    () => dispatch({ type: PROJECT_ACTIONS.SHOW_LESS }),
    []
  );
  const retry = useCallback(() => setRequestCycle((c) => c + 1), []);
  const clearFilters = useCallback(
    () => dispatch({ type: PROJECT_ACTIONS.CLEAR_FILTERS }),
    []
  );

  const availableLanguages = useMemo(
    () => extractAvailableLanguages(state.projects),
    [state.projects]
  );

  const matchingProjects = useMemo(
    () =>
      filterAndSortProjects(state.projects, {
        searchQuery: state.searchQuery,
        selectedLanguage: state.selectedLanguage,
        sortBy: state.sortBy,
      }),
    [state.projects, state.searchQuery, state.selectedLanguage, state.sortBy]
  );

  const visibleProjects = useMemo(
    () => matchingProjects.slice(0, state.visibleCount),
    [matchingProjects, state.visibleCount]
  );

  const totalLoadedStars = useMemo(
    () => state.projects.reduce((sum, repo) => sum + repo.stars, 0),
    [state.projects]
  );

  const hasActiveFilters =
    state.searchQuery.trim().length > 0 || state.selectedLanguage !== 'all';

  return {
    ...state,
    batchSize: BATCH_SIZE,
    matchingProjects,
    totalMatches: matchingProjects.length,
    visibleProjects,
    availableLanguages,
    totalLoadedStars,
    hasActiveFilters,
    hasMore: visibleProjects.length < matchingProjects.length,
    canShowLess: visibleProjects.length > BATCH_SIZE,
    isInitialLoading: state.loading && state.projects.length === 0,
    isLoadingMore: false,
    setSearchQuery,
    setSelectedLanguage,
    setSortBy,
    loadMore,
    showLess,
    retry,
    resetProjects: retry,
    clearFilters,
  };
}
