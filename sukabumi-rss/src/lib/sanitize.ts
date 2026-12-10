const CSS_UNSAFE_CHARS = /["'()\\\r\n\t\f]/;

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

/**
 * Validates and normalizes untrusted URLs to deny javascript:, vbscript:, data:,
 * blob:, control-character smuggling, and protocol-relative // redirects.
 */
export function sanitizeUrl(
  raw: string | undefined | null,
  options: { allowMailto?: boolean; allowTel?: boolean; allowRelative?: boolean } = {}
): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed || hasControlChars(trimmed)) return undefined;

  const { allowMailto = false, allowTel = false, allowRelative = true } = options;

  // Allow single-slash relative paths (never protocol-relative "//evil.com")
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    if (protocol === 'http:' || protocol === 'https:') {
      return parsed.href;
    }
    if (allowMailto && protocol === 'mailto:') {
      return parsed.href;
    }
    if (allowTel && protocol === 'tel:') {
      return parsed.href;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * Validates an image URL for safe interpolation inside CSS url("...").
 * Prevents CSS injection / breakout via quotes, parentheses, backslashes, or newlines.
 */
export function sanitizeCssUrl(raw: string | undefined | null): string | undefined {
  const safe = sanitizeUrl(raw, { allowRelative: true });
  if (!safe || CSS_UNSAFE_CHARS.test(safe)) return undefined;
  return safe;
}

/**
 * Encodes a dynamic article slug safely for internal router links.
 */
export function sanitizeSlug(raw: string | undefined | null): string {
  const cleaned = (raw ?? '').trim().replace(/^\/+|\/+$/g, '');
  return encodeURIComponent(cleaned);
}
