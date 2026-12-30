import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  Globe,
  Image as ImageIcon,
  Loader2,
  Phone,
  RotateCcw,
  Save,
  Trash2,
  Truck,
  Upload,
} from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../../data/articlesSeed';
import { DEFAULT_SHIPPING_ZONES, mergeShippingZones } from '../../data/shipping';
import { saveSiteSettingsToFirestore } from '../../lib/firebase';
import { uploadAdminImageWithFallback } from '../../lib/imageUpload';
import { formatCurrencyIDR } from '../../lib/whatsapp';
import { HeaderLogoMode, ShippingRateZone, SiteSettings } from '../../types/nuscart';

interface AdminSettingsPanelProps {
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
  onFeedback: (msg: string) => void;
  onError: (msg: string) => void;
}

type SettingsTab = 'identity' | 'seo' | 'contact' | 'payment';

export const AdminSettingsPanel: React.FC<AdminSettingsPanelProps> = ({
  settings,
  onRefresh,
  onFeedback,
  onError,
}) => {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [tab, setTab] = useState<SettingsTab>('identity');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleUploadImage = async (
    field: 'faviconUrl' | 'headerLogoUrl' | 'footerLogoUrl' | 'ogImageUrl' | 'qrisImageUrl',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    try {
      const dims =
        field === 'faviconUrl'
          ? { maxWidth: 96, maxHeight: 96, mimeType: 'image/png' as const, quality: 0.9 }
          : field === 'ogImageUrl'
            ? { maxWidth: 960, maxHeight: 540, mimeType: 'image/webp' as const, quality: 0.78 }
            : field === 'qrisImageUrl'
              ? {
                  maxWidth: 720,
                  maxHeight: 720,
                  mimeType: 'image/webp' as const,
                  quality: 0.82,
                  maxLength: 112000,
                }
              : { maxWidth: 420, maxHeight: 120, mimeType: 'image/png' as const, quality: 0.9 };
      const result = await uploadAdminImageWithFallback(file, 'settings', dims);
      setForm((prev) => ({ ...prev, [field]: result.url }));
      onFeedback(
        result.source === 'r2'
          ? 'Gambar berhasil diunggah ke Cloudflare R2 (folder settings). Klik Simpan Pengaturan untuk menerapkan.'
          : 'Gambar berhasil dimuat (mode pratinjau/inline). Klik Simpan Pengaturan untuk menerapkan.'
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal memproses file gambar.');
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const handleZoneChange = (
    zoneId: ShippingRateZone['id'],
    field: 'jntPerKg' | 'jnePerKg' | 'jntEta' | 'jneEta',
    value: string
  ) => {
    setForm((prev) => {
      const currentZones = mergeShippingZones(prev.shippingRates);
      const nextZones = currentZones.map((z) => {
        if (z.id !== zoneId) return z;
        if (field === 'jntPerKg' || field === 'jnePerKg') {
          const parsed = Math.max(5000, Math.min(500000, Math.round(Number(value) || 0)));
          return { ...z, [field]: parsed };
        }
        return { ...z, [field]: value.slice(0, 30) };
      });
      return { ...prev, shippingRates: nextZones };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettingsToFirestore(form);
      await onRefresh();
      onFeedback('Pengaturan website, pembayaran, QRIS, ongkir, dan SEO berhasil disimpan.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan website.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setTab('identity')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'identity'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Identitas, Favicon &amp; Logo
          </button>
          <button
            type="button"
            onClick={() => setTab('seo')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'seo'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            SEO Beranda &amp; Halaman
          </button>
          <button
            type="button"
            onClick={() => setTab('contact')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'contact'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            Kontak &amp; Operasional
          </button>
          <button
            type="button"
            onClick={() => setTab('payment')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'payment'
                ? 'bg-white text-blue-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            Pembayaran &amp; Ongkir
          </button>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 h-10 px-5 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Simpan Pengaturan Website
        </button>
      </div>

      {/* Tab 1: Identity, Favicon, Header & Footer Logo */}
      {tab === 'identity' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h2 className="font-display text-base font-bold text-slate-900">
              Identitas Brand, Header &amp; Footer
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Merek (Header)
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={form.brandName}
                  onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Perusahaan
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Domain Website
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={form.domain}
                  onChange={(e) => setForm({ ...form, domain: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            {/* Favicon Setting */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Icon Favicon Browser (Tab Website)
                  </div>
                  <div className="text-xs text-slate-500">
                    Disarankan format PNG atau ICO persegi (64x64px).
                  </div>
                </div>
                {form.faviconUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, faviconUrl: '' })}
                    className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-10 h-10 rounded-lg border border-slate-300 bg-white flex items-center justify-center overflow-hidden shrink-0">
                  {form.faviconUrl ? (
                    <img
                      src={form.faviconUrl}
                      alt="Favicon preview"
                      className="w-7 h-7 object-contain"
                    />
                  ) : (
                    <Globe className="w-5 h-5 text-slate-400" />
                  )}
                </div>
                <input
                  type="text"
                  value={form.faviconUrl}
                  onChange={(e) => setForm({ ...form, faviconUrl: e.target.value })}
                  placeholder="Tempel URL favicon atau klik Upload..."
                  className="flex-1 min-w-[180px] h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs"
                />
                <label className="inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer">
                  {uploadingField === 'faviconUrl' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Upload Favicon
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUploadImage('faviconUrl', e)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {/* Header Logo Setting */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-900">Logo Header Navigasi</div>
                  <div className="text-xs text-slate-500">
                    Pilih tampilan teks wordmark, gambar logo saja, atau gabungan keduanya.
                  </div>
                </div>
                <select
                  value={form.headerLogoMode}
                  onChange={(e) =>
                    setForm({ ...form, headerLogoMode: e.target.value as HeaderLogoMode })
                  }
                  aria-label="Mode logo header"
                  className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                >
                  <option value="text">Teks Wordmark Saja</option>
                  <option value="image">Gambar Logo Saja</option>
                  <option value="both">Gambar Logo + Teks</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={form.headerLogoUrl}
                  onChange={(e) => setForm({ ...form, headerLogoUrl: e.target.value })}
                  placeholder="URL gambar logo header (PNG transparan disarankan)"
                  className="flex-1 min-w-[200px] h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs"
                />
                <label className="inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer">
                  {uploadingField === 'headerLogoUrl' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Upload Logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUploadImage('headerLogoUrl', e)}
                    className="sr-only"
                  />
                </label>
                {form.headerLogoUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, headerLogoUrl: '' })}
                    className="text-xs text-red-700 hover:underline"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>

            {/* Footer Logo & Description */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="text-xs font-bold text-slate-900">
                Logo &amp; Deskripsi Footer (Latar Gelap)
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={form.footerLogoUrl}
                  onChange={(e) => setForm({ ...form, footerLogoUrl: e.target.value })}
                  placeholder="URL logo footer versi terang/putih (opsional)"
                  className="flex-1 min-w-[200px] h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs"
                />
                <label className="inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer">
                  {uploadingField === 'footerLogoUrl' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Upload Logo Footer
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUploadImage('footerLogoUrl', e)}
                    className="sr-only"
                  />
                </label>
                {form.footerLogoUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, footerLogoUrl: '' })}
                    className="text-xs text-red-700 hover:underline"
                  >
                    Hapus
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Profil Singkat di Footer
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={400}
                  value={form.footerDescription}
                  onChange={(e) =>
                    setForm({ ...form, footerDescription: e.target.value })
                  }
                  className="w-full p-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* Right Live Preview Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="text-xs font-bold text-slate-900">
                Pratinjau Langsung Tab Browser &amp; Header
              </div>

              {/* Browser Tab Mockup */}
              <div className="rounded-lg border border-slate-200 bg-slate-100 p-2">
                <div className="bg-white rounded-md px-3 py-2 flex items-center gap-2 border border-slate-200 max-w-xs">
                  {form.faviconUrl ? (
                    <img
                      src={form.faviconUrl}
                      alt="Tab favicon"
                      className="w-4 h-4 object-contain shrink-0"
                    />
                  ) : (
                    <Globe className="w-4 h-4 text-blue-700 shrink-0" />
                  )}
                  <span className="text-xs font-medium text-slate-800 truncate">
                    {form.homeTitle}
                  </span>
                </div>
              </div>

              {/* Header Preview */}
              <div>
                <div className="text-xs text-slate-500 mb-1.5">Tampilan Logo di Header</div>
                <div className="border border-slate-200 rounded-lg px-4 h-[72px] flex items-center justify-between gap-3 bg-white">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {form.headerLogoUrl && form.headerLogoMode !== 'text' && (
                      <img
                        src={form.headerLogoUrl}
                        alt={form.brandName}
                        className="h-11 sm:h-12 w-auto max-w-[200px] object-contain shrink-0"
                      />
                    )}
                    {(form.headerLogoMode !== 'image' || !form.headerLogoUrl) && (
                      <span className="font-display text-xl sm:text-2xl font-bold text-slate-900 truncate">
                        {form.brandName}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400 shrink-0 hidden sm:inline">Beranda · Katalog · Artikel</span>
                </div>
              </div>

              {/* Footer Preview */}
              <div>
                <div className="text-xs text-slate-500 mb-1.5">Tampilan Logo di Footer Gelap</div>
                <div className="rounded-lg p-4 bg-slate-900 text-slate-300 space-y-2">
                  {form.footerLogoUrl ? (
                    <img
                      src={form.footerLogoUrl}
                      alt={form.brandName}
                      className="h-12 sm:h-14 w-auto max-w-[260px] object-contain"
                    />
                  ) : (
                    <div className="font-display text-2xl sm:text-[26px] font-bold text-white">
                      {form.brandName}
                    </div>
                  )}
                  <div className="text-xs text-slate-200 font-medium">
                    {form.companyName} · {form.domain}
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    {form.footerDescription}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: SEO Beranda & Halaman */}
      {tab === 'seo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h2 className="font-display text-base font-bold text-slate-900">
              Judul &amp; Meta Deskripsi Halaman Utama
            </h2>

            {/* Home SEO */}
            <div className="space-y-3 pb-4 border-b border-slate-100">
              <div className="flex justify-between text-xs">
                <label className="font-semibold text-slate-700">Title Beranda (/)</label>
                <span className="font-mono text-slate-500 tabular-nums">
                  {form.homeTitle.length}/60 disarankan
                </span>
              </div>
              <input
                type="text"
                required
                maxLength={120}
                value={form.homeTitle}
                onChange={(e) => setForm({ ...form, homeTitle: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />

              <div className="flex justify-between text-xs pt-1">
                <label className="font-semibold text-slate-700">
                  Meta Deskripsi Beranda
                </label>
                <span className="font-mono text-slate-500 tabular-nums">
                  {form.homeMetaDescription.length}/160 disarankan
                </span>
              </div>
              <textarea
                rows={2}
                required
                maxLength={300}
                value={form.homeMetaDescription}
                onChange={(e) =>
                  setForm({ ...form, homeMetaDescription: e.target.value })
                }
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            {/* Catalog SEO */}
            <div className="space-y-3 pb-4 border-b border-slate-100">
              <label className="block text-xs font-semibold text-slate-700">
                Title Halaman Katalog (/katalog)
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.catalogTitle}
                onChange={(e) => setForm({ ...form, catalogTitle: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />

              <label className="block text-xs font-semibold text-slate-700">
                Meta Deskripsi Katalog
              </label>
              <textarea
                rows={2}
                required
                maxLength={300}
                value={form.catalogMetaDescription}
                onChange={(e) =>
                  setForm({ ...form, catalogMetaDescription: e.target.value })
                }
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            {/* Articles SEO */}
            <div className="space-y-3 pb-4 border-b border-slate-100">
              <label className="block text-xs font-semibold text-slate-700">
                Title Halaman Artikel (/artikel)
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.articlesTitle}
                onChange={(e) => setForm({ ...form, articlesTitle: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />

              <label className="block text-xs font-semibold text-slate-700">
                Meta Deskripsi Artikel
              </label>
              <textarea
                rows={2}
                required
                maxLength={300}
                value={form.articlesMetaDescription}
                onChange={(e) =>
                  setForm({ ...form, articlesMetaDescription: e.target.value })
                }
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            {/* Keywords & OG Image */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-700">
                Kata Kunci Utama Website (Keywords)
              </label>
              <input
                type="text"
                maxLength={300}
                value={form.keywords}
                onChange={(e) => setForm({ ...form, keywords: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />

              <label className="block text-xs font-semibold text-slate-700">
                Gambar Pratinjau Share Sosial (OG Image)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={form.ogImageUrl}
                  onChange={(e) => setForm({ ...form, ogImageUrl: e.target.value })}
                  className="flex-1 min-w-[200px] h-10 px-3 rounded-lg border border-slate-300 text-xs"
                />
                <label className="inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer">
                  {uploadingField === 'ogImageUrl' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Upload OG Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUploadImage('ogImageUrl', e)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Right: SERP Preview */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="text-xs font-bold text-slate-900">
              Pratinjau Hasil Pencarian Google (Beranda)
            </div>
            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="flex items-center gap-2">
                {form.faviconUrl ? (
                  <img
                    src={form.faviconUrl}
                    alt="SERP favicon"
                    className="w-4 h-4 rounded-full object-contain"
                  />
                ) : (
                  <Globe className="w-4 h-4 text-slate-500" />
                )}
                <span className="text-xs text-slate-600">
                  https://{form.domain.toLowerCase()}
                </span>
              </div>
              <div className="text-base font-semibold text-blue-800 leading-snug">
                {form.homeTitle}
              </div>
              <div className="text-xs text-slate-600 leading-relaxed">
                {form.homeMetaDescription}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  homeTitle: DEFAULT_SITE_SETTINGS.homeTitle,
                  homeMetaDescription: DEFAULT_SITE_SETTINGS.homeMetaDescription,
                  catalogTitle: DEFAULT_SITE_SETTINGS.catalogTitle,
                  catalogMetaDescription: DEFAULT_SITE_SETTINGS.catalogMetaDescription,
                  articlesTitle: DEFAULT_SITE_SETTINGS.articlesTitle,
                  articlesMetaDescription: DEFAULT_SITE_SETTINGS.articlesMetaDescription,
                }))
              }
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
            >
              Kembalikan Teks SEO ke Bawaan
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Contact & Workshop Info */}
      {tab === 'contact' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-3xl space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            Informasi Kontak, WhatsApp &amp; Alamat Workshop
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor WhatsApp Tampilan (Header / Footer / Kontak)
              </label>
              <input
                type="text"
                required
                maxLength={30}
                value={form.whatsappDisplay}
                onChange={(e) => setForm({ ...form, whatsappDisplay: e.target.value })}
                placeholder="0813-7432-574"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor WhatsApp Tujuan Link (Format 628...)
              </label>
              <input
                type="text"
                required
                maxLength={25}
                value={form.whatsappIntl}
                onChange={(e) => setForm({ ...form, whatsappIntl: e.target.value })}
                placeholder="628137432574"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Resmi Perusahaan
              </label>
              <input
                type="email"
                required
                maxLength={120}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jam Operasional
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={form.hours}
                onChange={(e) => setForm({ ...form, hours: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Alamat Lengkap Workshop
            </label>
            <textarea
              rows={2}
              required
              maxLength={300}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>
      )}

      {/* Tab 4: Payment (QRIS & Bank Accounts) & Shipping (J&T / JNE Zones) */}
      {tab === 'payment' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* QRIS Settings */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Gambar QRIS Pembayaran
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tampil otomatis saat pembeli memilih metode QRIS.
                  </p>
                </div>
                {form.qrisImageUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, qrisImageUrl: '' })}
                    className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                )}
              </div>

              <div className="aspect-square max-w-[260px] mx-auto rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden p-3">
                {form.qrisImageUrl ? (
                  <img
                    src={form.qrisImageUrl}
                    alt="Pratinjau QRIS"
                    className="w-full h-full object-contain rounded-lg bg-white"
                  />
                ) : (
                  <div className="text-center space-y-1.5 px-4">
                    <CreditCard className="w-8 h-8 text-slate-400 mx-auto" />
                    <div className="text-xs font-medium text-slate-600">
                      Belum ada gambar QRIS diunggah
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Format PNG/JPG/WebP, disarankan persegi jelas
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <label className="w-full h-10 inline-flex items-center justify-center gap-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg cursor-pointer transition-colors">
                  {uploadingField === 'qrisImageUrl' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  Upload / Ganti Gambar QRIS
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUploadImage('qrisImageUrl', e)}
                    className="sr-only"
                  />
                </label>

                <input
                  type="text"
                  value={form.qrisImageUrl.startsWith('data:') ? '' : form.qrisImageUrl}
                  onChange={(e) => setForm({ ...form, qrisImageUrl: e.target.value })}
                  placeholder={
                    form.qrisImageUrl.startsWith('data:')
                      ? 'Gambar QRIS tersimpan (upload ulang untuk ganti)'
                      : 'Atau tempel URL gambar QRIS...'
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs"
                />

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Merchant QRIS
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={form.qrisMerchantName}
                    onChange={(e) => setForm({ ...form, qrisMerchantName: e.target.value })}
                    placeholder="PT Nusacart Asri Niaga"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Bank Accounts */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Rekening Transfer Bank
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pembeli dapat menyalin nomor rekening dengan satu klik saat checkout.
                </p>
              </div>

              {/* Primary Bank */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-900">Rekening Utama</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Bank
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={form.bankName}
                      onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                      placeholder="BCA"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nomor Rekening
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={form.bankAccountNumber}
                      onChange={(e) =>
                        setForm({ ...form, bankAccountNumber: e.target.value })
                      }
                      placeholder="1234567890"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Atas Nama
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={form.bankAccountHolder}
                      onChange={(e) =>
                        setForm({ ...form, bankAccountHolder: e.target.value })
                      }
                      placeholder="PT Nusacart Asri Niaga"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Secondary Bank (Optional) */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-900">
                  Rekening Cadangan (Opsional)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Bank 2
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={form.bankName2}
                      onChange={(e) => setForm({ ...form, bankName2: e.target.value })}
                      placeholder="Mandiri / BRI"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nomor Rekening 2
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={form.bankAccountNumber2}
                      onChange={(e) =>
                        setForm({ ...form, bankAccountNumber2: e.target.value })
                      }
                      placeholder="Kosongkan jika tidak dipakai"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Atas Nama 2
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={form.bankAccountHolder2}
                      onChange={(e) =>
                        setForm({ ...form, bankAccountHolder2: e.target.value })
                      }
                      placeholder="PT Nusacart Asri Niaga"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Extra Instructions */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Tambahan Cara Pembayaran
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={form.paymentInstructionsNote}
                  onChange={(e) =>
                    setForm({ ...form, paymentInstructionsNote: e.target.value })
                  }
                  placeholder="Contoh: Pastikan nominal sesuai hingga digit terakhir agar verifikasi lebih cepat."
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Shipping Origin & Variant Weights */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-700" />
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Asal Pengiriman &amp; Berat Paket per Varian
                  </h2>
                  <p className="text-xs text-slate-500">
                    Total berat dibulatkan ke atas per kg untuk menghitung tarif J&amp;T &amp; JNE.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-1">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kota Asal Kirim
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={form.shippingOrigin}
                  onChange={(e) => setForm({ ...form, shippingOrigin: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Berat Polyester Standar (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.2"
                  max="15"
                  value={form.weightPolyesterStandar}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      weightPolyesterStandar: Number(e.target.value) || 1.5,
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Berat Polyester Premium (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.2"
                  max="15"
                  value={form.weightPolyesterPremium}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      weightPolyesterPremium: Number(e.target.value) || 1.8,
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Berat Taslan (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.2"
                  max="15"
                  value={form.weightTaslan}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      weightTaslan: Number(e.target.value) || 2.5,
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* 9 Editable Shipping Zones Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Tarif Ongkir J&amp;T &amp; JNE per Zona (Rp / kg)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Berlaku untuk pengiriman dari {form.shippingOrigin} ke seluruh provinsi Indonesia.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    shippingRates: DEFAULT_SHIPPING_ZONES.map((z) => ({ ...z })),
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Tarif Default
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Zona Tujuan</th>
                    <th className="py-3 px-3">J&amp;T (Rp/kg)</th>
                    <th className="py-3 px-3">Estimasi J&amp;T</th>
                    <th className="py-3 px-3">JNE (Rp/kg)</th>
                    <th className="py-3 px-3">Estimasi JNE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {mergeShippingZones(form.shippingRates).map((zone) => (
                    <tr key={zone.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 text-xs sm:text-sm">
                          {zone.label}
                        </div>
                        <div className="text-[11px] text-slate-500">{zone.description}</div>
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="number"
                          min={5000}
                          max={500000}
                          step={1000}
                          aria-label={`Tarif J&T ${zone.label}`}
                          value={zone.jntPerKg}
                          onChange={(e) =>
                            handleZoneChange(zone.id, 'jntPerKg', e.target.value)
                          }
                          className="w-28 h-9 px-2.5 rounded-lg border border-slate-300 text-xs font-mono tabular-nums"
                        />
                        <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                          {formatCurrencyIDR(zone.jntPerKg)}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="text"
                          maxLength={30}
                          aria-label={`Estimasi J&T ${zone.label}`}
                          value={zone.jntEta}
                          onChange={(e) =>
                            handleZoneChange(zone.id, 'jntEta', e.target.value)
                          }
                          className="w-28 h-9 px-2.5 rounded-lg border border-slate-300 text-xs"
                        />
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="number"
                          min={5000}
                          max={500000}
                          step={1000}
                          aria-label={`Tarif JNE ${zone.label}`}
                          value={zone.jnePerKg}
                          onChange={(e) =>
                            handleZoneChange(zone.id, 'jnePerKg', e.target.value)
                          }
                          className="w-28 h-9 px-2.5 rounded-lg border border-slate-300 text-xs font-mono tabular-nums"
                        />
                        <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                          {formatCurrencyIDR(zone.jnePerKg)}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="text"
                          maxLength={30}
                          aria-label={`Estimasi JNE ${zone.label}`}
                          value={zone.jneEta}
                          onChange={(e) =>
                            handleZoneChange(zone.id, 'jneEta', e.target.value)
                          }
                          className="w-28 h-9 px-2.5 rounded-lg border border-slate-300 text-xs"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </form>
  );
};
