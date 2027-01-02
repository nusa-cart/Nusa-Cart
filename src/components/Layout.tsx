import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, MessageCircle, ShoppingCart, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSiteSettings } from '../context/SiteContext';
import { buildWhatsAppInquiryUrl } from '../lib/whatsapp';

interface LayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: 'Beranda' },
  { to: '/katalog', label: 'Katalog' },
  { to: '/cara-pesan', label: 'Cara Pesan' },
  { to: '/artikel', label: 'Artikel' },
  { to: '/tentang', label: 'Tentang' },
  { to: '/kontak', label: 'Kontak' },
];

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { settings } = useSiteSettings();
  const { totalCount } = useCart();

  React.useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  // Admin portal renders its own dedicated left-sidebar workspace
  if (location.pathname.startsWith('/admin')) {
    return <>{children}</>;
  }

  const waUrl = buildWhatsAppInquiryUrl(
    `Halo ${settings.companyName}, saya ingin konsultasi ukuran cover mobil siap kirim.`,
    settings.whatsappIntl
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Three-Zone Single-Row Top Navigation Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] sm:h-20 lg:h-[84px] flex items-center justify-between gap-3 sm:gap-4 lg:gap-8">
          {/* Zone 1: Brand Wordmark / Logo */}
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 sm:gap-3 font-display text-2xl sm:text-[26px] lg:text-3xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
          >
            {settings.headerLogoUrl && settings.headerLogoMode !== 'text' && (
              <img
                src={settings.headerLogoUrl}
                alt={settings.brandName}
                referrerPolicy="no-referrer"
                className="h-11 sm:h-12 lg:h-14 w-auto max-w-[165px] sm:max-w-[190px] lg:max-w-[260px] object-contain shrink-0"
              />
            )}
            {(settings.headerLogoMode !== 'image' || !settings.headerLogoUrl) && (
              <span>{settings.brandName}</span>
            )}
          </Link>

          {/* Zone 2: 6 clean single-line navigation links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-3 lg:gap-6 text-[13px] lg:text-sm font-medium text-slate-600"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'text-blue-700 border-blue-700 font-semibold'
                      : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Cart icon + primary action + mobile menu button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/keranjang"
              aria-label={`Keranjang belanja (${totalCount} item)`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-blue-700 transition-colors shrink-0"
            >
              <ShoppingCart className="w-4 h-4" />
              {totalCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-blue-700 text-white text-[11px] font-mono font-bold flex items-center justify-center tabular-nums">
                  {totalCount}
                </span>
              )}
            </Link>

            <Link
              to="/pesanan"
              className="hidden md:inline-flex items-center justify-center px-3 lg:px-4 py-2 text-[13px] lg:text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Pesanan Saya
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `block px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-slate-100 mt-2 space-y-2">
              <Link
                to="/keranjang"
                className="flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                Keranjang Belanja ({totalCount})
              </Link>
              <Link
                to="/pesanan"
                className="block w-full text-center px-4 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                Pesanan Saya
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Page Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-section-footer text-slate-300 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              {settings.footerLogoUrl ? (
                <img
                  src={settings.footerLogoUrl}
                  alt={settings.brandName}
                  referrerPolicy="no-referrer"
                  className="h-12 sm:h-14 lg:h-16 w-auto max-w-[240px] sm:max-w-[280px] lg:max-w-[320px] object-contain"
                />
              ) : (
                <div className="font-display text-2xl sm:text-3xl lg:text-[32px] font-bold text-white tracking-tight">
                  {settings.brandName}
                </div>
              )}
              <p className="text-sm font-medium text-slate-200">
                {settings.companyName} · {settings.domain}
              </p>
              <p className="text-sm text-slate-400 leading-relaxed max-w-md">
                {settings.footerDescription}
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h2 className="font-display text-sm font-semibold text-white">
                Halaman
              </h2>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Beranda
                  </Link>
                </li>
                <li>
                  <Link to="/katalog" className="hover:text-white transition-colors">
                    Katalog Produk
                  </Link>
                </li>
                <li>
                  <Link to="/artikel" className="hover:text-white transition-colors">
                    Artikel &amp; Tips Otomotif
                  </Link>
                </li>
                <li>
                  <Link to="/tentang" className="hover:text-white transition-colors">
                    Tentang Perusahaan
                  </Link>
                </li>
                <li>
                  <Link to="/cara-pesan" className="hover:text-white transition-colors">
                    Cara Pesan
                  </Link>
                </li>
                <li>
                  <Link to="/pesanan" className="hover:text-white transition-colors">
                    Lacak &amp; Riwayat Pesanan
                  </Link>
                </li>
                <li>
                  <Link to="/kontak" className="hover:text-white transition-colors">
                    Kontak Workshop
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-white transition-colors">
                    Portal Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h2 className="font-display text-sm font-semibold text-white">
                Workshop &amp; Pemesanan
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                {settings.address}
              </p>
              <p className="text-sm text-slate-400">{settings.hours}</p>
              <div className="pt-2">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp {settings.whatsappDisplay}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <p>
              &copy; {new Date().getFullYear()} {settings.domain} · Seluruh hak cipta dilindungi.
            </p>
            <p>{settings.companyName}.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
