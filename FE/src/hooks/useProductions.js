import { useEffect, useMemo, useState } from 'react';
import { useOptionalProjectsContext } from '../context/ProjectsContext';
import { fetchProductions } from '../services/productionService';
import {
  getProjectKey,
  resolveProjectImage,
} from '../services/screenshotClient';
import { getProjectDetailPath } from '../utils/formatters';
import { useScreenshotManager } from './useScreenshotManager';

/**
 * Resolves related GitHub repository references (`"owner/repo"`) at read time
 * against already-loaded repos when available, without copying repo data into
 * `src/config/productions.js`.
 */
function resolveRepoLink(fullName, loadedByFullName) {
  const parts = fullName.split('/');
  const owner = parts[0] || '';
  const name = parts[1] || fullName;
  const matched = loadedByFullName.get(fullName.toLowerCase()) || null;

  return {
    fullName,
    owner: matched?.owner || owner,
    name: matched?.name || name,
    htmlUrl:
      matched?.htmlUrl ||
      `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`,
    detailPath: owner && name ? getProjectDetailPath(owner, name) : null,
    stars: matched?.stars ?? null,
    language: matched?.language ?? null,
  };
}

/**
 * Loads manually curated featured productions via the async productionService,
 * merges live screenshot metadata (`production/<id>`, manual > Playwright >
 * neutral fallback, NO GitHub OG), and resolves linked repo references at read time.
 */
export function useProductions({ featuredOnly = true } = {}) {
  const projectsCtx = useOptionalProjectsContext();
  const { metadataMap } = useScreenshotManager();
  const [rawProductions, setRawProductions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchProductions({ featuredOnly })
      .then((items) => {
        if (!active) return;
        setRawProductions(Array.isArray(items) ? items : []);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setRawProductions([]);
        setError(err?.message || 'Unable to load productions.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [featuredOnly]);

  const loadedByFullName = useMemo(() => {
    const map = new Map();
    const loaded = projectsCtx?.projectsState?.projects || [];
    for (const repo of loaded) {
      if (repo?.owner && repo?.name) {
        map.set(`${repo.owner}/${repo.name}`.toLowerCase(), repo);
      }
    }
    return map;
  }, [projectsCtx?.projectsState?.projects]);

  const productions = useMemo(() => {
    return rawProductions.map((item) => {
      const key = getProjectKey(item);
      const screenshotMeta = key ? metadataMap[key] || null : null;
      const resolvedImage = resolveProjectImage(item, screenshotMeta, {
        allowOpenGraph: false,
      });

      const liveUrl =
        screenshotMeta?.liveUrl !== undefined && screenshotMeta?.liveUrl !== null
          ? screenshotMeta.liveUrl
          : item.liveUrl;

      const resolvedRepos = (item.repos || []).map((ref) =>
        resolveRepoLink(ref, loadedByFullName)
      );

      return {
        ...item,
        liveUrl,
        coverImage: resolvedImage.src,
        imageSource: resolvedImage.source,
        screenshotStatus: resolvedImage.status,
        lastCapturedAt: resolvedImage.lastCapturedAt,
        resolvedImage,
        resolvedRepos,
      };
    });
  }, [rawProductions, metadataMap, loadedByFullName]);

  return {
    productions,
    loading,
    error,
  };
}
