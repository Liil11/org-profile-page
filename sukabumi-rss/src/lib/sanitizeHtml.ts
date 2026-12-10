import DOMPurify from 'dompurify';

const SAFE_URI_REGEX = /^(?:(?:https?|mailto|tel):|\/(?!\/)|#)/i;

let hooksRegistered = false;

function ensurePurifyHooks(): void {
  if (hooksRegistered || typeof window === 'undefined') return;
  hooksRegistered = true;

  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') {
      const target = node.getAttribute('target');
      if (target && target.toLowerCase() === '_blank') {
        node.setAttribute('target', '_blank');
        node.setAttribute('rel', 'noopener noreferrer');
      } else if (target) {
        node.removeAttribute('target');
      }
    }
  });
}

/**
 * Hardened HTML sanitizer for untrusted CMS / RSS content before dangerouslySetInnerHTML.
 * Strips scripts, iframes, embeds, forms, inline styles, event handlers, data-* attributes,
 * dangerous URI schemes, and DOM clobbering vectors.
 */
export function sanitizeHtml(dirty: string): string {
  if (!dirty) return '';
  ensurePurifyHooks();

  return DOMPurify.sanitize(dirty, {
    USE_PROFILES: { html: true, svg: true, svgFilters: false },
    FORBID_TAGS: [
      'script',
      'style',
      'iframe',
      'object',
      'embed',
      'applet',
      'form',
      'input',
      'button',
      'textarea',
      'select',
      'option',
      'base',
      'meta',
      'link',
      'template',
      'noscript',
      'foreignObject',
      'animate',
      'animateTransform',
      'set',
      'use',
    ],
    FORBID_ATTR: [
      'style',
      'srcdoc',
      'formaction',
      'xlink:href',
      'autofocus',
      'autoplay',
    ],
    ALLOW_DATA_ATTR: false,
    SANITIZE_DOM: true,
    SANITIZE_NAMED_PROPS: true,
    ALLOWED_URI_REGEXP: SAFE_URI_REGEX,
  });
}
