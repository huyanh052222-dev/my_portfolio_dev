import { useEffect, useState } from 'react';
import {
  fetchUserProfile,
  fetchUserPushActivity,
} from '../services/githubService';

/**
 * Fetches GitHub profile metadata (total public repositories) and recent
 * public push/commit activity independently from paginated repository loading.
 */
export function useGitHubStats() {
  const [stats, setStats] = useState({
    profile: null,
    pushActivity: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadStats() {
      const [profileResult, activityResult] = await Promise.allSettled([
        fetchUserProfile({ signal: controller.signal }),
        fetchUserPushActivity({ signal: controller.signal }),
      ]);

      if (!active) return;

      const profile =
        profileResult.status === 'fulfilled' ? profileResult.value : null;
      const pushActivity =
        activityResult.status === 'fulfilled' ? activityResult.value : null;

      let error = null;
      if (profileResult.status === 'rejected' && profileResult.reason?.name !== 'AbortError') {
        error = profileResult.reason?.message || 'Unable to load GitHub stats.';
      }

      setStats({
        profile,
        pushActivity,
        loading: false,
        error,
      });
    }

    loadStats();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return stats;
}
