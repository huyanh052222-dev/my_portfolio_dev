import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
  clearLocalScreenshotEntry,
  fetchScreenshotStatus,
  getMergedScreenshotMetadata,
  getProjectKey,
  isScreenshotApiAvailable,
  isValidCoverSource,
  isValidHttpUrl,
  mergeServerEntries,
  requestCaptureScreenshot,
  requestManualCover,
  resolveProjectImage,
  setLocalScreenshotEntry,
  subscribeScreenshotMetadata,
} from '../services/screenshotClient';

let hasSyncedServer = false;

function deriveSlug(key, target) {
  if (key.startsWith('production/')) {
    return `production-${key.slice('production/'.length)}`;
  }
  return target?.id || target?.name || key.split('/').pop() || 'preview';
}

/**
 * Shared hook keeping ProductionSection, ProjectImageManager, and any legacy
 * consumers in sync over static metadata (`projectScreenshots.json`),
 * localStorage overrides, and the dev-only local screenshot API.
 */
export function useScreenshotManager() {
  const metadataMap = useSyncExternalStore(
    subscribeScreenshotMetadata,
    getMergedScreenshotMetadata,
    getMergedScreenshotMetadata
  );

  useEffect(() => {
    if (!hasSyncedServer && isScreenshotApiAvailable()) {
      hasSyncedServer = true;
      fetchScreenshotStatus();
    }
  }, []);

  const getProjectMeta = useCallback(
    (target) => {
      const key = getProjectKey(target);
      return key ? metadataMap[key] || null : null;
    },
    [metadataMap]
  );

  const resolveImage = useCallback(
    (target, options) => {
      const key = getProjectKey(target);
      const entry = key ? metadataMap[key] || null : null;
      return resolveProjectImage(target, entry, options);
    },
    [metadataMap]
  );

  const updateLiveUrl = useCallback((target, rawUrl) => {
    const key = getProjectKey(target);
    if (!key) {
      return { ok: false, error: 'Missing item identifier.' };
    }
    const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
    if (trimmed && !isValidHttpUrl(trimmed)) {
      return {
        ok: false,
        error: 'Live URL must start with http:// or https://.',
      };
    }

    const nextLiveUrl = trimmed || null;
    setLocalScreenshotEntry(key, {
      liveUrl: nextLiveUrl,
      error: null,
    });
    return { ok: true, liveUrl: nextLiveUrl };
  }, []);

  const setManualCover = useCallback(
    async (target, coverUrlOrDataUrl, liveUrl) => {
      const key = getProjectKey(target);
      if (!key) {
        return { ok: false, error: 'Missing item identifier.' };
      }
      const trimmed =
        typeof coverUrlOrDataUrl === 'string' ? coverUrlOrDataUrl.trim() : '';
      if (!isValidCoverSource(trimmed)) {
        return {
          ok: false,
          error: 'Enter a valid image URL, local /path, or upload an image file.',
        };
      }

      const current = metadataMap[key] || {};
      const resolvedLiveUrl =
        liveUrl !== undefined
          ? liveUrl || null
          : current.liveUrl ?? target?.liveUrl ?? null;

      const isDataUrl = trimmed.startsWith('data:image/');
      const patch = {
        liveUrl: resolvedLiveUrl,
        coverImage: trimmed,
        imageSource: 'manual',
        screenshotStatus: current.screenshotStatus || null,
        error: null,
      };

      setLocalScreenshotEntry(key, patch);

      if (isScreenshotApiAvailable()) {
        const res = await requestManualCover({
          key,
          coverImage: isDataUrl ? undefined : trimmed,
          dataUrl: isDataUrl ? trimmed : undefined,
          slug: deriveSlug(key, target),
          liveUrl: resolvedLiveUrl,
        });

        if (res.ok && res.entry) {
          mergeServerEntries({ [key]: res.entry });
          clearLocalScreenshotEntry(key);
          return { ok: true, entry: res.entry };
        }
      }

      return { ok: true, entry: patch };
    },
    [metadataMap]
  );

  const captureScreenshot = useCallback(
    async (target, liveUrl, { force = false } = {}) => {
      const key = getProjectKey(target);
      if (!key) {
        return { ok: false, error: 'Missing item identifier.' };
      }
      const current = metadataMap[key] || {};
      if (current.imageSource === 'manual' && !force) {
        return {
          ok: false,
          code: 'MANUAL_PROTECTED',
          error:
            'Manual cover is active. Switch to automatic first to capture a website screenshot.',
        };
      }

      const targetUrl = (
        liveUrl ??
        current.liveUrl ??
        target?.liveUrl ??
        target?.homepage ??
        ''
      ).trim();

      if (!isValidHttpUrl(targetUrl)) {
        return {
          ok: false,
          error: 'Add a valid http:// or https:// live URL before capturing.',
        };
      }

      const hasPreviousLocal = Boolean(current && Object.keys(current).length > 0);
      const previousStatus = current.screenshotStatus ?? null;
      const previousError = current.error ?? null;

      setLocalScreenshotEntry(key, {
        liveUrl: targetUrl,
        screenshotStatus: 'processing',
        error: null,
      });

      const res = await requestCaptureScreenshot({
        key,
        liveUrl: targetUrl,
        slug: deriveSlug(key, target),
        force,
      });

      if (res.ok && res.entry) {
        mergeServerEntries({ [key]: res.entry });
        clearLocalScreenshotEntry(key);
        return { ok: true, entry: res.entry };
      }

      if (res.entry) {
        mergeServerEntries({ [key]: res.entry });
        clearLocalScreenshotEntry(key);
      } else if (res.offline) {
        // Keep any existing static/captured preview intact when the local Node
        // screenshot server is offline or in a static production deployment.
        if (hasPreviousLocal && previousStatus && previousStatus !== 'processing') {
          setLocalScreenshotEntry(key, {
            screenshotStatus: previousStatus,
            error: previousError,
          });
        } else {
          clearLocalScreenshotEntry(key);
        }
      } else {
        setLocalScreenshotEntry(key, {
          liveUrl: targetUrl,
          screenshotStatus: 'failed',
          error: res.error || 'Screenshot capture failed.',
        });
      }

      return {
        ok: false,
        offline: Boolean(res.offline),
        code: res.code || null,
        error: res.error || 'Screenshot capture failed.',
      };
    },
    [metadataMap]
  );

  const resetToAutomatic = useCallback(
    async (target) => {
      const key = getProjectKey(target);
      if (!key) {
        return { ok: false, error: 'Missing item identifier.' };
      }
      const current = metadataMap[key] || {};
      const liveUrl =
        current.liveUrl ?? target?.liveUrl ?? target?.homepage ?? null;

      setLocalScreenshotEntry(key, {
        liveUrl,
        coverImage: null,
        imageSource: 'automatic',
        screenshotStatus: liveUrl ? 'pending' : null,
        error: null,
      });

      if (isScreenshotApiAvailable()) {
        const res = await requestManualCover({
          key,
          resetToAutomatic: true,
          liveUrl,
        });
        if (res.ok && res.entry) {
          mergeServerEntries({ [key]: res.entry });
          clearLocalScreenshotEntry(key);
          return { ok: true, entry: res.entry };
        }
      }

      return { ok: true };
    },
    [metadataMap]
  );

  return {
    metadataMap,
    apiAvailable: isScreenshotApiAvailable(),
    getProjectMeta,
    resolveImage,
    captureScreenshot,
    setManualCover,
    updateLiveUrl,
    resetToAutomatic,
  };
}
