export interface FeedItem {
  id: string;           // guid (falls back to link)
  slug: string;         // last path segment from link
  title: string;
  link: string;         // URL from RSS <link>
  sourceUrl?: string;   // External provider article URL (if from external feed)
  sourceName?: string;  // External provider domain/name (e.g. sukabumitimes.com)
  pubDate: string;
  description: string;  // RSS <description> (excerpt, may contain HTML)
  content: string;      // <content:encoded> full body, falls back to description
  author: string;       // <dc:creator>
  categories: string[];
  image?: string;       // <media:content url="..."> or first <img> in content
}

export interface UseFeedResult {
  items: FeedItem[];
  loading: boolean;
  error: Error | null;
}
