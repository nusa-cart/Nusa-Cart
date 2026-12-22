const ALLOWED_ALIGNMENTS = new Set(['left', 'center', 'right', 'justify']);

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'h1',
  'h2',
  'h3',
  'h4',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'del',
  'ul',
  'ol',
  'li',
  'blockquote',
  'hr',
  'a',
  'img',
  'figure',
  'figcaption',
  'div',
  'span',
  'iframe',
]);

const VOID_TAGS = new Set(['br', 'hr', 'img']);

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Allow raw 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  let candidate = '';

  if (host === 'youtu.be') {
    candidate = parsed.pathname.split('/').filter(Boolean)[0] || '';
  } else if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtube-nocookie.com'
  ) {
    if (parsed.pathname === '/watch') {
      candidate = parsed.searchParams.get('v') || '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      candidate = parsed.pathname.slice('/embed/'.length).split('/')[0] || '';
    } else if (parsed.pathname.startsWith('/shorts/')) {
      candidate = parsed.pathname.slice('/shorts/'.length).split('/')[0] || '';
    } else if (parsed.pathname.startsWith('/live/')) {
      candidate = parsed.pathname.slice('/live/'.length).split('/')[0] || '';
    }
  } else {
    return null;
  }

  return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
}

export function buildYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}`;
}

export function isSafeLinkUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/api/media/') || trimmed.startsWith('/src/assets/')) {
    return true;
  }
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function looksLikeHtml(value: string): boolean {
  return /<\/?(p|h[1-4]|div|ul|ol|li|strong|b|em|i|u|s|blockquote|hr|img|iframe|br|figure|a)\b/i.test(
    value
  );
}

export function sanitizeTextAlign(raw: string | null | undefined): 'left' | 'center' | 'right' | 'justify' | undefined {
  if (!raw) return undefined;
  const normalized = raw.trim().toLowerCase();
  if (ALLOWED_ALIGNMENTS.has(normalized)) {
    return normalized as 'left' | 'center' | 'right' | 'justify';
  }
  return undefined;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function serializeSanitizedNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return escapeHtmlText(node.textContent || '');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return '';
  }

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  // Drop dangerous container elements entirely
  if (tag === 'script' || tag === 'style' || tag === 'object' || tag === 'embed' || tag === 'svg' || tag === 'math') {
    return '';
  }

  // Unwrap unknown tags while keeping sanitized inner text/children
  if (!ALLOWED_TAGS.has(tag)) {
    return Array.from(el.childNodes).map(serializeSanitizedNode).join('');
  }

  if (tag === 'iframe') {
    const src = el.getAttribute('src') || '';
    const videoId = extractYouTubeId(src);
    if (!videoId) return '';
    const embedUrl = buildYouTubeEmbedUrl(videoId);
    return `<div data-youtube-embed="true"><iframe src="${escapeHtmlAttr(embedUrl)}" title="Video YouTube" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
  }

  if (tag === 'img') {
    const src = el.getAttribute('src') || '';
    if (!isSafeImageUrl(src)) return '';
    const alt = escapeHtmlAttr((el.getAttribute('alt') || 'Foto produk').slice(0, 140));
    return `<img src="${escapeHtmlAttr(src)}" alt="${alt}" loading="lazy" referrerpolicy="no-referrer" />`;
  }

  if (tag === 'br' || tag === 'hr') {
    return `<${tag} />`;
  }

  const attrs: string[] = [];

  const alignAttr = sanitizeTextAlign(el.style?.textAlign || el.getAttribute('align'));
  if (alignAttr && (tag === 'p' || tag === 'div' || tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'blockquote' || tag === 'li' || tag === 'figure')) {
    attrs.push(`style="text-align:${alignAttr}"`);
  }

  if (tag === 'a') {
    const href = (el.getAttribute('href') || '').trim();
    if (isSafeLinkUrl(href)) {
      attrs.push(`href="${escapeHtmlAttr(href)}"`);
      attrs.push('target="_blank"');
      attrs.push('rel="noopener noreferrer"');
    }
  }

  if (tag === 'div' && el.getAttribute('data-youtube-embed') === 'true') {
    const innerIframe = el.querySelector('iframe');
    if (innerIframe) {
      const videoId = extractYouTubeId(innerIframe.getAttribute('src') || '');
      if (videoId) {
        return `<div data-youtube-embed="true"><iframe src="${escapeHtmlAttr(buildYouTubeEmbedUrl(videoId))}" title="Video YouTube" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
      }
      return '';
    }
  }

  const inner = VOID_TAGS.has(tag)
    ? ''
    : Array.from(el.childNodes).map(serializeSanitizedNode).join('');

  return `<${tag}${attrs.length ? ` ${attrs.join(' ')}` : ''}>${inner}</${tag}>`;
}

export function sanitizeRichHtml(rawHtml: string): string {
  const input = (rawHtml || '').trim();
  if (!input) return '';
  if (typeof DOMParser === 'undefined') {
    return escapeHtmlText(input);
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(input, 'text/html');
  return Array.from(doc.body.childNodes).map(serializeSanitizedNode).join('');
}

export function extractPlainText(input: string): string {
  if (!input) return '';
  if (!looksLikeHtml(input)) return input.replace(/\s+/g, ' ').trim();
  if (typeof DOMParser === 'undefined') {
    return input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const doc = new DOMParser().parseFromString(input, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64);
}
