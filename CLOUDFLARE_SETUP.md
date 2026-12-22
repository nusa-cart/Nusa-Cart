# Panduan Konfigurasi Cloudflare Pages, D1 & R2 (Nuscart)

Konfigurasi ini sudah disiapkan agar repositori GitHub Nuscart siap di-deploy ke **Cloudflare Pages** dengan database **D1** (`nusacart-db`) dan penyimpanan media **R2** (`nusacart-media`).

> Catatan penting: Saat dibuka di preview Google AI Studio, aplikasi tetap berjalan normal menggunakan Firebase Firestore. Saat di-deploy ke Cloudflare Pages, endpoint `/api/*` di folder `functions/` akan otomatis aktif terhubung ke D1 dan R2.

## Data Resource Cloudflare
- **D1 Database Name:** `nusacart-db`
- **D1 Database ID:** `194a1b36-80af-4c6f-8fae-f7b0643969ef`
- **D1 Binding Name:** `DB`
- **R2 Bucket Name:** `nusacart-media`
- **R2 Binding Name:** `MEDIA`
- **R2 S3 API Endpoint (untuk script eksternal saja):**
  `https://a2f415bc3aa59463dc493ad3dabb5992.r2.cloudflarestorage.com/nusacart-media`

## 1. Pengaturan Build di Cloudflare (Workers & Pages)
Repository ini sudah dikonfigurasi agar siap langsung di-deploy menggunakan **Cloudflare Workers with Static Assets** (`wrangler.toml`, default Git deploy di Cloudflare saat ini):
- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- **Node version:** `22` (sudah dipin lewat file `.node-version`)
- **SPA Routing:** Ditangani otomatis oleh `not_found_handling = "single-page-application"` di `wrangler.toml` (tanpa `_redirects` yang bisa memicu infinite loop).
- **Jika memakai Cloudflare Pages lama:** gunakan `-c wrangler.pages.toml` (`npx wrangler pages deploy -c wrangler.pages.toml`).

## 2. Pastikan Binding D1 & R2 Terpasang
Binding sudah otomatis tercantum di `wrangler.toml`:
- **D1 database binding:** Variable `DB` → `nusacart-db` (`194a1b36-80af-4c6f-8fae-f7b0643969ef`)
- **R2 bucket binding:** Variable `MEDIA` → `nusacart-media`
- **Assets binding:** Variable `ASSETS` → `./dist` (otomatis dibuat saat deploy Worker)

## 3. Jalankan Migrasi Skema Tabel D1
Pilih salah satu cara berikut:
1. **Lewat terminal lokal (menggunakan Wrangler):**
   ```bash
   npx wrangler login
   npm run d1:migrate:remote
   ```
2. **Lewat Cloudflare Dashboard:**
   Buka **Storage & Databases → D1 → `nusacart-db` → Console**, lalu salin dan jalankan seluruh isi file `cloudflare/migrations/0001_initial_schema.sql`.

Skema ini sudah mencakup tabel `products` (termasuk kolom harga 3 varian & harga coret), `categories`, `articles`, `site_settings`, `orders`, dan `media_assets`.

## 4. Environment Variables (Opsional & Rahasia)
Tambahkan di **Settings → Environment Variables** di Cloudflare Pages (jangan pernah menaruh secret key di kode frontend):
- `FIREBASE_PROJECT_ID` = `gen-lang-client-0921307243` *(untuk verifikasi token login Admin)*
- `ADMIN_EMAILS` = `nusacart@gmail.com` *(pisahkan dengan koma jika ada admin tambahan)*
- `R2_PUBLIC_BASE_URL` = *(opsional, isi hanya jika bucket `nusacart-media` sudah dihubungkan ke custom domain publik, misalnya `https://media.nuscart.com`)*

Jika nanti Anda memakai script migrasi lokal yang mengakses S3 API R2, simpan `CLOUDFLARE_R2_ACCESS_KEY_ID` dan `CLOUDFLARE_R2_SECRET_ACCESS_KEY` secara lokal / di Secrets manager (lihat `.env.example`).

## 5. Daftar Endpoint API yang Siap Dipakai
- `GET /api/health` — Cek status koneksi binding D1 & R2
- `GET /api/products`, `POST /api/products` (Admin), `GET/DELETE /api/products/:id`
- `GET /api/categories`, `POST /api/categories` (Admin)
- `GET /api/articles`, `POST /api/articles` (Admin)
- `GET /api/settings`, `PUT /api/settings` (Admin)
- `GET /api/orders` (Admin), `POST /api/orders` (Checkout tamu), `GET/PATCH /api/orders/:id`
- `POST /api/media/upload` — Unggah gambar ke R2 `nusacart-media` (validasi format JPG/PNG/WebP + ukuran file)
- `GET /api/media/<key>` — Menyajikan file dari R2 (bukti transfer di folder `proofs/` diproteksi khusus admin atau token pesanan terkait)

## 6. Sinkronisasi Artikel Otomatis ke D1 (GitHub Actions)
Workflow `.github/workflows/sync-articles-d1.yml` otomatis berjalan setiap kali ada `push` ke branch `main` yang mengubah `src/data/articlesSeed.ts` atau migrasi D1 (atau bisa dijalankan manual lewat tab **Actions → Run workflow**).

Agar workflow aktif, tambahkan 2 secret di **GitHub Repository → Settings → Secrets and variables → Actions**:
- `CLOUDFLARE_API_TOKEN` — Buat token di Cloudflare Dashboard dengan izin **D1: Edit**
- `CLOUDFLARE_ACCOUNT_ID` — `a2f415bc3aa59463dc493ad3dabb5992`

Catatan keamanan:
- Sinkronisasi memakai **safe UPSERT** (`ON CONFLICT(id) DO UPDATE ... WHERE articles.source = 'seed'`), sehingga artikel baru masuk otomatis, artikel bawaan terbarui, dan **artikel yang dibuat/diedit langsung di Dashboard Admin (`source = 'admin'`) tidak pernah tertimpa atau terhapus**.
- Anda juga bisa menjalankan lokal kapan saja dengan `npm run d1:sync-articles:remote`.

