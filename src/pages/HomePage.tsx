import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BodyType3DButton, Brand3DCard } from '../components/BrandIcon3D';
import { HeroCarousel } from '../components/HeroCarousel';
import { MaterialComparison } from '../components/MaterialComparison';
import { ProductCard } from '../components/ProductCard';
import { useSiteSettings } from '../context/SiteContext';
import { useCatalogProducts } from '../hooks/useCatalogProducts';

export const HomePage: React.FC = () => {
  const [categoryTab, setCategoryTab] = useState<'brands' | 'bodies'>('brands');
  const navigate = useNavigate();
  const { brandCategories, bodyCategories } = useSiteSettings();
  const { products } = useCatalogProducts();

  const featuredProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.featured)
        .sort((a, b) => b.popularitas - a.popularitas)
        .slice(0, 8),
    [products]
  );

  return (
    <div>
      {/* Section 1: 5-Slide Dark Premium Hero */}
      <HeroCarousel />

      {/* Section 2: 3D Brand & Body Type Category Selector */}
      <section className="py-14 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto"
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

      {/* Section 3: 8 Featured Products + CTA to /katalog */}
      <section className="py-14 lg:py-16 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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

          {/* Dedicated Button Below the 6 Cards Leading to /katalog */}
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/katalog"
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              Lihat Semua Katalog Produk
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/cara-pesan"
              className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              Panduan Cara Pesan
            </Link>
          </div>
        </div>
      </section>

      {/* Section 4: Taslan vs Polyester Comparison */}
      <MaterialComparison />
    </div>
  );
};
