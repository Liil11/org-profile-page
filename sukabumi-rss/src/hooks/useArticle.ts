import { useFeed } from './useFeed';
import type { FeedItem } from '../types/feed';

export function useArticle(slug: string | undefined): {
  article: FeedItem | null;
  loading: boolean;
  error: Error | null;
} {
  const { items, loading, error } = useFeed();
  const article = slug ? items.find((i) => i.slug === slug) ?? null : null;
  return { article, loading, error };
}