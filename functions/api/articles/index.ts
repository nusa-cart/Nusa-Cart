import {
  isSafeId,
  isSafePublicUrl,
  isSafeSlug,
  jsonResponse,
  requireAdmin,
} from '../../lib/auth';
import { CfPagesContext } from '../../lib/types';

function mapArticleRow(row: Record<string, unknown>) {
  return {
    id: String(row.id ?? ''),
    slug: String(row.slug ?? ''),
    title: String(row.title ?? ''),
    excerpt: String(row.excerpt ?? ''),
    content: String(row.content ?? ''),
    category: String(row.category ?? 'Panduan Cover'),
    coverImage: String(row.cover_image ?? ''),
    author: String(row.author ?? 'Tim Nusacart'),
    readMinutes: Number(row.read_minutes ?? 4),
    seoTitle: String(row.seo_title ?? ''),
    seoDescription: String(row.seo_description ?? ''),
    seoKeywords: String(row.seo_keywords ?? ''),
    status: String(row.status ?? 'Draft'),
    source: String(row.source ?? 'seed'),
    publishedAt: String(row.published_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
  };
}

export async function onRequestGet(context: CfPagesContext): Promise<Response> {
  const { env, request } = context;
  const url = new URL(request.url);
  const includeDrafts = url.searchParams.get('includeDrafts') === '1';
  const isAdmin = includeDrafts ? Boolean(await requireAdmin(request, env)) : false;

  try {
    const stmt = isAdmin
      ? env.DB.prepare('SELECT * FROM articles ORDER BY published_at DESC LIMIT 200')
      : env.DB.prepare("SELECT * FROM articles WHERE status = 'Terbit' ORDER BY published_at DESC LIMIT 200");
    const { results } = await stmt.all<Record<string, unknown>>();
    return jsonResponse({ articles: results.map(mapArticleRow) }, 200, request);
  } catch {
    return jsonResponse({ error: 'Gagal memuat artikel.' }, 500, request);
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
  const slug = String(body.slug ?? '').trim().toLowerCase();
  const title = String(body.title ?? '').trim().slice(0, 140);
  const excerpt = String(body.excerpt ?? '').trim().slice(0, 300);
  const content = String(body.content ?? '').trim().slice(0, 12000);
  const coverImage = String(body.coverImage ?? '').trim();

  if (
    !isSafeId(id) ||
    !isSafeSlug(slug) ||
    title.length < 4 ||
    excerpt.length < 10 ||
    content.length < 20 ||
    !isSafePublicUrl(coverImage)
  ) {
    return jsonResponse({ error: 'Data artikel tidak valid.' }, 400, request);
  }

  const allowedCategories = [
    'Panduan Cover',
    'Perawatan Mobil',
    'Perbandingan Bahan',
    'Tips Berkendara',
  ];
  const category = allowedCategories.includes(String(body.category))
    ? String(body.category)
    : 'Panduan Cover';
  const status = body.status === 'Terbit' ? 'Terbit' : 'Draft';
  const nowIso = new Date().toISOString();

  try {
    await env.DB.prepare(
      `INSERT INTO articles (
        id, slug, title, excerpt, content, category,
        cover_image, author, read_minutes, seo_title,
        seo_description, seo_keywords, status, source, published_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'admin', ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        slug = excluded.slug,
        title = excluded.title,
        excerpt = excluded.excerpt,
        content = excluded.content,
        category = excluded.category,
        cover_image = excluded.cover_image,
        author = excluded.author,
        read_minutes = excluded.read_minutes,
        seo_title = excluded.seo_title,
        seo_description = excluded.seo_description,
        seo_keywords = excluded.seo_keywords,
        status = excluded.status,
        source = 'admin',
        published_at = excluded.published_at,
        updated_at = excluded.updated_at`
    )
      .bind(
        id,
        slug,
        title,
        excerpt,
        content,
        category,
        coverImage,
        String(body.author ?? 'Tim Nusacart').trim().slice(0, 80),
        Math.max(1, Math.min(60, Math.round(Number(body.readMinutes ?? 4) || 4))),
        String(body.seoTitle ?? title).trim().slice(0, 120),
        String(body.seoDescription ?? excerpt).trim().slice(0, 300),
        String(body.seoKeywords ?? '').trim().slice(0, 250),
        status,
        String(body.publishedAt ?? nowIso).trim().slice(0, 40),
        nowIso
      )
      .run();

    const saved = await env.DB.prepare('SELECT * FROM articles WHERE id = ?')
      .bind(id)
      .first<Record<string, unknown>>();
    return jsonResponse({ article: saved ? mapArticleRow(saved) : null }, 200, request);
  } catch {
    return jsonResponse({ error: 'Gagal menyimpan artikel.' }, 500, request);
  }
}
