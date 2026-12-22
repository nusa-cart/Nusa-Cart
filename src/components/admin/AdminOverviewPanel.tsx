import React from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  Globe,
  Layers,
  Package,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { formatCurrencyIDR } from '../../lib/whatsapp';
import { PreOrderRecord, Product, SeoArticle, SiteSettings } from '../../types/nuscart';

export type AdminSection =
  | 'overview'
  | 'orders'
  | 'products'
  | 'categories'
  | 'articles'
  | 'media'
  | 'settings';

interface AdminOverviewPanelProps {
  orders: PreOrderRecord[];
  products: Product[];
  articles: SeoArticle[];
  settings: SiteSettings;
  onNavigate: (section: AdminSection) => void;
  onQuickCreateProduct: () => void;
  onQuickCreateArticle: () => void;
}

export const AdminOverviewPanel: React.FC<AdminOverviewPanelProps> = ({
  orders,
  products,
  articles,
  settings,
  onNavigate,
  onQuickCreateProduct,
  onQuickCreateArticle,
}) => {
  const awaitingVerificationOrders = orders.filter(
    (o) => o.status === 'Menunggu Verifikasi'
  );
  const pendingOrders = orders.filter(
    (o) =>
      o.status === 'Menunggu Verifikasi' ||
      o.status === 'Menunggu Pembayaran' ||
      o.status === 'Sedang Diproses' ||
      o.status === 'Menunggu Konfirmasi' ||
      o.status === 'Sedang Dikemas'
  );
  const readyProducts = products.filter((p) => p.labelStok === 'Siap Kirim');
  const lowOrOutProducts = products.filter((p) => p.labelStok !== 'Siap Kirim');
  const publishedArticles = articles.filter((a) => a.status === 'Terbit');
  const totalOrderValue = orders.reduce((acc, o) => acc + (o.totalPrice || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top 4 Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className={`border rounded-xl p-5 ${
            awaitingVerificationOrders.length > 0
              ? 'bg-amber-50/70 border-amber-200'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="text-xs font-medium text-slate-600">Total Pesanan Cloud</div>
          <div className="font-mono text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
            {orders.length}
          </div>
          <div
            className={`text-xs mt-1 tabular-nums ${
              awaitingVerificationOrders.length > 0
                ? 'font-semibold text-amber-800'
                : 'text-slate-500'
            }`}
          >
            {awaitingVerificationOrders.length > 0
              ? `${awaitingVerificationOrders.length} perlu verifikasi bukti`
              : `${pendingOrders.length} sedang berjalan`}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Akumulasi Nilai Pesanan</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-blue-700 mt-1.5 tabular-nums truncate">
            {formatCurrencyIDR(totalOrderValue)}
          </div>
          <div className="text-xs text-slate-500 mt-1">Dari pesanan cloud</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Produk Siap Kirim</div>
          <div className="font-mono text-2xl font-bold text-emerald-700 mt-1.5 tabular-nums">
            {readyProducts.length} / {products.length}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {lowOrOutProducts.length} stok terbatas / habis
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Artikel SEO Terbit</div>
          <div className="font-mono text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
            {publishedArticles.length} / {articles.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Halaman /artikel aktif</div>
        </div>
      </div>

      {/* Quick Actions Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">
            Pintasan Pengelolaan Cepat
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tambah produk baru, tulis artikel SEO, atau atur logo &amp; favicon website.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onQuickCreateProduct}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Produk
          </button>
          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" />
            Kategori &amp; Ikon
          </button>
          <button
            type="button"
            onClick={onQuickCreateArticle}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            Tulis Artikel SEO
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" />
            Logo &amp; Pengaturan SEO
          </button>
        </div>
      </div>

      {/* 2-Column Operational Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Orders */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-blue-700" />
              <h2 className="font-display text-sm font-bold text-slate-900">
                5 Pesanan Masuk Terbaru
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
            >
              Kelola Semua
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Belum ada pesanan tersimpan di cloud.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {orders.slice(0, 5).map((ord) => (
                <div
                  key={ord.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {ord.orderCode}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-slate-600 truncate">{ord.customerName}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      {ord.carBrand} {ord.carModel} ({ord.material}) · {ord.status}
                    </div>
                  </div>
                  <div className="font-mono text-xs sm:text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                    {formatCurrencyIDR(ord.totalPrice)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Website & SEO Health Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-700" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Identitas &amp; SEO Website
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                Ubah
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Nama Merek / Domain</span>
                <span className="font-semibold text-slate-900">
                  {settings.brandName} ({settings.domain})
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Mode Logo Header</span>
                <span className="font-semibold text-slate-900 capitalize">
                  {settings.headerLogoMode === 'text'
                    ? 'Teks Wordmark'
                    : settings.headerLogoMode === 'image'
                      ? 'Gambar Logo'
                      : 'Logo + Teks'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Favicon Kustom</span>
                <span
                  className={`font-semibold ${
                    settings.faviconUrl ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {settings.faviconUrl ? 'Terpasang' : 'Default Browser'}
                </span>
              </div>
              <div className="py-1">
                <span className="text-slate-500 block mb-1">Judul Beranda (Title Tag)</span>
                <span className="font-medium text-slate-800 line-clamp-1">
                  {settings.homeTitle}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-blue-700" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Perhatian Stok Katalog
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                Atur Stok
              </button>
            </div>
            {lowOrOutProducts.length === 0 ? (
              <p className="text-xs text-emerald-700 font-medium">
                Seluruh {products.length} seri produk berstatus Siap Kirim.
              </p>
            ) : (
              <ul className="space-y-2 text-xs">
                {lowOrOutProducts.slice(0, 4).map((p) => (
                  <li key={p.id} className="flex items-center justify-between">
                    <span className="text-slate-700 truncate pr-3">{p.nama}</span>
                    <span className="font-semibold text-amber-700 shrink-0">
                      {p.labelStok}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <BookOpen className="w-3.5 h-3.5" />
                Artikel SEO Aktif
              </span>
              <button
                type="button"
                onClick={() => onNavigate('articles')}
                className="font-semibold text-blue-700 hover:underline"
              >
                {publishedArticles.length} Terbit →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
