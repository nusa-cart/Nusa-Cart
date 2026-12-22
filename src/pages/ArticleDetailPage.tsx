import React, { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, MessageCircle } from 'lucide-react';
import { useSiteSettings } from '../context/SiteContext';
import { buildWhatsAppInquiryUrl } from '../lib/whatsapp';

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

function renderStructuredContent(content: string) {
  const blocks = content.split(/\n{2,}/);
  return blocks.map((rawBlock, idx) => {
    const block = rawBlock.trim();
    if (!block) return null;

    if (block.startsWith('## ')) {
      return (
        <h2
          key={idx}
          className="font-display text-xl sm:text-2xl font-bold text-slate-900 pt-4 tracking-tight"
        >
          {block.replace(/^##\s+/, '')}
        </h2>
      );
    }

    if (block.startsWith('### ')) {
      return (
        <h3
          key={idx}
          className="font-display text-lg font-semibold text-slate-900 pt-2"
        >
          {block.replace(/^###\s+/, '')}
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

  const relatedArticles = publishedArticles
    .filter((a) => a.id !== article?.id)
    .slice(0, 2);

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
    <div className="bg-slate-50 min-h-screen py-10 lg:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Link
          to="/artikel"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Semua Artikel
        </Link>

        <article className="bg-white border border-slate-200 rounded-xl overflow-hidden">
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
              {renderStructuredContent(article.content)}
            </div>

            {/* Conversion CTA */}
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

        {relatedArticles.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Artikel Lainnya
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/artikel/${rel.slug}`}
                  className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors space-y-2"
                >
                  <div className="text-xs text-slate-500">
                    <span className="font-semibold text-blue-700">{rel.category}</span> ·{' '}
                    {rel.readMinutes} menit baca
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                    {rel.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
