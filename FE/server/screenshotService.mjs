import dns from 'node:dns/promises';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT_ROOT = path.resolve(__dirname, '..');
export const SCREENSHOTS_DIR = path.join(PROJECT_ROOT, 'public', 'screenshots');
export const METADATA_PATH = path.join(
  PROJECT_ROOT,
  'src',
  'config',
  'projectScreenshots.json'
);

export const DEFAULT_VIEWPORT = { width: 1440, height: 900 };
export const DEFAULT_CLIP = { x: 0, y: 0, width: 1440, height: 810 };
export const DEFAULT_TIMEOUT_MS = 20000;

const SLUG_REGEX = /^[a-zA-Z0-9._-]+$/;
const METADATA_KEY_REGEX = /^[a-z0-9][a-z0-9._/-]*$/;
const SYSTEM_CHROME_PATHS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  '0.0.0.0',
  '::',
  '::1',
]);

/**
 * Normalizes a metadata key (`production/<id>` or `owner/repo`) to lowercase
 * and validates format + path-traversal safety.
 */
export function normalizeMetadataKey(rawKey) {
  if (typeof rawKey !== 'string') {
    throw new Error('Invalid metadata key.');
  }
  const trimmed = rawKey.trim().toLowerCase();
  if (
    !METADATA_KEY_REGEX.test(trimmed) ||
    !trimmed.includes('/') ||
    trimmed.endsWith('/') ||
    trimmed.includes('//')
  ) {
    throw new Error(
      `Invalid metadata key "${rawKey}". Expected "production/<id>" or "owner/repo".`
    );
  }
  const segments = trimmed.split('/');
  if (
    segments.some(
      (seg) => !seg || seg === '.' || seg === '..' || !SLUG_REGEX.test(seg)
    )
  ) {
    throw new Error(`Invalid path segment in metadata key "${rawKey}".`);
  }
  return trimmed;
}

/**
 * Backward-compatible alias for `normalizeMetadataKey`.
 */
export const normalizeRepoKey = normalizeMetadataKey;

/**
 * Validates and normalizes a screenshot filename slug against path traversal.
 */
export function sanitizeSlug(slug) {
  if (typeof slug !== 'string') {
    throw new Error('Invalid slug.');
  }
  const trimmed = slug.trim();
  if (
    !trimmed ||
    trimmed === '.' ||
    trimmed === '..' ||
    !SLUG_REGEX.test(trimmed)
  ) {
    throw new Error(`Invalid slug "${slug}". Allowed: [a-zA-Z0-9._-]+`);
  }
  return trimmed;
}

/**
 * Derives a safe default slug from a metadata key:
 * - `production/<id>` -> `production-<id>`
 * - `owner/repo` -> `<repo>`
 */
export function defaultSlugFromKey(metadataKey) {
  const normalized = normalizeMetadataKey(metadataKey);
  const parts = normalized.split('/');
  if (parts[0] === 'production') {
    return sanitizeSlug(parts.join('-'));
  }
  return sanitizeSlug(parts[parts.length - 1]);
}

/**
 * Backward-compatible alias for `defaultSlugFromKey`.
 */
export const defaultSlugFromRepo = defaultSlugFromKey;

/**
 * Resolves a safe file path inside `public/screenshots`.
 */
export function resolveScreenshotPath(filename) {
  const safeName = sanitizeSlug(filename);
  const resolved = path.resolve(SCREENSHOTS_DIR, safeName);
  if (!resolved.startsWith(`${SCREENSHOTS_DIR}${path.sep}`)) {
    throw new Error('Path traversal detected.');
  }
  return resolved;
}

function ipv4ToInt(ip) {
  const parts = ip.split('.').map((octet) => Number(octet));
  if (
    parts.length !== 4 ||
    parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)
  ) {
    return null;
  }
  return (
    ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
  );
}

function inIpv4Cidr(ipInt, baseIp, prefixBits) {
  const baseInt = ipv4ToInt(baseIp);
  if (baseInt === null) return false;
  const mask = prefixBits === 0 ? 0 : (~0 << (32 - prefixBits)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

function isPrivateOrReservedIpv4(ip) {
  const ipInt = ipv4ToInt(ip);
  if (ipInt === null) return true;
  const blockedRanges = [
    ['0.0.0.0', 8],
    ['10.0.0.0', 8],
    ['100.64.0.0', 10],
    ['127.0.0.0', 8],
    ['169.254.0.0', 16],
    ['172.16.0.0', 12],
    ['192.0.0.0', 24],
    ['192.0.2.0', 24],
    ['192.168.0.0', 16],
    ['198.18.0.0', 15],
    ['198.51.100.0', 24],
    ['203.0.113.0', 24],
    ['224.0.0.0', 4],
    ['240.0.0.0', 4],
  ];
  return blockedRanges.some(([base, bits]) => inIpv4Cidr(ipInt, base, bits));
}

function extractMappedIpv4(ipv6) {
  const lower = ipv6.toLowerCase();
  if (!lower.startsWith('::ffff:')) return null;
  const tail = lower.slice(7);
  if (net.isIPv4(tail)) return tail;
  const hexParts = tail.split(':');
  if (hexParts.length === 2) {
    const hi = Number.parseInt(hexParts[0], 16);
    const lo = Number.parseInt(hexParts[1], 16);
    if (Number.isInteger(hi) && Number.isInteger(lo)) {
      return [
        (hi >> 8) & 0xff,
        hi & 0xff,
        (lo >> 8) & 0xff,
        lo & 0xff,
      ].join('.');
    }
  }
  return null;
}

/**
 * Returns true if an IPv4 or IPv6 address is loopback, private, link-local, ULA, or reserved.
 */
export function isPrivateOrReservedIp(rawIp) {
  if (typeof rawIp !== 'string' || !rawIp.trim()) return true;
  const ip = rawIp.trim().split('%')[0].toLowerCase();
  const family = net.isIP(ip);
  if (family === 4) {
    return isPrivateOrReservedIpv4(ip);
  }
  if (family === 6) {
    if (ip === '::' || ip === '::1') return true;
    const mappedV4 = extractMappedIpv4(ip);
    if (mappedV4) return isPrivateOrReservedIpv4(mappedV4);

    // Strip leading hextets to check prefixes: fc00::/7, fe80::/10, ff00::/8, 2001:db8::/32
    const firstHextetStr = ip.split(':')[0] || '0';
    const firstHextet = Number.parseInt(firstHextetStr, 16);
    if (!Number.isNaN(firstHextet)) {
      if ((firstHextet & 0xfe00) === 0xfc00) return true; // fc00::/7 (ULA)
      if ((firstHextet & 0xffc0) === 0xfe80) return true; // fe80::/10 (link-local)
      if ((firstHextet & 0xff00) === 0xff00) return true; // ff00::/8 (multicast)
      if (firstHextet === 0x0100) return true; // 100::/64 (discard)
    }
    if (ip.startsWith('2001:db8:')) return true;
    return false;
  }
  return true;
}

/**
 * Validates that a URL uses http/https and resolves strictly to public IP addresses.
 */
export async function validatePublicUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error('URL is required.');
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('Invalid URL format.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Disallowed URL protocol "${parsed.protocol}". Only http: and https: are allowed.`);
  }

  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not allowed.');
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!hostname) {
    throw new Error('URL must include a hostname.');
  }

  if (
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    throw new Error(`Blocked internal/local hostname "${hostname}".`);
  }

  if (net.isIP(hostname)) {
    if (isPrivateOrReservedIp(hostname)) {
      throw new Error(`Blocked private/reserved IP address "${hostname}".`);
    }
    return parsed.toString();
  }

  let records;
  try {
    records = await dns.lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new Error(`Unable to resolve hostname "${hostname}".`);
  }

  if (!Array.isArray(records) || records.length === 0) {
    throw new Error(`No DNS records found for "${hostname}".`);
  }

  for (const record of records) {
    if (isPrivateOrReservedIp(record.address)) {
      throw new Error(
        `Blocked private/reserved resolved IP "${record.address}" for "${hostname}".`
      );
    }
  }

  return parsed.toString();
}

/**
 * Launches headless Chromium using Playwright's browser or local Chrome fallback.
 */
export async function launchChromiumBrowser() {
  const launchArgs = ['--no-sandbox', '--disable-dev-shm-usage'];
  const customExecutable = process.env.PLAYWRIGHT_EXECUTABLE_PATH?.trim();

  if (customExecutable) {
    return chromium.launch({
      headless: true,
      executablePath: customExecutable,
      args: launchArgs,
    });
  }

  try {
    return await chromium.launch({
      headless: true,
      args: launchArgs,
    });
  } catch (err) {
    const fallbackPath = SYSTEM_CHROME_PATHS.find((candidate) =>
      existsSync(candidate)
    );
    if (!fallbackPath) {
      throw err;
    }
    return chromium.launch({
      headless: true,
      executablePath: fallbackPath,
      args: launchArgs,
    });
  }
}

/**
 * Captures a 1440x810 (16:9) JPEG screenshot of a validated public URL.
 */
export async function captureUrlScreenshot(
  rawUrl,
  {
    outputPath,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    viewport = DEFAULT_VIEWPORT,
    clip = DEFAULT_CLIP,
    quality = 82,
  }
) {
  const safeUrl = await validatePublicUrl(rawUrl);
  await fs.mkdir(path.dirname(outputPath), { recursive: true });

  const browser = await launchChromiumBrowser();
  try {
    const context = await browser.newContext({
      viewport,
      reducedMotion: 'reduce',
      deviceScaleFactor: 1,
    });

    const page = await context.newPage();

    // Enforce SSRF protection on all requests including HTTP redirects.
    await page.route('**/*', async (route) => {
      const reqUrl = route.request().url();
      if (reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) {
        await route.continue();
        return;
      }
      try {
        await validatePublicUrl(reqUrl);
        await route.continue();
      } catch {
        await route.abort('blockedbyclient');
      }
    });

    const response = await page.goto(safeUrl, {
      waitUntil: 'domcontentloaded',
      timeout: timeoutMs,
    });

    if (!response) {
      throw new Error('Navigation failed with no HTTP response.');
    }

    if (response.status() >= 400) {
      throw new Error(`HTTP ${response.status()} returned by target URL.`);
    }

    // Re-validate final URL after any client-side or server-side redirects.
    await validatePublicUrl(page.url());

    await page
      .waitForLoadState('networkidle', { timeout: Math.min(timeoutMs, 5000) })
      .catch(() => {});

    await page.addStyleTag({
      content:
        '*, *::before, *::after { animation-duration: 0s !important; transition-duration: 0s !important; scroll-behavior: auto !important; }',
    });

    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 3000)),
        ]);
      }

      const visibleImages = Array.from(document.querySelectorAll('img')).filter(
        (img) => {
          const rect = img.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && rect.top < window.innerHeight;
        }
      );

      await Promise.race([
        Promise.all(
          visibleImages.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve) => {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
            });
          })
        ),
        new Promise((resolve) => setTimeout(resolve, 4000)),
      ]);
    });

    await page.waitForTimeout(300);

    await page.screenshot({
      path: outputPath,
      type: 'jpeg',
      quality,
      fullPage: false,
      clip,
    });

    return {
      finalUrl: page.url(),
      outputPath,
    };
  } finally {
    await browser.close();
  }
}

/**
 * Reads `src/config/projectScreenshots.json`.
 */
export async function readMetadataStore() {
  try {
    const raw = await fs.readFile(METADATA_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (err) {
    if (err.code === 'ENOENT') return {};
    throw err;
  }
}

/**
 * Atomically writes `src/config/projectScreenshots.json`.
 */
export async function writeMetadataStore(store) {
  await fs.mkdir(path.dirname(METADATA_PATH), { recursive: true });
  const tempPath = `${METADATA_PATH}.tmp`;
  await fs.writeFile(tempPath, `${JSON.stringify(store, null, 2)}\n`, 'utf8');
  await fs.rename(tempPath, METADATA_PATH);
}

function toShortError(err) {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.split('\n')[0].slice(0, 180);
}

/**
 * Captures a project screenshot and updates `projectScreenshots.json`,
 * respecting manual cover protection unless `force` is true.
 */
export async function captureProjectScreenshot({
  repoKey,
  liveUrl,
  slug,
  force = false,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}) {
  const normalizedKey = normalizeRepoKey(repoKey);
  const safeSlug = slug ? sanitizeSlug(slug) : defaultSlugFromRepo(normalizedKey);
  const store = await readMetadataStore();
  const existing = store[normalizedKey] || null;

  if (existing?.imageSource === 'manual' && !force) {
    return {
      ok: false,
      skipped: true,
      code: 'MANUAL_PROTECTED',
      error: 'Manual cover is protected and will not be overwritten automatically.',
      entry: existing,
    };
  }

  const targetUrl = liveUrl ?? existing?.liveUrl;
  // Validate URL before writing processing state so SSRF/invalid URLs fail fast.
  const validatedUrl = await validatePublicUrl(targetUrl);

  const filename = `${safeSlug}.jpg`;
  const outputPath = resolveScreenshotPath(filename);

  store[normalizedKey] = {
    liveUrl: validatedUrl,
    coverImage: existing?.coverImage ?? null,
    screenshotStatus: 'processing',
    lastCapturedAt: existing?.lastCapturedAt ?? null,
    imageSource: 'automatic',
    error: null,
  };
  await writeMetadataStore(store);

  try {
    await captureUrlScreenshot(validatedUrl, { outputPath, timeoutMs });
    const completedEntry = {
      liveUrl: validatedUrl,
      coverImage: `/screenshots/${filename}`,
      screenshotStatus: 'completed',
      lastCapturedAt: new Date().toISOString(),
      imageSource: 'automatic',
      error: null,
    };
    const latestStore = await readMetadataStore();
    latestStore[normalizedKey] = completedEntry;
    await writeMetadataStore(latestStore);
    return {
      ok: true,
      skipped: false,
      entry: completedEntry,
    };
  } catch (err) {
    const failedEntry = {
      liveUrl: validatedUrl,
      coverImage: existing?.coverImage ?? null,
      screenshotStatus: 'failed',
      lastCapturedAt: new Date().toISOString(),
      imageSource: 'automatic',
      error: toShortError(err),
    };
    const latestStore = await readMetadataStore();
    latestStore[normalizedKey] = failedEntry;
    await writeMetadataStore(latestStore);
    return {
      ok: false,
      skipped: false,
      code: 'CAPTURE_FAILED',
      error: failedEntry.error,
      entry: failedEntry,
    };
  }
}

/**
 * Sets a manual cover image or resets an entry back to automatic mode.
 */
export async function updateManualCover({
  repoKey,
  coverImage,
  liveUrl,
  resetToAutomatic = false,
}) {
  const normalizedKey = normalizeRepoKey(repoKey);
  const store = await readMetadataStore();
  const existing = store[normalizedKey] || {};

  const nextLiveUrl =
    liveUrl !== undefined ? liveUrl : (existing.liveUrl ?? null);

  if (resetToAutomatic) {
    const resetEntry = {
      liveUrl: nextLiveUrl,
      coverImage: null,
      screenshotStatus: 'pending',
      lastCapturedAt: null,
      imageSource: 'automatic',
      error: null,
    };
    store[normalizedKey] = resetEntry;
    await writeMetadataStore(store);
    return resetEntry;
  }

  if (typeof coverImage !== 'string' || !coverImage.trim()) {
    throw new Error('coverImage is required when setting a manual cover.');
  }

  const manualEntry = {
    liveUrl: nextLiveUrl,
    coverImage: coverImage.trim(),
    screenshotStatus: 'completed',
    lastCapturedAt: new Date().toISOString(),
    imageSource: 'manual',
    error: null,
  };
  store[normalizedKey] = manualEntry;
  await writeMetadataStore(store);
  return manualEntry;
}
