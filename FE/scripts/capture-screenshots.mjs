#!/usr/bin/env node
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  PROJECT_ROOT,
  captureProjectScreenshot,
  defaultSlugFromKey,
  normalizeMetadataKey,
  readMetadataStore,
} from '../server/screenshotService.mjs';

const PRODUCTIONS_CONFIG_PATH = path.join(
  PROJECT_ROOT,
  'src',
  'config',
  'productions.js'
);

function parseArgs(argv) {
  const args = {
    key: null,
    url: null,
    slug: null,
    force: false,
    all: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if ((token === '--key' || token === '--repo') && argv[i + 1]) {
      args.key = argv[++i];
    } else if (token === '--url' && argv[i + 1]) {
      args.url = argv[++i];
    } else if (token === '--slug' && argv[i + 1]) {
      args.slug = argv[++i];
    } else if (token === '--force') {
      args.force = true;
    } else if (token === '--all') {
      args.all = true;
    }
  }
  return args;
}

async function loadProductionTargets() {
  if (!existsSync(PRODUCTIONS_CONFIG_PATH)) {
    return [];
  }
  try {
    const mod = await import(pathToFileURL(PRODUCTIONS_CONFIG_PATH).href);
    const list = Array.isArray(mod.PRODUCTIONS)
      ? mod.PRODUCTIONS
      : Array.isArray(mod.default)
        ? mod.default
        : [];
    return list
      .filter((item) => item && typeof item.id === 'string' && item.liveUrl)
      .map((item) => ({
        key: normalizeMetadataKey(`production/${item.id}`),
        liveUrl: item.liveUrl,
        hasManualConfigCover: Boolean(
          item.coverImage && item.imageSource === 'manual'
        ),
      }));
  } catch (err) {
    console.warn(
      `[capture] Could not load src/config/productions.js: ${err.message}`
    );
    return [];
  }
}

async function runSingle({ key, url, slug, force }) {
  const normalizedKey = normalizeMetadataKey(key);
  console.log(`[capture] ${normalizedKey} -> ${url}`);
  const result = await captureProjectScreenshot({
    repoKey: normalizedKey,
    liveUrl: url,
    slug: slug || defaultSlugFromKey(normalizedKey),
    force,
  });

  if (result.skipped) {
    console.log(`[skipped] ${normalizedKey}: ${result.error}`);
    return { key: normalizedKey, status: 'skipped' };
  }

  if (!result.ok) {
    console.error(`[failed] ${normalizedKey}: ${result.error}`);
    return { key: normalizedKey, status: 'failed', error: result.error };
  }

  console.log(`[completed] ${normalizedKey} -> ${result.entry.coverImage}`);
  return { key: normalizedKey, status: 'completed' };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.key && args.url) {
    const res = await runSingle({
      key: args.key,
      url: args.url,
      slug: args.slug,
      force: args.force,
    });
    if (res.status === 'failed') process.exitCode = 1;
    return;
  }

  const store = await readMetadataStore();
  const productionTargets = await loadProductionTargets();

  const targetsByKey = new Map();
  for (const prod of productionTargets) {
    if (prod.hasManualConfigCover && !args.force) {
      console.log(
        `[skipped] ${prod.key}: manual cover configured in productions.js.`
      );
      continue;
    }
    targetsByKey.set(prod.key, prod.liveUrl);
  }

  for (const [key, entry] of Object.entries(store)) {
    if (!entry?.liveUrl) continue;
    const normalized = normalizeMetadataKey(key);
    if (!targetsByKey.has(normalized)) {
      targetsByKey.set(normalized, entry.liveUrl);
    }
  }

  if (targetsByKey.size === 0) {
    console.log(
      '[capture] No entries with liveUrl found in productions.js or projectScreenshots.json.'
    );
    return;
  }

  let failures = 0;
  const filterKey = args.key ? normalizeMetadataKey(args.key) : null;
  for (const [key, url] of targetsByKey.entries()) {
    if (!args.all && filterKey && key !== filterKey) {
      continue;
    }
    const res = await runSingle({
      key,
      url,
      slug: args.slug,
      force: args.force,
    });
    if (res.status === 'failed') failures += 1;
  }

  if (failures > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[capture] Fatal error:', err.message);
  process.exitCode = 1;
});
