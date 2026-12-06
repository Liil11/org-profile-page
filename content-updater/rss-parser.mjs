/**
 * Zero-dependency RSS 2.0 XML parser for WordPress / Ghost / standard RSS feeds.
 */

function decodeEntities(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
}

function getTag(block, tagName) {
  const escaped = tagName.replace(':', '\\:');
  const re = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, 'i');
  const match = block.match(re);
  return match ? decodeEntities(match[1]) : '';
}

function getAllTags(block, tagName) {
  const escaped = tagName.replace(':', '\\:');
  const re = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, 'gi');
  const results = [];
  for (const match of block.matchAll(re)) {
    const val = decodeEntities(match[1]);
    if (val) results.push(val);
  }
  return results;
}

function extractImage(itemXml, html) {
  const mediaMatch = itemXml.match(/<media:content[^>]+url=["']([^"']+)["']/i);
  if (mediaMatch?.[1]) return decodeEntities(mediaMatch[1]);

  const enclosureMatch = itemXml.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
  if (enclosureMatch?.[1]) return decodeEntities(enclosureMatch[1]);

  const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch?.[1]) return decodeEntities(imgMatch[1]);

  return undefined;
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugFromLink(link, fallbackTitle) {
  try {
    const { pathname } = new URL(link);
    const trimmed = pathname.replace(/\/+$/, '');
    const last = trimmed.slice(trimmed.lastIndexOf('/') + 1);
    if (last) {
      return last
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 180);
    }
  } catch {
    // fallback to title
  }
  return fallbackTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180);
}

function toIsoDate(pubDate) {
  if (!pubDate) return undefined;
  const d = new Date(pubDate);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

/**
 * Parses RSS XML into Ghost-ready post objects.
 * @param {string} xml
 * @param {{ includeSourceLink?: boolean }} [options]
 */
export function parseRssToGhostPosts(xml, options = {}) {
  const { includeSourceLink = true } = options;
  const itemMatches = xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) || [];

  return itemMatches.map((itemXml) => {
    const title = getTag(itemXml, 'title') || 'Untitled';
    const link = getTag(itemXml, 'link');
    const description = getTag(itemXml, 'description');
    const contentEncoded = getTag(itemXml, 'content:encoded');
    const pubDate = getTag(itemXml, 'pubDate');
    const categories = getAllTags(itemXml, 'category');

    let html = contentEncoded || (description ? `<p>${description}</p>` : '');
    if (includeSourceLink && link) {
      html += `\n<p><em>Sumber asli: <a href="${link}" target="_blank" rel="noopener noreferrer">${link}</a></em></p>`;
    }

    const plainExcerpt = stripHtml(description || contentEncoded).slice(0, 290);
    const feature_image = extractImage(itemXml, html);

    return {
      slug: slugFromLink(link, title),
      title,
      html,
      excerpt: plainExcerpt || undefined,
      feature_image,
      tags: categories.length > 0 ? categories : ['Berita'],
      published_at: toIsoDate(pubDate),
      status: 'published',
      source_url: link || undefined,
    };
  });
}
