import {
  getParamString,
  isSafeMediaKey,
  jsonResponse,
  requireAdmin,
  timingSafeEqual,
} from '../../lib/auth';
import { CfPagesContext } from '../../lib/types';

export async function onRequestGet(
  context: CfPagesContext<{ key: string[] }>
): Promise<Response> {
  const { env, request, params } = context;
  const objectKey = getParamString(params.key).trim();

  if (!isSafeMediaKey(objectKey)) {
    return jsonResponse({ error: 'Key media tidak valid.' }, 400, request);
  }

  // Private payment proof objects require either admin auth or matching order access token
  if (objectKey.startsWith('proofs/')) {
    const admin = await requireAdmin(request, env);
    if (!admin) {
      const url = new URL(request.url);
      const token = (url.searchParams.get('token') || '').trim();
      const asset = await env.DB.prepare(
        `SELECT o.access_token
         FROM media_assets m
         INNER JOIN orders o ON o.id = m.order_id
         WHERE m.object_key = ?
         LIMIT 1`
      )
        .bind(objectKey)
        .first<{ access_token: string }>();

      if (!asset || !timingSafeEqual(token, String(asset.access_token || ''))) {
        return jsonResponse({ error: 'Akses bukti transfer ditolak.' }, 403, request);
      }
    }
  }

  try {
    const object = await env.MEDIA.get(objectKey);
    if (!object) {
      return jsonResponse({ error: 'File media tidak ditemukan.' }, 404, request);
    }

    const headers = new Headers();
    headers.set(
      'Content-Type',
      object.httpMetadata?.contentType || 'application/octet-stream'
    );
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set(
      'Cache-Control',
      objectKey.startsWith('proofs/')
        ? 'private, max-age=300'
        : 'public, max-age=31536000, immutable'
    );
    if (object.httpEtag) {
      headers.set('ETag', object.httpEtag);
    }

    return new Response(object.body, { status: 200, headers });
  } catch {
    return jsonResponse({ error: 'Gagal memuat file dari Cloudflare R2.' }, 500, request);
  }
}

export async function onRequestDelete(
  context: CfPagesContext<{ key: string[] }>
): Promise<Response> {
  const { env, request, params } = context;
  const admin = await requireAdmin(request, env);
  if (!admin) {
    return jsonResponse({ error: 'Akses ditolak. Khusus admin.' }, 401, request);
  }

  const objectKey = getParamString(params.key).trim();
  if (!isSafeMediaKey(objectKey)) {
    return jsonResponse({ error: 'Key media tidak valid.' }, 400, request);
  }

  try {
    await env.MEDIA.delete(objectKey);
    await env.DB.prepare('DELETE FROM media_assets WHERE object_key = ?')
      .bind(objectKey)
      .run();
    return jsonResponse({ ok: true, key: objectKey }, 200, request);
  } catch {
    return jsonResponse({ error: 'Gagal menghapus file dari Cloudflare R2.' }, 500, request);
  }
}
