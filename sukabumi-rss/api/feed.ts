import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomBytes } from 'node:crypto';

const FEED_URL = process.env.FEED_URL || 'http://localhost:2368/rss/';

export default async function handler(
  _req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  // 1. Generate a random nonce for this specific request
  const nonce = randomBytes(16).toString('base64');
  const feedOrigin = new URL(FEED_URL).origin;

  // 2. Construct the CSP string
  const csp = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic';
    style-src 'self' 'unsafe-inline';
    img-src 'self' data: https: ${feedOrigin};
    connect-src 'self' ${feedOrigin};
    object-src 'none';
    base-uri 'self';
  `.replace(/\s{2,}/g, ' ').trim(); // Cleans up the whitespace

  // 3. Set the headers
  res.setHeader('Content-Security-Policy', csp);

  // 4. Fetch the RSS feed from Ghost
  try {
    const upstream = await fetch(FEED_URL);
    if (!upstream.ok) {
      throw new Error(`Upstream responded with ${upstream.status}`);
    }
    const xml = await upstream.text();

    res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
    res.statusCode = 200;
    res.end(xml);
  } catch {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Failed to fetch feed' }));
  }
}
