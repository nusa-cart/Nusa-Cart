import React, { useEffect, useMemo, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { ArrowUpDown, MessageCircle, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { Brand3DCard } from '../components/BrandIcon3D';
import { ProductCard } from '../components/ProductCard';
import { useSiteSettings } from '../context/SiteContext';
import { useCatalogProducts } from '../hooks/useCatalogProducts';
import {
  MATERIAL_VARIANTS,
  getProductMinPrice,
  getProductVariantPrices,
} from '../data/catalog';
import { buildWhatsAppInquiryUrl } from '../lib/whatsapp';
import { BodyType, MaterialType } from '../types/nuscart';

type SortOption = 'populer' | 'harga-asc' | 'harga-desc' | 'nama-asc';

function parseVariantParam(raw: string | null): MaterialType | '' {
  if (!raw) return '';
  if (raw === 'Taslan') return 'Taslan';
  if (raw === 'Polyester Premium') return 'Polyester Premium';
  if (raw === 'Polyester Standar' || raw === 'Polyester') return 'Polyester Standar';
  return '';
}

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const productsSectionRef = useRef<HTMLElement | null>(null);
  const { products } = useCatalogProducts();
  const { settings, brandCategories, bodyCategories } = useSiteSettings();

  const queryText = searchParams.get('q') ?? '';
  const selectedBrand = searchParams.get('merek') ?? '';
  const selectedBody = (searchParams.get('bodi') ?? '') as BodyType | '';
  const selectedVariant = parseVariantParam(
    searchParams.get('varian') ?? searchParams.get('bahan')
  );
  const sortBy = (searchParams.get('urut') ?? 'populer') as SortOption;

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next, { replace: true });
  };

  const scrollToProducts = () => {
    const el = productsSectionRef.current;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (location.hash === '#produk-katalog') {
      const timer = window.setTimeout(() => {
        scrollToProducts();
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [location.hash, location.search]);

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = queryText.trim().toLowerCase();

    const list = products.filter((product) => {
      if (selectedBrand) {
        const matchesBrand = product.merekCocok.some(
          (m) => m.toLowerCase() === selectedBrand.toLowerCase()
        );
        if (!matchesBrand) return false;
      }

      if (selectedBody && product.kategoriBodi.toLowerCase() !== selectedBody.toLowerCase()) {
        return false;
      }

      if (q) {
        const haystack = [
          product.nama,
          product.subjudul,
          'polyester standar polyester premium taslan',
          product.kategoriBodi,
          ...product.merekCocok,
          ...product.contohMobil,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const getComparablePrice = (p: (typeof products)[number]) =>
      selectedVariant
        ? getProductVariantPrices(p)[selectedVariant]
        : getProductMinPrice(p);

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'harga-asc':
          return getComparablePrice(a) - getComparablePrice(b);
        case 'harga-desc':
          return getComparablePrice(b) - getComparablePrice(a);
        case 'nama-asc':
          return a.nama.localeCompare(b.nama);
        case 'populer':
        default:
          return b.popularitas - a.popularitas;
      }
    });
  }, [products, queryText, selectedBrand, selectedBody, selectedVariant, sortBy]);

  const hasActiveFilters = Boolean(
    queryText || selectedBrand || selectedBody || selectedVariant
  );

  const customInquiryUrl = buildWhatsAppInquiryUrl(
    `Halo ${settings.companyName}, saya mencari cover mobil siap kirim untuk: ${queryText || selectedBrand || 'tipe mobil saya'}.`,
    settings.whatsappIntl
  );

  return (
    <div className="bg-section-ice min-h-screen py-10 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700 mb-1">
              Marketplace Cover Mobil Siap Kirim · {settings.domain}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Katalog Cover Mobil Siap Kirim
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">
              Seluruh seri siap kirim tersedia dalam 3 varian bahan dengan warna baku: Polyester Standar, Polyester Premium, dan Taslan (Hitam 2 list merah).
            </p>
          </div>
          <div className="text-xs font-medium text-slate-600 tabular-nums">
            Menampilkan <strong className="text-slate-900">{filteredProducts.length}</strong> dari{' '}
            {products.length} seri produk
          </div>
        </div>

        {/* 3D Brand Category Quick Strip */}
        <section aria-label="Filter merek mobil ikon 3D" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-slate-700">
              Filter Cepat Merek Mobil
            </h2>
            {selectedBrand && (
              <button
                type="button"
                onClick={() => updateParam('merek', '')}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                Tampilkan semua merek
              </button>
            )}
          </div>
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 no-scrollbar sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-5 lg:grid-cols-5 xl:grid-cols-8 sm:gap-3">
            {brandCategories.map((brand) => {
              const active =
                selectedBrand.toLowerCase() === brand.name.toLowerCase();
              return (
                <div
                  key={brand.id}
                  className="w-[122px] shrink-0 snap-start sm:w-auto sm:shrink"
                >
                  <Brand3DCard
                    brand={brand}
                    active={active}
                    onClick={() => {
                      const nextValue = active ? '' : brand.name;
                      updateParam('merek', nextValue);
                      if (nextValue) {
                        window.requestAnimationFrame(() => scrollToProducts());
                      }
                    }}
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* Search, Filter Tabs & Sort Toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="lg:col-span-5 relative">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="search"
                value={queryText}
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder="Cari mobil (Avanza, Brio, Seal, Air EV, Hilux)..."
                aria-label="Cari produk cover mobil"
                className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
              />
            </div>

            {/* Body Type Select */}
            <div className="lg:col-span-3 relative flex items-center">
              <SlidersHorizontal
                aria-hidden="true"
                className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
              />
              <select
                aria-label="Filter tipe bodi mobil"
                value={selectedBody}
                onChange={(e) => updateParam('bodi', e.target.value)}
                className="w-full h-11 pl-10 pr-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-blue-700"
              >
                <option value="">Semua Tipe Bodi</option>
                {bodyCategories.map((b) => (
                  <option key={b.docId || b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Select */}
            <div className="lg:col-span-4 relative flex items-center">
              <ArrowUpDown
                aria-hidden="true"
                className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
              />
              <select
                aria-label="Urutkan produk"
                value={sortBy}
                onChange={(e) => updateParam('urut', e.target.value)}
                className="w-full h-11 pl-10 pr-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-blue-700"
              >
                <option value="populer">Urutkan: Paling Populer</option>
                <option value="harga-asc">Urutkan: Harga Terendah</option>
                <option value="harga-desc">Urutkan: Harga Tertinggi</option>
                <option value="nama-asc">Urutkan: Nama Produk A-Z</option>
              </select>
            </div>
          </div>

          {/* Variant Price Preview Tabs + Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
              {(['', ...MATERIAL_VARIANTS.map((v) => v.id)] as Array<MaterialType | ''>).map(
                (variantId) => {
                  const active = selectedVariant === variantId;
                  return (
                    <button
                      key={variantId || 'all'}
                      type="button"
                      onClick={() => {
                        const next = new URLSearchParams(searchParams);
                        next.delete('bahan');
                        if (variantId) {
                          next.set('varian', variantId);
                        } else {
                          next.delete('varian');
                        }
                        setSearchParams(next, { replace: true });
                      }}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {variantId === '' ? 'Semua Varian (Mulai dari)' : variantId}
                    </button>
                  );
                }
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {/* Product Grid or Empty State */}
        <section
          id="produk-katalog"
          ref={productsSectionRef}
          aria-label="Daftar produk cover mobil"
          className="scroll-mt-24 space-y-4"
        >
          {(selectedBrand || selectedBody) && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                Menampilkan <strong className="text-slate-900 tabular-nums">{filteredProducts.length}</strong> produk
                {selectedBrand ? (
                  <>
                    {' '}untuk merek <strong className="text-blue-700">{selectedBrand}</strong>
                  </>
                ) : null}
                {selectedBody ? (
                  <>
                    {' '}tipe bodi <strong className="text-blue-700">{selectedBody}</strong>
                  </>
                ) : null}
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold text-blue-700 hover:underline"
              >
                Tampilkan semua
              </button>
            </div>
          )}

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  activeVariant={selectedVariant || undefined}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-xl mx-auto space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Pencarian tidak cocok dengan seri standar
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Kami menyediakan pilihan ukuran untuk semua merek, mobil klasik, CBU, maupun varian modifikasi. Konsultasikan langsung tipe kendaraan Anda via WhatsApp.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                Reset Pencarian
              </button>
              <a
                href={customInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                Tanya Ukuran Custom ke WhatsApp
              </a>
            </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
