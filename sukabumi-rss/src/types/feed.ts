export interface FeedItem {
  id: string;           // guid (falls back to link)
  slug: string;         // last path segment from link
  title: string;
  link: string;         // original URL on sukabumitimes.com
  pubDate: string;
  description: string;  // RSS <description> (excerpt, may contain HTML)
  content: string;      // <content:encoded> full body, falls back to description
  author: string;       // <dc:creator>
  categories: string[];
}

export interface UseFeedResult {
  items: FeedItem[];
  loading: boolean;
  error: Error | null;
}