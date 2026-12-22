import {
  AddOnOption,
  BodyTypeCategory,
  CarBrandCategory,
  CategoryItem,
  MaterialComparisonRow,
  MaterialType,
  MaterialVariantSpec,
  Product,
} from '../types/nuscart';

export const COMPANY_INFO = {
  brandName: 'Nuscart',
  domain: 'Nuscart.com',
  companyName: 'PT Nusacart Asri Niaga',
  address:
    'Jl. Kp. Rw. Banteng, RT.05/RW.01, Mekarwangi, Kec. Cikarang Bar., Kabupaten Bekasi, Jawa Barat 17530',
  whatsappDisplay: '0813-7432-574',
  whatsappRaw: '08137432574',
  whatsappIntl: '628137432574',
  email: 'nusacart@gmail.com',
  hours: 'Senin - Sabtu · 08.00 - 17.00 WIB',
};

export const CAR_BRANDS: CarBrandCategory[] = [
  {
    id: 'toyota',
    name: 'Toyota',
    country: 'Jepang',
    accentColor: '#DC2626',
    secondaryColor: '#991B1B',
    monogram: 'TYT',
    popularModels: [
      'Avanza',
      'Veloz',
      'Innova Zenix',
      'Innova Reborn',
      'Fortuner',
      'Rush',
      'Calya',
      'Agya',
      'Raize',
      'Yaris Cross',
      'Camry',
      'Vios',
      'Alphard',
      'Hilux',
    ],
  },
  {
    id: 'honda',
    name: 'Honda',
    country: 'Jepang',
    accentColor: '#E11D48',
    secondaryColor: '#9F1239',
    monogram: 'HND',
    popularModels: [
      'Brio',
      'HR-V',
      'BR-V',
      'WR-V',
      'CR-V',
      'Mobilio',
      'City Hatchback',
      'Civic',
      'Accord',
    ],
  },
  {
    id: 'daihatsu',
    name: 'Daihatsu',
    country: 'Jepang',
    accentColor: '#B91C1C',
    secondaryColor: '#7F1D1D',
    monogram: 'DHT',
    popularModels: ['Xenia', 'Sigra', 'Ayla', 'Terios', 'Rocky', 'Gran Max', 'Luxio'],
  },
  {
    id: 'suzuki',
    name: 'Suzuki',
    country: 'Jepang',
    accentColor: '#1D4ED8',
    secondaryColor: '#1E3A8A',
    monogram: 'SZK',
    popularModels: [
      'Ertiga',
      'XL7',
      'Baleno',
      'Ignis',
      'Jimny',
      'S-Presso',
      'Grand Vitara',
      'Carry Pick Up',
    ],
  },
  {
    id: 'mitsubishi',
    name: 'Mitsubishi',
    country: 'Jepang',
    accentColor: '#EA580C',
    secondaryColor: '#9A3412',
    monogram: 'MTS',
    popularModels: ['Xpander', 'Xpander Cross', 'Pajero Sport', 'Xforce', 'Triton', 'L300'],
  },
  {
    id: 'hyundai',
    name: 'Hyundai',
    country: 'Korea Selatan',
    accentColor: '#0284C7',
    secondaryColor: '#075985',
    monogram: 'HYD',
    popularModels: ['Stargazer', 'Creta', 'Ioniq 5', 'Ioniq 6', 'Palisade', 'Santa Fe', 'Kona Electric'],
  },
  {
    id: 'wuling',
    name: 'Wuling',
    country: 'Tiongkok',
    accentColor: '#2563EB',
    secondaryColor: '#1E40AF',
    monogram: 'WLG',
    popularModels: ['Air EV', 'BinguoEV', 'Cloud EV', 'Alvez', 'Almaz', 'Confero', 'Cortez'],
  },
  {
    id: 'byd',
    name: 'BYD',
    country: 'Tiongkok',
    accentColor: '#0F172A',
    secondaryColor: '#334155',
    monogram: 'BYD',
    popularModels: ['Atto 3', 'Dolphin', 'Seal', 'M6', 'Sealion 7'],
  },
  {
    id: 'nissan',
    name: 'Nissan',
    country: 'Jepang',
    accentColor: '#475569',
    secondaryColor: '#1E293B',
    monogram: 'NSN',
    popularModels: ['Livina', 'Serena', 'Kicks e-Power', 'X-Trail', 'Magnite', 'Terra'],
  },
  {
    id: 'mazda',
    name: 'Mazda',
    country: 'Jepang',
    accentColor: '#334155',
    secondaryColor: '#0F172A',
    monogram: 'MZD',
    popularModels: ['Mazda2', 'Mazda3', 'CX-3', 'CX-5', 'CX-30', 'CX-8'],
  },
];

export const BODY_TYPES: BodyTypeCategory[] = [
  {
    id: 'MPV',
    label: 'MPV Keluarga',
    subtitle: 'Pola bodi panjang & tinggi atap presisi',
    examples: 'Avanza, Innova Zenix, Xpander, Stargazer, M6',
  },
  {
    id: 'SUV',
    label: 'SUV & Crossover',
    subtitle: 'Tambahan ruang fender & ground clearance',
    examples: 'Fortuner, Pajero Sport, HR-V, CR-V, Atto 3',
  },
  {
    id: 'Hatchback',
    label: 'Hatchback & City Car',
    subtitle: 'Ringkas untuk parkir harian & EV kompak',
    examples: 'Brio, Agya, Baleno, Air EV, Dolphin',
  },
  {
    id: 'Sedan',
    label: 'Sedan Eksekutif',
    subtitle: 'Siluet aerodinamis & garis kap mesin pas',
    examples: 'Civic, Camry, Vios, Seal, Mazda3 Sedan',
  },
  {
    id: 'Niaga',
    label: 'Pick-Up & Niaga',
    subtitle: 'Penutup kabin & bak tahan cuaca kerja',
    examples: 'Hilux, Triton, Carry, Gran Max, L300',
  },
];

export const ADD_ONS: AddOnOption[] = [
  {
    id: 'wheel-lock',
    label: 'Tali Pengait Velg 4 Roda',
    description: 'Klip pengunci anti-terbang saat angin kencang di area terbuka.',
    price: 35000,
  },
  {
    id: 'storage-bag',
    label: 'Tas Penyimpanan Taslan',
    description: 'Kantong lipat ringkas tahan air untuk simpan cover di bagasi.',
    price: 25000,
  },
  {
    id: 'custom-plate',
    label: 'Sablon Plat / Nama Mobil',
    description: 'Penanda khusus di bagian depan agar tidak tertukar saat parkir.',
    price: 30000,
  },
];

export const COLOR_PALETTE = [
  { id: 'silver-navy', label: 'Silver Metalik / Navy', hexPrimary: '#CBD5E1', hexSecondary: '#1E3A8A' },
  { id: 'graphite-cobalt', label: 'Graphite / Biru Kobalt', hexPrimary: '#334155', hexSecondary: '#1D4ED8' },
  { id: 'charcoal-pearl', label: 'Charcoal / Putih Mutiara', hexPrimary: '#475569', hexSecondary: '#F1F5F9' },
  { id: 'navy-silver', label: 'Biru Navy / List Silver', hexPrimary: '#1E293B', hexSecondary: '#94A3B8' },
  { id: 'full-silver', label: 'Full Silver Reflektif UV', hexPrimary: '#D1D5DB', hexSecondary: '#64748B' },
  { id: 'obsidian-black', label: 'Hitam Obsidian', hexPrimary: '#18181B', hexSecondary: '#27272A' },
];

export const MATERIAL_VARIANTS: MaterialVariantSpec[] = [
  {
    id: 'Polyester Standar',
    label: 'Polyester Standar',
    colorLabel: 'Luar Silver · Dalam Hitam',
    waColorLabel: 'Luar Silver, Lapis Dalam Hitam',
    outerHex: '#CBD5E1',
    innerHex: '#18181B',
    hasRedStripes: false,
    shortDesc: 'Ekonomis & ringan untuk debu, embun, dan parkir indoor',
    parkingRec: 'Garasi / Indoor',
  },
  {
    id: 'Polyester Premium',
    label: 'Polyester Premium',
    colorLabel: 'Luar Silver · Dalam Putih',
    waColorLabel: 'Luar Silver, Lapis Dalam Putih',
    outerHex: '#E2E8F0',
    innerHex: '#FFFFFF',
    hasRedStripes: false,
    shortDesc: 'Lapis dalam putih lembut, aman untuk cat & panas harian',
    parkingRec: 'Semi-Outdoor / Kanopi',
  },
  {
    id: 'Taslan',
    label: 'Taslan',
    colorLabel: 'Hitam · 2 List Merah',
    waColorLabel: 'Luar & Dalam Hitam, 2 List Merah depan-belakang',
    outerHex: '#111827',
    innerHex: '#111827',
    hasRedStripes: true,
    shortDesc: 'Tebal, tahan hujan deras & UV ekstrem dengan 2 list merah',
    parkingRec: 'Outdoor Penuh',
  },
];

export function normalizeMaterial(raw: unknown): MaterialType {
  if (raw === 'Taslan') return 'Taslan';
  if (raw === 'Polyester Premium') return 'Polyester Premium';
  return 'Polyester Standar';
}

export function getMaterialVariant(material: MaterialType): MaterialVariantSpec {
  return MATERIAL_VARIANTS.find((v) => v.id === material) ?? MATERIAL_VARIANTS[0];
}

export function getProductVariantPrices(product: Product): Record<MaterialType, number> {
  const standar =
    product.hargaPolyesterStandar ?? product.hargaPolyester ?? product.hargaDasar;
  const premium =
    product.hargaPolyesterPremium ??
    Math.round((standar + 50000) / 5000) * 5000;
  const taslan =
    product.hargaTaslan ?? Math.round((premium + 90000) / 5000) * 5000;
  return {
    'Polyester Standar': standar,
    'Polyester Premium': premium,
    Taslan: taslan,
  };
}

export function getProductMinPrice(product: Product): number {
  const prices = getProductVariantPrices(product);
  return Math.min(
    prices['Polyester Standar'],
    prices['Polyester Premium'],
    prices.Taslan
  );
}

export function getProductVariantComparePrices(
  product: Product
): Record<MaterialType, number> {
  const sanitize = (value: unknown): number => {
    const num = Number(value);
    return Number.isFinite(num) && num > 0 ? Math.round(num) : 0;
  };
  return {
    'Polyester Standar': sanitize(product.hargaCoretPolyesterStandar),
    'Polyester Premium': sanitize(product.hargaCoretPolyesterPremium),
    Taslan: sanitize(product.hargaCoretTaslan),
  };
}

export function getDiscountPercent(price: number, comparePrice: number): number {
  if (!Number.isFinite(price) || !Number.isFinite(comparePrice)) return 0;
  if (price <= 0 || comparePrice <= price) return 0;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
}

export function getProductMinVariantInfo(product: Product): {
  variant: MaterialType;
  price: number;
  comparePrice: number;
  discountPercent: number;
} {
  const prices = getProductVariantPrices(product);
  const compares = getProductVariantComparePrices(product);
  const ordered: MaterialType[] = [
    'Polyester Standar',
    'Polyester Premium',
    'Taslan',
  ];
  let best = ordered[0];
  for (const variant of ordered) {
    if (prices[variant] < prices[best]) {
      best = variant;
    }
  }
  const price = prices[best];
  const comparePrice = compares[best] > price ? compares[best] : 0;
  return {
    variant: best,
    price,
    comparePrice,
    discountPercent: getDiscountPercent(price, comparePrice),
  };
}

export const MATERIAL_COMPARISON: MaterialComparisonRow[] = [
  {
    aspect: 'Warna Luar & Dalam (Baku)',
    polyesterStandar: 'Luar Silver · Lapis Dalam Hitam',
    polyesterPremium: 'Luar Silver · Lapis Dalam Putih',
    taslan: 'Luar & Dalam Hitam dengan 2 List Merah depan ke belakang',
  },
  {
    aspect: 'Ketahanan Air (Waterproof)',
    polyesterStandar: 'Menengah (1.500 - 1.800 mm) · Gerimis & embun',
    polyesterPremium: 'Baik (2.000 - 2.400 mm) · Efek daun talas hujan ringan',
    taslan: 'Tinggi (3.500 - 4.500 mm) · Coating tahan hujan deras',
  },
  {
    aspect: 'Proteksi Sinar Matahari (UV)',
    polyesterStandar: 'UPF 35+ · Perlindungan debu & matahari ringan',
    polyesterPremium: 'UPF 45+ · Pantulan panas silver & aman untuk cat',
    taslan: 'UPF 50+ · Memblokir panas ekstrem & cegah cat kusam',
  },
  {
    aspect: 'Kelembutan Lapisan Dalam',
    polyesterStandar: 'Lapis dalam hitam standar, ringan untuk buka-pasang',
    polyesterPremium: 'Lapis dalam putih lembut, ramah cat putih/hitam/doff',
    taslan: 'Serat rapat tebal luar-dalam hitam, aman anti-baret',
  },
  {
    aspect: 'Bobot & Kemudahan Lipat',
    polyesterStandar: 'Paling ringan & ringkas (± 1,2 - 1,6 kg)',
    polyesterPremium: 'Ringan & tetap padat (± 1,5 - 1,9 kg)',
    taslan: 'Kokoh & tebal (± 2,2 - 3,1 kg sesuai ukuran bodi)',
  },
  {
    aspect: 'Rekomendasi Lokasi Parkir',
    polyesterStandar: 'Garasi tertutup & basement apartemen',
    polyesterPremium: 'Carport berkanopi & semi-outdoor harian',
    taslan: 'Parkir outdoor penuh, hujan lebat, & terik langsung',
  },
  {
    aspect: 'Ketersediaan Stok',
    polyesterStandar: 'Ready Stock · Siap kirim sesuai merek & tipe mobil',
    polyesterPremium: 'Ready Stock · Siap kirim sesuai merek & tipe mobil',
    taslan: 'Ready Stock · Siap kirim sesuai merek & tipe mobil',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'taslan-mpv-shield',
    slug: 'taslan-mpv-shield',
    nama: 'Nuscart Shield MPV Series',
    subjudul: 'Presisi sesuai bodi MPV keluarga · 3 pilihan bahan siap kirim',
    kategoriBodi: 'MPV',
    bahan: 'Taslan',
    hargaDasar: 295000,
    hargaPolyesterStandar: 295000,
    hargaPolyesterPremium: 345000,
    hargaTaslan: 445000,
    hargaPolyester: 295000,
    ratingAntiAir: '4.000 mm',
    ratingUV: 'UPF 50+',
    labelStok: 'Siap Kirim',
    featured: true,
    popularitas: 99,
    merekCocok: ['Toyota', 'Mitsubishi', 'Daihatsu', 'Suzuki', 'Honda', 'Hyundai', 'Wuling', 'BYD', 'Nissan'],
    contohMobil: ['Avanza', 'Veloz', 'Innova Zenix', 'Xpander', 'Stargazer', 'Ertiga', 'BYD M6'],
    fiturUtama: [
      'Pola presisi per tipe mobil dengan kantong spion pas',
      'Double-stitched seam anti rembes pada sambungan atap',
      'Karet elastis keliling bumper bawah agar tidak mudah terbang',
    ],
    pilihanWarna: [COLOR_PALETTE[0]],
    gambar: '/src/assets/images/cover_taslan_mpv_1797215737818.jpg',
    deskripsi:
      'Dirancang khusus untuk bodi MPV di iklim tropis Indonesia. Tersedia dalam 3 pilihan bahan baku: Polyester Standar (luar silver, dalam hitam), Polyester Premium (luar silver, dalam putih), dan Taslan (hitam luar-dalam dengan 2 list merah).',
  },
  {
    id: 'polyester-hatch-daily',
    slug: 'polyester-hatch-daily',
    nama: 'Nuscart Daily Hatchback & City Car',
    subjudul: 'Praktis harian untuk hatchback & city car listrik',
    kategoriBodi: 'Hatchback',
    bahan: 'Polyester Standar',
    hargaDasar: 235000,
    hargaPolyesterStandar: 235000,
    hargaPolyesterPremium: 285000,
    hargaTaslan: 365000,
    hargaPolyester: 235000,
    ratingAntiAir: '2.000 mm',
    ratingUV: 'UPF 45+',
    labelStok: 'Siap Kirim',
    featured: true,
    popularitas: 95,
    merekCocok: ['Honda', 'Toyota', 'Suzuki', 'Daihatsu', 'Wuling', 'BYD', 'Mazda'],
    contohMobil: ['Brio', 'Agya', 'Ayla', 'Baleno', 'Air EV', 'BinguoEV', 'BYD Dolphin'],
    fiturUtama: [
      'Mudah dipasang & dilepas dalam 1 menit oleh 1 orang',
      'Melindungi dari debu, embun pagi, hujan, serta kotoran burung',
      'Jahitan mengikuti lekuk hatchback agar rapi tidak menggelembung',
    ],
    pilihanWarna: [COLOR_PALETTE[0]],
    gambar: '/src/assets/images/cover_polyester_hatch_1797215736775.jpg',
    deskripsi:
      'Pilihan praktis bagi pengguna city car dan hatchback. Tersedia lengkap dalam 3 varian bahan: Polyester Standar, Polyester Premium, dan Taslan 2 list merah siap kirim.',
  },
  {
    id: 'taslan-suv-armour',
    slug: 'taslan-suv-armour',
    nama: 'Nuscart Armour SUV Series',
    subjudul: 'Proteksi penuh untuk SUV tinggi & crossover',
    kategoriBodi: 'SUV',
    bahan: 'Taslan',
    hargaDasar: 325000,
    hargaPolyesterStandar: 325000,
    hargaPolyesterPremium: 385000,
    hargaTaslan: 495000,
    hargaPolyester: 325000,
    ratingAntiAir: '4.500 mm',
    ratingUV: 'UPF 50+',
    labelStok: 'Siap Kirim',
    featured: true,
    popularitas: 97,
    merekCocok: ['Toyota', 'Mitsubishi', 'Honda', 'Hyundai', 'Suzuki', 'Wuling', 'BYD', 'Mazda', 'Nissan'],
    contohMobil: ['Fortuner', 'Pajero Sport', 'CR-V', 'HR-V', 'Creta', 'Almaz', 'BYD Atto 3', 'CX-5'],
    fiturUtama: [
      'Ukuran pas untuk bodi SUV tinggi termasuk ruang fender & roof rail',
      'Melindungi cat hingga sisi bawah bumper dan area ban dari sinar UV',
      'Tersedia 3 varian bahan baku untuk indoor hingga outdoor penuh',
    ],
    pilihanWarna: [COLOR_PALETTE[0]],
    gambar: '/src/assets/images/cover_taslan_suv_1797215738488.jpg',
    deskripsi:
      'Seri tangguh untuk SUV dan crossover dengan pilihan bahan Polyester Standar (luar silver dalam hitam), Polyester Premium (luar silver dalam putih), serta Taslan (hitam 2 list merah).',
  },
  {
    id: 'sedan-executive-tailored',
    slug: 'sedan-executive-tailored',
    nama: 'Nuscart Executive Sedan Series',
    subjudul: 'Potongan aerodinamis presisi anti-baret untuk sedan',
    kategoriBodi: 'Sedan',
    bahan: 'Polyester Premium',
    hargaDasar: 295000,
    hargaPolyesterStandar: 295000,
    hargaPolyesterPremium: 345000,
    hargaTaslan: 455000,
    hargaPolyester: 295000,
    ratingAntiAir: '3.800 mm',
    ratingUV: 'UPF 50+',
    labelStok: 'Siap Kirim',
    featured: true,
    popularitas: 91,
    merekCocok: ['Honda', 'Toyota', 'BYD', 'Mazda', 'Hyundai', 'Nissan'],
    contohMobil: ['Civic', 'Camry', 'Vios', 'Accord', 'BYD Seal', 'Mazda3 Sedan', 'Ioniq 6'],
    fiturUtama: [
      'Pola kap mesin panjang & bagasi melandai sesuai lekuk sedan',
      'Sirkulasi kain baik mencegah kelembapan di ruang mesin',
      'Aman untuk cat gelap (hitam/navy) dan cat metalik',
    ],
    pilihanWarna: [COLOR_PALETTE[0]],
    gambar: '/src/assets/images/cover_sedan_premium_1797215738315.jpg',
    deskripsi:
      'Dibuat mengikuti proporsi khas sedan modern dan sedan listrik. Melindungi bodi dari getah pohon, debu jalanan, hujan, dan terik matahari dengan 3 pilihan varian bahan.',
  },
  {
    id: 'silver-uv-crossover',
    slug: 'silver-uv-crossover',
    nama: 'Nuscart Compact Crossover Series',
    subjudul: 'Perlindungan panas & debu untuk crossover harian',
    kategoriBodi: 'SUV',
    bahan: 'Polyester Premium',
    hargaDasar: 295000,
    hargaPolyesterStandar: 295000,
    hargaPolyesterPremium: 350000,
    hargaTaslan: 465000,
    hargaPolyester: 295000,
    ratingAntiAir: '2.400 mm',
    ratingUV: 'UPF 50+',
    labelStok: 'Siap Kirim',
    featured: true,
    popularitas: 90,
    merekCocok: ['Honda', 'Toyota', 'Hyundai', 'Daihatsu', 'Suzuki', 'Wuling', 'Mazda'],
    contohMobil: ['HR-V', 'Yaris Cross', 'Raize', 'Rocky', 'XL7', 'Alvez', 'CX-3'],
    fiturUtama: [
      'Lapisan reflektif UV membantu menjaga suhu kabin tetap adem',
      'Pola rapi menutup seluruh bodi SUV kompak & crossover',
      'Tersedia siap kirim dalam Polyester Standar, Premium, dan Taslan',
    ],
    pilihanWarna: [COLOR_PALETTE[0]],
    gambar: '/src/assets/images/cover_outdoor_silver_1797215737558.jpg',
    deskripsi:
      'Ideal bagi pemilik SUV kompak dan crossover harian. Pilih bahan sesuai lokasi parkir: indoor, kanopi semi-outdoor, atau outdoor penuh.',
  },
  {
    id: 'taslan-pro-garage',
    slug: 'taslan-pro-garage',
    nama: 'Nuscart Big MPV & Premium Series',
    subjudul: 'Ukuran besar presisi (Alphard, Palisade, MPV Premium)',
    kategoriBodi: 'MPV',
    bahan: 'Taslan',
    hargaDasar: 365000,
    hargaPolyesterStandar: 365000,
    hargaPolyesterPremium: 425000,
    hargaTaslan: 545000,
    hargaPolyester: 365000,
    ratingAntiAir: '4.500 mm',
    ratingUV: 'UPF 50+',
    labelStok: 'Siap Kirim',
    featured: true,
    popularitas: 93,
    merekCocok: ['Toyota', 'Hyundai', 'Nissan', 'BYD', 'Wuling', 'Mitsubishi'],
    contohMobil: ['Alphard', 'Vellfire', 'Innova Zenix', 'Palisade', 'Serena', 'Cortez'],
    fiturUtama: [
      'Pola khusus bodi besar dengan potongan ekstra rapi di kaca depan & spion',
      'Jahitan penguat keliling untuk daya tahan pemakaian jangka panjang',
      'Siap kirim untuk 3 pilihan bahan baku standar Nuscart',
    ],
    pilihanWarna: [COLOR_PALETTE[0]],
    gambar: '/src/assets/images/hero_nuscart_garage_1797215739659.jpg',
    deskripsi:
      'Seri flagship PT Nusacart Asri Niaga untuk MPV dan SUV berukuran besar. Dipotong sesuai dimensi pabrikan tiap model agar jatuh kain selalu rapi.',
  },
  {
    id: 'polyester-mpv-hemat',
    slug: 'polyester-mpv-hemat',
    nama: 'Nuscart Smart MPV Series',
    subjudul: 'Solusi siap kirim untuk Avanza, Xenia, Calya, & Sigra',
    kategoriBodi: 'MPV',
    bahan: 'Polyester Standar',
    hargaDasar: 265000,
    hargaPolyesterStandar: 265000,
    hargaPolyesterPremium: 315000,
    hargaTaslan: 415000,
    hargaPolyester: 265000,
    ratingAntiAir: '1.800 mm',
    ratingUV: 'UPF 40+',
    labelStok: 'Siap Kirim',
    featured: true,
    popularitas: 88,
    merekCocok: ['Toyota', 'Daihatsu', 'Suzuki', 'Honda', 'Mitsubishi', 'Wuling'],
    contohMobil: ['Avanza', 'Xenia', 'Calya', 'Sigra', 'Mobilio', 'Confero'],
    fiturUtama: [
      'Stok siap kirim dengan pilihan ukuran lengkap berbagai MPV 7-penumpang',
      'Melindungi bodi dari debu garasi, cakaran kucing, dan cipratan air',
      'Harga langsung dari produsen dengan 3 tingkat perlindungan bahan',
    ],
    pilihanWarna: [COLOR_PALETTE[0]],
    gambar: '/src/assets/images/cover_taslan_mpv_1797215737818.jpg',
    deskripsi:
      'Cover fungsional untuk MPV 7-penumpang harian. Tersedia dari varian ekonomis Polyester Standar hingga Taslan tahan hujan deras.',
  },
  {
    id: 'taslan-ev-series',
    slug: 'taslan-ev-series',
    nama: 'Nuscart EV Guard Series',
    subjudul: 'Fit presisi khusus mobil listrik populer di Indonesia',
    kategoriBodi: 'Hatchback',
    bahan: 'Taslan',
    hargaDasar: 275000,
    hargaPolyesterStandar: 275000,
    hargaPolyesterPremium: 325000,
    hargaTaslan: 425000,
    hargaPolyester: 275000,
    ratingAntiAir: '4.200 mm',
    ratingUV: 'UPF 50+',
    labelStok: 'Siap Kirim',
    featured: true,
    popularitas: 92,
    merekCocok: ['BYD', 'Wuling', 'Hyundai'],
    contohMobil: ['BYD Dolphin', 'BYD Atto 3', 'Wuling Air EV', 'BinguoEV', 'Cloud EV', 'Ioniq 5'],
    fiturUtama: [
      'Membantu menjaga suhu bodi & interior tetap stabil saat parkir luar',
      'Pola presisi mengikuti desain modern mobil listrik',
      'Tersedia 3 varian bahan siap kirim: Standar, Premium, dan Taslan',
    ],
    pilihanWarna: [COLOR_PALETTE[0]],
    gambar: '/src/assets/images/cover_outdoor_silver_1797215737558.jpg',
    deskripsi:
      'Dikembangkan khusus untuk mobil listrik populer di Indonesia (Wuling, BYD, Hyundai Ioniq). Tersedia dengan pilihan warna baku per bahan.',
  },
  {
    id: 'taslan-niaga-pickup',
    slug: 'taslan-niaga-pickup',
    nama: 'Nuscart Niaga & Double Cabin Series',
    subjudul: 'Tahan cuaca kerja untuk Hilux, Triton, Carry, & Gran Max',
    kategoriBodi: 'Niaga',
    bahan: 'Taslan',
    hargaDasar: 335000,
    hargaPolyesterStandar: 335000,
    hargaPolyesterPremium: 390000,
    hargaTaslan: 485000,
    hargaPolyester: 335000,
    ratingAntiAir: '4.500 mm',
    ratingUV: 'UPF 50+',
    labelStok: 'Siap Kirim',
    featured: false,
    popularitas: 84,
    merekCocok: ['Toyota', 'Mitsubishi', 'Suzuki', 'Daihatsu'],
    contohMobil: ['Hilux Double Cabin', 'Triton', 'Carry Pick Up', 'Gran Max Pick Up', 'L300'],
    fiturUtama: [
      'Cocok untuk perlindungan kendaraan proyek maupun operasional harian',
      'Jahitan penguat rangkap di area sudut bak dan spion besar',
      'Tersedia 3 pilihan bahan siap kirim sesuai kebutuhan parkir',
    ],
    pilihanWarna: [COLOR_PALETTE[0]],
    gambar: '/src/assets/images/cover_taslan_suv_1797215738488.jpg',
    deskripsi:
      'Solusi proteksi armada niaga dan double cabin milik perusahaan maupun pribadi. Melindungi cat dan area bak dari air hujan dan panas matahari.',
  },
  {
    id: 'polyester-sedan-indoor',
    slug: 'polyester-sedan-indoor',
    nama: 'Nuscart Classic Sedan Series',
    subjudul: 'Perlindungan halus untuk koleksi sedan harian & garasi',
    kategoriBodi: 'Sedan',
    bahan: 'Polyester Standar',
    hargaDasar: 275000,
    hargaPolyesterStandar: 275000,
    hargaPolyesterPremium: 325000,
    hargaTaslan: 435000,
    hargaPolyester: 275000,
    ratingAntiAir: '2.000 mm',
    ratingUV: 'UPF 40+',
    labelStok: 'Siap Kirim',
    featured: false,
    popularitas: 85,
    merekCocok: ['Honda', 'Toyota', 'Mazda', 'BYD', 'Nissan'],
    contohMobil: ['Civic', 'Vios', 'Camry', 'Mazda3', 'BYD Seal'],
    fiturUtama: [
      'Mengurangi penumpukan debu di garasi dan carport',
      'Pas di lekukan spion & bumper rendah sedan',
      'Tersedia pilihan Polyester Standar, Premium, dan Taslan',
    ],
    pilihanWarna: [COLOR_PALETTE[0]],
    gambar: '/src/assets/images/cover_sedan_premium_1797215738315.jpg',
    deskripsi:
      'Ideal untuk sedan kesayangan yang diparkir di carport, garasi rumah, maupun area terbuka dengan opsi 3 tingkat perlindungan kain.',
  },
  {
    id: 'polyester-suv-carport',
    slug: 'polyester-suv-carport',
    nama: 'Nuscart Daily SUV & Carport Series',
    subjudul: 'Cover SUV presisi untuk debu, UV, embun & hujan',
    kategoriBodi: 'SUV',
    bahan: 'Polyester Premium',
    hargaDasar: 315000,
    hargaPolyesterStandar: 315000,
    hargaPolyesterPremium: 365000,
    hargaTaslan: 485000,
    hargaPolyester: 315000,
    ratingAntiAir: '2.200 mm',
    ratingUV: 'UPF 45+',
    labelStok: 'Siap Kirim',
    featured: false,
    popularitas: 86,
    merekCocok: ['Toyota', 'Honda', 'Mitsubishi', 'Hyundai', 'Suzuki', 'Daihatsu'],
    contohMobil: ['Rush', 'Terios', 'BR-V', 'WR-V', 'Xforce', 'XL7', 'Grand Vitara'],
    fiturUtama: [
      'Mudah dipasang pada SUV bertubuh tinggi tanpa ribet',
      'Menghalau sinar matahari miring yang masuk ke carport',
      'Tersedia lengkap 3 pilihan bahan baku siap kirim',
    ],
    pilihanWarna: [COLOR_PALETTE[0]],
    gambar: '/src/assets/images/cover_outdoor_silver_1797215737558.jpg',
    deskripsi:
      'Keseimbangan ukuran SUV yang lega dengan bobot praktis untuk pemakaian rutin di rumah maupun luar ruangan.',
  },
  {
    id: 'polyester-niaga-compact',
    slug: 'polyester-niaga-compact',
    nama: 'Nuscart Blind Van & Armada Series',
    subjudul: 'Pelindung armada usaha Gran Max, Luxio, & Carry harian',
    kategoriBodi: 'Niaga',
    bahan: 'Polyester Standar',
    hargaDasar: 305000,
    hargaPolyesterStandar: 305000,
    hargaPolyesterPremium: 355000,
    hargaTaslan: 465000,
    hargaPolyester: 305000,
    ratingAntiAir: '2.000 mm',
    ratingUV: 'UPF 40+',
    labelStok: 'Siap Kirim',
    featured: false,
    popularitas: 80,
    merekCocok: ['Daihatsu', 'Suzuki', 'Mitsubishi', 'Wuling'],
    contohMobil: ['Gran Max Blind Van', 'Luxio', 'Carry Box', 'Formo'],
    fiturUtama: [
      'Mendukung pemesanan satuan maupun pengadaan armada perusahaan',
      'Melindungi stiker branding mobil niaga dari panas matahari',
      'Pola bodi mengotak presisi dengan karet pengencang bawah',
    ],
    pilihanWarna: [COLOR_PALETTE[0]],
    gambar: '/src/assets/images/cover_polyester_hatch_1797215736775.jpg',
    deskripsi:
      'Direkomendasikan untuk kendaraan operasional toko atau UMKM yang ingin menjaga cat dan branding bodi mobil tetap awet.',
  },
];

export const STUDIO_COVER_GALLERY = [
  {
    label: 'Tampak Samping Cover Taslan MPV',
    url: '/src/assets/images/cover_taslan_mpv_1797215737818.jpg',
  },
  {
    label: 'Detail Bahan Polyester Ringan',
    url: '/src/assets/images/cover_polyester_hatch_1797215736775.jpg',
  },
  {
    label: 'Proteksi Outdoor SUV & Crossover',
    url: '/src/assets/images/cover_taslan_suv_1797215738488.jpg',
  },
  {
    label: 'Potongan Aerodinamis Sedan',
    url: '/src/assets/images/cover_sedan_premium_1797215738315.jpg',
  },
  {
    label: 'Lapisan Silver Reflektif Sinar UV',
    url: '/src/assets/images/cover_outdoor_silver_1797215737558.jpg',
  },
  {
    label: 'Tampilan Garasi Dual-Tone Presisi',
    url: '/src/assets/images/hero_nuscart_garage_1797215739659.jpg',
  },
];

export function getProductGalleryImages(product: Product): string[] {
  const custom = (product.galeriGambar ?? []).filter(
    (url) => typeof url === 'string' && url.trim().length > 0 && url !== product.gambar
  );
  const fallbackPool = STUDIO_COVER_GALLERY.map((item) => item.url).filter(
    (url) => url !== product.gambar && !custom.includes(url)
  );
  return [...custom, ...fallbackPool].slice(0, 5);
}

export function findProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug || p.id === slug);
}

export const DEFAULT_CATEGORY_ITEMS: CategoryItem[] = [
  ...CAR_BRANDS.map((brand, idx) => ({
    id: `brand-${brand.id}`,
    kind: 'brand' as const,
    name: brand.name,
    code: brand.monogram,
    subtitle: brand.country,
    examples: brand.popularModels.join(', '),
    accentColor: brand.accentColor,
    secondaryColor: brand.secondaryColor,
    iconType: 'preset' as const,
    iconPreset: 'emblem',
    iconUrl: '',
    sortOrder: idx + 1,
    isDeleted: false,
  })),
  ...BODY_TYPES.map((body, idx) => ({
    id: `body-${body.id.toLowerCase()}`,
    kind: 'body' as const,
    name: body.label,
    code: body.id,
    subtitle: body.subtitle,
    examples: body.examples,
    accentColor: '#1D4ED8',
    secondaryColor: '#0F172A',
    iconType: 'preset' as const,
    iconPreset: body.id.toLowerCase(),
    iconUrl: '',
    sortOrder: idx + 1,
    isDeleted: false,
  })),
];

export const DEFAULT_CATEGORY_IDS = new Set(DEFAULT_CATEGORY_ITEMS.map((c) => c.id));

export function categoryToBrand(item: CategoryItem): CarBrandCategory {
  return {
    id: item.id,
    name: item.name,
    country: item.subtitle || 'Global',
    accentColor: item.accentColor || '#1D4ED8',
    secondaryColor: item.secondaryColor || '#1E3A8A',
    monogram: (item.code || item.name.slice(0, 3)).toUpperCase(),
    popularModels: item.examples
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    iconType: item.iconType,
    iconPreset: item.iconPreset,
    iconUrl: item.iconUrl,
    sortOrder: item.sortOrder,
  };
}

export function categoryToBodyType(item: CategoryItem): BodyTypeCategory {
  return {
    id: item.code || item.name,
    docId: item.id,
    label: item.name,
    subtitle: item.subtitle,
    examples: item.examples,
    accentColor: item.accentColor || '#1D4ED8',
    secondaryColor: item.secondaryColor || '#0F172A',
    iconType: item.iconType,
    iconPreset: item.iconPreset,
    iconUrl: item.iconUrl,
    sortOrder: item.sortOrder,
  };
}

export function mergeCategoryItems(cloudCategories: CategoryItem[]): CategoryItem[] {
  const byId = new Map<string, CategoryItem>();
  for (const seed of DEFAULT_CATEGORY_ITEMS) {
    byId.set(seed.id, seed);
  }
  for (const cloud of cloudCategories) {
    byId.set(cloud.id, cloud);
  }
  return Array.from(byId.values())
    .filter((item) => !item.isDeleted)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}
