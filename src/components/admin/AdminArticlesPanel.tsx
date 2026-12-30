import React, { useMemo, useState } from 'react';
import {
  Edit3,
  ExternalLink,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SEED_ARTICLES } from '../../data/articlesSeed';
import { deleteArticleFromFirestore, saveArticleToFirestore } from '../../lib/firebase';
import { uploadAdminImageWithFallback } from '../../lib/imageUpload';
import { ArticleCategory, ArticleStatus, SeoArticle } from '../../types/nuscart';

const CATEGORY_OPTIONS: ArticleCategory[] = [
  'Panduan Cover',
  'Perbandingan Bahan',
  'Perawatan Mobil',
  'Tips Berkendara',
];

const COVER_PRESETS = [
  { label: 'Cover Taslan MPV', url: '/src/assets/images/cover_taslan_mpv_1797215737818.jpg' },
  { label: 'Cover Silver Outdoor UV', url: '/src/assets/images/cover_outdoor_silver_1797215737558.jpg' },
  { label: 'Cover Taslan SUV', url: '/src/assets/images/cover_taslan_suv_1797215738488.jpg' },
  { label: 'Cover Sedan Premium', url: '/src/assets/images/cover_sedan_premium_1797215738315.jpg' },
  { label: 'Cover Polyester Hatchback', url: '/src/assets/images/cover_polyester_hatch_1797215736775.jpg' },
];

interface AdminArticlesPanelProps {
  articles: SeoArticle[];
  onRefresh: () => Promise<void>;
  onFeedback: (msg: string) => void;
  onError: (msg: string) => void;
  openCreateTrigger?: number;
}

export const AdminArticlesPanel: React.FC<AdminArticlesPanelProps> = ({
  articles,
  onRefresh,
  onFeedback,
  onError,
  openCreateTrigger = 0,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | ArticleStatus>('Semua');
  const [editing, setEditing] = useState<SeoArticle | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const seedIds = useMemo(() => new Set(SEED_ARTICLES.map((a) => a.id)), []);

  const openNewEditor = () => {
    const suffix = Date.now().toString(36).slice(-4);
    setIsNew(true);
    setEditing({
      id: `art-${suffix}`,
      slug: `panduan-cover-mobil-${suffix}`,
      title: '',
      excerpt: '',
      content: `## Pendahuluan\n\nTuliskan pembahasan utama tentang pilihan cover mobil anti air dan UV protection di sini.\n\n## Poin Penting\n\n- Pilih bahan Taslan untuk parkir outdoor hujan deras\n- Pilih Polyester untuk garasi kanopi harian`,
      category: 'Panduan Cover',
      coverImage: COVER_PRESETS[0].url,
      author: 'Tim Nuscart',
      readMinutes: 4,
      seoTitle: '',
      seoDescription: '',
      seoKeywords: '',
      status: 'Terbit',
      publishedAt: new Date().toISOString().slice(0, 10),
    });
  };

  React.useEffect(() => {
    if (openCreateTrigger > 0) {
      openNewEditor();
    }
  }, [openCreateTrigger]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (statusFilter !== 'Semua' && a.status !== statusFilter) return false;
      if (q) {
        const hay = `${a.title} ${a.category} ${a.seoKeywords}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, search, statusFilter]);

  const handleToggleStatus = async (article: SeoArticle) => {
    const nextStatus: ArticleStatus = article.status === 'Terbit' ? 'Draft' : 'Terbit';
    try {
      await saveArticleToFirestore({ ...article, status: nextStatus });
      await onRefresh();
      onFeedback(`Artikel "${article.title}" diubah ke status ${nextStatus}.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal memperbarui status artikel.');
    }
  };

  const handleDelete = async (article: SeoArticle) => {
    try {
      await deleteArticleFromFirestore(article.id);
      await onRefresh();
      onFeedback(`Artikel "${article.title}" berhasil dihapus.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal menghapus artikel.');
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploadingCover(true);
    try {
      const result = await uploadAdminImageWithFallback(file, 'articles', {
        maxWidth: 960,
        maxHeight: 640,
        mimeType: 'image/webp',
        quality: 0.78,
      });
      setEditing((prev) => (prev ? { ...prev, coverImage: result.url } : prev));
      onFeedback(
        result.source === 'r2'
          ? 'Gambar sampul berhasil diunggah ke Cloudflare R2 (folder articles).'
          : 'Gambar sampul siap digunakan (mode pratinjau/inline).'
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal memproses gambar sampul.');
    } finally {
      setUploadingCover(false);
    }
  };

  const insertSnippet = (snippet: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      content: editing.content ? `${editing.content}\n\n${snippet}` : snippet,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const slugClean = (editing.slug || editing.title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const saved = await saveArticleToFirestore({
        ...editing,
        slug: slugClean,
        seoTitle: editing.seoTitle || editing.title.slice(0, 60),
        seoDescription: editing.seoDescription || editing.excerpt.slice(0, 155),
      });
      await onRefresh();
      setEditing(null);
      onFeedback(`Artikel "${saved.title}" berhasil disimpan ke cloud.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal menyimpan artikel.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul artikel atau kata kunci SEO..."
              className="w-full h-10 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'Semua' | ArticleStatus)}
            aria-label="Filter status artikel"
            className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
          >
            <option value="Semua">Semua Status</option>
            <option value="Terbit">Terbit</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openNewEditor}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Tulis Artikel Baru
        </button>
      </div>

      {/* Articles Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4">Artikel &amp; Slug SEO</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4">Tanggal</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.map((article) => {
                const isCustom = !seedIds.has(article.id);
                return (
                  <tr key={article.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 max-w-md">
                      <div className="flex items-center gap-3">
                        <img
                          src={article.coverImage}
                          alt={article.title}
                          referrerPolicy="no-referrer"
                          className="w-14 h-10 object-cover rounded-md border border-slate-200 shrink-0 bg-slate-100"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 line-clamp-1">
                            {article.title}
                          </div>
                          <div className="font-mono text-xs text-slate-500 truncate">
                            /artikel/{article.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                      {article.category}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {article.publishedAt}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(article)}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap ${
                          article.status === 'Terbit'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {article.status}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={`/artikel/${article.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Buka artikel ${article.title}`}
                          className="inline-flex items-center p-1.5 text-slate-600 hover:text-blue-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setIsNew(false);
                            setEditing({ ...article });
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDelete(article)}
                            aria-label={`Hapus ${article.title}`}
                            className="inline-flex items-center p-1.5 text-red-700 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Article Editor Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isNew ? 'Tulis Artikel Baru' : 'Edit Artikel SEO'}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {isNew ? 'Tulis Artikel SEO Baru' : 'Edit Artikel & Pengaturan SEO'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Tutup editor artikel"
                className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Judul Artikel
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={editing.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      const autoSlug = nextTitle
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-|-$/g, '')
                        .slice(0, 90);
                      setEditing({
                        ...editing,
                        title: nextTitle,
                        slug: isNew ? autoSlug || editing.slug : editing.slug,
                      });
                    }}
                    placeholder="Contoh: Cara Pilih Cover Mobil Anti Air..."
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Slug URL (/artikel/...)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kategori
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        category: e.target.value as ArticleCategory,
                      })
                    }
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Status Terbit
                  </label>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value as ArticleStatus,
                      })
                    }
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option value="Terbit">Terbit (Publik)</option>
                    <option value="Draft">Draft (Simpan Dulu)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Terbit
                  </label>
                  <input
                    type="date"
                    required
                    value={editing.publishedAt}
                    onChange={(e) =>
                      setEditing({ ...editing, publishedAt: e.target.value })
                    }
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estimasi Baca (Menit)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    required
                    value={editing.readMinutes}
                    onChange={(e) =>
                      setEditing({ ...editing, readMinutes: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              {/* Cover Image Upload or Preset */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Gambar Sampul Artikel
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={
                      COVER_PRESETS.some((p) => p.url === editing.coverImage)
                        ? editing.coverImage
                        : ''
                    }
                    onChange={(e) =>
                      e.target.value &&
                      setEditing({ ...editing, coverImage: e.target.value })
                    }
                    className="flex-1 min-w-[200px] h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option value="">-- Pilih Gambar Studio / Upload Sendiri --</option>
                    {COVER_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>

                  <label className="inline-flex items-center gap-2 h-10 px-3.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors">
                    {uploadingCover ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    Upload Foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ringkasan Singkat (Excerpt)
                </label>
                <textarea
                  rows={2}
                  required
                  maxLength={300}
                  value={editing.excerpt}
                  onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              {/* Rich Formatting Toolbar + Article Body */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Isi Artikel
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => insertSnippet('## Subjudul Bagian Baru')}
                      className="px-2 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded text-slate-700"
                    >
                      + Judul H2
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('### Sub-Poin Pembahasan')}
                      className="px-2 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded text-slate-700"
                    >
                      + Subjudul H3
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('- Poin keunggulan pertama\n- Poin keunggulan kedua')}
                      className="px-2 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded text-slate-700"
                    >
                      + Daftar Poin
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('**Teks Penting**')}
                      className="px-2 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded text-slate-700"
                    >
                      + Tebal
                    </button>
                  </div>
                </div>
                <textarea
                  rows={8}
                  required
                  maxLength={12000}
                  value={editing.content}
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm leading-relaxed"
                />
              </div>

              {/* Dedicated SEO Section */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-900">
                  Optimasi Mesin Pencari (SEO &amp; Pratinjau Google)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label className="font-semibold text-slate-700">SEO Title</label>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {(editing.seoTitle || editing.title).length}/60
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={120}
                      value={editing.seoTitle}
                      onChange={(e) =>
                        setEditing({ ...editing, seoTitle: e.target.value })
                      }
                      placeholder="Kosongkan untuk pakai judul artikel"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kata Kunci Utama (Keywords)
                    </label>
                    <input
                      type="text"
                      maxLength={250}
                      value={editing.seoKeywords}
                      onChange={(e) =>
                        setEditing({ ...editing, seoKeywords: e.target.value })
                      }
                      placeholder="cover mobil taslan, sarung mobil anti air"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label className="font-semibold text-slate-700">Meta Description</label>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {(editing.seoDescription || editing.excerpt).length}/160
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={editing.seoDescription}
                    onChange={(e) =>
                      setEditing({ ...editing, seoDescription: e.target.value })
                    }
                    placeholder="Kosongkan untuk pakai ringkasan artikel"
                    className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>

                {/* Live SERP Snippet Preview */}
                <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-1">
                  <div className="text-[11px] text-slate-500">
                    https://nuscart.com/artikel/{editing.slug || 'slug-artikel'}
                  </div>
                  <div className="text-sm font-semibold text-blue-800 line-clamp-1">
                    {editing.seoTitle || editing.title || 'Judul Artikel SEO di Google'}
                  </div>
                  <div className="text-xs text-slate-600 line-clamp-2">
                    {editing.seoDescription ||
                      editing.excerpt ||
                      'Deskripsi ringkas artikel yang muncul di hasil pencarian Google.'}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="h-10 px-4 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 px-5 inline-flex items-center gap-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Simpan Artikel ke Cloud
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
