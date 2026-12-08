import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let envLoaded = false;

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
  url.searchParams.set('limit', 'all');
  url.searchParams.set('order', 'published_at desc');
  return url.toString();
}

export default async function handler(
  _req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  loadLocalEnv();

  const ghostBaseUrl = resolveGhostBaseUrl();
  const rssUrl = process.env.FEED_URL || `${ghostBaseUrl}/rss/`;
  const contentApiKey = (process.env.GHOST_CONTENT_API_KEY ?? '').trim();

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

  // 3. Set the headers
  res.setHeader('Content-Security-Policy', csp);

  // 4. Primary: Ghost Content API (returns all published posts without the 15-item RSS cap)
  if (contentApiKey) {
    try {
      const apiUrl = buildContentApiUrl(ghostBaseUrl, contentApiKey);
      const upstream = await fetch(apiUrl, {
        headers: { Accept: 'application/json' },
      });

      if (!upstream.ok) {
        throw new Error(`Ghost Content API responded with ${upstream.status}`);
      }

      const json = await upstream.text();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('X-Feed-Source', 'ghost-content-api');
      res.statusCode = 200;
      res.end(json);
      return;
    } catch (err) {
      console.warn(
        '[api/feed] Ghost Content API failed, falling back to RSS:',
        err instanceof Error ? err.message : err
      );
    }
  }

  // 5. Fallback: Fetch the RSS feed from Ghost
  try {
    const upstream = await fetch(rssUrl);
    if (!upstream.ok) {
      throw new Error(`Upstream RSS responded with ${upstream.status}`);
    }
    const xml = await upstream.text();

    res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
    res.setHeader('X-Feed-Source', contentApiKey ? 'rss-fallback' : 'rss');
    res.statusCode = 200;
    res.end(xml);
  } catch {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Failed to fetch feed' }));
  }
}
