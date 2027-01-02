import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { useSiteSettings } from '../context/SiteContext';
import { ArticleCategory } from '../types/nuscart';

const CATEGORIES: Array<'Semua' | ArticleCategory> = [
  'Semua',
  'Panduan Cover',
  'Perbandingan Bahan',
  'Perawatan Mobil',
  'Tips Berkendara',
];

const PAGE_SIZE = 6;

export const ArticlesPage: React.FC = () => {
  const { articles, settings } = useSiteSettings();
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ArticleCategory>('Semua');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchText, selectedCategory]);

  const publishedOnly = useMemo(
    () =>
      [...articles]
        .filter((art) => art.status === 'Terbit')
        .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || '')),
    [articles]
  );

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return publishedOnly.filter((art) => {
      if (selectedCategory !== 'Semua' && art.category !== selectedCategory) {
        return false;
      }
      if (q) {
        const hay = `${art.title} ${art.excerpt} ${art.category} ${art.seoKeywords}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [publishedOnly, searchText, selectedCategory]);

  const visibleArticles = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );
  const remainingCount = Math.max(0, filtered.length - visibleArticles.length);

  return (
    <div className="bg-section-mist min-h-screen py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs font-semibold text-blue-700">
            Otomotif &amp; Perawatan Mobil · {settings.domain}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            Artikel Otomotif &amp; Perawatan Mobil
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Seputar dunia otomotif, tips perawatan kendaraan harian, perlindungan cat mobil di iklim tropis, serta cara merawat dan memilih cover mobil.
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Cari artikel (perawatan cat, parkir outdoor, Taslan)..."
              aria-label="Cari artikel"
              className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Article Cards */}
        {filtered.length > 0 ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleArticles.map((article) => (
                <Link
                  key={article.id}
                  to={`/artikel/${article.slug}`}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
                >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  {article.coverImage ? (
                    <img
                      src={article.coverImage}
                      alt={article.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500">
                      <BookOpen className="w-10 h-10" />
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-blue-700">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{article.publishedAt}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{article.readMinutes} menit baca</span>
                    </div>

                    <h2 className="font-display text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-snug">
                      {article.title}
                    </h2>

                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                    Baca Selengkapnya
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
              ))}
            </div>

            {filtered.length > PAGE_SIZE && (
              <div className="flex flex-col items-center justify-center gap-2.5 pt-2">
                <p className="text-xs text-slate-600 tabular-nums">
                  Menampilkan <strong>{visibleArticles.length}</strong> dari{' '}
                  <strong>{filtered.length}</strong> artikel
                </p>
                {remainingCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-sm transition-colors whitespace-nowrap"
                  >
                    Tampilkan {Math.min(PAGE_SIZE, remainingCount)} Artikel Berikutnya
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-lg mx-auto space-y-3">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Artikel belum ditemukan
            </h2>
            <p className="text-sm text-slate-600">
              Coba ubah kata kunci pencarian atau pilih kategori artikel lainnya.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchText('');
                setSelectedCategory('Semua');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
            >
              Reset Filter Artikel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
