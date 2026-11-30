export interface FeedItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
  categories: string[];
}

export interface UseFeedResult {
  items: FeedItem[];
  loading: boolean;
  error: Error | null;
}