// api/feed.ts
import type { IncomingMessage, ServerResponse } from 'node:http';

export default async function handler(
  _req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  try {
    const upstream = await fetch('https://sukabumitimes.com/tag/bkpsdm/feed/');
    if (!upstream.ok) throw new Error(`Upstream ${upstream.status}`);

    const xml = await upstream.text();

    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.statusCode = 200;
    res.end(xml);
  } catch {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Failed to fetch feed' }));
  }
}