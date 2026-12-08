import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import {
  SCREENSHOTS_DIR,
  captureProjectScreenshot,
  defaultSlugFromKey,
  normalizeMetadataKey,
  readMetadataStore,
  resolveScreenshotPath,
  sanitizeSlug,
  updateManualCover,
  validatePublicUrl,
} from './screenshotService.mjs';

const HOST = '127.0.0.1';
const PORT = Number(process.env.SCREENSHOT_PORT || 4174);
const AUTH_TOKEN =
  process.env.DEVATLAS_SCREENSHOT_TOKEN || 'devatlas-local-dev-token';
const MAX_BODY_BYTES = 7 * 1024 * 1024;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function isAuthorized(req) {
  const provided = req.headers['x-devatlas-token'];
  if (typeof provided !== 'string' || !provided) return false;
  const expectedBuf = Buffer.from(AUTH_TOKEN, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('Request body too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        resolve(parsed && typeof parsed === 'object' ? parsed : {});
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

function parseImageDataUrl(dataUrl) {
  const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(
    dataUrl.trim()
  );
  if (!match) {
    throw new Error(
      'Invalid image dataUrl. Supported formats: png, jpeg, jpg, webp.'
    );
  }
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
    throw new Error('Uploaded image must be between 1 byte and 5 MB.');
  }
  return { ext, buffer };
}

async function handleStatus(reqUrl, res) {
  const store = await readMetadataStore();
  const keyParam = reqUrl.searchParams.get('key') || reqUrl.searchParams.get('repo');
  if (keyParam) {
    const normalized = normalizeMetadataKey(keyParam);
    sendJson(res, 200, {
      ok: true,
      key: normalized,
      repo: normalized,
      entry: store[normalized] || null,
    });
    return;
  }
  sendJson(res, 200, { ok: true, entries: store });
}

async function handleCapture(req, res) {
  const body = await readJsonBody(req);
  const { key, repo, liveUrl, slug, force = false } = body;
  const rawKey = key ?? repo;

  if (!rawKey) {
    sendJson(res, 400, {
      ok: false,
      error: 'Field "key" (or "repo") is required.',
    });
    return;
  }

  let normalizedKey;
  let safeSlug;
  try {
    normalizedKey = normalizeMetadataKey(rawKey);
    safeSlug = slug ? sanitizeSlug(slug) : defaultSlugFromKey(normalizedKey);
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err.message });
    return;
  }

  // Validate SSRF before starting capture
  if (liveUrl !== undefined && liveUrl !== null) {
    try {
      await validatePublicUrl(liveUrl);
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
      return;
    }
  }

  const result = await captureProjectScreenshot({
    repoKey: normalizedKey,
    liveUrl,
    slug: safeSlug,
    force: Boolean(force),
  });

  if (result.code === 'MANUAL_PROTECTED') {
    sendJson(res, 409, {
      ok: false,
      code: result.code,
      error: result.error,
      entry: result.entry,
    });
    return;
  }

  if (!result.ok) {
    sendJson(res, 422, {
      ok: false,
      code: result.code,
      error: result.error,
      entry: result.entry,
    });
    return;
  }

  sendJson(res, 200, { ok: true, key: normalizedKey, entry: result.entry });
}

async function handleManual(req, res) {
  const body = await readJsonBody(req);
  const { key, repo, coverImage, dataUrl, slug, liveUrl, resetToAutomatic } = body;
  const rawKey = key ?? repo;

  if (!rawKey) {
    sendJson(res, 400, {
      ok: false,
      error: 'Field "key" (or "repo") is required.',
    });
    return;
  }

  const normalizedKey = normalizeMetadataKey(rawKey);
  const safeSlug = slug ? sanitizeSlug(slug) : defaultSlugFromKey(normalizedKey);

  if (resetToAutomatic) {
    const entry = await updateManualCover({
      repoKey: normalizedKey,
      liveUrl,
      resetToAutomatic: true,
    });
    sendJson(res, 200, { ok: true, key: normalizedKey, entry });
    return;
  }

  let resolvedCover = coverImage;
  if (typeof dataUrl === 'string' && dataUrl.trim()) {
    const { ext, buffer } = parseImageDataUrl(dataUrl);
    const filename = sanitizeSlug(`${safeSlug}-manual.${ext}`);
    const outputPath = resolveScreenshotPath(filename);
    await fs.mkdir(SCREENSHOTS_DIR, { recursive: true });
    await fs.writeFile(outputPath, buffer);
    resolvedCover = `/screenshots/${filename}`;
  } else if (typeof resolvedCover === 'string' && resolvedCover.startsWith('http')) {
    await validatePublicUrl(resolvedCover);
  }

  const entry = await updateManualCover({
    repoKey: normalizedKey,
    coverImage: resolvedCover,
    liveUrl,
  });

  sendJson(res, 200, { ok: true, key: normalizedKey, entry });
}

export function createScreenshotServer() {
  return http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', `http://${HOST}:${PORT}`);

    if (req.method === 'GET' && reqUrl.pathname === '/health') {
      sendJson(res, 200, { ok: true, host: HOST, port: PORT });
      return;
    }

    if (!reqUrl.pathname.startsWith('/api/screenshots/')) {
      sendJson(res, 404, { ok: false, error: 'Not found.' });
      return;
    }

    if (!isAuthorized(req)) {
      sendJson(res, 401, {
        ok: false,
        error: 'Unauthorized: missing or invalid X-DevAtlas-Token.',
      });
      return;
    }

    try {
      if (req.method === 'GET' && reqUrl.pathname === '/api/screenshots/status') {
        await handleStatus(reqUrl, res);
        return;
      }

      if (req.method === 'POST' && reqUrl.pathname === '/api/screenshots/capture') {
        await handleCapture(req, res);
        return;
      }

      if (req.method === 'POST' && reqUrl.pathname === '/api/screenshots/manual') {
        await handleManual(req, res);
        return;
      }

      sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    } catch (err) {
      sendJson(res, 400, {
        ok: false,
        error: err instanceof Error ? err.message : 'Bad request.',
      });
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const server = createScreenshotServer();
  server.listen(PORT, HOST, () => {
    console.log(
      `[screenshot-server] Listening on http://${HOST}:${PORT} (dev-only)`
    );
  });
}
