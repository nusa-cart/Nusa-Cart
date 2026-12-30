import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  ImagePlus,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BodyType3DButton, Brand3DCard } from '../BrandIcon3D';
import { categoryToBodyType, categoryToBrand } from '../../data/catalog';
import {
  cascadeCategoryRenameInFirestore,
  deleteCategoryFromFirestore,
  saveCategoryToFirestore,
} from '../../lib/firebase';
import { uploadAdminImageWithFallback } from '../../lib/imageUpload';
import {
  CategoryIconType,
  CategoryItem,
  CategoryKind,
  Product,
} from '../../types/nuscart';

interface AdminCategoriesPanelProps {
  categories: CategoryItem[];
  products: Product[];
  onSynced: () => Promise<void>;
  onFeedback: (msg: string) => void;
  onError: (msg: string) => void;
}

const COLOR_PRESETS = [
  { label: 'Biru Kobalt', a: '#1D4ED8', b: '#1E3A8A' },
  { label: 'Merah Racing', a: '#DC2626', b: '#991B1B' },
  { label: 'Hitam Obsidian', a: '#0F172A', b: '#334155' },
  { label: 'Oranye Sport', a: '#EA580C', b: '#9A3412' },
  { label: 'Biru Langit', a: '#0284C7', b: '#075985' },
  { label: 'Abu Titanium', a: '#475569', b: '#1E293B' },
];

const BODY_SILHOUETTE_PRESETS = [
  { id: 'mpv', label: 'Siluet MPV' },
  { id: 'suv', label: 'Siluet SUV / Crossover' },
  { id: 'hatchback', label: 'Siluet Hatchback' },
  { id: 'sedan', label: 'Siluet Sedan' },
  { id: 'niaga', label: 'Siluet Pick-Up / Niaga' },
];

export const AdminCategoriesPanel: React.FC<AdminCategoriesPanelProps> = ({
  categories,
  products,
  onSynced,
  onFeedback,
  onError,
}) => {
  const [activeKind, setActiveKind] = useState<CategoryKind>('brand');
  const [editingCat, setEditingCat] = useState<CategoryItem | null>(null);
  const [originalKey, setOriginalKey] = useState<string>('');
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const brandCats = useMemo(
    () => categories.filter((c) => c.kind === 'brand'),
    [categories]
  );
  const bodyCats = useMemo(
    () => categories.filter((c) => c.kind === 'body'),
    [categories]
  );

  const visibleList = activeKind === 'brand' ? brandCats : bodyCats;

  const getLinkedProductCount = (cat: CategoryItem): number => {
    if (cat.kind === 'body') {
      const codeLower = (cat.code || cat.name).toLowerCase();
      return products.filter((p) => p.kategoriBodi.toLowerCase() === codeLower).length;
    }
    const nameLower = cat.name.toLowerCase();
    return products.filter((p) =>
      p.merekCocok.some((b) => b.toLowerCase() === nameLower)
    ).length;
  };

  const openCreateModal = (kind: CategoryKind) => {
    const nextOrder = (kind === 'brand' ? brandCats.length : bodyCats.length) + 1;
    const uniqueSuffix = Date.now().toString(36).slice(-4);
    setIsNew(true);
    setOriginalKey('');
    setEditingCat({
      id: `${kind}-${uniqueSuffix}`,
      kind,
      name: '',
      code: '',
      subtitle: kind === 'brand' ? 'Global' : 'Ukuran presisi siap kirim',
      examples: '',
      accentColor: '#1D4ED8',
      secondaryColor: '#1E3A8A',
      iconType: 'preset',
      iconPreset: kind === 'body' ? 'suv' : 'emblem',
      iconUrl: '',
      sortOrder: nextOrder,
      isDeleted: false,
    });
  };

  const openEditModal = (cat: CategoryItem) => {
    setIsNew(false);
    setOriginalKey(cat.kind === 'body' ? cat.code || cat.name : cat.name);
    setEditingCat({ ...cat });
  };

  const handleIconFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingCat) return;
    setUploadingIcon(true);
    try {
      const result = await uploadAdminImageWithFallback(file, 'categories', {
        maxWidth: 256,
        maxHeight: 256,
        mimeType: 'image/png',
        quality: 0.85,
        maxLength: 56000,
      });
      setEditingCat((prev) =>
        prev
          ? {
              ...prev,
              iconType: 'custom',
              iconUrl: result.url,
            }
          : prev
      );
      onFeedback(
        result.source === 'r2'
          ? 'Ikon kategori berhasil diunggah ke Cloudflare R2 (folder categories).'
          : 'Ikon kategori siap digunakan (mode pratinjau/inline).'
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal memproses file ikon kategori.');
    } finally {
      setUploadingIcon(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    setSaving(true);
    try {
      const slugBase = editingCat.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const finalId = isNew
        ? `${editingCat.kind}-${slugBase || Date.now().toString(36)}`
        : editingCat.id;

      const cleanCode =
        editingCat.code.trim() ||
        (editingCat.kind === 'brand'
          ? editingCat.name.trim().slice(0, 3).toUpperCase()
          : editingCat.name.trim());

      const saved = await saveCategoryToFirestore({
        ...editingCat,
        id: finalId,
        code: cleanCode,
      });

      const newKey = saved.kind === 'body' ? saved.code : saved.name;
      let cascadedCount = 0;
      if (!isNew && originalKey && originalKey !== newKey) {
        cascadedCount = await cascadeCategoryRenameInFirestore(
          saved.kind,
          originalKey,
          newKey,
          products
        );
      }

      await onSynced();
      setEditingCat(null);
      onFeedback(
        cascadedCount > 0
          ? `Kategori "${saved.name}" disimpan dan ${cascadedCount} produk ikut disinkronkan.`
          : `Kategori "${saved.name}" berhasil disimpan dan langsung tersinkron ke etalase.`
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal menyimpan kategori ke Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (cat: CategoryItem) => {
    setDeletingId(cat.id);
    try {
      await deleteCategoryFromFirestore(cat);
      await onSynced();
      setConfirmDeleteId(null);
      onFeedback(`Kategori "${cat.name}" telah dihapus dari etalase dan filter.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gagal menghapus kategori.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setActiveKind('brand');
                setConfirmDeleteId(null);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeKind === 'brand'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Merek Mobil ({brandCats.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveKind('body');
                setConfirmDeleteId(null);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeKind === 'body'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tipe Bodi ({bodyCats.length})
            </button>
          </div>
          <span className="text-xs text-slate-500">
            Perubahan ikon, nama, atau urutan langsung tersinkron ke Beranda, Katalog, dan Form Pesanan.
          </span>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal(activeKind)}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah {activeKind === 'brand' ? 'Merek' : 'Tipe Bodi'}
        </button>
      </div>

      {/* Category Grid */}
      {visibleList.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-600">
            Belum ada kategori {activeKind === 'brand' ? 'merek mobil' : 'tipe bodi'} yang aktif.
          </p>
          <button
            type="button"
            onClick={() => openCreateModal(activeKind)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            <Plus className="w-4 h-4" />
            Tambah Kategori Pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleList.map((cat) => {
            const linkedCount = getLinkedProductCount(cat);
            const isConfirmingDelete = confirmDeleteId === cat.id;

            return (
              <div
                key={cat.id}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Live Icon Preview */}
                  <div className="pointer-events-none">
                    {cat.kind === 'brand' ? (
                      <Brand3DCard brand={categoryToBrand(cat)} onClick={() => {}} />
                    ) : (
                      <BodyType3DButton
                        bodyType={cat.code || cat.name}
                        label={cat.name}
                        subtitle={`${cat.subtitle}${cat.examples ? ` · ${cat.examples}` : ''}`}
                        accentColor={cat.accentColor}
                        secondaryColor={cat.secondaryColor}
                        iconType={cat.iconType}
                        iconPreset={cat.iconPreset}
                        iconUrl={cat.iconUrl}
                        onClick={() => {}}
                      />
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1">
                    <span>
                      Kode: <strong className="font-mono text-slate-800">{cat.code}</strong>
                      <span className="mx-1.5">·</span>
                      Urutan: <strong className="font-mono text-slate-800 tabular-nums">{cat.sortOrder}</strong>
                    </span>
                    <span className="tabular-nums">
                      {linkedCount} produk terhubung
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100">
                  {isConfirmingDelete ? (
                    <div className="flex items-center justify-between gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      <span className="text-xs font-medium text-red-900">
                        Hapus kategori ini?
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === cat.id}
                          onClick={() => handleDeleteCategory(cat)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-60"
                        >
                          {deletingId === cat.id && (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          )}
                          Ya, Hapus
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(cat)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                        Ganti Ikon &amp; Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(cat)}
                        aria-label={`Edit ${cat.name}`}
                        className="h-9 px-2.5 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(cat.id)}
                        aria-label={`Hapus ${cat.name}`}
                        className="h-9 px-2.5 text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Category Create / Edit Modal */}
      {editingCat && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isNew ? 'Tambah Kategori' : `Edit Kategori ${editingCat.name}`}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs font-semibold text-blue-700">
                  {editingCat.kind === 'brand' ? 'Kategori Merek Mobil' : 'Kategori Tipe Bodi'}
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {isNew ? 'Tambah Kategori Baru' : `Edit Kategori: ${editingCat.name}`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                aria-label="Tutup modal kategori"
                className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              {/* Live Icon Preview Banner */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
                <div className="shrink-0 pointer-events-none">
                  {editingCat.kind === 'brand' ? (
                    <Brand3DCard
                      brand={categoryToBrand({
                        ...editingCat,
                        name: editingCat.name || 'Merek',
                        code: editingCat.code || 'NEW',
                      })}
                      onClick={() => {}}
                    />
                  ) : (
                    <BodyType3DButton
                      bodyType={editingCat.code || 'SUV'}
                      label={editingCat.name || 'Tipe Bodi Baru'}
                      subtitle={editingCat.subtitle || 'Pratinjau ikon kategori'}
                      accentColor={editingCat.accentColor}
                      secondaryColor={editingCat.secondaryColor}
                      iconType={editingCat.iconType}
                      iconPreset={editingCat.iconPreset}
                      iconUrl={editingCat.iconUrl}
                      onClick={() => {}}
                    />
                  )}
                </div>
                <div className="text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-900 block mb-1">
                    Pratinjau Tampilan Etalase
                  </strong>
                  Pilih gaya ikon 3D bawaan atau unggah gambar/logo ikon kustom (PNG/WebP/SVG transparan disarankan).
                </div>
              </div>

              {/* Name & Code */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {editingCat.kind === 'brand' ? 'Nama Merek Mobil' : 'Nama Label Tipe Bodi'}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    value={editingCat.name}
                    onChange={(e) =>
                      setEditingCat({ ...editingCat, name: e.target.value })
                    }
                    placeholder={editingCat.kind === 'brand' ? 'Contoh: Chery' : 'Contoh: Crossover & EV'}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {editingCat.kind === 'brand' ? 'Monogram (3-4 huruf)' : 'Kode Kategori'}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={1}
                    maxLength={30}
                    value={editingCat.code}
                    onChange={(e) =>
                      setEditingCat({ ...editingCat, code: e.target.value })
                    }
                    placeholder={editingCat.kind === 'brand' ? 'CHR' : 'Crossover'}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {editingCat.kind === 'brand' ? 'Asal Negara / Keterangan' : 'Subjudul Ringkas'}
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={editingCat.subtitle}
                    onChange={(e) =>
                      setEditingCat({ ...editingCat, subtitle: e.target.value })
                    }
                    placeholder={editingCat.kind === 'brand' ? 'Jepang / Tiongkok' : 'Pola presisi & anti UV'}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    required
                    value={editingCat.sortOrder}
                    onChange={(e) =>
                      setEditingCat({
                        ...editingCat,
                        sortOrder: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contoh Tipe Mobil (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={editingCat.examples}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, examples: e.target.value })
                  }
                  placeholder="Contoh: Omoda 5, Tiggo 7 Pro, Tiggo 8 Pro"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Otomatis tampil sebagai saran pilihan model di formulir pemesanan pelanggan.
                </p>
              </div>

              {/* Icon Customization Section */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">
                    Pengaturan Ikon Kategori
                  </span>
                  <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                    {(['preset', 'custom'] as CategoryIconType[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setEditingCat({ ...editingCat, iconType: mode })}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                          editingCat.iconType === mode
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {mode === 'preset' ? 'Ikon 3D Bawaan' : 'Upload / URL Kustom'}
                      </button>
                    ))}
                  </div>
                </div>

                {editingCat.iconType === 'preset' ? (
                  <div className="space-y-3">
                    {editingCat.kind === 'body' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Pilih Bentuk Siluet 3D Mobil
                        </label>
                        <select
                          value={editingCat.iconPreset}
                          onChange={(e) =>
                            setEditingCat({ ...editingCat, iconPreset: e.target.value })
                          }
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                        >
                          {BODY_SILHOUETTE_PRESETS.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-slate-700">
                        Warna Gradasi Ikon 3D
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {COLOR_PRESETS.map((preset) => {
                          const isSelected =
                            editingCat.accentColor.toLowerCase() === preset.a.toLowerCase() &&
                            editingCat.secondaryColor.toLowerCase() === preset.b.toLowerCase();
                          return (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() =>
                                setEditingCat({
                                  ...editingCat,
                                  accentColor: preset.a,
                                  secondaryColor: preset.b,
                                })
                              }
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                                isSelected
                                  ? 'border-blue-700 bg-blue-50 text-blue-900'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-black/10"
                                style={{
                                  background: `linear-gradient(135deg, ${preset.a}, ${preset.b})`,
                                }}
                              />
                              {preset.label}
                              {isSelected && <Check className="w-3 h-3 text-blue-700" />}
                            </button>
                          );
                        })}
                      </div>
                      <div className="grid grid-cols-2 gap-3 pt-1">
                        <label className="flex items-center gap-2 text-xs text-slate-700">
                          <input
                            type="color"
                            value={editingCat.accentColor || '#1D4ED8'}
                            onChange={(e) =>
                              setEditingCat({ ...editingCat, accentColor: e.target.value })
                            }
                            className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                          />
                          Warna Utama
                        </label>
                        <label className="flex items-center gap-2 text-xs text-slate-700">
                          <input
                            type="color"
                            value={editingCat.secondaryColor || '#1E3A8A'}
                            onChange={(e) =>
                              setEditingCat({ ...editingCat, secondaryColor: e.target.value })
                            }
                            className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                          />
                          Warna Sekunder
                        </label>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 h-10 px-4 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer transition-colors">
                        {uploadingIcon ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        Upload Ikon / Logo (PNG, SVG, WebP)
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleIconFileUpload}
                          className="sr-only"
                        />
                      </label>
                      {editingCat.iconUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditingCat({
                              ...editingCat,
                              iconType: 'preset',
                              iconUrl: '',
                            })
                          }
                          className="inline-flex items-center gap-1 h-10 px-3 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Kembali ke Ikon 3D
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Atau Tempel URL Ikon Langsung
                      </label>
                      <input
                        type="text"
                        value={editingCat.iconUrl}
                        onChange={(e) =>
                          setEditingCat({ ...editingCat, iconUrl: e.target.value })
                        }
                        placeholder="https://... atau hasil unggahan otomatis"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="h-10 px-4 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingIcon}
                  className="h-10 px-5 inline-flex items-center gap-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Simpan &amp; Sinkronkan Kategori
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
