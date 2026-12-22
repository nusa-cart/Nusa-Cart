import {
  isSafeId,
  isSafePublicUrl,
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

export async function onRequestGet(context: CfPagesContext): Promise<Response> {
  const { env, request } = context;
  const url = new URL(request.url);
  const includeArchived = url.searchParams.get('includeArchived') === '1';

  let isAdmin = false;
  if (includeArchived) {
    isAdmin = Boolean(await requireAdmin(request, env));
  }

  try {
    const stmt = isAdmin
      ? env.DB.prepare('SELECT * FROM products ORDER BY featured DESC, popularitas DESC, updated_at DESC LIMIT 200')
      : env.DB.prepare(
          "SELECT * FROM products WHERE label_stok IN ('Siap Kirim', 'Stok Terbatas', 'Habis') ORDER BY featured DESC, popularitas DESC, updated_at DESC LIMIT 200"
        );
    const { results } = await stmt.all<Record<string, unknown>>();
    return jsonResponse({ products: results.map(mapProductRow) }, 200, request);
  } catch {
    return jsonResponse({ error: 'Gagal mengambil daftar produk.' }, 500, request);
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

  const rawId = String(body.id ?? '').trim().toLowerCase();
  const rawSlug = String(body.slug ?? '').trim().toLowerCase();
  const nama = String(body.nama ?? '').trim().slice(0, 120);
  if (!isSafeId(rawId) || !isSafeSlug(rawSlug) || nama.length < 2) {
    return jsonResponse({ error: 'ID, slug, atau nama produk tidak valid.' }, 400, request);
  }

  const gambar = String(body.gambar ?? '').trim();
  if (!gambar || !isSafePublicUrl(gambar)) {
    return jsonResponse({ error: 'URL gambar utama tidak valid.' }, 400, request);
  }

  const galeriRaw = Array.isArray(body.galeriGambar) ? body.galeriGambar : [];
  const galeri = galeriRaw
    .map((g) => String(g ?? '').trim())
    .filter((g) => Boolean(g) && isSafePublicUrl(g))
    .slice(0, 5);

  const clampPrice = (v: unknown, fallback: number) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(50000, Math.min(20000000, Math.round(n)));
  };
  const clampCompare = (v: unknown) => {
    const n = Number(v);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.max(0, Math.min(25000000, Math.round(n)));
  };

  const hargaStandar = clampPrice(body.hargaPolyesterStandar ?? body.hargaDasar, 295000);
  const hargaPremium = clampPrice(body.hargaPolyesterPremium, hargaStandar + 50000);
  const hargaTaslan = clampPrice(body.hargaTaslan, hargaPremium + 90000);
  const hargaDasar = Math.min(hargaStandar, hargaPremium, hargaTaslan);

  const coretStandar = clampCompare(body.hargaCoretPolyesterStandar);
  const coretPremium = clampCompare(body.hargaCoretPolyesterPremium);
  const coretTaslan = clampCompare(body.hargaCoretTaslan);

  const allowedMaterials = ['Polyester Standar', 'Polyester Premium', 'Taslan'];
  const bahan = allowedMaterials.includes(String(body.bahan))
    ? String(body.bahan)
    : 'Polyester Standar';

  const allowedStock = ['Siap Kirim', 'Stok Terbatas', 'Habis', 'Arsip'];
  const labelStok = allowedStock.includes(String(body.labelStok))
    ? String(body.labelStok)
    : 'Siap Kirim';

  const sanitizeList = (v: unknown, maxLen: number, itemMax: number) =>
    Array.isArray(v)
      ? v.map((item) => String(item ?? '').trim().slice(0, itemMax)).filter(Boolean).slice(0, maxLen)
      : [];

  const updatedAt = new Date().toISOString();

  try {
    await env.DB.prepare(
      `INSERT INTO products (
        id, slug, nama, subjudul, kategori_bodi, bahan,
        harga_dasar, harga_polyester_standar, harga_polyester_premium, harga_taslan,
        harga_coret_polyester_standar, harga_coret_polyester_premium, harga_coret_taslan,
        rating_anti_air, rating_uv, label_stok, featured, popularitas,
        merek_cocok_json, contoh_mobil_json, fitur_utama_json,
        gambar, galeri_gambar_json, deskripsi, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        slug = excluded.slug,
        nama = excluded.nama,
        subjudul = excluded.subjudul,
        kategori_bodi = excluded.kategori_bodi,
        bahan = excluded.bahan,
        harga_dasar = excluded.harga_dasar,
        harga_polyester_standar = excluded.harga_polyester_standar,
        harga_polyester_premium = excluded.harga_polyester_premium,
        harga_taslan = excluded.harga_taslan,
        harga_coret_polyester_standar = excluded.harga_coret_polyester_standar,
        harga_coret_polyester_premium = excluded.harga_coret_polyester_premium,
        harga_coret_taslan = excluded.harga_coret_taslan,
        rating_anti_air = excluded.rating_anti_air,
        rating_uv = excluded.rating_uv,
        label_stok = excluded.label_stok,
        featured = excluded.featured,
        popularitas = excluded.popularitas,
        merek_cocok_json = excluded.merek_cocok_json,
        contoh_mobil_json = excluded.contoh_mobil_json,
        fitur_utama_json = excluded.fitur_utama_json,
        gambar = excluded.gambar,
        galeri_gambar_json = excluded.galeri_gambar_json,
        deskripsi = excluded.deskripsi,
        updated_at = excluded.updated_at`
    )
      .bind(
        rawId,
        rawSlug,
        nama,
        String(body.subjudul ?? nama).trim().slice(0, 160),
        String(body.kategoriBodi ?? 'MPV').trim().slice(0, 40) || 'MPV',
        bahan,
        hargaDasar,
        hargaStandar,
        hargaPremium,
        hargaTaslan,
        coretStandar,
        coretPremium,
        coretTaslan,
        String(body.ratingAntiAir ?? '3.500 mm').trim().slice(0, 30),
        String(body.ratingUV ?? 'UPF 50+').trim().slice(0, 30),
        labelStok,
        body.featured ? 1 : 0,
        Math.max(0, Math.min(100, Math.round(Number(body.popularitas ?? 85) || 0))),
        JSON.stringify(sanitizeList(body.merekCocok, 20, 50)),
        JSON.stringify(sanitizeList(body.contohMobil, 20, 60)),
        JSON.stringify(sanitizeList(body.fiturUtama, 10, 160)),
        gambar,
        JSON.stringify(galeri),
        String(body.deskripsi ?? nama).trim().slice(0, 15000),
        updatedAt
      )
      .run();

    const saved = await env.DB.prepare('SELECT * FROM products WHERE id = ?')
      .bind(rawId)
      .first<Record<string, unknown>>();
    return jsonResponse({ product: saved ? mapProductRow(saved) : null }, 200, request);
  } catch {
    return jsonResponse({ error: 'Gagal menyimpan produk ke database.' }, 500, request);
  }
}
