import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  RotateCcw,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { PreOrderConfigurator } from '../components/PreOrderConfigurator';
import { SafeRichContent } from '../components/SafeRichContent';
import { useSiteSettings } from '../context/SiteContext';
import {
  MATERIAL_VARIANTS,
  getProductGalleryImages,
  STUDIO_COVER_GALLERY,
} from '../data/catalog';
import { useCatalogProducts } from '../hooks/useCatalogProducts';
import { extractPlainText } from '../lib/richContent';
import { MaterialType } from '../types/nuscart';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const { products } = useCatalogProducts();
  const { settings } = useSiteSettings();
  const product =
    products.find((p) => p.slug === slug || p.id === slug) ?? products[0];

  const varianParam = searchParams.get('varian');
  const initialMaterial: MaterialType | undefined = MATERIAL_VARIANTS.some(
    (v) => v.id === varianParam
  )
    ? (varianParam as MaterialType)
    : undefined;

  // null = foto utama (index -1), 0..4 = 5 foto detail lainnya di bawah
  const [selectedDetailIndex, setSelectedDetailIndex] = useState<number | null>(null);
  const [imgErrorMap, setImgErrorMap] = useState<Record<string, boolean>>({});

  const detailPhotos = useMemo(() => getProductGalleryImages(product), [product]);

  useEffect(() => {
    setSelectedDetailIndex(null);
    setImgErrorMap({});
  }, [product.id]);

  useEffect(() => {
    if (!product) return;
    document.title = `${product.nama} — 3 Varian Bahan · ${settings.brandName}`;
    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        `${product.subjudul}. ${extractPlainText(product.deskripsi)}`.slice(0, 160)
      );
    }
  }, [product, settings.brandName]);

  const activeImageSrc =
    selectedDetailIndex !== null && detailPhotos[selectedDetailIndex]
      ? detailPhotos[selectedDetailIndex]
      : product.gambar;

  const activeCaption = useMemo(() => {
    if (selectedDetailIndex === null) {
      return 'Foto Utama Produk';
    }
    const matched = STUDIO_COVER_GALLERY.find((g) => g.url === activeImageSrc);
    return matched ? matched.label : `Foto Detail ${selectedDetailIndex + 1}`;
  }, [selectedDetailIndex, activeImageSrc]);

  const stepPhoto = (dir: -1 | 1) => {
    const totalDetails = detailPhotos.length;
    if (totalDetails === 0) return;
    if (selectedDetailIndex === null) {
      setSelectedDetailIndex(dir === 1 ? 0 : totalDetails - 1);
      return;
    }
    const next = selectedDetailIndex + dir;
    if (next < 0 || next >= totalDetails) {
      setSelectedDetailIndex(null);
      return;
    }
    setSelectedDetailIndex(next);
  };

  return (
    <div className="bg-section-pearl min-h-screen py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            to="/katalog"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Katalog
          </Link>

          <div className="text-xs text-slate-500 hidden sm:block">
            {product.kategoriBodi} · 3 Varian Bahan · {product.labelStok}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Square 1:1 Gallery (1 Main + 5 Thumbnails Below) & Specifications */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              {/* Main 1:1 Square Viewer */}
              <div className="relative aspect-square bg-slate-100">
                {!imgErrorMap[activeImageSrc] ? (
                  <img
                    src={activeImageSrc}
                    alt={`${product.nama} — ${activeCaption}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setImgErrorMap((prev) => ({ ...prev, [activeImageSrc]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <ShieldCheck className="w-12 h-12 text-blue-700 mb-3" />
                    <span className="font-display text-lg font-semibold text-slate-900">
                      {product.nama}
                    </span>
                  </div>
                )}

                {/* Previous / Next Navigation Arrows */}
                {detailPhotos.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => stepPhoto(-1)}
                      aria-label="Foto sebelumnya"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-slate-200 text-slate-800 flex items-center justify-center shadow-sm transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepPhoto(1)}
                      aria-label="Foto berikutnya"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-slate-200 text-slate-800 flex items-center justify-center shadow-sm transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Active Photo Info Bar + 5 Square Thumbnails Below */}
              <div className="p-4 sm:p-5 bg-slate-50 border-t border-b border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-medium text-slate-700">
                    <span className="font-semibold text-slate-900">{activeCaption}</span>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {selectedDetailIndex === null
                        ? `Utama (1/${detailPhotos.length + 1})`
                        : `Detail ${selectedDetailIndex + 1}/${detailPhotos.length}`}
                    </span>
                  </div>

                  {selectedDetailIndex !== null && (
                    <button
                      type="button"
                      onClick={() => setSelectedDetailIndex(null)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Tampilkan Foto Utama
                    </button>
                  )}
                </div>

                {/* 5 Other Product Photos Below (1:1 Square) */}
                <div className="grid grid-cols-5 gap-2 sm:gap-3" role="group" aria-label="5 foto detail produk lainnya">
                  {detailPhotos.map((photoUrl, idx) => {
                    const isSelected = selectedDetailIndex === idx;
                    return (
                      <button
                        key={`${photoUrl}-${idx}`}
                        type="button"
                        onClick={() =>
                          setSelectedDetailIndex((prev) => (prev === idx ? null : idx))
                        }
                        aria-pressed={isSelected}
                        aria-label={`Lihat foto detail ${idx + 1}`}
                        className={`relative aspect-square rounded-lg overflow-hidden border transition-all focus-visible:outline-2 focus-visible:outline-blue-700 ${
                          isSelected
                            ? 'border-blue-700 ring-2 ring-blue-700/30 scale-[0.98]'
                            : 'border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <img
                          src={photoUrl}
                          alt={`${product.nama} foto detail ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                    <span>{product.kategoriBodi}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-700">{product.labelStok}</span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5 tracking-tight">
                    {product.nama}
                  </h1>
                  <SafeRichContent content={product.deskripsi} className="mt-3" />
                </div>

                {/* Spec Grid */}
                <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-100">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Droplets className="w-3.5 h-3.5 text-blue-700" />
                      Anti Air
                    </div>
                    <div className="font-mono text-sm font-semibold text-slate-900 mt-1 tabular-nums">
                      {product.ratingAntiAir}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Sun className="w-3.5 h-3.5 text-blue-700" />
                      Proteksi UV
                    </div>
                    <div className="font-mono text-sm font-semibold text-slate-900 mt-1 tabular-nums">
                      {product.ratingUV}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
                      Ketersediaan
                    </div>
                    <div className="font-mono text-sm font-semibold text-emerald-700 mt-1 tabular-nums">
                      {product.labelStok}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Keunggulan Konstruksi
                  </h2>
                  <ul className="space-y-2.5">
                    {product.fiturUtama.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                      >
                        <Check className="w-4 h-4 text-blue-700 shrink-0 mt-1" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <h2 className="text-xs font-semibold text-slate-700 mb-2">
                    Contoh Tipe Mobil yang Sering Dipesan
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {product.contohMobil.join(' · ')} · serta tipe lain dalam kategori{' '}
                    {product.kategoriBodi}.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Sticky Pre-Order Configurator */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <PreOrderConfigurator
              product={product}
              initialMaterial={initialMaterial}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
