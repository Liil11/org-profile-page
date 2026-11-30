import type { FeedItem } from '../types/feed';

const NS_CONTENT = 'http://purl.org/rss/1.0/modules/content/';
const NS_DC = 'http://purl.org/dc/elements/1.1/';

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

function slugFromLink(link: string): string {
  try {
    const { pathname } = new URL(link);
    const trimmed = pathname.replace(/\/+$/, '');
    return trimmed.slice(trimmed.lastIndexOf('/') + 1);
  } catch {
    return link;
  }
}

export function parseRss(xmlString: string): FeedItem[] {
  const doc = new DOMParser().parseFromString(xmlString, 'text/xml');

  if (doc.querySelector('parsererror')) {
    throw new Error('Invalid XML');
  }

  const items = Array.from(doc.querySelectorAll('item'));

  return items.map((item) => {
    const link = textOf(item, 'link');
    const description = textOf(item, 'description');
    const content = textOf(item, 'content:encoded', [NS_CONTENT, 'encoded']);

    return {
      id: textOf(item, 'guid') || link,
      slug: slugFromLink(link),
      title: textOf(item, 'title'),
      link,
      pubDate: textOf(item, 'pubDate'),
      description,
      content: content || description,
      author: textOf(item, 'dc:creator', [NS_DC, 'creator']) || 'BKPSDM Kota Sukabumi',
      categories: Array.from(item.querySelectorAll('category')).map(
        (c) => c.textContent ?? ''
      ),
    };
  });
}