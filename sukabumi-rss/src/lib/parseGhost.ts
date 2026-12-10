import type { FeedItem } from '../types/feed';
import {
  extractExternalSource,
  firstImageFromHtml,
  hostnameOf,
  slugFromLink,
} from './parseRss';
import { sanitizeUrl } from './sanitize';

interface GhostTag {
  name?: string;
  visibility?: string;
}

interface GhostAuthor {
  name?: string;
}

interface GhostPost {
  id?: string;
  uuid?: string;
  slug?: string;
  title?: string;
  html?: string | null;
  url?: string;
  feature_image?: string | null;
  published_at?: string | null;
  created_at?: string | null;
  custom_excerpt?: string | null;
  excerpt?: string | null;
  tags?: GhostTag[];
  primary_author?: GhostAuthor | null;
  authors?: GhostAuthor[];
}

interface GhostPostsPayload {
  posts?: GhostPost[];
}

export function parseGhostPosts(payload: unknown): FeedItem[] {
  const posts = (payload as GhostPostsPayload | null)?.posts;
  if (!Array.isArray(posts)) {
    throw new Error('Invalid Ghost Content API response');
  }

  return posts.map((post) => {
    const link = post.url ?? '';
    const ghostHost = link ? hostnameOf(link) : undefined;
    const description = post.custom_excerpt || post.excerpt || '';
    const rawBody = post.html || description;
    const { sourceUrl, sourceName, cleanedHtml } = extractExternalSource(
      rawBody,
      link,
      ghostHost
    );

    const categories = (post.tags ?? [])
      .filter(
        (tag): tag is GhostTag & { name: string } =>
          Boolean(tag?.name) &&
          tag.visibility !== 'internal' &&
          !tag.name!.startsWith('#')
      )
      .map((tag) => tag.name);

    const author =
      post.primary_author?.name ||
      post.authors?.[0]?.name ||
      'BKPSDM Kota Sukabumi';

    return {
      id: post.id || post.uuid || link || post.slug || '',
      slug: post.slug || slugFromLink(link),
      title: post.title ?? '',
      link: sanitizeUrl(link, { allowRelative: false }) ?? '',
      sourceUrl: sanitizeUrl(sourceUrl, { allowRelative: false }),
      sourceName,
      pubDate: post.published_at || post.created_at || '',
      description,
      content: cleanedHtml,
      author,
      categories,
      image: sanitizeUrl(post.feature_image || firstImageFromHtml(rawBody)),
    };
  });
}
