import { LEGACY_IMAGE_STEM_MAP } from '../../../src/data/legacyImageMigration';
import {
  detectAllowedImageMime,
  jsonResponse,
  requireAdmin,
} from '../../lib/auth';
import { CfPagesContext } from '../../lib/types';

const ALLOWED_HOST = 'nusacart.com';
const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
const POSSIBLE_EXTENSIONS = ['jpg', 'png', 'webp'] as const;

function buildPublicMediaUrl(
  objectKey: string,
  publicBaseUrl?: string
): string {
  const base = (publicBaseUrl || '').trim().replace(/\/+$/, '');
  return base ? `${base}/${objectKey}` : `/api/media/${objectKey}`;
}

export async function onRequestPost(context: CfPagesContext): Promise<Response> {
  const { env, request } = context;
  const admin = await requireAdmin(request, env);
  if (!admin) {
    return jsonResponse(
      { error: 'Akses ditolak. Khusus admin.' },
      401,
      request
    );
  }

  let body: { url?: unknown };
  try {
    body = (await request.json()) as { url?: unknown };
  } catch {
    return jsonResponse(
      { error: 'Format permintaan harus JSON.' },
      400,
      request
    );
  }

  const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';
  const stem = LEGACY_IMAGE_STEM_MAP.get(rawUrl);
  if (!stem) {
    return jsonResponse(
      { error: 'URL gambar tidak ada dalam daftar migrasi resmi nusacart.com.' },
      400,
      request
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return jsonResponse({ error: 'URL gambar tidak valid.' }, 400, request);
  }

  if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== ALLOWED_HOST) {
    return jsonResponse(
      { error: 'Host gambar tidak diizinkan untuk impor otomatis.' },
      400,
      request
    );
  }

  // Idempotent check: skip download if already present in R2 under any valid image ext
  for (const ext of POSSIBLE_EXTENSIONS) {
    const candidateKey = `products/migrasi/${stem}.${ext}`;
    try {
      const existing = await env.MEDIA.head(candidateKey);
      if (existing) {
        return jsonResponse(
          {
            ok: true,
            skipped: true,
            key: candidateKey,
            url: buildPublicMediaUrl(candidateKey, env.R2_PUBLIC_BASE_URL),
            size: existing.size,
          },
          200,
          request
        );
      }
    } catch {
      // Ignore head error and continue to fetch
    }
  }

  let upstream: Response;
  try {
    upstream = await fetch(parsed.toString(), {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; NuscartMediaMigrator/1.0; +https://nuscart.com)',
        Accept: 'image/jpeg,image/png,image/webp,image/*;q=0.8,*/*;q=0.5',
      },
    });
  } catch (err) {
    const detail =
      err instanceof Error && err.message
        ? ` (${err.message.slice(0, 120)})`
        : '';
    return jsonResponse(
      { error: `Gagal mengunduh gambar dari server nusacart.com.${detail}` },
      502,
      request
    );
  }

  if (upstream.status >= 300 && upstream.status < 400) {
    return jsonResponse(
      {
        error: `Server sumber melakukan redirect (status ${upstream.status}) yang tidak diizinkan.`,
      },
      502,
      request
    );
  }

  if (!upstream.ok) {
    return jsonResponse(
      {
        error: `Server sumber mengembalikan status ${upstream.status} saat mengunduh gambar.`,
      },
      502,
      request
    );
  }

  const contentLengthHeader = Number(upstream.headers.get('content-length') || 0);
  if (contentLengthHeader > MAX_IMPORT_BYTES) {
    return jsonResponse(
      { error: 'Ukuran gambar sumber melebihi batas 5 MB.' },
      413,
      request
    );
  }

  const buffer = await upstream.arrayBuffer();
  if (buffer.byteLength <= 0 || buffer.byteLength > MAX_IMPORT_BYTES) {
    return jsonResponse(
      { error: 'Ukuran file gambar tidak valid atau melebihi 5 MB.' },
      413,
      request
    );
  }

  const bytes = new Uint8Array(buffer);
  const detected = detectAllowedImageMime(bytes);
  if (!detected) {
    return jsonResponse(
      { error: 'File sumber bukan gambar JPG, PNG, atau WebP yang valid.' },
      415,
      request
    );
  }

  const objectKey = `products/migrasi/${stem}.${detected.ext}`;

  try {
    await env.MEDIA.put(objectKey, buffer, {
      httpMetadata: {
        contentType: detected.mime,
        cacheControl: 'public, max-age=31536000, immutable',
      },
      customMetadata: {
        folder: 'products',
        uploadedBy: admin.email,
        source: 'nusacart-migration',
      },
    });

    await env.DB.prepare(
      `INSERT OR IGNORE INTO media_assets (object_key, folder, order_id, content_type, size_bytes, uploaded_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        objectKey,
        'products',
        null,
        detected.mime,
        bytes.byteLength,
        admin.email,
        new Date().toISOString()
      )
      .run();

    return jsonResponse(
      {
        ok: true,
        skipped: false,
        key: objectKey,
        url: buildPublicMediaUrl(objectKey, env.R2_PUBLIC_BASE_URL),
        contentType: detected.mime,
        size: bytes.byteLength,
      },
      201,
      request
    );
  } catch {
    return jsonResponse(
      { error: 'Gagal menyimpan gambar hasil migrasi ke Cloudflare R2.' },
      500,
      request
    );
  }
}
