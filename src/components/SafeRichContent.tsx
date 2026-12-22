import React, { useMemo } from 'react';
import {
  buildYouTubeEmbedUrl,
  extractYouTubeId,
  isSafeImageUrl,
  isSafeLinkUrl,
  looksLikeHtml,
  sanitizeTextAlign,
} from '../lib/richContent';

interface SafeRichContentProps {
  content: string;
  className?: string;
}

const ALIGN_CLASS: Record<'left' | 'center' | 'right' | 'justify', string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
  justify: 'text-justify',
};

function renderDomNode(node: Node, key: string): React.ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  if (
    tag === 'script' ||
    tag === 'style' ||
    tag === 'object' ||
    tag === 'embed' ||
    tag === 'svg' ||
    tag === 'math'
  ) {
    return null;
  }

  const children = Array.from(el.childNodes).map((child, idx) =>
    renderDomNode(child, `${key}-${idx}`)
  );

  const align = sanitizeTextAlign(el.style?.textAlign || el.getAttribute('align'));
  const alignCls = align ? ALIGN_CLASS[align] : '';

  switch (tag) {
    case 'h1':
      return (
        <h1
          key={key}
          className={`font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-tight mt-5 mb-2.5 ${alignCls}`}
        >
          {children}
        </h1>
      );
    case 'h2':
      return (
        <h2
          key={key}
          className={`font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug mt-4 mb-2 ${alignCls}`}
        >
          {children}
        </h2>
      );
    case 'h3':
      return (
        <h3
          key={key}
          className={`font-display text-lg font-semibold text-slate-900 leading-snug mt-3.5 mb-1.5 ${alignCls}`}
        >
          {children}
        </h3>
      );
    case 'h4':
      return (
        <h4
          key={key}
          className={`font-display text-base font-semibold text-slate-900 mt-3 mb-1 ${alignCls}`}
        >
          {children}
        </h4>
      );
    case 'p':
      return (
        <p
          key={key}
          className={`text-sm sm:text-[15px] text-slate-700 leading-relaxed my-2.5 ${alignCls}`}
        >
          {children}
        </p>
      );
    case 'div': {
      const iframe = el.querySelector(':scope > iframe');
      if (iframe && el.getAttribute('data-youtube-embed') === 'true') {
        const videoId = extractYouTubeId(iframe.getAttribute('src') || '');
        if (!videoId) return null;
        return (
          <div
            key={key}
            className="my-4 aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900"
          >
            <iframe
              src={buildYouTubeEmbedUrl(videoId)}
              title="Video YouTube produk"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>
        );
      }
      return (
        <div key={key} className={`text-sm sm:text-[15px] text-slate-700 leading-relaxed my-2 ${alignCls}`}>
          {children}
        </div>
      );
    }
    case 'strong':
    case 'b':
      return (
        <strong key={key} className="font-semibold text-slate-900">
          {children}
        </strong>
      );
    case 'em':
    case 'i':
      return (
        <em key={key} className="italic">
          {children}
        </em>
      );
    case 'u':
      return (
        <u key={key} className="underline underline-offset-2">
          {children}
        </u>
      );
    case 's':
    case 'strike':
    case 'del':
      return (
        <s key={key} className="line-through text-slate-500">
          {children}
        </s>
      );
    case 'ul':
      return (
        <ul
          key={key}
          className={`list-disc pl-5 my-2.5 space-y-1.5 text-sm sm:text-[15px] text-slate-700 leading-relaxed ${alignCls}`}
        >
          {children}
        </ul>
      );
    case 'ol':
      return (
        <ol
          key={key}
          className={`list-decimal pl-5 my-2.5 space-y-1.5 text-sm sm:text-[15px] text-slate-700 leading-relaxed ${alignCls}`}
        >
          {children}
        </ol>
      );
    case 'li':
      return (
        <li key={key} className={alignCls}>
          {children}
        </li>
      );
    case 'blockquote':
      return (
        <blockquote
          key={key}
          className={`my-3 border-l-4 border-blue-600 bg-blue-50/50 pl-4 pr-3 py-2.5 text-sm text-slate-700 italic rounded-r-lg ${alignCls}`}
        >
          {children}
        </blockquote>
      );
    case 'hr':
      return <hr key={key} className="my-5 border-slate-200" />;
    case 'br':
      return <br key={key} />;
    case 'a': {
      const href = (el.getAttribute('href') || '').trim();
      if (!isSafeLinkUrl(href)) {
        return <React.Fragment key={key}>{children}</React.Fragment>;
      }
      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-700 font-medium underline underline-offset-2 hover:text-blue-800"
        >
          {children}
        </a>
      );
    }
    case 'img': {
      const src = (el.getAttribute('src') || '').trim();
      if (!isSafeImageUrl(src)) return null;
      const alt = (el.getAttribute('alt') || 'Foto deskripsi produk').slice(0, 140);
      return (
        <img
          key={key}
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="my-4 max-w-full h-auto rounded-xl border border-slate-200 block"
        />
      );
    }
    case 'iframe': {
      const videoId = extractYouTubeId(el.getAttribute('src') || '');
      if (!videoId) return null;
      return (
        <div
          key={key}
          className="my-4 aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900"
        >
          <iframe
            src={buildYouTubeEmbedUrl(videoId)}
            title="Video YouTube produk"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      );
    }
    case 'figure':
      return (
        <figure key={key} className={`my-4 ${alignCls}`}>
          {children}
        </figure>
      );
    case 'figcaption':
      return (
        <figcaption key={key} className="text-xs text-slate-500 mt-1.5 text-center">
          {children}
        </figcaption>
      );
    case 'span':
    default:
      return <React.Fragment key={key}>{children}</React.Fragment>;
  }
}

export const SafeRichContent: React.FC<SafeRichContentProps> = ({
  content,
  className = '',
}) => {
  const renderedNodes = useMemo(() => {
    const trimmed = (content || '').trim();
    if (!trimmed) return null;

    if (!looksLikeHtml(trimmed)) {
      return trimmed.split(/\n{2,}/).map((para, idx) => (
        <p
          key={`p-${idx}`}
          className="text-sm sm:text-[15px] text-slate-600 leading-relaxed whitespace-pre-line my-2"
        >
          {para.trim()}
        </p>
      ));
    }

    if (typeof DOMParser === 'undefined') {
      return (
        <p className="text-sm text-slate-600 leading-relaxed">
          {trimmed.replace(/<[^>]+>/g, ' ')}
        </p>
      );
    }

    const doc = new DOMParser().parseFromString(trimmed, 'text/html');
    return Array.from(doc.body.childNodes).map((node, idx) =>
      renderDomNode(node, `n-${idx}`)
    );
  }, [content]);

  return <div className={className}>{renderedNodes}</div>;
};
