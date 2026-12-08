'use client';
import { useEffect, useState } from 'react';
import type { FeedItem, UseFeedResult } from '../types/feed';
import { parseRss } from '../lib/parseRss';
import { parseGhostPosts } from '../lib/parseGhost';

export function useFeed(url = '/api/feed'): UseFeedResult {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(url)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const contentType = res.headers.get('content-type') ?? '';
        const text = await res.text();
        if (contentType.includes('application/json') || text.trimStart().startsWith('{')) {
          return parseGhostPosts(JSON.parse(text));
        }
        return parseRss(text);
      })
      .then((parsed) => {
        if (!cancelled) setItems(parsed);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err : new Error('Unknown error'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [url]);

  return { items, loading, error };
}
