import { auth } from './firebase';

export type AdminR2Folder = 'products' | 'categories' | 'articles' | 'settings';

export interface CompressImageOptions {
  maxWidth: number;
  maxHeight: number;
  mimeType?: 'image/png' | 'image/webp' | 'image/jpeg';
  quality?: number;
  maxLength?: number;
}

export interface AdminUploadResult {
  url: string;
  source: 'r2' | 'local';
}

const R2_SUPPORTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const R2_MAX_BYTES = 5 * 1024 * 1024;

function isSafeReturnedMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.startsWith('/api/media/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function compressImageFile(
  file: File,
  options: CompressImageOptions
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Pilih file gambar (PNG, JPG, WebP, atau ICO).'));
      return;
    }

    const limit = options.maxLength ?? 78000;
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      if (file.type === 'image/svg+xml' || file.type === 'image/x-icon') {
        if (dataUrl.length <= limit) {
          resolve(dataUrl);
          return;
        }
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak dapat diproses.'));
      img.onload = () => {
        const scale = Math.min(
          1,
          options.maxWidth / img.width,
          options.maxHeight / img.height
        );
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser tidak mendukung pemrosesan gambar.'));
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const preferredMime = options.mimeType ?? 'image/webp';
        let output = canvas.toDataURL(preferredMime, options.quality ?? 0.82);

        if (output.length > limit && preferredMime === 'image/png') {
          output = canvas.toDataURL('image/webp', 0.78);
        }
        if (output.length > limit) {
          for (const q of [0.72, 0.62, 0.52, 0.42]) {
            output = canvas.toDataURL('image/webp', q);
            if (output.length <= limit) break;
          }
        }
        if (output.length > limit) {
          for (const q of [0.68, 0.55, 0.42]) {
            output = canvas.toDataURL('image/jpeg', q);
            if (output.length <= limit) break;
          }
        }
        if (output.length > limit) {
          reject(
            new Error(
              'Ukuran gambar terlalu besar setelah dikompres. Gunakan gambar lebih ringan atau tempel URL gambar.'
            )
          );
          return;
        }
        resolve(output);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Upload admin image directly to Cloudflare R2 (/api/media/upload) when running
 * on Cloudflare with an active admin session. Falls back to compressed base64
 * data URL in AI Studio preview mode or for non-R2 formats (SVG/ICO).
 */
export async function uploadAdminImageWithFallback(
  file: File,
  folder: AdminR2Folder,
  fallbackOptions: CompressImageOptions
): Promise<AdminUploadResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Pilih file gambar (PNG, JPG, WebP, atau ICO).');
  }

  const user = auth.currentUser;
  if (user && R2_SUPPORTED_TYPES.has(file.type.toLowerCase()) && file.size > 0 && file.size <= R2_MAX_BYTES) {
    try {
      const token = await user.getIdToken();
      if (token) {
        const form = new FormData();
        form.append('folder', folder);
        form.append('file', file);
        const res = await fetch('/api/media/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: form,
        });
        const ct = res.headers.get('content-type') || '';
        if (res.ok && ct.includes('application/json')) {
          const payload = (await res.json()) as { url?: string };
          if (payload.url && isSafeReturnedMediaUrl(payload.url)) {
            return { url: payload.url, source: 'r2' };
          }
        }
      }
    } catch {
      // Fall back to compressed inline data URL outside Cloudflare runtime
    }
  }

  const dataUrl = await compressImageFile(file, fallbackOptions);
  return { url: dataUrl, source: 'local' };
}
