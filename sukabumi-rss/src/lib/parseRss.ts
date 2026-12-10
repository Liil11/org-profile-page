import type { FeedItem } from '../types/feed';
import { sanitizeUrl } from './sanitize';

const NS_CONTENT = 'http://purl.org/rss/1.0/modules/content/';
const NS_DC = 'http://purl.org/dc/elements/1.1/';
const NS_MEDIA = 'http://search.yahoo.com/mrss/';

function textOf(
  item: Element,
  qualified: string,
  ns?: [string, string]
): string {
  if (ns) {
    const el = item.getElementsByTagNameNS(ns[0], ns[1])[0];
    if (el?.textContent) return el.textContent;
  }
  const el = item.getElementsByTagName(qualified)[0];
  return el?.textContent ?? '';
}

export function firstImageFromHtml(html: string): string | undefined {
  const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return imgMatch?.[1];
}

function imageOf(item: Element, htmlFallback: string): string | undefined {
  const mediaEl =
    item.getElementsByTagNameNS(NS_MEDIA, 'content')[0] ??
    item.getElementsByTagName('media:content')[0];
  const mediaUrl = mediaEl?.getAttribute('url');
  if (mediaUrl) return mediaUrl;

  const enclosure = item.getElementsByTagName('enclosure')[0];
  const enclosureUrl = enclosure?.getAttribute('url');
  if (enclosureUrl) return enclosureUrl;

  return firstImageFromHtml(htmlFallback);
}

export function slugFromLink(link: string): string {
  try {
    const { pathname } = new URL(link);
    const trimmed = pathname.replace(/\/+$/, '');
    return trimmed.slice(trimmed.lastIndexOf('/') + 1);
  } catch {
    return link;
  }
}

export function hostnameOf(url: string): string | undefined {
  try {
    return new URL(url).hostname.replace(/^www\./i, '');
  } catch {
    return undefined;
  }
}

function isLocalHostUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === 'localhost' || host === '127.0.0.1' || host === '::1';
  } catch {
    return false;
  }
}

/**
 * Extracts an embedded external source URL (e.g. from content-updater's
 * "Sumber asli: <a href='...'>") and strips that trailing paragraph from body.
 */
export function extractExternalSource(
  html: string,
  itemLink: string,
  channelHost?: string
): { sourceUrl?: string; sourceName?: string; cleanedHtml: string } {
  const sourceParaRegex =
    /<p[^>]*>\s*(?:<em[^>]*>)?\s*Sumber(?:\s+asli)?\s*:\s*<a[^>]+href=["'](https?:\/\/[^"']+)["'][^>]*>[\s\S]*?<\/a>\s*(?:<\/em>)?\s*<\/p>/i;

  const match = html.match(sourceParaRegex);
  if (match?.[1]) {
    const url = match[1];
    return {
      sourceUrl: url,
      sourceName: hostnameOf(url),
      cleanedHtml: html.replace(sourceParaRegex, '').trim(),
    };
  }

  // Fallback: if item <link> itself points to an external site (not localhost and not current app host)
  if (itemLink && /^https?:\/\//i.test(itemLink) && !isLocalHostUrl(itemLink)) {
    const linkHost = hostnameOf(itemLink);
    const appHost =
      typeof window !== 'undefined'
        ? window.location.hostname.replace(/^www\./i, '')
        : undefined;

    if (linkHost && linkHost !== appHost && (!channelHost || linkHost !== channelHost || !isLocalHostUrl(`http://${channelHost}`))) {
      return {
        sourceUrl: itemLink,
        sourceName: linkHost,
        cleanedHtml: html,
      };
    }
  }

  return { cleanedHtml: html };
}

export function parseRss(xmlString: string): FeedItem[] {
  const doc = new DOMParser().parseFromString(xmlString, 'text/xml');

  if (doc.querySelector('parsererror')) {
    throw new Error('Invalid XML');
  }

  const channelLink = doc.querySelector('channel > link')?.textContent ?? '';
  const channelHost = hostnameOf(channelLink);
  const items = Array.from(doc.querySelectorAll('item'));

  return items.map((item) => {
    const link = textOf(item, 'link');
    const description = textOf(item, 'description');
    const content = textOf(item, 'content:encoded', [NS_CONTENT, 'encoded']);
    const rawBody = content || description;
    const { sourceUrl, sourceName, cleanedHtml } = extractExternalSource(
      rawBody,
      link,
      channelHost
    );

    return {
      id: textOf(item, 'guid') || link,
      slug: slugFromLink(link),
      title: textOf(item, 'title'),
      link: sanitizeUrl(link, { allowRelative: false }) ?? '',
      sourceUrl: sanitizeUrl(sourceUrl, { allowRelative: false }),
      sourceName,
      pubDate: textOf(item, 'pubDate'),
      description,
      content: cleanedHtml,
      author: textOf(item, 'dc:creator', [NS_DC, 'creator']) || 'BKPSDM Kota Sukabumi',
      categories: Array.from(item.querySelectorAll('category')).map(
        (c) => c.textContent ?? ''
      ),
      image: sanitizeUrl(imageOf(item, rawBody)),
    };
  });
}
