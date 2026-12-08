import { useEffect, useMemo, useState } from 'react';
import { getFeaturedConfig } from '../config/featuredProjects';
import { fetchRepositoryDetails } from '../services/githubService';
import {
  getProjectKey,
  resolveProjectImage,
} from '../services/screenshotClient';
import { useScreenshotManager } from './useScreenshotManager';

const toKey = (owner, repo) => `${owner}/${repo}`.toLowerCase();

/**
 * Merges one featured config entry onto its live GitHub repo and screenshot
 * metadata at read time, applying strict 4-tier image priority.
 */
function mergeEntry(cfg, repo, screenshotMeta) {
  const configCover = cfg.coverImage || cfg.cover || null;
  const configImageSource =
    cfg.imageSource || (configCover ? 'manual' : null);

  const liveUrl =
    screenshotMeta?.liveUrl !== undefined && screenshotMeta?.liveUrl !== null
      ? screenshotMeta.liveUrl
      : cfg.liveUrl === undefined
        ? repo.homepage || null
        : cfg.liveUrl || null;

  const baseProject = {
    ...repo,
    is_featured: true,
    title: cfg.title || repo.name,
    description: cfg.description || repo.description || '',
    category: cfg.category || null,
    stack:
      Array.isArray(cfg.stack) && cfg.stack.length
        ? cfg.stack
        : repo.language
          ? [repo.language]
          : [],
    liveUrl,
    githubUrl: cfg.githubUrl || repo.htmlUrl,
    coverImage: configCover,
    imageSource: configImageSource,
    screenshotStatus: cfg.screenshotStatus || null,
    lastCapturedAt: cfg.lastCapturedAt || null,
  };

  const resolvedImage = resolveProjectImage(baseProject, screenshotMeta);

  return {
    ...baseProject,
    coverImage: resolvedImage.src,
    imageSource: resolvedImage.source,
    screenshotStatus: resolvedImage.status,
    lastCapturedAt: resolvedImage.lastCapturedAt,
    resolvedImage,
  };
}

/**
 * Resolves the configured featured projects (max 3). Reuses loaded repos and
 * fetches the rest. Unresolved entries are skipped; nothing is auto-filled.
 */
export function useFeaturedProjects(loadedProjects = []) {
  const config = useMemo(() => getFeaturedConfig(), []);
  const { metadataMap } = useScreenshotManager();
  const [fetched, setFetched] = useState({});
  const [pending, setPending] = useState(false);

  const loadedByKey = useMemo(() => {
    const map = new Map();
    for (const repo of loadedProjects) {
      map.set(toKey(repo.owner, repo.name), repo);
    }
    return map;
  }, [loadedProjects]);

  const missingKey = config
    .filter(
      (c) =>
        !loadedByKey.has(toKey(c.owner, c.repo)) &&
        !(toKey(c.owner, c.repo) in fetched)
    )
    .map((c) => `${c.owner}/${c.repo}`)
    .join('|');

  useEffect(() => {
    if (!missingKey) return undefined;
    const controller = new AbortController();
    let active = true;
    setPending(true);

    Promise.allSettled(
      missingKey.split('|').map((full) => {
        const [owner, repo] = full.split('/');
        return fetchRepositoryDetails({
          owner,
          repo,
          signal: controller.signal,
        });
      })
    ).then((results) => {
      if (!active) return;
      const next = {};
      missingKey.split('|').forEach((full, i) => {
        next[full.toLowerCase()] =
          results[i].status === 'fulfilled' ? results[i].value : null;
      });
      setFetched((prev) => ({ ...prev, ...next }));
      setPending(false);
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [missingKey]);

  const featuredProjects = useMemo(() => {
    const out = [];
    for (const cfg of config) {
      const key = toKey(cfg.owner, cfg.repo);
      const repo = loadedByKey.get(key) || fetched[key];
      if (repo) {
        const meta = metadataMap[getProjectKey(repo)] || null;
        out.push(mergeEntry(cfg, repo, meta));
      }
    }
    return out.slice(0, 3);
  }, [config, loadedByKey, fetched, metadataMap]);

  return {
    featuredProjects,
    loading: pending && featuredProjects.length === 0,
  };
}
