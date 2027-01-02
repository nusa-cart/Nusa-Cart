import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Layers,
  MessageCircle,
  PackageCheck,
  Ruler,
  ShieldCheck,
  SunMedium,
} from 'lucide-react';
import { BodyType3DButton, Brand3DCard } from '../components/BrandIcon3D';
import { HeroCarousel } from '../components/HeroCarousel';
import { MaterialComparison } from '../components/MaterialComparison';
import { ProductCard } from '../components/ProductCard';
import { useSiteSettings } from '../context/SiteContext';
import { useCatalogProducts } from '../hooks/useCatalogProducts';

const WHY_CHOOSE_ITEMS = [
  {
    icon: PackageCheck,
    title: 'Stok Siap Kirim',
    description:
      'Seri mobil populer tersedia langsung dari gudang Cikarang Barat tanpa menunggu antre produksi panjang.',
  },
  {
    icon: Layers,
    title: '3 Varian Bahan Baku',
    description:
      'Warna dan fungsi jelas: Polyester Standar, Polyester Premium, hingga Taslan waterproof untuk area terbuka.',
  },
  {
    icon: Ruler,
    title: 'Pola Pas Sesuai Mobil',
    description:
      'Dirancang mengikuti dimensi merek, seri, dan generasi kendaraan agar rapi serta tidak mudah berkibar.',
  },
  {
    icon: SunMedium,
    title: 'Siap Iklim Tropis',
    description:
      'Membantu menjaga kilap pernis cat dari panas terik UV, debu jalanan, getah pohon, dan hujan deras.',
  },
  {
    icon: ShieldCheck,
    title: 'Karet & Pengikat Mantap',
    description:
      'Keliling bumper elastis dan jahitan rapi membuat sarung terpasang kokoh di carport maupun outdoor.',
  },
  {
    icon: MessageCircle,
    title: 'Pesan Praktis & Dibantu CS',
    description:
      'Checkout cepat tanpa wajib daftar akun, bayar via QRIS atau transfer bank, plus konfirmasi mudah via WhatsApp.',
  },
];

export const HomePage: React.FC = () => {
  const [categoryTab, setCategoryTab] = useState<'brands' | 'bodies'>('brands');
  const navigate = useNavigate();
  const { brandCategories, bodyCategories, articles, settings } = useSiteSettings();
  const { products } = useCatalogProducts();

  const featuredProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.featured)
        .sort((a, b) => b.popularitas - a.popularitas)
        .slice(0, 8),
    [products]
  );

  const latestArticles = useMemo(
    () =>
      [...articles]
        .filter((a) => a.status === 'Terbit')
        .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''))
        .slice(0, 3),
    [articles]
  );

  return (
    <div>
      {/* Section 1: 5-Slide Dark Premium Hero */}
      <HeroCarousel />

      {/* Section 2: 3D Brand & Body Type Category Selector (Cool Pearl Surface) */}
      <section className="relative py-14 lg:py-16 bg-section-pearl overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full border border-blue-200/50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 w-56 h-56 rounded-full border border-sky-200/40"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-1.5">
                Kategori Kendaraan Ikon 3D
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Pilih Merek atau Tipe Bodi Mobil Anda
              </h2>
            </div>

            {/* Clean Segmented Control */}
            <div
              role="tablist"
              aria-label="Mode kategori kendaraan"
              className="inline-flex items-center gap-1 p-1 bg-slate-100/90 border border-slate-200/70 rounded-lg self-start sm:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={categoryTab === 'brands'}
                onClick={() => setCategoryTab('brands')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  categoryTab === 'brands'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Merek Mobil ({brandCategories.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={categoryTab === 'bodies'}
                onClick={() => setCategoryTab('bodies')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  categoryTab === 'bodies'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tipe Bodi ({bodyCategories.length})
              </button>
            </div>
          </div>

          {categoryTab === 'brands' ? (
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 no-scrollbar sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-3 md:grid-cols-5 sm:gap-4">
              {brandCategories.map((brand) => (
                <div
                  key={brand.id}
                  className="w-[132px] shrink-0 snap-start sm:w-auto sm:shrink"
                >
                  <Brand3DCard
                    brand={brand}
                    onClick={() =>
                      navigate(`/katalog?merek=${encodeURIComponent(brand.name)}#produk-katalog`)
                    }
                  />
                </div>
              ))}
              <div className="w-[132px] shrink-0 snap-start sm:w-auto sm:shrink">
                <Link
                  to="/katalog#produk-katalog"
                  className="group icon-3d-stage w-full h-full flex flex-col items-center justify-center text-center p-3.5 rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50/90 via-white to-sky-50/90 hover:border-blue-400 hover:bg-blue-50 transition-colors focus-visible:outline-2 focus-visible:outline-blue-700"
                >
                  <div className="icon-3d-plate w-16 h-16 rounded-2xl flex items-center justify-center mb-3 relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-800 border border-blue-500/40 text-white">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-5 -left-5 w-16 h-10 bg-white/25 rounded-full blur-[1px] -rotate-12"
                    />
                    <ArrowRight className="w-7 h-7 relative z-10 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <span className="font-display text-sm font-bold text-blue-900 leading-tight">
                    Lihat Semua
                  </span>
                  <span className="text-[11px] text-blue-700/85 mt-0.5">
                    Buka katalog lengkap
                  </span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 no-scrollbar sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
              {bodyCategories.map((body) => (
                <div
                  key={body.docId || body.id}
                  className="w-[260px] shrink-0 snap-start sm:w-auto sm:shrink"
                >
                  <BodyType3DButton
                    bodyType={body.id}
                    label={body.label}
                    subtitle={`${body.subtitle}${body.examples ? ` · ${body.examples}` : ''}`}
                    accentColor={body.accentColor}
                    secondaryColor={body.secondaryColor}
                    iconType={body.iconType}
                    iconPreset={body.iconPreset}
                    iconUrl={body.iconUrl}
                    onClick={() =>
                      navigate(`/katalog?bodi=${encodeURIComponent(body.id)}#produk-katalog`)
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 3: 8 Featured Products + CTA to /katalog (Soft Ice Blue Surface) */}
      <section className="relative py-14 lg:py-16 bg-section-ice border-t border-blue-100/80 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-24 w-96 h-96 rounded-full bg-blue-200/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[680px] h-px bg-gradient-to-r from-transparent via-blue-300/60 to-transparent"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-1.5">
                Katalog Pilihan Siap Kirim
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {featuredProducts.length} Seri Cover Mobil Unggulan
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Semua produk siap kirim. Klik produk untuk memilih merek, tipe mobil, dan pilih 3 varian bahan (Polyester Standar, Polyester Premium, atau Taslan).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Dedicated Button Below Cards Leading to /katalog */}
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/katalog"
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-sm transition-colors whitespace-nowrap"
            >
              Lihat Semua Katalog Produk
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/cara-pesan"
              className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-slate-800 bg-white/90 hover:bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              Panduan Cara Pesan
            </Link>
          </div>
        </div>
      </section>

      {/* Section 4: Taslan vs Polyester Comparison (Warm Ivory Sand Surface) */}
      <MaterialComparison />

      {/* Section 5: Why Choose Nuscart (Deep Midnight Navy Cinematic Surface) */}
      <section className="relative py-16 lg:py-20 bg-section-midnight text-white overflow-hidden">
        {/* Subtle abstract arcs */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 400"
          className="pointer-events-none absolute right-0 top-0 h-full w-auto opacity-[0.07]"
          fill="none"
        >
          <circle cx="680" cy="60" r="220" stroke="#93c5fd" strokeWidth="1" />
          <circle cx="680" cy="60" r="340" stroke="#60a5fa" strokeWidth="1" />
          <circle cx="680" cy="60" r="460" stroke="#34d399" strokeWidth="1" />
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 w-96 h-48 rounded-full bg-blue-600/15 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-sky-300 mb-2">
                Keunggulan {settings.brandName}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight text-balance">
                Mengapa Banyak Pemilik Mobil Memilih {settings.brandName}?
              </h2>
              <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
                Dirancang khusus untuk kebutuhan parkir harian di Indonesia — praktis dipasang, pilihan bahan jelas, dan siap kirim tanpa ribet.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 sm:gap-6 shrink-0 border-t lg:border-t-0 lg:border-l border-white/10 pt-5 lg:pt-0 lg:pl-8">
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  {products.length}+
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
                  Seri Kendaraan
                </div>
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  {brandCategories.length}
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
                  Merek Mobil
                </div>
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  3
                </div>
                <div className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
                  Varian Bahan
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.07] hover:border-sky-300/30 p-5 sm:p-6 transition-colors backdrop-blur-sm"
                >
                  <div className="w-10 h-10 rounded-lg bg-sky-400/10 border border-sky-300/20 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-sky-300" />
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 6: Latest 3 Articles Preview Before Footer (Soft Cool Sage-Mist Surface) */}
      <section className="relative py-16 lg:py-20 bg-section-mist border-t border-slate-200/80 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-44 rounded-full bg-emerald-200/20 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-emerald-700 mb-1.5">
                Bacaan Otomotif &amp; Perawatan Mobil
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Tips &amp; Artikel Terbaru
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Wawasan praktis merawat cat, kaca, dan memilih cover mobil terbaik untuk cuaca tropis.
              </p>
            </div>

            <Link
              to="/artikel"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800 transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Lihat Semua Artikel
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            {latestArticles.map((article) => (
              <Link
                key={article.id}
                to={`/artikel/${article.slug}`}
                className="group bg-white border border-slate-200/90 hover:border-blue-200 hover:shadow-md rounded-xl overflow-hidden flex flex-col transition-all"
              >
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                  {article.coverImage ? (
                    <img
                      src={article.coverImage}
                      alt={article.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200" />
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2.5">
                    <span className="font-semibold text-emerald-700">
                      {article.category}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {article.readMinutes} mnt baca
                    </span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-snug line-clamp-2">
                    {article.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed line-clamp-2 flex-1">
                    {article.excerpt}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 group-hover:gap-2 transition-all">
                    Baca Selengkapnya
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 flex justify-center sm:hidden">
            <Link
              to="/artikel"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
            >
              Lihat Semua Artikel
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
