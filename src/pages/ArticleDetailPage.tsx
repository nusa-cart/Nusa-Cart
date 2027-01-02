import React, { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  List,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { useSiteSettings } from '../context/SiteContext';
import { MATERIAL_VARIANTS } from '../data/catalog';
import { slugifyHeading } from '../lib/richContent';
import { buildWhatsAppInquiryUrl } from '../lib/whatsapp';

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

function extractTocHeadings(content: string): TocItem[] {
  const items: TocItem[] = [];
  const usedIds = new Map<string, number>();

  for (const rawBlock of content.split(/\n{2,}/)) {
    const block = rawBlock.trim();
    if (!block) continue;
    let level: 2 | 3 | null = null;
    let text = '';
    if (block.startsWith('### ')) {
      level = 3;
      text = block.replace(/^###\s+/, '').trim();
    } else if (block.startsWith('## ')) {
      level = 2;
      text = block.replace(/^##\s+/, '').trim();
    }
    if (!level || !text) continue;

    const baseId = slugifyHeading(text) || `bagian-${items.length + 1}`;
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
    items.push({ id, text, level });
  }

  return items;
}

function renderStructuredContent(content: string, toc: TocItem[]) {
  let headingCursor = 0;
  const blocks = content.split(/\n{2,}/);
  return blocks.map((rawBlock, idx) => {
    const block = rawBlock.trim();
    if (!block) return null;

    if (block.startsWith('## ')) {
      const text = block.replace(/^##\s+/, '').trim();
      const id = toc[headingCursor]?.id;
      headingCursor += 1;
      return (
        <h2
          key={idx}
          id={id}
          className="font-display text-xl sm:text-2xl font-bold text-slate-900 pt-4 tracking-tight scroll-mt-24"
        >
          {text}
        </h2>
      );
    }

    if (block.startsWith('### ')) {
      const text = block.replace(/^###\s+/, '').trim();
      const id = toc[headingCursor]?.id;
      headingCursor += 1;
      return (
        <h3
          key={idx}
          id={id}
          className="font-display text-lg font-semibold text-slate-900 pt-2 scroll-mt-24"
        >
          {text}
        </h3>
      );
    }

    const lines = block.split('\n').map((l) => l.trim());
    const isBulletList = lines.every((l) => l.startsWith('- ') || /^\d+\.\s/.test(l));
    if (isBulletList) {
      const isOrdered = /^\d+\.\s/.test(lines[0]);
      if (isOrdered) {
        return (
          <ol key={idx} className="list-decimal pl-5 space-y-2 text-sm sm:text-base text-slate-700 leading-relaxed">
            {lines.map((line, i) => (
              <li key={i}>{renderInlineBold(line.replace(/^\d+\.\s+/, ''))}</li>
            ))}
          </ol>
        );
      }
      return (
        <ul key={idx} className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-700 leading-relaxed">
          {lines.map((line, i) => (
            <li key={i}>{renderInlineBold(line.replace(/^-\s+/, ''))}</li>
          ))}
        </ul>
      );
    }

    return (
      <p key={idx} className="text-sm sm:text-base text-slate-700 leading-relaxed">
        {renderInlineBold(block)}
      </p>
    );
  });
}

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { articles, settings } = useSiteSettings();

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.status === 'Terbit'),
    [articles]
  );

  const article =
    publishedArticles.find((a) => a.slug === slug || a.id === slug) ??
    publishedArticles[0];

  const toc = useMemo(
    () => (article ? extractTocHeadings(article.content) : []),
    [article]
  );

  const relatedArticles = useMemo(
    () =>
      publishedArticles
        .filter((a) => a.id !== article?.id)
        .slice(0, 4),
    [publishedArticles, article?.id]
  );

  useEffect(() => {
    if (!article) return;
    const title = article.seoTitle || `${article.title} — ${settings.brandName}`;
    const desc = article.seoDescription || article.excerpt;

    document.title = title;
    const setMeta = (selector: string, attr: 'name' | 'property', key: string, val: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', val);
    };
    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    if (article.seoKeywords) {
      setMeta('meta[name="keywords"]', 'name', 'keywords', article.seoKeywords);
    }
  }, [article, settings.brandName]);

  if (!article) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center p-6">
        <Link to="/artikel" className="text-sm font-semibold text-blue-700">
          Kembali ke Daftar Artikel
        </Link>
      </div>
    );
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    author: {
      '@type': 'Organization',
      name: article.author || settings.companyName,
    },
    publisher: {
      '@type': 'Organization',
      name: settings.companyName,
    },
    datePublished: article.publishedAt,
    mainEntityOfPage: window.location.origin + window.location.pathname,
  };

  const waUrl = buildWhatsAppInquiryUrl(
    `Halo ${settings.companyName}, saya baru membaca artikel "${article.title}" dan ingin konsultasi pilihan cover mobil.`,
    settings.whatsappIntl
  );

  return (
    <div className="bg-section-pearl min-h-screen py-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/artikel"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Semua Artikel
          </Link>
          <span className="text-xs text-slate-500 hidden sm:inline">
            {article.category} · {article.readMinutes} menit baca
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Article Column */}
          <article className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="aspect-[16/9] bg-slate-100">
              {article.coverImage ? (
                <img
                  src={article.coverImage}
                  alt={article.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <BookOpen className="w-12 h-12" />
                </div>
              )}
            </div>

            <div className="p-6 sm:p-10 space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-blue-700">{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.author}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{article.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{article.readMinutes} menit baca</span>
                </div>

                <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance leading-tight">
                  {article.title}
                </h1>

                <p className="text-base text-slate-600 leading-relaxed">
                  {article.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-4">
                {renderStructuredContent(article.content, toc)}
              </div>

              {/* Bottom Conversion Banner */}
              <div className="mt-8 p-6 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Siap Pilih Cover Mobil Sesuai Merek Anda?
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Semua seri Taslan dan Polyester siap kirim dari workshop {settings.companyName}.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Link
                    to="/katalog"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Lihat Katalog
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Tanya CS
                  </a>
                </div>
              </div>
            </div>
          </article>

          {/* Sticky Right Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            {/* Table of Contents */}
            {toc.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-700">
                  <List className="w-4 h-4 text-blue-700" />
                  Daftar Isi
                </div>
                <nav aria-label="Daftar isi artikel" className="space-y-1.5">
                  {toc.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className={`block text-xs leading-snug text-slate-600 hover:text-blue-700 transition-colors py-1 border-l-2 border-slate-200 hover:border-blue-600 ${
                        item.level === 3 ? 'pl-5' : 'pl-3 font-medium text-slate-800'
                      }`}
                    >
                      {item.text}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            {/* Related / Latest Articles */}
            {relatedArticles.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-bold text-slate-900">
                    Artikel Lainnya
                  </h2>
                  <Link
                    to="/artikel"
                    className="text-[11px] font-semibold text-blue-700 hover:text-blue-800"
                  >
                    Semua
                  </Link>
                </div>

                <div className="divide-y divide-slate-100">
                  {relatedArticles.map((rel) => (
                    <Link
                      key={rel.id}
                      to={`/artikel/${rel.slug}`}
                      className="group flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                        {rel.coverImage ? (
                          <img
                            src={rel.coverImage}
                            alt={rel.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <BookOpen className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] text-slate-500 truncate">
                          <span className="font-semibold text-blue-700">{rel.category}</span>
                          <span className="mx-1">·</span>
                          <span className="tabular-nums">{rel.readMinutes} mnt</span>
                        </div>
                        <h3 className="font-display text-xs sm:text-[13px] font-semibold text-slate-900 group-hover:text-blue-700 transition-colors leading-snug line-clamp-2 mt-0.5">
                          {rel.title}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Product Variants CTA Card */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-blue-700" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900">
                    3 Varian Bahan Siap Kirim
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    Pilih sesuai lokasi parkir mobil harian Anda.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {MATERIAL_VARIANTS.map((variant) => (
                  <Link
                    key={variant.id}
                    to={`/katalog?varian=${encodeURIComponent(variant.id)}`}
                    className="flex items-center justify-between gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="relative w-7 h-7 rounded-md border border-slate-300 shrink-0 overflow-hidden"
                      >
                        {variant.hasRedStripes ? (
                          <span
                            className="absolute inset-0"
                            style={{ backgroundColor: variant.outerHex }}
                          >
                            <span className="absolute inset-y-0 left-[28%] w-[13%] bg-red-600" />
                            <span className="absolute inset-y-0 right-[28%] w-[13%] bg-red-600" />
                          </span>
                        ) : (
                          <span
                            className="absolute inset-0"
                            style={{
                              background: `linear-gradient(135deg, ${variant.outerHex} 50%, ${variant.innerHex} 50%)`,
                            }}
                          />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {variant.label}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {variant.colorLabel}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </Link>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-2 pt-1">
                <Link
                  to="/katalog"
                  className="h-10 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  Jelajahi Semua Produk
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-4 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Konsultasi via WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
