import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  CloudDownload,
  Copy,
  ExternalLink,
  HardDrive,
  Image as ImageIcon,
  Loader2,
  Lock,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { LEGACY_MIGRATION_IMAGES } from '../../data/legacyImageMigration';
import { auth, db, saveProductToFirestore } from '../../lib/firebase';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { Product } from '../../types/nuscart';

type MediaFolderFilter =
  | 'all'
  | 'products'
  | 'categories'
  | 'articles'
  | 'settings'
  | 'proofs';

type UploadTargetFolder = 'products' | 'categories' | 'articles' | 'settings';

interface R2MediaItem {
  key: string;
  folder: string;
  size: number;
  contentType: string;
  uploadedAt: string;
  uploadedBy?: string;
  url: string;
  isPrivate?: boolean;
}

interface AdminMediaPanelProps {
  products?: Product[];
  onProductsUpdated?: () => Promise<void> | void;
  onFeedback: (msg: string) => void;
  onError: (msg: string) => void;
}

interface MigrationProgressState {
  phase: 'idle' | 'images' | 'products' | 'done';
  done: number;
  total: number;
  imported: number;
  skipped: number;
  failed: number;
  productsUpdated: number;
  productsTotal: number;
  lastError: string;
}

function replaceUrlsInText(text: string, urlMap: Record<string, string>): string {
  let next = text;
  for (const [oldUrl, newUrl] of Object.entries(urlMap)) {
    if (next.includes(oldUrl)) {
      next = next.split(oldUrl).join(newUrl);
    }
  }
  return next;
}

const FOLDER_TABS: Array<{ id: MediaFolderFilter; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'products', label: 'Produk' },
  { id: 'categories', label: 'Kategori' },
  { id: 'articles', label: 'Artikel' },
  { id: 'settings', label: 'Pengaturan' },
  { id: 'proofs', label: 'Bukti Transfer' },
];

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateShort(iso: string): string {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export const AdminMediaPanel: React.FC<AdminMediaPanelProps> = ({
  products = [],
  onProductsUpdated,
  onFeedback,
  onError,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeFolder, setActiveFolder] = useState<MediaFolderFilter>('all');
  const [uploadFolder, setUploadFolder] = useState<UploadTargetFolder>('products');
  const [items, setItems] = useState<R2MediaItem[]>([]);
  const [bucketName, setBucketName] = useState('nusacart-media');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [truncated, setTruncated] = useState(false);
  const [unavailableReason, setUnavailableReason] = useState<string>('');
  const [migrating, setMigrating] = useState(false);
  const [migrationMap, setMigrationMap] = useState<Record<string, string>>({});
  const [migrationState, setMigrationState] = useState<MigrationProgressState>({
    phase: 'idle',
    done: 0,
    total: LEGACY_MIGRATION_IMAGES.length,
    imported: 0,
    skipped: 0,
    failed: 0,
    productsUpdated: 0,
    productsTotal: 0,
    lastError: '',
  });

  const getBearerToken = useCallback(async (): Promise<string | null> => {
    const user = auth.currentUser;
    if (!user) return null;
    try {
      return await user.getIdToken();
    } catch {
      return null;
    }
  }, []);

  const loadMedia = useCallback(
    async (folder: MediaFolderFilter, nextCursor?: string) => {
      const isAppend = Boolean(nextCursor);
      if (isAppend) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setUnavailableReason('');
      }

      try {
        const token = await getBearerToken();
        if (!token) {
          setUnavailableReason('Sesi login admin tidak ditemukan. Silakan masuk ulang.');
          setItems([]);
          return;
        }

        const params = new URLSearchParams({ folder, limit: '60' });
        if (nextCursor) params.set('cursor', nextCursor);

        const res = await fetch(`/api/media/list?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) {
          setUnavailableReason(
            'Koneksi langsung ke Cloudflare R2 (nusacart-media) hanya aktif saat aplikasi berjalan di Cloudflare. Saat masih dibuka di preview Google AI Studio, endpoint /api/media/list belum terhubung ke bucket R2.'
          );
          setItems([]);
          setTruncated(false);
          setCursor(null);
          return;
        }

        const payload = (await res.json()) as {
          ok?: boolean;
          bucket?: string;
          objects?: R2MediaItem[];
          truncated?: boolean;
          cursor?: string | null;
          error?: string;
        };

        if (!res.ok) {
          setUnavailableReason(
            payload.error || 'Tidak dapat memuat daftar file dari Cloudflare R2.'
          );
          if (!isAppend) setItems([]);
          return;
        }

        if (payload.bucket) setBucketName(payload.bucket);
        const fetched = Array.isArray(payload.objects) ? payload.objects : [];
        setItems((prev) => (isAppend ? [...prev, ...fetched] : fetched));
        setTruncated(Boolean(payload.truncated));
        setCursor(payload.cursor || null);
      } catch {
        setUnavailableReason(
          'Endpoint Cloudflare R2 belum dapat dijangkau dari lingkungan preview ini. Setelah deploy ke Cloudflare, daftar file nusacart-media akan tampil otomatis.'
        );
        if (!isAppend) setItems([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [getBearerToken]
  );

  useEffect(() => {
    setConfirmDeleteKey(null);
    loadMedia(activeFolder);
  }, [activeFolder, loadMedia]);

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []);
    if (fileList.length === 0) return;

    setUploading(true);
    let successCount = 0;
    let lastError = '';

    try {
      const token = await getBearerToken();
      if (!token) {
        onError('Sesi admin habis. Silakan login ulang.');
        return;
      }

      for (const file of fileList) {
        const form = new FormData();
        form.append('folder', uploadFolder);
        form.append('file', file);

        const res = await fetch('/api/media/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: form,
        });

        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) {
          lastError =
            'Unggah langsung ke R2 hanya aktif saat aplikasi live di Cloudflare.';
          break;
        }

        const payload = (await res.json()) as { error?: string; ok?: boolean };
        if (!res.ok) {
          lastError = payload.error || `Gagal mengunggah ${file.name}.`;
          continue;
        }
        successCount += 1;
      }

      if (successCount > 0) {
        onFeedback(`${successCount} file berhasil diunggah ke R2 (${bucketName}).`);
        const nextFilter =
          activeFolder === 'all' || activeFolder === uploadFolder
            ? activeFolder
            : uploadFolder;
        if (nextFilter !== activeFolder) {
          setActiveFolder(nextFilter);
        } else {
          await loadMedia(activeFolder);
        }
      }
      if (lastError) {
        onError(lastError);
      }
    } catch {
      onError('Gagal menghubungi endpoint unggah R2 (/api/media/upload).');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (key: string) => {
    setDeletingKey(key);
    try {
      const token = await getBearerToken();
      if (!token) {
        onError('Sesi admin habis. Silakan login ulang.');
        return;
      }

      const encodedKey = key
        .split('/')
        .map((segment) => encodeURIComponent(segment))
        .join('/');
      const res = await fetch(`/api/media/${encodedKey}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        onError('Hapus file R2 hanya aktif saat aplikasi live di Cloudflare.');
        return;
      }
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        onError(payload.error || 'Gagal menghapus file dari R2.');
        return;
      }

      setItems((prev) => prev.filter((item) => item.key !== key));
      setConfirmDeleteKey(null);
      onFeedback('File media berhasil dihapus dari Cloudflare R2.');
    } catch {
      onError('Terjadi kendala saat menghapus file dari Cloudflare R2.');
    } finally {
      setDeletingKey(null);
    }
  };

  const handleCopyUrl = async (item: R2MediaItem) => {
    const fullUrl = item.url.startsWith('/')
      ? `${window.location.origin}${item.url}`
      : item.url;
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedKey(item.key);
      onFeedback(`URL disalin: ${item.url}`);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === item.key ? null : prev));
      }, 2000);
    } catch {
      onError(`Salin manual URL ini: ${fullUrl}`);
    }
  };

  const handleRunLegacyMigration = async () => {
    setMigrating(true);
    const total = LEGACY_MIGRATION_IMAGES.length;
    let imported = 0;
    let skipped = 0;
    let failed = 0;
    let lastError = '';
    const urlMap: Record<string, string> = {};

    setMigrationState({
      phase: 'images',
      done: 0,
      total,
      imported: 0,
      skipped: 0,
      failed: 0,
      productsUpdated: 0,
      productsTotal: 0,
      lastError: '',
    });

    try {
      const token = await getBearerToken();
      if (!token) {
        onError('Sesi admin habis. Silakan login ulang.');
        setMigrationState((prev) => ({ ...prev, phase: 'idle' }));
        return;
      }

      for (let i = 0; i < total; i += 1) {
        const entry = LEGACY_MIGRATION_IMAGES[i];
        try {
          const res = await fetch('/api/media/import-external', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ url: entry.url }),
          });

          const ct = res.headers.get('content-type') || '';
          if (!ct.includes('application/json')) {
            lastError =
              'Migrasi otomatis ke R2 hanya bisa dijalankan dari situs live Cloudflare (nusa-cart.nusacart.workers.dev/admin).';
            onError(lastError);
            setMigrationState((prev) => ({
              ...prev,
              phase: 'idle',
              lastError,
            }));
            return;
          }

          const payload = (await res.json()) as {
            ok?: boolean;
            skipped?: boolean;
            url?: string;
            error?: string;
          };

          if (!res.ok || !payload.ok || !payload.url) {
            failed += 1;
            lastError = payload.error || `Gagal mengimpor ${entry.stem}`;
          } else {
            urlMap[entry.url] = payload.url;
            if (payload.skipped) {
              skipped += 1;
            } else {
              imported += 1;
            }
          }
        } catch {
          failed += 1;
          lastError = `Koneksi gagal saat mengimpor ${entry.stem}`;
        }

        setMigrationState((prev) => ({
          ...prev,
          done: i + 1,
          imported,
          skipped,
          failed,
          lastError,
        }));
      }

      setMigrationMap(urlMap);

      // Update Firestore product documents referencing migrated URLs
      const migratedCount = Object.keys(urlMap).length;
      let productsUpdated = 0;

      if (migratedCount > 0) {
        const existingCloudIds = new Set<string>();
        try {
          const snap = await getDocs(query(collection(db, 'products'), limit(250)));
          snap.docs.forEach((d) => existingCloudIds.add(d.id));
        } catch {
          // Proceed with checking main-photo products only if list read fails
        }

        const targets = products.filter((p) => {
          const hasMainLegacy = Boolean(urlMap[p.gambar]);
          if (hasMainLegacy) return true;
          if (!existingCloudIds.has(p.id)) return false;
          const hasGalleryLegacy = (p.galeriGambar ?? []).some((g) => Boolean(urlMap[g]));
          const hasDescLegacy = Object.keys(urlMap).some((u) => p.deskripsi.includes(u));
          return hasGalleryLegacy || hasDescLegacy;
        });

        setMigrationState((prev) => ({
          ...prev,
          phase: 'products',
          productsTotal: targets.length,
        }));

        for (const prod of targets) {
          const nextMain = urlMap[prod.gambar] || prod.gambar;
          const nextGallery = (prod.galeriGambar ?? []).map((g) => urlMap[g] || g);
          const nextDesc = replaceUrlsInText(prod.deskripsi, urlMap);

          if (
            nextMain === prod.gambar &&
            nextDesc === prod.deskripsi &&
            nextGallery.every((g, idx) => g === (prod.galeriGambar ?? [])[idx])
          ) {
            continue;
          }

          try {
            await saveProductToFirestore({
              ...prod,
              gambar: nextMain,
              galeriGambar: nextGallery,
              deskripsi: nextDesc,
            });
            productsUpdated += 1;
            setMigrationState((prev) => ({
              ...prev,
              productsUpdated,
            }));
          } catch (err) {
            lastError =
              err instanceof Error
                ? `Gagal memperbarui produk "${prod.nama}": ${err.message}`
                : `Gagal memperbarui produk "${prod.nama}".`;
          }
        }

        if (productsUpdated > 0 && onProductsUpdated) {
          await onProductsUpdated();
        }
      }

      setMigrationState((prev) => ({
        ...prev,
        phase: 'done',
        productsUpdated,
        lastError,
      }));

      await loadMedia(activeFolder);

      if (failed === 0) {
        onFeedback(
          `Migrasi R2 selesai: ${imported} diimpor baru, ${skipped} sudah ada, ${productsUpdated} produk Firestore diperbarui ke URL R2.`
        );
      } else {
        onFeedback(
          `Migrasi selesai sebagian: ${imported} baru, ${skipped} sudah ada, ${failed} gagal, ${productsUpdated} produk diperbarui.`
        );
        if (lastError) onError(lastError);
      }
    } finally {
      setMigrating(false);
    }
  };

  const handleCopyMigrationMap = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(migrationMap, null, 2));
      onFeedback('Daftar pemetaan URL R2 berhasil disalin.');
    } catch {
      onError('Tidak dapat menyalin otomatis. Silakan ulangi di browser.');
    }
  };

  const totalBytes = items.reduce((acc, item) => acc + (item.size || 0), 0);

  return (
    <div className="space-y-5">
      {/* Header & Upload Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
            <HardDrive className="w-5 h-5 text-blue-700" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Penyimpanan R2 Media ({bucketName})
            </h2>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              Kelola gambar produk, kategori, artikel, dan aset website langsung di Cloudflare R2.
              Format diizinkan: JPG, PNG, WebP (maks. 5 MB).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <select
            aria-label="Folder tujuan unggah"
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value as UploadTargetFolder)}
            className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
          >
            <option value="products">Folder: Produk</option>
            <option value="categories">Folder: Kategori</option>
            <option value="articles">Folder: Artikel</option>
            <option value="settings">Folder: Pengaturan</option>
          </select>

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="h-10 px-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            Upload Gambar ke R2
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUploadFiles}
            className="hidden"
          />

          <button
            type="button"
            disabled={loading}
            onClick={() => loadMedia(activeFolder)}
            title="Muat ulang daftar media"
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Legacy Migration Card (40 unique nusacart.com images -> R2) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
              <CloudDownload className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Migrasi Otomatis Gambar Website Lama ke R2 ({LEGACY_MIGRATION_IMAGES.length} file unik)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Memindahkan <strong>33 foto utama produk</strong> + <strong>7 foto galeri &amp; deskripsi bersama</strong> dari{' '}
                <span className="font-mono">nusacart.com</span> ke folder{' '}
                <span className="font-mono">products/migrasi/</span> di R2, lalu otomatis memperbarui URL produk yang terhubung. Aman dijalankan ulang tanpa duplikasi.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {migrationState.phase === 'done' && Object.keys(migrationMap).length > 0 && (
              <button
                type="button"
                onClick={handleCopyMigrationMap}
                className="h-10 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold whitespace-nowrap"
              >
                <Copy className="w-3.5 h-3.5" />
                Salin Daftar URL R2
              </button>
            )}
            <button
              type="button"
              disabled={migrating || uploading}
              onClick={handleRunLegacyMigration}
              className="h-10 px-4 inline-flex items-center gap-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              {migrating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CloudDownload className="w-4 h-4" />
              )}
              {migrating
                ? migrationState.phase === 'products'
                  ? `Memperbarui Produk (${migrationState.productsUpdated}/${migrationState.productsTotal})...`
                  : `Memindahkan (${migrationState.done}/${migrationState.total})...`
                : 'Migrasi 40 Gambar ke R2'}
            </button>
          </div>
        </div>

        {migrationState.phase !== 'idle' && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-200"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((migrationState.done / Math.max(1, migrationState.total)) * 100)
                  )}%`,
                }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums">
              <span>
                Progres gambar:{' '}
                <strong className="text-slate-900">
                  {migrationState.done}/{migrationState.total}
                </strong>
              </span>
              <span className="text-emerald-700">
                Diimpor baru: <strong>{migrationState.imported}</strong>
              </span>
              <span className="text-slate-700">
                Sudah ada: <strong>{migrationState.skipped}</strong>
              </span>
              {migrationState.failed > 0 && (
                <span className="text-red-700">
                  Gagal: <strong>{migrationState.failed}</strong>
                </span>
              )}
              <span>
                Produk Firestore diperbarui:{' '}
                <strong className="text-slate-900">{migrationState.productsUpdated}</strong>
              </span>
            </div>
            {migrationState.lastError && (
              <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                {migrationState.lastError}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Folder Tabs + Summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FOLDER_TABS.map((tab) => {
            const active = activeFolder === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFolder(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {items.length > 0 && (
          <div className="text-xs text-slate-500 font-mono tabular-nums px-1">
            {items.length} file · {formatBytes(totalBytes)}
          </div>
        )}
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 flex items-center justify-center gap-3 text-sm text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-blue-700" />
          Memuat daftar media dari Cloudflare R2...
        </div>
      ) : unavailableReason ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
            <HardDrive className="w-6 h-6 text-slate-500" />
          </div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Menunggu Koneksi Aktif Cloudflare R2
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
            {unavailableReason}
          </p>
          <div className="text-[11px] font-mono text-slate-500 pt-1">
            Bucket target: <strong>{bucketName}</strong> · Endpoint: <strong>/api/media/list</strong>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <ImageIcon className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-800">
            Belum ada file media di folder ini.
          </p>
          <p className="text-xs text-slate-500">
            Klik tombol <strong>Upload Gambar ke R2</strong> di atas untuk menambahkan gambar baru.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.map((item) => {
              const fileName = item.key.split('/').pop() || item.key;
              const isCopied = copiedKey === item.key;
              const isConfirming = confirmDeleteKey === item.key;
              const isDeleting = deletingKey === item.key;

              return (
                <div
                  key={item.key}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-square bg-slate-100 overflow-hidden">
                    <img
                      src={item.url}
                      alt={fileName}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    {item.isPrivate && (
                      <span
                        title="File privat khusus admin atau pemilik pesanan"
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-slate-900/80 text-white flex items-center justify-center"
                      >
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate" title={item.key}>
                        {fileName}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                        <span className="font-medium text-blue-700">{item.folder}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{formatBytes(item.size)}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                        {formatDateShort(item.uploadedAt)}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1.5">
                      {isConfirming ? (
                        <div className="w-full flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleDelete(item.key)}
                            className="flex-1 h-8 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1"
                          >
                            {isDeleting && <Loader2 className="w-3 h-3 animate-spin" />}
                            Yakin Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="h-8 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(item)}
                            className="flex-1 h-8 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-700" />
                                Tersalin
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Salin URL
                              </>
                            )}
                          </button>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Buka file"
                            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            title="Hapus file"
                            onClick={() => setConfirmDeleteKey(item.key)}
                            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {truncated && cursor && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => loadMedia(activeFolder, cursor)}
                className="h-10 px-5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center gap-2"
              >
                {loadingMore && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Muat File Lainnya
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
