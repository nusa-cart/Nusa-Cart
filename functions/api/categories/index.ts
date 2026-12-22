import {
  isSafeId,
  isSafePublicUrl,
  jsonResponse,
  requireAdmin,
} from '../../lib/auth';
import { CfPagesContext } from '../../lib/types';

function mapCategoryRow(row: Record<string, unknown>) {
  return {
    id: String(row.id ?? ''),
    kind: String(row.kind ?? 'body'),
    name: String(row.name ?? ''),
    code: String(row.code ?? ''),
    subtitle: String(row.subtitle ?? ''),
    examples: String(row.examples ?? ''),
    accentColor: String(row.accent_color ?? '#1D4ED8'),
    secondaryColor: String(row.secondary_color ?? '#0F172A'),
    iconType: String(row.icon_type ?? 'preset'),
    iconPreset: String(row.icon_preset ?? 'car'),
    iconUrl: String(row.icon_url ?? ''),
    sortOrder: Number(row.sort_order ?? 0),
    isDeleted: Number(row.is_deleted ?? 0) === 1,
    updatedAt: String(row.updated_at ?? ''),
  };
}

export async function onRequestGet(context: CfPagesContext): Promise<Response> {
  const { env, request } = context;
  const url = new URL(request.url);
  const includeDeleted = url.searchParams.get('includeDeleted') === '1';
  const isAdmin = includeDeleted ? Boolean(await requireAdmin(request, env)) : false;

  try {
    const stmt = isAdmin
      ? env.DB.prepare('SELECT * FROM categories ORDER BY kind ASC, sort_order ASC, name ASC LIMIT 200')
      : env.DB.prepare(
          'SELECT * FROM categories WHERE is_deleted = 0 ORDER BY kind ASC, sort_order ASC, name ASC LIMIT 200'
        );
    const { results } = await stmt.all<Record<string, unknown>>();
    return jsonResponse({ categories: results.map(mapCategoryRow) }, 200, request);
  } catch {
    return jsonResponse({ error: 'Gagal memuat kategori.' }, 500, request);
  }
}

export async function onRequestPost(context: CfPagesContext): Promise<Response> {
  const { env, request } = context;
  const admin = await requireAdmin(request, env);
  if (!admin) {
    return jsonResponse({ error: 'Akses ditolak. Khusus admin.' }, 401, request);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Payload JSON tidak valid.' }, 400, request);
  }

  const id = String(body.id ?? '').trim().toLowerCase();
  const kind = body.kind === 'brand' ? 'brand' : 'body';
  const name = String(body.name ?? '').trim().slice(0, 60);
  const code = String(body.code ?? '').trim().slice(0, 30);
  const iconUrl = String(body.iconUrl ?? '').trim();

  if (!isSafeId(id) || name.length < 2 || code.length < 1 || !isSafePublicUrl(iconUrl)) {
    return jsonResponse({ error: 'Data kategori tidak valid.' }, 400, request);
  }

  try {
    await env.DB.prepare(
      `INSERT INTO categories (
        id, kind, name, code, subtitle, examples,
        accent_color, secondary_color, icon_type, icon_preset,
        icon_url, sort_order, is_deleted, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        kind = excluded.kind,
        name = excluded.name,
        code = excluded.code,
        subtitle = excluded.subtitle,
        examples = excluded.examples,
        accent_color = excluded.accent_color,
        secondary_color = excluded.secondary_color,
        icon_type = excluded.icon_type,
        icon_preset = excluded.icon_preset,
        icon_url = excluded.icon_url,
        sort_order = excluded.sort_order,
        is_deleted = excluded.is_deleted,
        updated_at = excluded.updated_at`
    )
      .bind(
        id,
        kind,
        name,
        code,
        String(body.subtitle ?? '').trim().slice(0, 100),
        String(body.examples ?? '').trim().slice(0, 300),
        String(body.accentColor ?? '#1D4ED8').trim().slice(0, 20),
        String(body.secondaryColor ?? '#0F172A').trim().slice(0, 20),
        body.iconType === 'custom' ? 'custom' : 'preset',
        String(body.iconPreset ?? 'car').trim().slice(0, 30),
        iconUrl,
        Math.max(0, Math.min(999, Math.round(Number(body.sortOrder ?? 0) || 0))),
        body.isDeleted ? 1 : 0,
        new Date().toISOString()
      )
      .run();

    const saved = await env.DB.prepare('SELECT * FROM categories WHERE id = ?')
      .bind(id)
      .first<Record<string, unknown>>();
    return jsonResponse({ category: saved ? mapCategoryRow(saved) : null }, 200, request);
  } catch {
    return jsonResponse({ error: 'Gagal menyimpan kategori.' }, 500, request);
  }
}
