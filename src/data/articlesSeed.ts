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
  {
    id: 'art-cara-hilangkan-jamur-kaca-mobil',
    slug: 'cara-menghilangkan-jamur-kaca-dan-water-spot-mobil',
    title: 'Cara Menghilangkan Jamur Kaca & Water Spot Mobil Tanpa Menggores Permukaan',
    excerpt:
      'Panduan praktis membersihkan bercak air dan jamur membandel pada kaca serta bodi mobil dengan bahan aman agar pandangan berkendara tetap jernih saat hujan.',
    content: `## Penyebab Utama Jamur Kaca dan Water Spot

Jamur kaca atau *water spot* muncul ketika butiran air hujan maupun sisa air cucian mengering sendiri di bawah sinar matahari. Mineral yang tertinggal akan menempel membentuk kerak putih kusam sehingga menyilaukan mata saat berkendara malam hari.

## Cara Aman Membersihkan Jamur Kaca

1. **Cuci mobil di tempat teduh** menggunakan sampo mobil ber-pH netral supaya permukaan kaca tidak panas saat dibersihkan.
2. **Gunakan cairan pembersih jamur kaca secukupnya** pada aplikator busa atau kain mikrofiber lembut, lalu kerjakan per bidang kecil sekitar 30 × 30 cm.
3. **Hindari kaca spion samping berlapis biru atau krom** jika memakai cairan asam kuat karena berisiko meninggalkan bercak permanen.
4. **Bilas dengan air mengalir hingga bersih** lalu keringkan segera memakai lap mikrofiber bersih agar mineral air tidak kembali mengering.

## Langkah Pencegahan Jangka Panjang

Kebiasaan terbaik agar jamur kaca tidak cepat balik adalah mengeringkan bodi setiap selesai kehujanan dan **menutup kendaraan dengan sarung mobil sesuai lokasi parkir**. Untuk carport berkanopi, seri **Polyester Premium** sudah cukup membantu menahan embun dan debu. Sementara untuk parkir terbuka tanpa atap, **Taslan waterproof** melindungi kaca dan atap dari guyuran hujan asam secara lebih maksimal.

## Kapan Sebaiknya Kaca Diberi Pelindung Tambahan?

Setelah jamur benar-benar bersih, aplikasikan *glass coating* atau pelindung efek daun talas agar air hujan mudah meluncur saat berkendara di jalan tol.`,
    category: 'Perawatan Mobil',
    coverImage: '/images/articles/jamur-kaca-mobil.jpg',
    author: 'Tim Perawatan Nuscart',
    readMinutes: 5,
    seoTitle: 'Cara Menghilangkan Jamur Kaca & Water Spot Mobil — Nuscart',
    seoDescription:
      'Langkah aman menghilangkan jamur kaca dan water spot mobil tanpa menggores permukaan serta cara mencegahnya muncul kembali.',
    seoKeywords:
      'cara menghilangkan jamur kaca mobil, bersihkan water spot mobil, perawatan kaca mobil hujan',
    status: 'Terbit',
    publishedAt: '2027-01-02',
  },
  {
    id: 'art-tips-parkir-mobil-di-bawah-pohon',
    slug: 'bahaya-getah-pohon-dan-kotoran-burung-pada-cat-mobil',
    title: 'Bahaya Getah Pohon & Kotoran Burung pada Cat Mobil Serta Cara Mencegahnya',
    excerpt:
      'Parkir di bawah pohon rindang memang terasa teduh, tetapi getah dan kotoran burung bersifat asam dan bisa mengikis pernis cat bila dibiarkan mengering.',
    content: `## Mengapa Getah Pohon dan Kotoran Burung Berbahaya?

Di iklim tropis Indonesia, meneduhkan mobil di bawah pohon sering dianggap cara paling praktis menghindari panas siang. Namun ranting pohon kerap meneteskan getah lengket serta menjadi tempat hinggap burung. Kotoran burung memiliki kandungan asam tinggi yang sanggup menembus lapisan *clear coat* hanya dalam hitungan jam saat terkena panas matahari.

## Penanganan Cepat Saat Sudah Terkena

- **Jangan digosok dalam kondisi kering** karena partikel kasar di dalam kotoran burung dapat meninggalkan baret dalam.
- **Lunakkan terlebih dahulu dengan air hangat atau cairan detailer** di atas tisu atau kain mikrofiber basah selama 2–3 menit.
- **Angkat kotoran dengan gerakan menepuk lembut**, bukan menekan memutar.
- **Untuk getah pohon membandel**, gunakan pembersih getah khusus (*tar & sap remover*) lalu bilas dan lap kering.

## Solusi Praktis Jika Terpaksa Parkir di Bawah Pohon

Apabila garasi rumah atau tempat kerja memang berada dekat pepohonan rindang, membiasakan diri memakai **cover mobil berukuran pas sesuai tipe kendaraan** jauh lebih hemat dibanding biaya poles ulang bodi.

- Gunakan **Polyester Standar** atau **Polyester Premium** bila area parkir berada di bawah kanopi namun masih sering kejatuhan debu dan daun kering.
- Pilih **Taslan** apabila mobil berada langsung di area terbuka yang rawan getah, ranting kecil, sekaligus hujan deras.`,
    category: 'Perawatan Mobil',
    coverImage: '/images/articles/parkir-bawah-pohon.jpg',
    author: 'Tim Perawatan Nuscart',
    readMinutes: 4,
    seoTitle: 'Bahaya Getah Pohon & Kotoran Burung pada Cat Mobil — Nuscart',
    seoDescription:
      'Ketahui risiko getah pohon dan kotoran burung terhadap pernis cat mobil, cara membersihkannya dengan aman, dan perlindungan saat parkir.',
    seoKeywords:
      'getah pohon merusak cat mobil, kotoran burung cat mobil, parkir mobil di bawah pohon',
    status: 'Terbit',
    publishedAt: '2027-01-02',
  },
  {
    id: 'art-merawat-mobil-jarang-dipakai',
    slug: 'tips-merawat-mobil-yang-jarang-dipakai-agar-cat-dan-aki-awet',
    title: '7 Tips Merawat Mobil yang Jarang Dipakai Agar Cat, Karet, dan Aki Tetap Awet',
    excerpt:
      'Mobil kedua atau kendaraan akhir pekan tetap butuh perhatian rutin agar tidak kusam, lembap, atau mengalami kendala aki soak dan ban kempis.',
    content: `## Mobil Jarang Jalan Bukan Berarti Bebas Perawatan

Kendaraan yang lebih sering terparkir di garasi tetap menghadapi penumpukan debu halus, kelembapan malam hari, penurunan tekanan angin ban, dan pengosongan daya aki secara perlahan.

## 7 Langkah Sederhana Merawat Mobil Akhir Pekan

1. **Cuci dan keringkan tuntas sebelum disimpan** agar sisa kotoran jalan tidak mengendap berminggu-minggu pada cat dan kolong.
2. **Tutup dengan cover mobil breathable** supaya debu rumah, bulu hewan, dan percikan air cucian garasi tidak langsung menyentuh pernis.
3. **Panaskan mesin 10–15 menit seminggu sekali** atau ajak berkeliling singkat agar oli bersirkulasi dan aki kembali terisi.
4. **Pastikan tekanan ban sesuai rekomendasi pabrikan** untuk mencegah permukaan ban berubah bentuk (*flat spot*).
5. **Hindari menarik rem tangan terlalu kencang dalam waktu sangat lama** di lantai datar kering; gunakan pengganjal roda bila diperlukan.
6. **Cek kondisi ruang mesin dari sarang tikus** secara berkala, terutama kabel sensor dan selang washer.
7. **Angin-anginkan cover dan buka kaca sesekali** saat cuaca cerah agar kabin tetap segar bebas bau apek.

## Pilih Cover yang Ringan dan Praktis

Untuk mobil yang rutin disimpan di garasi rumah, varian **Polyester Standar (luar silver, dalam hitam)** atau **Polyester Premium (luar silver, dalam putih)** sangat ideal karena ringan, mudah dibuka sendiri kapan saja, dan tetap menjaga sirkulasi udara bodi.`,
    category: 'Tips Berkendara',
    coverImage: '/images/articles/rawat-mobil-jarang-dipakai.jpg',
    author: 'Tim Nuscart',
    readMinutes: 5,
    seoTitle: '7 Tips Merawat Mobil yang Jarang Dipakai Agar Awet — Nuscart',
    seoDescription:
      'Panduan menyimpan dan merawat mobil jarang dipakai atau mobil akhir pekan supaya cat tetap mengilap, aki sehat, dan kabin bebas lembap.',
    seoKeywords:
      'tips merawat mobil jarang dipakai, simpan mobil di garasi lama, cover mobil garasi rumah',
    status: 'Terbit',
    publishedAt: '2027-01-02',
  },
  {
    id: 'art-cover-mobil-warna-hitam-putih',
    slug: 'rekomendasi-cover-mobil-aman-untuk-cat-hitam-dan-putih',
    title: 'Tips Memilih Cover Mobil yang Aman untuk Cat Hitam & Putih Agar Bebas Baret Halus',
    excerpt:
      'Cat hitam paling mudah menampakkan swirl mark, sedangkan cat putih sensitif terhadap noda lembap dan luntur. Simak cara memilih cover yang tepat.',
    content: `## Tantangan Khusus Mobil Warna Hitam dan Putih

Pemilik mobil berwarna **hitam solid/metalik** pasti akrab dengan garis baret halus (*swirl mark*) yang langsung terlihat di bawah cahaya lampu. Sebaliknya, mobil berwarna **putih mutiara** rentan terlihat kusam atau kekuningan bila sering terpapar sinar UV dan kain sarung berkualitas rendah yang mudah luntur.

## Ciri Cover Mobil yang Aman untuk Cat Sensitif

- **Pilih lapisan dalam halus dan tidak luntur**, hindari kain kasar berbahan plastik terpal tipis yang mudah menggesek pernis saat tertiup angin.
- **Sesuaikan ukuran dengan merek dan tipe mobil**, karena cover terlalu longgar akan terus berkibar seperti layar saat angin bertiup.
- **Pastikan ada pengunci elastis dan tali pengaman** di bagian bawah supaya kain menempel tenang mengikuti siluet bodi.
- **Perhatikan lokasi parkir**: gunakan kain bernapas (*breathable*) untuk garasi dan kain rapat tahan air untuk area luar terbuka.

## Rekomendasi Varian Sesuai Warna Mobil

- **Polyester Premium (Luar Silver · Lapis Dalam Putih)**: Pilihan favorit untuk cat putih maupun hitam yang diparkir di carport berkanopi karena lapis dalam putih bersih, lembut, dan membantu mengurangi risiko noda luntur.
- **Taslan (Hitam dengan 2 List Merah)**: Dirancang dengan anyaman serat nilon berkerapatan tinggi untuk mobil parkir outdoor tanpa atap agar terlindung dari hujan deras dan panas siang.

## Kebiasaan Wajib Sebelum Menutup Mobil

Selalu bersihkan pasir dan debu kasar menggunakan kemoceng lembut atau bilas air terlebih dahulu. Kain sebagus apa pun tidak bisa mencegah baret apabila masih ada butiran pasir terjepit di antara bodi dan sarung.`,
    category: 'Panduan Cover',
    coverImage: '/images/articles/cover-cat-hitam-putih.jpg',
    author: 'Tim Pola Nuscart',
    readMinutes: 4,
    seoTitle: 'Tips Memilih Cover Mobil Aman untuk Cat Hitam & Putih — Nuscart',
    seoDescription:
      'Cara memilih sarung mobil yang tidak luntur dan aman dari baret halus (swirl mark) untuk mobil berwarna hitam dan putih.',
    seoKeywords:
      'cover mobil aman cat hitam, sarung mobil tidak luntur cat putih, cegah swirl mark mobil',
    status: 'Terbit',
    publishedAt: '2027-01-02',
  },
  {
    id: 'art-beda-cover-mobil-waterproof-dan-anti-debu',
    slug: 'perbedaan-cover-mobil-waterproof-dan-water-repellent-untuk-iklim-tropis',
    title: 'Beda Cover Mobil Waterproof dan Water-Repellent: Jangan Salah Beli untuk Iklim Tropis',
    excerpt:
      'Istilah anti air pada sarung mobil sering disamakan, padahal tingkat ketahanannya terhadap hujan deras sangat berbeda. Pahami sebelum memesan.',
    content: `## Memahami Istilah Anti Air pada Kain Cover

Saat mencari sarung mobil secara online, Anda akan sering menemukan istilah **water-repellent** (tahan percikan / efek daun talas ringan) dan **waterproof** (tahan tekanan air hujan lebih lama). Mengetahui perbedaannya akan membantu Anda membeli produk sesuai kondisi garasi sebenarnya.

## Karakteristik Bahan Water-Repellent

Bahan *water-repellent* umumnya lebih ringan dan memiliki sirkulasi udara sangat baik sehingga uap panas dari bodi mobil mudah keluar.

- Air gerimis dan cipratan akan menggelinding di permukaan kain
- Bobot sangat ringan dan ringkas saat dilipat masuk tas
- Paling cocok untuk **garasi tertutup** atau **carport berkanopi penuh** yang sesekali terkena tampias

Contoh di katalog Nuscart: **Polyester Standar** dan **Polyester Premium**.

## Karakteristik Bahan Waterproof

Kain *waterproof* memakai anyaman serat lebih rapat yang diberi lapisan pelindung ekstra sehingga menahan tekanan air hujan jauh lebih kuat di ruang terbuka.

- Tahan terhadap guyuran hujan sedang hingga deras di area outdoor
- Lebih kokoh menghadapi angin dan perubahan suhu siang-malam
- Tetap perlu sesekali diangin-anginkan setelah hujan reda agar bagian dalam tidak lembap

Contoh di katalog Nuscart: **Taslan (Hitam dengan 2 List Merah)**.

## Ringkasan Cepat Memilih

Jangan memaksakan kain tipis garasi untuk parkir lapangan terbuka, dan sebaliknya bila mobil selalu berada di dalam basement/garasi tertutup, pilih varian **Polyester** agar pemasangan harian jauh lebih praktis dan ekonomis.`,
    category: 'Perbandingan Bahan',
    coverImage: '/images/articles/waterproof-vs-water-repellent.jpg',
    author: 'Tim Produksi Nuscart',
    readMinutes: 4,
    seoTitle: 'Beda Cover Mobil Waterproof vs Water-Repellent — Nuscart',
    seoDescription:
      'Pahami perbedaan bahan cover mobil waterproof dan water-repellent supaya tepat memilih antara Taslan dan Polyester di iklim tropis.',
    seoKeywords:
      'cover mobil waterproof vs water repellent, bahan sarung mobil anti air, beda taslan dan polyester',
    status: 'Terbit',
    publishedAt: '2027-01-02',
  },
  {
    id: 'art-persiapan-bodi-mobil-sebelum-mudik-liburan',
    slug: 'persiapan-eksterior-dan-bodi-mobil-sebelum-ditinggal-mudik-atau-liburan',
    title: 'Checklist Persiapan Eksterior Mobil Sebelum Ditinggal Mudik atau Liburan Panjang',
    excerpt:
      'Pergi ke luar kota beberapa hari hingga berminggu-minggu? Ikuti langkah sederhana ini agar mobil tetap bersih dan aman saat Anda kembali.',
    content: `## Lindungi Kendaraan Saat Rumah Kosong

Banyak keluarga meninggalkan mobil di garasi atau carport ketika bepergian memakai pesawat atau kereta api. Tanpa persiapan eksterior yang benar, debu tebal, tampias hujan, dan paparan matahari berhari-hari bisa membuat cat kusam bahkan meninggalkan bercak air yang sulit dibersihkan.

## Checklist H-1 Sebelum Berangkat

1. **Cuci bersih seluruh bodi, kaca, dan sela karet pintu** lalu keringkan sempurna hingga tidak ada air tersisa di balik spion.
2. **Parkirkan di lokasi paling teduh dan aman dari genangan air** atau ranting pohon kering.
3. **Lipat spion samping dan lepas antena luar** bila model kendaraan menggunakannya agar tidak menekan kain cover.
4. **Pasang cover mobil sesuai ukuran tipe bodi** dan kencangkan seluruh pengunci elastis maupun tali pengaman angin.
5. **Simpan kunci cadangan dan dokumen kendaraan di tempat aman** di dalam rumah.

## Memilih Varian yang Tepat Selama Ditinggal

- **Dalam garasi atau carport beratap**: **Polyester Standar** maupun **Polyester Premium** menjaga bodi tetap rapi bebas debu dan goresan ringan.
- **Carport tanpa atap / halaman terbuka**: **Taslan** membantu menahan perubahan cuaca hujan dan terik matahari selama masa liburan.

Setibanya di rumah, lepaskan cover dari sisi depan ke belakang sambil melihat sekeliling bodi. Mobil Anda siap langsung dipakai tanpa harus mengantre cuci terlebih dahulu.`,
    category: 'Tips Berkendara',
    coverImage: '/images/articles/persiapan-eksterior-liburan.jpg',
    author: 'Tim Nuscart',
    readMinutes: 4,
    seoTitle: 'Checklist Eksterior Mobil Sebelum Ditinggal Liburan — Nuscart',
    seoDescription:
      'Panduan menyiapkan bodi, kaca, dan perlindungan cover mobil sebelum ditinggal mudik atau liburan panjang agar tetap bersih saat pulang.',
    seoKeywords:
      'persiapan mobil ditinggal liburan, melindungi mobil saat mudik, checklist eksterior mobil',
    status: 'Terbit',
    publishedAt: '2027-01-02',
  },
];
