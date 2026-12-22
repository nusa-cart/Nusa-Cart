import {
  detectAllowedImageMime,
  generateRandomHex,
  isSafeId,
  jsonResponse,
  requireAdmin,
  timingSafeEqual,
} from '../../lib/auth';
import { CfPagesContext } from '../../lib/types';

const ALLOWED_FOLDERS = ['products', 'categories', 'articles', 'settings', 'proofs'] as const;
type MediaFolder = (typeof ALLOWED_FOLDERS)[number];

const MAX_CATALOG_BYTES = 5 * 1024 * 1024;
const MAX_PROOF_BYTES = 3 * 1024 * 1024;

export async function onRequestPost(context: CfPagesContext): Promise<Response> {
  const { env, request } = context;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonResponse({ error: 'Gunakan multipart/form-data untuk unggah file.' }, 400, request);
  }

  const rawFolder = String(form.get('folder') ?? 'products').trim().toLowerCase();
  const folder = (ALLOWED_FOLDERS as readonly string[]).includes(rawFolder)
    ? (rawFolder as MediaFolder)
    : null;
  if (!folder) {
    return jsonResponse({ error: 'Folder media tidak diizinkan.' }, 400, request);
  }

  let uploader = 'guest';
  let linkedOrderId: string | null = null;

  if (folder === 'proofs') {
    const orderId = String(form.get('orderId') ?? '').trim();
    const orderToken = String(form.get('orderToken') ?? '').trim();
    if (!isSafeId(orderId)) {
      return jsonResponse({ error: 'ID pesanan tidak valid.' }, 400, request);
    }

    const admin = await requireAdmin(request, env);
    if (admin) {
      uploader = admin.email;
      linkedOrderId = orderId;
    } else {
      const orderRow = await env.DB.prepare(
        'SELECT id, access_token FROM orders WHERE id = ? LIMIT 1'
      )
        .bind(orderId)
        .first<{ id: string; access_token: string }>();
      if (!orderRow || !timingSafeEqual(orderToken, String(orderRow.access_token || ''))) {
        return jsonResponse({ error: 'Token pesanan tidak valid.' }, 401, request);
      }
      uploader = `order:${orderId}`;
      linkedOrderId = orderId;
    }
  } else {
    const admin = await requireAdmin(request, env);
    if (!admin) {
      return jsonResponse({ error: 'Akses ditolak. Khusus admin.' }, 401, request);
    }
    uploader = admin.email;
  }

  const fileEntry = form.get('file');
  if (!fileEntry || typeof fileEntry === 'string' || typeof fileEntry.arrayBuffer !== 'function') {
    return jsonResponse({ error: 'File gambar wajib dikirim pada field "file".' }, 400, request);
  }

  const maxBytes = folder === 'proofs' ? MAX_PROOF_BYTES : MAX_CATALOG_BYTES;
  if (fileEntry.size <= 0 || fileEntry.size > maxBytes) {
    return jsonResponse(
      {
        error: `Ukuran file melebihi batas (${Math.round(maxBytes / (1024 * 1024))} MB).`,
      },
      413,
      request
    );
  }

  const buffer = await fileEntry.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const detected = detectAllowedImageMime(bytes);
  if (!detected) {
    return jsonResponse(
      { error: 'Format file tidak didukung. Hanya JPG, PNG, atau WebP valid.' },
      415,
      request
    );
  }

  const datePrefix = new Date().toISOString().slice(0, 7).replace('-', '/');
  const randomName = generateRandomHex(12);
  const objectKey = `${folder}/${datePrefix}/${randomName}.${detected.ext}`;

  try {
    await env.MEDIA.put(objectKey, buffer, {
      httpMetadata: {
        contentType: detected.mime,
        cacheControl:
          folder === 'proofs'
            ? 'private, max-age=300'
            : 'public, max-age=31536000, immutable',
      },
      customMetadata: {
        folder,
        uploadedBy: uploader,
      },
    });

    await env.DB.prepare(
      `INSERT INTO media_assets (object_key, folder, order_id, content_type, size_bytes, uploaded_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        objectKey,
        folder,
        linkedOrderId,
        detected.mime,
        bytes.byteLength,
        uploader,
        new Date().toISOString()
      )
      .run();

    const publicBase = (env.R2_PUBLIC_BASE_URL || '').trim().replace(/\/+$/, '');
    const url =
      folder === 'proofs' || !publicBase
        ? `/api/media/${objectKey}`
        : `${publicBase}/${objectKey}`;

    return jsonResponse(
      {
        ok: true,
        key: objectKey,
        url,
        contentType: detected.mime,
        size: bytes.byteLength,
      },
      201,
      request
    );
  } catch {
    return jsonResponse({ error: 'Gagal mengunggah gambar ke Cloudflare R2.' }, 500, request);
  }
}
