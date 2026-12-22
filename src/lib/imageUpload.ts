export interface CompressImageOptions {
  maxWidth: number;
  maxHeight: number;
  mimeType?: 'image/png' | 'image/webp' | 'image/jpeg';
  quality?: number;
  maxLength?: number;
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
