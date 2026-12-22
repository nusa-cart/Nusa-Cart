import { jsonResponse, requireAdmin } from '../../lib/auth';
import { CfPagesContext } from '../../lib/types';

const ALLOWED_FOLDERS = new Set([
  'products',
  'categories',
  'articles',
  'settings',
  'proofs',
]);

export async function onRequestGet(context: CfPagesContext): Promise<Response> {
  const { env, request } = context;
  const admin = await requireAdmin(request, env);
  if (!admin) {
    return jsonResponse({ error: 'Akses ditolak. Khusus admin.' }, 401, request);
  }

  const url = new URL(request.url);
  const rawFolder = (url.searchParams.get('folder') || '').trim().toLowerCase();
  const folder = rawFolder && rawFolder !== 'all' ? rawFolder : '';
  if (folder && !ALLOWED_FOLDERS.has(folder)) {
    return jsonResponse({ error: 'Folder media tidak valid.' }, 400, request);
  }

  const rawLimit = Number(url.searchParams.get('limit') || 60);
  const limit = Number.isFinite(rawLimit)
    ? Math.max(1, Math.min(200, Math.round(rawLimit)))
    : 60;
  const cursor = (url.searchParams.get('cursor') || '').trim() || undefined;

  try {
    const listed = await env.MEDIA.list({
      prefix: folder ? `${folder}/` : undefined,
      limit,
      cursor,
    });

    const publicBase = (env.R2_PUBLIC_BASE_URL || '').trim().replace(/\/+$/, '');
    const items = listed.objects
      .map((obj) => {
        const objFolder = obj.key.split('/')[0] || 'other';
        const isProof = objFolder === 'proofs';
        const itemUrl =
          isProof || !publicBase ? `/api/media/${obj.key}` : `${publicBase}/${obj.key}`;
        return {
          key: obj.key,
          folder: objFolder,
          size: obj.size,
          contentType: obj.httpMetadata?.contentType || 'application/octet-stream',
          uploadedAt: obj.uploaded ? new Date(obj.uploaded).toISOString() : '',
          uploadedBy: obj.customMetadata?.uploadedBy || '',
          url: itemUrl,
          isPrivate: isProof,
        };
      })
      .sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || ''));

    return jsonResponse(
      {
        ok: true,
        bucket: env.R2_BUCKET_NAME || 'nusacart-media',
        objects: items,
        truncated: listed.truncated,
        cursor: listed.cursor || null,
      },
      200,
      request
    );
  } catch {
    return jsonResponse(
      { error: 'Gagal memuat daftar file dari Cloudflare R2.' },
      500,
      request
    );
  }
}
