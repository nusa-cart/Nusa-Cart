import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/catalog';
import { buildWhatsAppInquiryUrl } from '../lib/whatsapp';

interface HeroSlide {
  id: string;
  subtitle: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaTo: string;
  shortLabel: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'taslan-suv',
    subtitle: 'PT Nusacart Asri Niaga · Seri Taslan Outdoor',
    title: 'Cover Mobil Anti Air & UV Protection Siap Kirim Semua Merek',
    description:
      'Stok siap kirim dengan ukuran pas sesuai merek dan tipe mobil Anda. Bahan Taslan tahan hujan deras 4.500 mm dan proteksi panas UPF 50+ langsung dari produsen Cikarang Barat.',
    image: '/src/assets/images/cover_taslan_suv_1797215738488.jpg',
    imageAlt: 'Cover mobil Taslan anti air untuk SUV dalam pencahayaan studio',
    ctaLabel: 'Pesan Cover Taslan SUV',
    ctaTo: '/produk/taslan-suv-armour',
    shortLabel: 'Taslan SUV',
  },
  {
    id: 'taslan-mpv',
    subtitle: 'Stok Lengkap MPV Keluarga · Siap Kirim',
    title: 'Perlindungan Harian Avanza, Innova Zenix hingga Xpander',
    description:
      'Kantong spion pas dan keliman jahitan ganda menjaga kabin tetap sejuk serta bebas baret halus. Tersedia pilihan bahan Taslan maupun Polyester ringan sesuai tipe mobil Anda.',
    image: '/src/assets/images/cover_taslan_mpv_1797215737818.jpg',
    imageAlt: 'Cover mobil Taslan silver navy terpasang rapi pada MPV keluarga',
    ctaLabel: 'Pilih Cover MPV',
    ctaTo: '/produk/taslan-mpv-shield',
    shortLabel: 'MPV Keluarga',
  },
  {
    id: 'sedan-executive',
    subtitle: 'Seri Sedan Eksekutif · Serat Lembut Aman Cat',
    title: 'Potongan Aerodinamis Rapi Tanpa Merusak Cat Metalik',
    description:
      'Tersedia siap kirim untuk siluet sedan modern dan sedan listrik dengan serat halus anti-debu serta sirkulasi breathable agar kelembapan tidak terperangkap.',
    image: '/src/assets/images/cover_sedan_premium_1797215738315.jpg',
    imageAlt: 'Cover mobil sedan eksekutif warna biru navy dengan jahitan piping rapi',
    ctaLabel: 'Lihat Seri Sedan',
    ctaTo: '/produk/sedan-executive-tailored',
    shortLabel: 'Sedan Premium',
  },
  {
    id: 'silver-uv',
    subtitle: 'Lapisan Silver Reflektif · Anti Panas Ekstrem',
    title: 'Pantulkan Radiasi Matahari dengan Ventilasi Udara Aktif',
    description:
      'Lapisan silver reflektif menurunkan paparan panas saat parkir di area terbuka tanpa kanopi, lengkap dengan jendela sirkulasi udara anti-pengap.',
    image: '/src/assets/images/cover_outdoor_silver_1797215737558.jpg',
    imageAlt: 'Cover mobil silver reflektif UV dengan ventilasi udara samping',
    ctaLabel: 'Pilih Seri Silver UV',
    ctaTo: '/produk/silver-uv-crossover',
    shortLabel: 'Silver UV',
  },
  {
    id: 'polyester-hatch',
    subtitle: 'Polyester Praktis · Ready Stock Siap Kirim',
    title: 'Ringan Dilipat untuk City Car, Hatchback & Mobil Listrik',
    description:
      'Buka-pasang cepat kurang dari satu menit untuk Brio, Agya, Air EV, hingga BYD Dolphin. Pilihan pas dan ekonomis untuk garasi maupun carport harian.',
    image: '/src/assets/images/cover_polyester_hatch_1797215736775.jpg',
    imageAlt: 'Cover mobil bahan Polyester dua warna untuk hatchback dan city car',
    ctaLabel: 'Pesan Cover Polyester',
    ctaTo: '/produk/polyester-hatch-daily',
    shortLabel: 'Polyester EV',
  },
];

export const HeroCarousel: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const shouldReduceMotion = useReducedMotion();
  const navigate = useNavigate();

  useEffect(() => {
    if (isPaused || shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isPaused, shouldReduceMotion]);

  const currentSlide = HERO_SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/katalog?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/katalog');
    }
  };

  const waConsultUrl = buildWhatsAppInquiryUrl(
    `Halo ${COMPANY_INFO.companyName}, saya ingin tanya stok kain Taslan/Polyester untuk cover mobil saya.`
  );

  return (
    <section
      aria-label="Sorotan Utama Cover Mobil Nuscart"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative bg-slate-950 text-white border-b border-slate-800 overflow-hidden"
    >
      {/* Subtle Architectural Dark Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-[520px] h-[520px] rounded-full bg-blue-700/15 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Subtitle, Headline, Description & Primary Button */}
          <div className="lg:col-span-6 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4"
              >
                <p className="text-xs font-semibold tracking-wide text-blue-400">
                  {currentSlide.subtitle}
                </p>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-white tracking-tight leading-[1.14] text-balance">
                  {currentSlide.title}
                </h1>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl tracking-[0.01em]">
                  {currentSlide.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to={currentSlide.ctaTo}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                  >
                    {currentSlide.ctaLabel}
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    to="/katalog"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Semua Katalog
                  </Link>

                  <a
                    href={waConsultUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-emerald-300 hover:text-emerald-200 transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Quick Car Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col sm:flex-row gap-2.5 max-w-xl pt-2"
            >
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari merek atau tipe mobil (Avanza, Brio, HR-V)..."
                  aria-label="Cari cover mobil berdasarkan merek atau tipe"
                  className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-700 bg-slate-900/90 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-5 text-sm font-semibold text-slate-950 bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Cari Cover
              </button>
            </form>
          </div>

          {/* Right Column: Strict 4:3 Image Frame + Slide Controls */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.id}
                  initial={shouldReduceMotion ? false : { opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0.35 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full"
                >
                  {!failedImages[currentSlide.id] ? (
                    <img
                      src={currentSlide.image}
                      alt={currentSlide.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [currentSlide.id]: true,
                        }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-800 flex flex-col items-center justify-center p-8 text-center">
                      <ShieldCheck className="w-12 h-12 text-blue-400 mb-3" />
                      <span className="font-display text-lg font-semibold text-white">
                        {currentSlide.shortLabel}
                      </span>
                      <span className="text-sm text-slate-300 mt-1">
                        {currentSlide.subtitle}
                      </span>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Subtle Bottom Gradient Scrim + Prev/Next Controls */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent" />

              <div className="absolute bottom-3.5 inset-x-4 flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-semibold text-slate-200 tabular-nums">
                  0{activeIndex + 1} / 0{HERO_SLIDES.length} · {currentSlide.shortLabel}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Slide sebelumnya"
                    className="w-11 h-11 rounded-lg bg-slate-950/80 hover:bg-slate-900 border border-slate-700 text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Slide berikutnya"
                    className="w-11 h-11 rounded-lg bg-slate-950/80 hover:bg-slate-900 border border-slate-700 text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* 5-Slide Quick Selector Strip */}
            <div
              role="tablist"
              aria-label="Pilih slide sorotan"
              className="grid grid-cols-5 gap-2"
            >
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`py-2 px-2.5 rounded-lg border text-left transition-colors ${
                      isActive
                        ? 'bg-slate-900 border-blue-500 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-mono text-[11px] font-semibold tabular-nums text-blue-400">
                      0{idx + 1}
                    </div>
                    <div className="text-xs font-medium truncate mt-0.5">
                      {slide.shortLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4-Column Trust & Production Strip Below Split */}
        <div className="mt-10 pt-8 border-t border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="font-mono text-base sm:text-lg font-bold text-white tabular-nums">
              Semua Merek &amp; Tipe
            </div>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Tersedia pilihan ukuran sesuai merek, tipe, dan kantong spion mobil Anda
            </p>
          </div>
          <div>
            <div className="font-mono text-base sm:text-lg font-bold text-white tabular-nums">
              UPF 50+ &amp; 4.500 mm
            </div>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Sistem anti-air dan blokir UV matahari untuk parkir outdoor maupun garasi
            </p>
          </div>
          <div>
            <div className="font-mono text-base sm:text-lg font-bold text-white tabular-nums">
              Stok Siap Kirim
            </div>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Seluruh seri produk siap kemas dan kirim langsung dari gudang Cikarang Barat
            </p>
          </div>
          <div>
            <div className="font-mono text-base sm:text-lg font-bold text-white tabular-nums">
              Garansi Jahitan
            </div>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Keliman ganda anti-rembes serta karet bumper keliling tahan lama
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
