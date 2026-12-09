import type { IncomingMessage, ServerResponse } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { brotliCompressSync, constants as zlibConstants, gzipSync } from 'node:zlib';

const DEFAULT_CACHE_TTL_MS = 60_000; // 60s fresh
const DEFAULT_STALE_TTL_MS = 600_000; // 10m stale-while-revalidate window
const UPSTREAM_TIMEOUT_MS = 8_000;

const GHOST_POST_FIELDS = [
  'id',
  'uuid',
  'slug',
  'title',
  'html',
  'url',
  'feature_image',
  'published_at',
  'created_at',
  'custom_excerpt',
  'excerpt',
].join(',');

interface CachedFeed {
  key: string;
  body: Buffer;
  gzip: Buffer;
  brotli: Buffer;
  contentType: string;
  source: 'ghost-content-api' | 'rss' | 'rss-fallback';
  etag: string;
  fetchedAt: number;
}

let envLoaded = false;
let cache: CachedFeed | null = null;
let inFlightRefresh: Promise<CachedFeed> | null = null;
let inFlightKey: string | null = null;

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function loadLocalEnv(): void {
  if (envLoaded) return;
  envLoaded = true;

  for (const filename of ['.env.local', '.env']) {
    const envPath = resolve(process.cwd(), filename);
    if (!existsSync(envPath)) continue;

    const content = readFileSync(envPath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (key && !process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

function resolveGhostBaseUrl(): string {
  if (process.env.GHOST_URL) {
    return process.env.GHOST_URL.replace(/\/+$/, '');
  }
  if (process.env.FEED_URL) {
    try {
      return new URL(process.env.FEED_URL).origin;
    } catch {
      // fall through to default
    }
  }
  return 'http://localhost:2368';
}

function buildContentApiUrl(ghostBaseUrl: string, apiKey: string): string {
  const url = new URL(`${ghostBaseUrl}/ghost/api/content/posts/`);
  url.searchParams.set('key', apiKey);
  url.searchParams.set('include', 'tags,authors');
  url.searchParams.set('fields', GHOST_POST_FIELDS);
  url.searchParams.set('limit', 'all');
  url.searchParams.set('order', 'published_at desc');
  return url.toString();
}

function buildCacheEntry(
  key: string,
  text: string,
  contentType: string,
  source: CachedFeed['source']
): CachedFeed {
  const body = Buffer.from(text, 'utf8');
  const hash = createHash('sha256').update(body).digest('base64url').slice(0, 20);
  const gzip = gzipSync(body, { level: 6 });
  const brotli = brotliCompressSync(body, {
    params: {
      [zlibConstants.BROTLI_PARAM_QUALITY]: 4,
    },
  });

  return {
    key,
    body,
    gzip,
    brotli,
    contentType,
    source,
    etag: `W/"${hash}"`,
    fetchedAt: Date.now(),
  };
}

async function fetchUpstreamFeed(
  key: string,
  ghostBaseUrl: string,
  rssUrl: string,
  contentApiKey: string
): Promise<CachedFeed> {
  // Primary: Ghost Content API (returns all published posts without the 15-item RSS cap)
  if (contentApiKey) {
    try {
      const apiUrl = buildContentApiUrl(ghostBaseUrl, contentApiKey);
      const upstream = await fetch(apiUrl, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      });

      if (!upstream.ok) {
        throw new Error(`Ghost Content API responded with ${upstream.status}`);
      }

      const json = await upstream.text();
      return buildCacheEntry(
        key,
        json,
        'application/json; charset=utf-8',
        'ghost-content-api'
      );
    } catch (err) {
      console.warn(
        '[api/feed] Ghost Content API failed, falling back to RSS:',
        err instanceof Error ? err.message : err
      );
    }
  }

  // Fallback: Fetch the RSS feed from Ghost
  const upstream = await fetch(rssUrl, {
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!upstream.ok) {
    throw new Error(`Upstream RSS responded with ${upstream.status}`);
  }
  const xml = await upstream.text();

  return buildCacheEntry(
    key,
    xml,
    'application/rss+xml; charset=utf-8',
    contentApiKey ? 'rss-fallback' : 'rss'
  );
}

/**
 * Single-flight refresh: coalesces concurrent upstream fetches into one request.
 */
function refreshFeed(
  key: string,
  ghostBaseUrl: string,
  rssUrl: string,
  contentApiKey: string
): Promise<CachedFeed> {
  if (inFlightRefresh && inFlightKey === key) {
    return inFlightRefresh;
  }

  inFlightKey = key;
  const promise = fetchUpstreamFeed(key, ghostBaseUrl, rssUrl, contentApiKey)
    .then((entry) => {
      cache = entry;
      return entry;
    })
    .finally(() => {
      if (inFlightRefresh === promise) {
        inFlightRefresh = null;
        inFlightKey = null;
      }
    });

  inFlightRefresh = promise;
  return promise;
}

function sendCachedResponse(
  req: IncomingMessage,
  res: ServerResponse,
  entry: CachedFeed,
  cacheStatus: 'HIT' | 'STALE' | 'MISS' | 'STALE-ERROR',
  freshSeconds: number,
  staleSeconds: number
): void {
  const cacheControl =
    cacheStatus === 'STALE-ERROR'
      ? 'public, max-age=15, stale-while-revalidate=60'
      : `public, max-age=${freshSeconds}, s-maxage=${freshSeconds * 2}, stale-while-revalidate=${staleSeconds}`;

  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('ETag', entry.etag);
  res.setHeader('Vary', 'Accept-Encoding');
  res.setHeader('X-Feed-Source', entry.source);
  res.setHeader('X-Cache', cacheStatus);

  const ifNoneMatch = req.headers?.['if-none-match'];
  if (
    typeof ifNoneMatch === 'string' &&
    ifNoneMatch
      .split(',')
      .some((tag) => tag.trim() === entry.etag || tag.trim() === '*')
  ) {
    res.statusCode = 304;
    res.end();
    return;
  }

  res.setHeader('Content-Type', entry.contentType);

  const acceptEncoding = String(req.headers?.['accept-encoding'] ?? '');
  let payload = entry.body;

  if (acceptEncoding.includes('br') && entry.brotli.length < entry.body.length) {
    res.setHeader('Content-Encoding', 'br');
    payload = entry.brotli;
  } else if (acceptEncoding.includes('gzip') && entry.gzip.length < entry.body.length) {
    res.setHeader('Content-Encoding', 'gzip');
    payload = entry.gzip;
  }

  res.setHeader('Content-Length', String(payload.length));
  res.statusCode = 200;
  res.end(payload);
}

/** Exposed for tests to reset in-memory state cleanly. */
export function resetFeedCache(): void {
  cache = null;
  inFlightRefresh = null;
  inFlightKey = null;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  loadLocalEnv();

  const ghostBaseUrl = resolveGhostBaseUrl();
  const rssUrl = process.env.FEED_URL || `${ghostBaseUrl}/rss/`;
  const contentApiKey = (process.env.GHOST_CONTENT_API_KEY ?? '').trim();
  const cacheTtlMs = parsePositiveInt(process.env.FEED_CACHE_TTL_MS, DEFAULT_CACHE_TTL_MS);
  const staleTtlMs = parsePositiveInt(process.env.FEED_STALE_TTL_MS, DEFAULT_STALE_TTL_MS);
  const freshSeconds = Math.max(1, Math.floor(cacheTtlMs / 1000));
  const staleSeconds = Math.max(freshSeconds, Math.floor(staleTtlMs / 1000));

  // 1. Generate a random nonce for this specific request
  const nonce = randomBytes(16).toString('base64');
  const feedOrigin = new URL(rssUrl).origin;

  // 2. Construct the CSP string
  const csp = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic';
    style-src 'self' 'unsafe-inline';
    img-src 'self' data: https: ${feedOrigin};
    connect-src 'self' ${feedOrigin};
    object-src 'none';
    base-uri 'self';
  `.replace(/\s{2,}/g, ' ').trim();

  res.setHeader('Content-Security-Policy', csp);

  const cacheKey = `${ghostBaseUrl}|${rssUrl}|${contentApiKey ? 'api' : 'rss'}`;
  const now = Date.now();
  const matchingCache = cache && cache.key === cacheKey ? cache : null;
  const age = matchingCache ? now - matchingCache.fetchedAt : Infinity;

  // 3. Fresh cache hit -> zero upstream load
  if (matchingCache && age <= cacheTtlMs) {
    sendCachedResponse(req, res, matchingCache, 'HIT', freshSeconds, staleSeconds);
    return;
  }

  // 4. Stale-While-Revalidate hit -> serve immediately & refresh once in background
  if (matchingCache && age <= cacheTtlMs + staleTtlMs) {
    void refreshFeed(cacheKey, ghostBaseUrl, rssUrl, contentApiKey).catch((err) => {
      console.warn(
        '[api/feed] Background refresh failed:',
        err instanceof Error ? err.message : err
      );
    });
    sendCachedResponse(req, res, matchingCache, 'STALE', freshSeconds, staleSeconds);
    return;
  }

  // 5. Cache miss -> single-flight upstream fetch (fall back to stale cache if upstream fails)
  try {
    const fresh = await refreshFeed(cacheKey, ghostBaseUrl, rssUrl, contentApiKey);
    sendCachedResponse(req, res, fresh, 'MISS', freshSeconds, staleSeconds);
  } catch {
    if (matchingCache) {
      sendCachedResponse(
        req,
        res,
        matchingCache,
        'STALE-ERROR',
        freshSeconds,
        staleSeconds
      );
      return;
    }

    res.statusCode = 502;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Failed to fetch feed' }));
  }
}
