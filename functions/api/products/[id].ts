import {
  getParamString,
  isSafeId,
  isSafeSlug,
  jsonResponse,
  parseJsonArray,
  requireAdmin,
} from '../../lib/auth';
import { CfPagesContext } from '../../lib/types';

function mapProductRow(row: Record<string, unknown>) {
  return {
    id: String(row.id ?? ''),
    slug: String(row.slug ?? ''),
    nama: String(row.nama ?? ''),
    subjudul: String(row.subjudul ?? ''),
    kategoriBodi: String(row.kategori_bodi ?? 'MPV'),
    bahan: String(row.bahan ?? 'Polyester Standar'),
    hargaDasar: Number(row.harga_dasar ?? 0),
    hargaPolyesterStandar: Number(row.harga_polyester_standar ?? 0),
    hargaPolyesterPremium: Number(row.harga_polyester_premium ?? 0),
    hargaTaslan: Number(row.harga_taslan ?? 0),
    hargaCoretPolyesterStandar: Number(row.harga_coret_polyester_standar ?? 0),
    hargaCoretPolyesterPremium: Number(row.harga_coret_polyester_premium ?? 0),
    hargaCoretTaslan: Number(row.harga_coret_taslan ?? 0),
    hargaPolyester: Number(row.harga_polyester_standar ?? 0),
    ratingAntiAir: String(row.rating_anti_air ?? '3.500 mm'),
    ratingUV: String(row.rating_uv ?? 'UPF 50+'),
    labelStok: String(row.label_stok ?? 'Siap Kirim'),
    featured: Number(row.featured ?? 0) === 1,
    popularitas: Number(row.popularitas ?? 85),
    merekCocok: parseJsonArray<string>(row.merek_cocok_json),
    contohMobil: parseJsonArray<string>(row.contoh_mobil_json),
    fiturUtama: parseJsonArray<string>(row.fitur_utama_json),
    gambar: String(row.gambar ?? ''),
    galeriGambar: parseJsonArray<string>(row.galeri_gambar_json).slice(0, 5),
    deskripsi: String(row.deskripsi ?? ''),
    updatedAt: String(row.updated_at ?? ''),
  };
}

export async function onRequestGet(
  context: CfPagesContext<{ id: string }>
): Promise<Response> {
  const { env, request, params } = context;
  const idOrSlug = getParamString(params.id).trim();
  if (!isSafeId(idOrSlug) && !isSafeSlug(idOrSlug)) {
    return jsonResponse({ error: 'ID produk tidak valid.' }, 400, request);
  }

  try {
    const row = await env.DB.prepare(
      'SELECT * FROM products WHERE id = ? OR slug = ? LIMIT 1'
    )
      .bind(idOrSlug, idOrSlug)
      .first<Record<string, unknown>>();
    if (!row) {
      return jsonResponse({ error: 'Produk tidak ditemukan.' }, 404, request);
    }
    if (String(row.label_stok) === 'Arsip') {
      const admin = await requireAdmin(request, env);
      if (!admin) {
        return jsonResponse({ error: 'Produk tidak ditemukan.' }, 404, request);
      }
    }
    return jsonResponse({ product: mapProductRow(row) }, 200, request);
  } catch {
    return jsonResponse({ error: 'Gagal memuat detail produk.' }, 500, request);
  }
}

export async function onRequestDelete(
  context: CfPagesContext<{ id: string }>
): Promise<Response> {
  const { env, request, params } = context;
  const admin = await requireAdmin(request, env);
  if (!admin) {
    return jsonResponse({ error: 'Akses ditolak. Khusus admin.' }, 401, request);
  }

  const productId = getParamString(params.id).trim();
  if (!isSafeId(productId)) {
    return jsonResponse({ error: 'ID produk tidak valid.' }, 400, request);
  }

  try {
    await env.DB.prepare('DELETE FROM products WHERE id = ?').bind(productId).run();
    return jsonResponse({ ok: true, id: productId }, 200, request);
  } catch {
    return jsonResponse({ error: 'Gagal menghapus produk.' }, 500, request);
  }
}
