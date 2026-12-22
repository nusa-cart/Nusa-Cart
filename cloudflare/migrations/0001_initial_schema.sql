-- Nusacart D1 (SQLite) Initial Schema
-- Database: nusacart-db (194a1b36-80af-4c6f-8fae-f7b0643969ef)

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  nama TEXT NOT NULL,
  subjudul TEXT NOT NULL DEFAULT '',
  kategori_bodi TEXT NOT NULL DEFAULT 'MPV',
  bahan TEXT NOT NULL DEFAULT 'Polyester Standar'
    CHECK (bahan IN ('Polyester Standar', 'Polyester Premium', 'Taslan')),
  harga_dasar INTEGER NOT NULL CHECK (harga_dasar >= 50000 AND harga_dasar <= 20000000),
  harga_polyester_standar INTEGER NOT NULL CHECK (harga_polyester_standar >= 50000 AND harga_polyester_standar <= 20000000),
  harga_polyester_premium INTEGER NOT NULL CHECK (harga_polyester_premium >= 50000 AND harga_polyester_premium <= 20000000),
  harga_taslan INTEGER NOT NULL CHECK (harga_taslan >= 50000 AND harga_taslan <= 20000000),
  harga_coret_polyester_standar INTEGER NOT NULL DEFAULT 0 CHECK (harga_coret_polyester_standar >= 0 AND harga_coret_polyester_standar <= 25000000),
  harga_coret_polyester_premium INTEGER NOT NULL DEFAULT 0 CHECK (harga_coret_polyester_premium >= 0 AND harga_coret_polyester_premium <= 25000000),
  harga_coret_taslan INTEGER NOT NULL DEFAULT 0 CHECK (harga_coret_taslan >= 0 AND harga_coret_taslan <= 25000000),
  rating_anti_air TEXT NOT NULL DEFAULT '3.500 mm',
  rating_uv TEXT NOT NULL DEFAULT 'UPF 50+',
  label_stok TEXT NOT NULL DEFAULT 'Siap Kirim'
    CHECK (label_stok IN ('Siap Kirim', 'Stok Terbatas', 'Habis', 'Arsip')),
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
  popularitas INTEGER NOT NULL DEFAULT 85 CHECK (popularitas >= 0 AND popularitas <= 100),
  merek_cocok_json TEXT NOT NULL DEFAULT '[]',
  contoh_mobil_json TEXT NOT NULL DEFAULT '[]',
  fitur_utama_json TEXT NOT NULL DEFAULT '[]',
  gambar TEXT NOT NULL,
  galeri_gambar_json TEXT NOT NULL DEFAULT '[]',
  deskripsi TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_label_stok ON products(label_stok);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(featured);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('brand', 'body')),
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  examples TEXT NOT NULL DEFAULT '',
  accent_color TEXT NOT NULL DEFAULT '#1D4ED8',
  secondary_color TEXT NOT NULL DEFAULT '#0F172A',
  icon_type TEXT NOT NULL DEFAULT 'preset' CHECK (icon_type IN ('preset', 'custom')),
  icon_preset TEXT NOT NULL DEFAULT 'car',
  icon_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0 AND sort_order <= 999),
  is_deleted INTEGER NOT NULL DEFAULT 0 CHECK (is_deleted IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_categories_kind_order ON categories(kind, is_deleted, sort_order);

CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('Panduan Cover', 'Perawatan Mobil', 'Perbandingan Bahan', 'Tips Berkendara')
  ),
  cover_image TEXT NOT NULL DEFAULT '',
  author TEXT NOT NULL DEFAULT 'Tim Nusacart',
  read_minutes INTEGER NOT NULL DEFAULT 4 CHECK (read_minutes >= 1 AND read_minutes <= 60),
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  seo_keywords TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Terbit')),
  published_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_articles_status_slug ON articles(status, slug);

CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
  brand_name TEXT NOT NULL DEFAULT 'Nuscart',
  company_name TEXT NOT NULL DEFAULT 'PT Nusacart Asri Niaga',
  domain TEXT NOT NULL DEFAULT 'Nuscart.com',
  tagline TEXT NOT NULL DEFAULT '',
  favicon_url TEXT NOT NULL DEFAULT '',
  header_logo_url TEXT NOT NULL DEFAULT '',
  header_logo_mode TEXT NOT NULL DEFAULT 'both' CHECK (header_logo_mode IN ('text', 'image', 'both')),
  footer_logo_url TEXT NOT NULL DEFAULT '',
  footer_description TEXT NOT NULL DEFAULT '',
  home_title TEXT NOT NULL DEFAULT '',
  home_meta_description TEXT NOT NULL DEFAULT '',
  catalog_title TEXT NOT NULL DEFAULT '',
  catalog_meta_description TEXT NOT NULL DEFAULT '',
  articles_title TEXT NOT NULL DEFAULT '',
  articles_meta_description TEXT NOT NULL DEFAULT '',
  og_image_url TEXT NOT NULL DEFAULT '',
  keywords TEXT NOT NULL DEFAULT '',
  whatsapp_display TEXT NOT NULL DEFAULT '0813-7432-574',
  whatsapp_intl TEXT NOT NULL DEFAULT '628137432574',
  email TEXT NOT NULL DEFAULT 'nusacart@gmail.com',
  address TEXT NOT NULL DEFAULT '',
  hours TEXT NOT NULL DEFAULT '',
  qris_image_url TEXT NOT NULL DEFAULT '',
  qris_merchant_name TEXT NOT NULL DEFAULT '',
  bank_name TEXT NOT NULL DEFAULT '',
  bank_account_number TEXT NOT NULL DEFAULT '',
  bank_account_holder TEXT NOT NULL DEFAULT '',
  bank_name_2 TEXT NOT NULL DEFAULT '',
  bank_account_number_2 TEXT NOT NULL DEFAULT '',
  bank_account_holder_2 TEXT NOT NULL DEFAULT '',
  payment_instructions_note TEXT NOT NULL DEFAULT '',
  shipping_origin TEXT NOT NULL DEFAULT '',
  weight_polyester_standar REAL NOT NULL DEFAULT 1.5,
  weight_polyester_premium REAL NOT NULL DEFAULT 2.0,
  weight_taslan REAL NOT NULL DEFAULT 2.5,
  shipping_rates_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_code TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL DEFAULT 'guest',
  access_token TEXT NOT NULL,
  product_id TEXT NOT NULL DEFAULT '',
  product_name TEXT NOT NULL,
  car_brand TEXT NOT NULL DEFAULT '',
  car_model TEXT NOT NULL DEFAULT '',
  car_year TEXT NOT NULL DEFAULT '',
  material TEXT NOT NULL DEFAULT 'Polyester Standar',
  color TEXT NOT NULL DEFAULT '',
  add_ons_json TEXT NOT NULL DEFAULT '[]',
  items_json TEXT NOT NULL DEFAULT '[]',
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1 AND quantity <= 50),
  subtotal INTEGER NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  shipping_province TEXT NOT NULL DEFAULT '',
  shipping_city TEXT NOT NULL DEFAULT '',
  shipping_district TEXT NOT NULL DEFAULT '',
  shipping_postal_code TEXT NOT NULL DEFAULT '',
  shipping_zone TEXT NOT NULL DEFAULT '',
  shipping_courier TEXT NOT NULL DEFAULT 'J&T' CHECK (shipping_courier IN ('J&T', 'JNE')),
  shipping_weight_kg REAL NOT NULL DEFAULT 0,
  shipping_cost INTEGER NOT NULL DEFAULT 0 CHECK (shipping_cost >= 0),
  total_price INTEGER NOT NULL CHECK (total_price >= 0),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  payment_method TEXT NOT NULL DEFAULT 'unselected' CHECK (payment_method IN ('unselected', 'qris', 'bank')),
  payment_proof_key TEXT NOT NULL DEFAULT '',
  payment_proof_url TEXT NOT NULL DEFAULT '',
  payment_proof_name TEXT NOT NULL DEFAULT '',
  payment_submitted_at TEXT NOT NULL DEFAULT '',
  payment_deadline_iso TEXT NOT NULL DEFAULT '',
  tracking_number TEXT NOT NULL DEFAULT '',
  rejection_reason TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Menunggu Pembayaran' CHECK (
    status IN (
      'Menunggu Pembayaran',
      'Menunggu Verifikasi',
      'Sedang Diproses',
      'Dikirim',
      'Selesai',
      'Bukti Ditolak',
      'Kedaluwarsa',
      'Menunggu Konfirmasi',
      'Sedang Dikemas',
      'Quality Control'
    )
  ),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_order_code ON orders(order_code);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

CREATE TABLE IF NOT EXISTS media_assets (
  object_key TEXT PRIMARY KEY,
  folder TEXT NOT NULL CHECK (folder IN ('products', 'categories', 'articles', 'settings', 'proofs')),
  order_id TEXT,
  content_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  uploaded_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_media_assets_folder ON media_assets(folder);
CREATE INDEX IF NOT EXISTS idx_media_assets_order_id ON media_assets(order_id);
