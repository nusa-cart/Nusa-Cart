import { SeoArticle, SiteSettings } from '../types/nuscart';
import { COMPANY_INFO } from './catalog';
import {
  DEFAULT_SHIPPING_ORIGIN,
  DEFAULT_SHIPPING_ZONES,
  DEFAULT_VARIANT_WEIGHTS,
} from './shipping';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: COMPANY_INFO.brandName,
  companyName: COMPANY_INFO.companyName,
  domain: COMPANY_INFO.domain,
  tagline: 'Produsen Cover Mobil Taslan & Polyester Siap Kirim',
  faviconUrl: '',
  headerLogoUrl: '',
  headerLogoMode: 'text',
  footerLogoUrl: '',
  footerDescription:
    'Produsen sarung mobil siap kirim berbahan Polyester dan Taslan dengan sistem anti-air serta UV protection untuk pilihan sesuai merek dan tipe kendaraan Anda.',
  homeTitle: 'Nuscart — Cover Mobil Siap Kirim Taslan & Polyester Anti Air',
  homeMetaDescription:
    'Marketplace sarung mobil siap kirim berbahan Taslan dan Polyester anti-air serta UV protection sesuai merek dan tipe mobil oleh PT Nusacart Asri Niaga.',
  catalogTitle: 'Katalog Cover Mobil Siap Kirim Semua Merek — Nuscart',
  catalogMetaDescription:
    'Jelajahi katalog lengkap cover mobil Taslan & Polyester siap kirim untuk Toyota, Honda, Daihatsu, BYD, Hyundai, Wuling, dan merek lainnya.',
  articlesTitle: 'Artikel Otomotif & Perawatan Mobil — Nuscart',
  articlesMetaDescription:
    'Artikel seputar otomotif, tips perawatan kendaraan harian, perlindungan cat mobil, dan cara memilih cover mobil siap kirim untuk iklim tropis.',
  ogImageUrl: '/src/assets/images/hero_nuscart_garage_1797215739659.jpg',
  keywords:
    'cover mobil siap kirim, sarung mobil taslan, cover mobil polyester anti air, selimut mobil uv protection, nuscart',
  whatsappDisplay: COMPANY_INFO.whatsappDisplay,
  whatsappIntl: COMPANY_INFO.whatsappIntl,
  email: COMPANY_INFO.email,
  address: COMPANY_INFO.address,
  hours: COMPANY_INFO.hours,
  qrisImageUrl: '',
  qrisMerchantName: 'PT Nusacart Asri Niaga',
  bankName: 'BCA',
  bankAccountNumber: '',
  bankAccountHolder: 'PT Nusacart Asri Niaga',
  bankName2: '',
  bankAccountNumber2: '',
  bankAccountHolder2: '',
  paymentInstructionsNote:
    'Pastikan nominal transfer sesuai sampai digit terakhir dan unggah foto/screenshot bukti pembayaran sebelum batas 24 jam berakhir.',
  shippingOrigin: DEFAULT_SHIPPING_ORIGIN,
  weightPolyesterStandar: DEFAULT_VARIANT_WEIGHTS['Polyester Standar'],
  weightPolyesterPremium: DEFAULT_VARIANT_WEIGHTS['Polyester Premium'],
  weightTaslan: DEFAULT_VARIANT_WEIGHTS.Taslan,
  shippingRates: DEFAULT_SHIPPING_ZONES,
};

export const SEED_ARTICLES: SeoArticle[] = [
  {
    id: 'art-taslan-vs-polyester',
    slug: 'perbedaan-cover-mobil-taslan-dan-polyester-anti-air',
    title: 'Perbedaan Cover Mobil Taslan dan Polyester: Mana yang Tepat untuk Parkir Harian?',
    excerpt:
      'Membandingkan ketahanan hujan deras, perlindungan sinar UV, dan kelenturan bahan Taslan dibanding Polyester sebelum Anda memilih sarung mobil.',
    content: `## Mengapa Pemilihan Bahan Cover Mobil Sangat Penting

Memilih sarung mobil bukan hanya soal menutup bodi kendaraan dari debu. Jika mobil diparkir di area terbuka (outdoor) atau garasi semi-terbuka (carport), paparan sinar matahari siang dan hujan asam berpotensi membuat pernis cat cepat kusam.

## Keunggulan Bahan Taslan Waterproof

Kain **Taslan** memiliki anyaman serat nilon berkerapatan tinggi yang dilapisi coating anti air (*waterproof*). Air hujan akan membentuk efek daun talas sehingga tidak mudah merembes ke permukaan bodi.

- Cocok untuk mobil yang diparkir di halaman terbuka tanpa atap
- Ketahanan tekanan air hingga 4.000 mm
- Permukaan bagian dalam halus sehingga aman untuk pernis cat hitam atau putih mengilap

## Keunggulan Bahan Polyester Ringan & Breathable

Kain **Polyester** lebih ringan, cepat dilipat, dan memiliki sirkulasi udara (*breathable*) yang sangat baik agar uap lembap tidak terperangkap di balik cover.

- Ideal untuk carport berkanopi atau garasi rumah
- Melindungi dari debu halus, cakaran hewan, dan sinar UV pantulan
- Harga lebih ekonomis dengan bobot ringan saat dipasang sendiri

## Kesimpulan Memilih Sesuai Lokasi Parkir

Jika kendaraan sering kehujanan langsung di luar ruangan, pilih seri **Taslan Siap Kirim**. Namun bila kendaraan berada di bawah kanopi atau basement, **Polyester** sudah sangat mencukupi untuk pemakaian harian.`,
    category: 'Perbandingan Bahan',
    coverImage: '/src/assets/images/cover_taslan_mpv_1797215737818.jpg',
    author: 'Tim Produksi Nuscart',
    readMinutes: 4,
    seoTitle: 'Perbedaan Cover Mobil Taslan vs Polyester Anti Air — Nuscart',
    seoDescription:
      'Simak perbandingan bahan sarung mobil Taslan waterproof dan Polyester breathable untuk parkir outdoor maupun carport kanopi.',
    seoKeywords: 'cover mobil taslan, cover mobil polyester, perbedaan taslan polyester',
    status: 'Terbit',
    publishedAt: '2026-03-15',
  },
  {
    id: 'art-rawat-cat-parkir-outdoor',
    slug: 'tips-melindungi-cat-mobil-saat-parkir-outdoor-panas-dan-hujan',
    title: '5 Tips Melindungi Cat Mobil Saat Parkir Outdoor dari Panas UV dan Air Hujan',
    excerpt:
      'Kebiasaan kecil saat menutup dan membuka sarung mobil sangat menentukan awetnya kilap pernis cat kendaraan keluarga Anda.',
    content: `## Tantangan Parkir Outdoor di Iklim Tropis

Suhu permukaan kap mesin di bawah terik matahari siang Indonesia dapat melebihi 60 derajat Celsius, disusul hujan sore hari. Siklus panas-dingin ekstrem ini mempercepat oksidasi cat dan karet lis kaca.

## Langkah Aman Memakai Cover Mobil

- **Pastikan bodi mobil bersih dari pasir dan debu kasar** sebelum cover dipasang agar gesekan angin tidak menimbulkan baret halus (*swirl mark*).
- **Tunggu kap mesin dingin sekitar 10–15 menit** setelah perjalanan jauh sebelum menutup kendaraan.
- **Kencangkan tali klik pengaman ke velg** atau bagian bawah bumper agar sarung tidak berkibar saat angin kencang.
- **Pilih ukuran sesuai tipe bodi** (MPV, SUV, Sedan, atau Hatchback) agar tidak terlalu sempit atau terlalu longgar.

## Keuntungan Memilih Pola Sesuai Merek & Tipe Mobil

Cover berukuran khusus merek dan tipe mobil (misalnya Avanza, Brio, Innova Zenix, atau Fortuner) menempel rapi mengikuti lekuk spion dan atap sehingga mengurangi kantong udara saat hujan turun.`,
    category: 'Perawatan Mobil',
    coverImage: '/src/assets/images/cover_outdoor_silver_1797215737558.jpg',
    author: 'Tim Produksi Nuscart',
    readMinutes: 5,
    seoTitle: 'Tips Melindungi Cat Mobil Parkir Outdoor Pakai Cover Anti UV',
    seoDescription:
      'Pelajari cara aman memasang sarung mobil anti air dan UV protection agar cat tetap mengilap bebas baret saat parkir outdoor.',
    seoKeywords: 'parkir outdoor mobil, cover mobil anti uv, rawat cat mobil',
    status: 'Terbit',
    publishedAt: '2026-04-02',
  },
  {
    id: 'art-panduan-ukuran-bodi',
    slug: 'panduan-memilih-ukuran-cover-mobil-mpv-suv-sedan-hatchback',
    title: 'Panduan Memilih Ukuran Cover Mobil Berdasarkan Tipe Bodi MPV, SUV, Sedan & Hatchback',
    excerpt:
      'Kenali perbedaan dimensi antar segmen kendaraan di Indonesia supaya cover mobil siap kirim yang Anda pesan terpasang presisi.',
    content: `## Jangan Gunakan Ukuran Universal Sembarangan

Banyak pemilik mobil mengeluhkan sarung mobil mudah terbang saat angin malam atau menggantung terlalu pendek di bagian bumper. Penyebab utamanya adalah memakai ukuran generik yang tidak memperhitungkan panjang dan tinggi atap.

## Karakteristik Tiap Segmen Mobil

### 1. Segmen MPV & Family Van
Contohnya Toyota Avanza, Veloz, Innova Zenix, Mitsubishi Xpander, hingga Alphard. Bodi cenderung tinggi di bagian buritan sehingga membutuhkan potongan atap penuh hingga bumper belakang.

### 2. Segmen SUV & Crossover
Seperti Fortuner, Pajero Sport, CR-V, HR-V, atau BYD Atto 3. Ground clearance lebih tinggi dan jarak spion lebih lebar.

### 3. Segmen City Car & Hatchback
Contohnya Honda Brio, Toyota Agya, Yaris, hingga Wuling Air EV. Dimensi kompak membutuhkan pola pas agar kain tidak berlebih dan menyentuh lantai basah.

### 4. Segmen Sedan & EV Fastback
Memerlukan sudut kap mesin landai yang rapi agar tidak menekan antena sirip hiu atau spoiler bagasi.`,
    category: 'Panduan Cover',
    coverImage: '/src/assets/images/cover_taslan_suv_1797215738488.jpg',
    author: 'Tim Pola Nuscart',
    readMinutes: 4,
    seoTitle: 'Panduan Ukuran Cover Mobil MPV, SUV, Sedan & Hatchback Indonesia',
    seoDescription:
      'Cara tepat memilih ukuran cover mobil siap kirim sesuai dimensi MPV, SUV, Sedan, Hatchback, dan mobil listrik di Indonesia.',
    seoKeywords: 'ukuran cover mobil, cover mobil mpv suv, pola cover mobil indonesia',
    status: 'Terbit',
    publishedAt: '2026-04-18',
  },
  {
    id: 'art-cara-cuci-cover-taslan',
    slug: 'cara-mencuci-dan-melipat-cover-mobil-agar-lapisan-waterproof-awet',
    title: 'Cara Mencuci dan Melipat Cover Mobil Agar Lapisan Anti Air Tetap Awet',
    excerpt:
      'Hindari deterjen keras dan mesin cuci putaran tinggi. Ikuti perawatan ringan ini agar coating waterproof Taslan & Polyester tahan bertahun-tahun.',
    content: `## Mengapa Lapisan Waterproof Bisa Berkurang?

Kebanyakan kerusakan lapisan anti-air terjadi bukan karena hujan, melainkan akibat mencuci cover dengan sikat kasar atau merendamnya dengan pemutih pakaian.

## Langkah Pencucian yang Disarankan

1. **Cukup semprot air bersih saat cover masih terpasang** di mobil untuk membilas debu dan kotoran ringan.
2. **Gunakan sabun ber-pH netral** (seperti sampo mobil lembut) bila ada noda membandel, lalu usap dengan kain mikrofiber.
3. **Jemur dengan cara diangin-anginkan** dan jangan disetrika langsung.
4. **Lipat rapi dari sisi spion ke tengah atap** sebelum dimasukkan ke tas penyimpanan agar bagian dalam tidak mengotori sisi luar.`,
    category: 'Tips Berkendara',
    coverImage: '/src/assets/images/cover_sedan_premium_1797215738315.jpg',
    author: 'Tim Produksi Nuscart',
    readMinutes: 3,
    seoTitle: 'Cara Mencuci & Merawat Cover Mobil Anti Air Agar Awet — Nuscart',
    seoDescription:
      'Panduan praktis mencuci, mengeringkan, dan melipat sarung mobil Taslan maupun Polyester tanpa merusak lapisan anti air.',
    seoKeywords: 'cara cuci cover mobil, merawat sarung mobil waterproof',
    status: 'Terbit',
    publishedAt: '2026-05-04',
  },
  {
    id: 'art-polyester-standar-vs-premium',
    slug: 'perbandingan-polyester-standar-dan-polyester-premium-cover-mobil',
    title: 'Perbandingan Polyester Standar vs Polyester Premium: Mana yang Cocok untuk Carport?',
    excerpt:
      'Kenali beda lapisan dalam hitam dan putih pada seri Polyester Nuscart agar perlindungan cat mobil harian tetap maksimal sesuai lokasi parkir.',
    content: `## Dua Pilihan Polyester dengan Karakter Berbeda

Bagi pemilik mobil yang rutin memarkir kendaraan di garasi rumah atau carport berkanopi, bahan Polyester menjadi pilihan favorit karena ringan, ringkas dilipat, dan ramah di kantong. Di Nuscart, seri ini hadir dalam dua varian warna baku yang memudahkan Anda membedakan fungsinya.

## Polyester Standar (Luar Silver · Lapis Dalam Hitam)

Varian ekonomis yang praktis untuk perlindungan harian dari debu halus, cipratan gerimis, dan panas matahari tidak langsung.

- Bobot ringan dan cepat dipasang satu orang
- Warna luar silver membantu memantulkan panas matahari
- Lapis dalam hitam tidak mudah terlihat kotor saat sering dilepas-pasang
- Ideal untuk garasi tertutup atau carport dengan atap penuh

## Polyester Premium (Luar Silver · Lapis Dalam Putih)

Ditingkatkan untuk pemilik mobil yang mengutamakan permukaan bagian dalam lebih lembut dan proteksi ekstra untuk cat berwarna gelap maupun putih.

- Lapis dalam putih halus membantu menjaga pernis cat dari gesekan mikro
- Efek daun talas lebih baik untuk menghadapi hujan ringan hingga embun pagi
- Sirkulasi udara tetap terjaga agar bodi tidak lembap saat tertutup lama
- Cocok untuk carport semi-terbuka yang sesekali terkena tampias hujan

## Mana yang Sebaiknya Dipilih?

Pilih **Polyester Standar** jika mobil selalu terlindung atap garasi dan Anda butuh sarung harian yang praktis. Naikkan ke **Polyester Premium** apabila mobil bercat mengilap atau sering terkena tampias angin dan gerimis di carport.`,
    category: 'Perbandingan Bahan',
    coverImage: '/src/assets/images/cover_polyester_hatch_1797215736775.jpg',
    author: 'Tim Produksi Nuscart',
    readMinutes: 4,
    seoTitle: 'Polyester Standar vs Polyester Premium Cover Mobil — Nuscart',
    seoDescription:
      'Bandingkan cover mobil Polyester Standar (dalam hitam) dan Polyester Premium (dalam putih) untuk garasi rumah dan carport harian.',
    seoKeywords: 'polyester standar vs premium, cover mobil silver lapis dalam putih, sarung mobil carport',
    status: 'Terbit',
    publishedAt: '2026-12-22',
  },
  {
    id: 'art-persiapan-cover-mobil-musim-hujan',
    slug: 'checklist-memakai-cover-mobil-saat-musim-hujan-lebat',
    title: 'Checklist Memilih dan Memakai Cover Mobil Saat Musim Hujan Lebat',
    excerpt:
      'Langkah praktis menyiapkan sarung mobil tahan air dan angin kencang selama musim hujan agar bodi kendaraan bebas jamur kaca dan bercak air.',
    content: `## Tantangan Mobil Terparkir di Musim Hujan

Air hujan yang bercampur debu kota dapat meninggalkan kerak air (*water spot*) dan mempercepat timbulnya jamur pada kaca serta karet lis pintu. Menggunakan sarung mobil tahan air menjadi solusi sederhana selama pemakaiannya tepat.

## Gunakan Varian yang Tepat untuk Area Terbuka

Untuk parkir outdoor tanpa atap, prioritaskan varian **Taslan (Hitam dengan 2 List Merah depan ke belakang)**. Kerapatan seratnya dirancang menahan guyuran hujan lebih baik dibanding kain ringan untuk garasi.

## Checklist Sebelum Menutup Mobil Saat Hujan

1. **Bilas pasir dan lumpur kasar** di sekitar bumper bawah sebelum memasang cover agar tidak menggores pernis saat tertiup angin.
2. **Tunggu knalpot dan kap mesin dingin** selama 10–15 menit setelah perjalanan pulang.
3. **Kaitkan pengunci angin di bagian bawah** sehingga sarung tidak mudah terangkat saat hujan disertai angin kencang.
4. **Keringkan permukaan bagian dalam secara berkala** setelah hujan reda dengan membuka cover sebentar di tempat teduh agar tidak menimbulkan lembap berlebih.

## Pastikan Ukuran Sesuai Tipe Kendaraan

Selalu pilih pola yang sesuai merek dan tipe mobil Anda agar seluruh bagian atap, kaca, hingga bumper tertutup rapi tanpa menyisakan kain berlebih yang menjuntai ke genangan air.`,
    category: 'Panduan Cover',
    coverImage: '/src/assets/images/hero_nuscart_garage_1797215739659.jpg',
    author: 'Tim Pola Nuscart',
    readMinutes: 4,
    seoTitle: 'Checklist Memakai Cover Mobil Saat Musim Hujan Lebat — Nuscart',
    seoDescription:
      'Panduan aman memilih dan memakai cover mobil Taslan anti air saat musim hujan lebat agar cat dan kaca bebas jamur serta water spot.',
    seoKeywords: 'cover mobil musim hujan, sarung mobil taslan hitam list merah, tips cover mobil anti air',
    status: 'Terbit',
    publishedAt: '2026-12-22',
  },
];
