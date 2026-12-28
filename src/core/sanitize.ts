export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeHttpsOrRelativeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'h2',
  'h3',
  'h4',
  'blockquote',
  'ul',
  'ol',
  'li',
]);

function escapeText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanNode(node: Node): string {
  if (node.nodeType === 3) {
    return escapeText(node.textContent ?? '');
  }
  if (node.nodeType !== 1) return '';
  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  if (tag === 'script' || tag === 'style' || tag === 'iframe' || tag === 'object' || tag === 'embed' || tag === 'svg') {
    return '';
  }
  const inner = Array.from(el.childNodes).map(cleanNode).join('');
  if (!ALLOWED_TAGS.has(tag)) {
    return inner;
  }
  if (tag === 'br') return '<br />';
  return `<${tag}>${inner}</${tag}>`;
}

/**
 * Strips all attributes, scripts, handlers, and disallowed tags from rich-text HTML.
 */
export function sanitizeRichHtml(raw: string): string {
  if (!raw) return '';
  if (typeof DOMParser === 'undefined') {
    return escapeText(raw).replace(/\n/g, '<br />');
  }
  const doc = new DOMParser().parseFromString(raw, 'text/html');
  return Array.from(doc.body.childNodes).map(cleanNode).join('');
}
