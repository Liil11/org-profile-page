'use client';
import { useEffect, useState } from 'react';
import type { FeedItem, UseFeedResult } from '../types/feed';
import { parseRss } from '../lib/parseRss';
import { parseGhostPosts } from '../lib/parseGhost';
import { sanitizeUrl } from '../lib/sanitize';

const CLIENT_FRESH_TTL_MS = 3 * 60 * 1000; // 3 minutes fresh
const CLIENT_STALE_TTL_MS = 15 * 60 * 1000; // 15 minutes stale-while-revalidate
const STORAGE_PREFIX = 'bkpsdm_feed_cache_v1:';

interface ClientCacheEntry {
  items: FeedItem[];
  fetchedAt: number;
}

const memoryCache = new Map<string, ClientCacheEntry>();
const inFlightRequests = new Map<string, Promise<FeedItem[]>>();

function isValidCachedItem(value: unknown): value is FeedItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<FeedItem>;
  return (
    typeof item.id === 'string' &&
    typeof item.slug === 'string' &&
    typeof item.title === 'string' &&
    typeof item.link === 'string' &&
    typeof item.pubDate === 'string' &&
    typeof item.description === 'string' &&
    typeof item.content === 'string' &&
    typeof item.author === 'string' &&
    Array.isArray(item.categories) &&
    item.categories.every((c) => typeof c === 'string')
  );
}

function readCache(url: string): ClientCacheEntry | null {
  const mem = memoryCache.get(url);
  if (mem) return mem;

  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}${url}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ClientCacheEntry>;
    if (
      !Array.isArray(parsed.items) ||
      typeof parsed.fetchedAt !== 'number' ||
      !parsed.items.every(isValidCachedItem)
    ) {
      return null;
    }
    const sanitizedItems: FeedItem[] = parsed.items.map((item) => ({
      ...item,
      link: sanitizeUrl(item.link, { allowRelative: false }) ?? '',
      sourceUrl: sanitizeUrl(item.sourceUrl, { allowRelative: false }),
      image: sanitizeUrl(item.image),
    }));
    const entry: ClientCacheEntry = {
      items: sanitizedItems,
      fetchedAt: parsed.fetchedAt,
    };
    memoryCache.set(url, entry);
    return entry;
  } catch {
    return null;
  }
}

function writeCache(url: string, items: FeedItem[]): void {
  const entry: ClientCacheEntry = { items, fetchedAt: Date.now() };
  memoryCache.set(url, entry);

  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(`${STORAGE_PREFIX}${url}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function fetchFeedOnce(url: string): Promise<FeedItem[]> {
  const existing = inFlightRequests.get(url);
  if (existing) return existing;

  const request = fetch(url)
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
      writeCache(url, parsed);
      return parsed;
    })
    .finally(() => {
      if (inFlightRequests.get(url) === request) {
        inFlightRequests.delete(url);
      }
    });

  inFlightRequests.set(url, request);
  return request;
}

export function useFeed(url = '/api/feed'): UseFeedResult {
  const initialEntry = readCache(url);
  const initialAge = initialEntry ? Date.now() - initialEntry.fetchedAt : Infinity;
  const hasUsableInitial =
    initialEntry !== null && initialAge <= CLIENT_STALE_TTL_MS;

  const [items, setItems] = useState<FeedItem[]>(() =>
    hasUsableInitial ? initialEntry.items : []
  );
  const [loading, setLoading] = useState<boolean>(() => !hasUsableInitial);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    const cached = readCache(url);
    const age = cached ? Date.now() - cached.fetchedAt : Infinity;

    // Fresh cache hit -> zero network request
    if (cached && age <= CLIENT_FRESH_TTL_MS) {
      return;
    }

    const hasStale = cached !== null && age <= CLIENT_STALE_TTL_MS;

    fetchFeedOnce(url)
      .then((parsed) => {
        if (!cancelled) {
          setItems(parsed);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          // Keep stale data visible if background revalidation fails
          if (!hasStale) {
            setError(err instanceof Error ? err : new Error('Unknown error'));
          }
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  return { items, loading, error };
}
