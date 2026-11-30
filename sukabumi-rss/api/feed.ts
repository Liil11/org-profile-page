import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomBytes } from 'node:crypto';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  // 1. Generate a random nonce for this specific request
  const nonce = randomBytes(16).toString('base64');

  // 2. Construct the CSP string
  const csp = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic';
    style-src 'self' 'unsafe-inline';
    img-src 'self' data: https:;
    connect-src 'self' https://sukabumitimes.com;
    object-src 'none';
    base-uri 'self';
  `.replace(/\s{2,}/g, ' ').trim(); // Cleans up the whitespace

  // 3. Set the headers
  res.setHeader('Content-Security-Policy', csp);
  
  // If you were serving HTML, you would inject the nonce into your script tags:
  // <script nonce="${nonce}" src="/app.js"></script>

  // 4. Continue with your API logic (e.g., fetching the feed)
  try {
    const upstream = await fetch('https://sukabumitimes.com/tag/bkpsdm/feed/');
    const xml = await upstream.text();

    res.setHeader('Content-Type', 'application/xml');
    res.statusCode = 200;
    res.end(xml);
  } catch {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Failed to fetch feed' }));
  }
}