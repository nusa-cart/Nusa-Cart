export interface LegacyMigrationImage {
  url: string;
  stem: string;
  kind: 'shared' | 'product';
}

/**
 * Daftar tepat 40 gambar unik dari nusacart.com yang masih direferensikan oleh katalog.
 * Dipakai bersama oleh frontend Admin Media R2 dan endpoint server /api/media/import-external
 * sebagai allowlist ketat agar hanya URL gambar resmi ini yang dapat diimpor ke Cloudflare R2.
 */
export const LEGACY_MIGRATION_IMAGES: LegacyMigrationImage[] = [
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/1-Hasil-Lipatan-dan-Tas-Penyimpanan-3-Varian-Cover-Mobil-Nusacart.jpg',
    stem: '1-hasil-lipatan-dan-tas-penyimpanan-3-varian-cover-mobil-nusacart',
    kind: 'shared',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/2-Detail-Bahan-Polyester-Standar-Cover-Mobil-Nusacart.jpg',
    stem: '2-detail-bahan-polyester-standar-cover-mobil-nusacart',
    kind: 'shared',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/3-Detail-Jahitan-dan-Sistem-Pengunci-Polyester-Standar-Cover-Mobil-Nusacart.jpg',
    stem: '3-detail-jahitan-dan-sistem-pengunci-polyester-standar-cover-mobil-nusacart',
    kind: 'shared',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/4-Detail-Bahan-Polyester-Premium-Cover-Mobil-Nusacart.jpg',
    stem: '4-detail-bahan-polyester-premium-cover-mobil-nusacart',
    kind: 'shared',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/5-Detail-Jahitan-dan-Sistem-Pengunci-Polyester-Premium-Cover-Mobil-Nusacart.jpg',
    stem: '5-detail-jahitan-dan-sistem-pengunci-polyester-premium-cover-mobil-nusacart',
    kind: 'shared',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/6-Detail-Bahan-Kain-Taslan-Cover-Mobil-Nusacart.jpg',
    stem: '6-detail-bahan-kain-taslan-cover-mobil-nusacart',
    kind: 'shared',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Perbandingan-Cover-Mobil-Polyester-dan-Taslan.jpg',
    stem: 'perbandingan-cover-mobil-polyester-dan-taslan',
    kind: 'shared',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Honda-Brio-LAMA.jpg',
    stem: 'produk-cover-mobil-nusacart-honda-brio-lama',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Honda-Brio-LAMA-1.jpg',
    stem: 'produk-cover-mobil-nusacart-honda-brio-lama-1',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Daihatsu-ALL-NEW-AGYA.jpg',
    stem: 'produk-cover-mobil-nusacart-daihatsu-all-new-agya',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Daihatsu-AGYA-LAMA.jpg',
    stem: 'produk-cover-mobil-nusacart-daihatsu-agya-lama',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Daihatsu-ALL-NEW-AYLA.jpg',
    stem: 'produk-cover-mobil-nusacart-daihatsu-all-new-ayla',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Daihatsu-AYLA-GEN-LAMA.jpg',
    stem: 'produk-cover-mobil-nusacart-daihatsu-ayla-gen-lama',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Wuling-AIR-EV.jpg',
    stem: 'produk-cover-mobil-nusacart-wuling-air-ev',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Honda-JAZZ-LAMA.jpg',
    stem: 'produk-cover-mobil-nusacart-honda-jazz-lama',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Toyota-YARIS-LAMA.jpg',
    stem: 'produk-cover-mobil-nusacart-toyota-yaris-lama',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Daihatsu-SIRION.jpg',
    stem: 'produk-cover-mobil-nusacart-daihatsu-sirion',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Datsun-GO.jpg',
    stem: 'produk-cover-mobil-nusacart-datsun-go',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Hyundai-ATOZ.jpg',
    stem: 'produk-cover-mobil-nusacart-hyundai-atoz',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Suzuki-IGNIS.jpg',
    stem: 'produk-cover-mobil-nusacart-suzuki-ignis',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Suzuki-SWIFT.jpg',
    stem: 'produk-cover-mobil-nusacart-suzuki-swift',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Wuling-BINGUO-EV.jpg',
    stem: 'produk-cover-mobil-nusacart-wuling-binguo-ev',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Chery-QQ.jpg',
    stem: 'produk-cover-mobil-nusacart-chery-qq',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Chevrolet-AVEO.jpg',
    stem: 'produk-cover-mobil-nusacart-chevrolet-aveo',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Chevrolet-SPARK.jpg',
    stem: 'produk-cover-mobil-nusacart-chevrolet-spark',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Daihatsu-CHARADE.jpg',
    stem: 'produk-cover-mobil-nusacart-daihatsu-charade',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Hyundai-GETZ.jpg',
    stem: 'produk-cover-mobil-nusacart-hyundai-getz',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Hyundai-GRAND-i10.jpg',
    stem: 'produk-cover-mobil-nusacart-hyundai-grand-i10',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Kia-PICANTO.jpg',
    stem: 'produk-cover-mobil-nusacart-kia-picanto',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Kia-VISTO.jpg',
    stem: 'produk-cover-mobil-nusacart-kia-visto',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Mitsubishi-MIRAGE.jpg',
    stem: 'produk-cover-mobil-nusacart-mitsubishi-mirage',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Nissan-MARCH.jpg',
    stem: 'produk-cover-mobil-nusacart-nissan-march',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Proton-SATRIA-NEO.jpg',
    stem: 'produk-cover-mobil-nusacart-proton-satria-neo',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Suzuki-FORSA.jpg',
    stem: 'produk-cover-mobil-nusacart-suzuki-forsa',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Suzuki-JIMNY-KATANA.jpg',
    stem: 'produk-cover-mobil-nusacart-suzuki-jimny-katana',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Suzuki-KARIMUN.jpg',
    stem: 'produk-cover-mobil-nusacart-suzuki-karimun',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Suzuki-SPRESSO.jpg',
    stem: 'produk-cover-mobil-nusacart-suzuki-spresso',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Suzuki-SPLASH.jpg',
    stem: 'produk-cover-mobil-nusacart-suzuki-splash',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Toyota-ETIOS-VALCO.jpg',
    stem: 'produk-cover-mobil-nusacart-toyota-etios-valco',
    kind: 'product',
  },
  {
    url: 'https://nusacart.com/wp-content/uploads/2026/10/Produk-Cover-Mobil-Nusacart-Toyota-STARLET.jpg',
    stem: 'produk-cover-mobil-nusacart-toyota-starlet',
    kind: 'product',
  },
];

export const LEGACY_IMAGE_STEM_MAP = new Map<string, string>(
  LEGACY_MIGRATION_IMAGES.map((item) => [item.url, item.stem])
);
