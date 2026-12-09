export interface AttachmentFile {
  url: string;
  title: string;
  filename: string;
  caption?: string;
  size?: string;
  extension: string;
}

const FILE_EXTENSIONS = new Set([
  'pdf',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'ppt',
  'pptx',
  'odt',
  'ods',
  'odp',
  'rtf',
  'txt',
  'csv',
  'zip',
  'rar',
  '7z',
]);

function isSafeUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function filenameFromUrl(rawUrl: string): string {
  try {
    const pathname = rawUrl.startsWith('/')
      ? rawUrl.split(/[?#]/)[0]
      : new URL(rawUrl).pathname;
    const segment = pathname.replace(/\/+$/, '').split('/').pop() ?? '';
    return decodeURIComponent(segment) || 'dokumen';
  } catch {
    return 'dokumen';
  }
}

function extensionOf(filename: string, url: string): string {
  const fromName = filename.match(/\.([a-z0-9]{1,6})$/i)?.[1];
  if (fromName) return fromName.toUpperCase();

  const cleanPath = url.split(/[?#]/)[0];
  const fromUrl = cleanPath.match(/\.([a-z0-9]{1,6})$/i)?.[1];
  if (fromUrl) return fromUrl.toUpperCase();

  return 'FILE';
}

function isDownloadableLink(anchor: HTMLAnchorElement, href: string): boolean {
  if (anchor.hasAttribute('download')) return true;

  const cleanPath = href.split(/[?#]/)[0].toLowerCase();
  if (cleanPath.includes('/content/files/')) return true;

  const extMatch = cleanPath.match(/\.([a-z0-9]{1,6})$/);
  if (extMatch && FILE_EXTENSIONS.has(extMatch[1])) return true;

  if (/^https?:\/\/(drive|docs)\.google\.com\//i.test(href)) return true;

  return false;
}

/**
 * Extracts file attachments from Ghost post HTML:
 * 1. Ghost Koenig file cards (.kg-file-card)
 * 2. Direct file/download anchor links (<a href="...pdf" | download | /content/files/...>)
 */
export function extractAttachments(html: string): AttachmentFile[] {
  if (!html || typeof DOMParser === 'undefined') return [];

  const doc = new DOMParser().parseFromString(html, 'text/html');
  const seen = new Set<string>();
  const files: AttachmentFile[] = [];

  // 1. Ghost Koenig file cards
  const fileCards = doc.querySelectorAll('.kg-file-card');
  for (const card of fileCards) {
    const anchor = card.querySelector<HTMLAnchorElement>('a[href]');
    const href = anchor?.getAttribute('href')?.trim() ?? '';
    if (!href || !isSafeUrl(href) || seen.has(href)) continue;

    seen.add(href);
    const filename =
      card.querySelector('.kg-file-card-filename')?.textContent?.trim() ||
      filenameFromUrl(href);
    const title =
      card.querySelector('.kg-file-card-title')?.textContent?.trim() || filename;
    const caption =
      card.querySelector('.kg-file-card-caption')?.textContent?.trim() || undefined;
    const size =
      card.querySelector('.kg-file-card-filesize')?.textContent?.trim() || undefined;

    files.push({
      url: href,
      title,
      filename,
      caption,
      size,
      extension: extensionOf(filename, href),
    });
  }

  // 2. Direct downloadable file links outside .kg-file-card
  const anchors = doc.querySelectorAll<HTMLAnchorElement>('a[href]');
  for (const anchor of anchors) {
    if (anchor.closest('.kg-file-card')) continue;
    const href = anchor.getAttribute('href')?.trim() ?? '';
    if (!href || !isSafeUrl(href) || seen.has(href)) continue;
    if (!isDownloadableLink(anchor, href)) continue;

    seen.add(href);
    const filename = filenameFromUrl(href);
    const linkText = anchor.textContent?.replace(/\s+/g, ' ').trim();
    const title = linkText && !/^https?:\/\//i.test(linkText) ? linkText : filename;

    files.push({
      url: href,
      title,
      filename,
      extension: extensionOf(filename, href),
    });
  }

  return files;
}
