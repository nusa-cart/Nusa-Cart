export type MaterialType = 'Polyester Standar' | 'Polyester Premium' | 'Taslan';

export type BodyType = string;

export type CategoryKind = 'brand' | 'body';
export type CategoryIconType = 'preset' | 'custom';

export type OrderStatus =
  | 'Menunggu Pembayaran'
  | 'Menunggu Verifikasi'
  | 'Sedang Diproses'
  | 'Dikirim'
  | 'Selesai'
  | 'Bukti Ditolak'
  | 'Kedaluwarsa'
  | 'Menunggu Konfirmasi'
  | 'Sedang Dikemas'
  | 'Quality Control';

export type CourierCode = 'J&T' | 'JNE';
export type PaymentMethod = 'unselected' | 'qris' | 'bank';

export type ShippingZoneId =
  | 'jabodetabek'
  | 'jawa-barat'
  | 'jawa-tengah'
  | 'jawa-timur'
  | 'sumatera'
  | 'bali-nusa'
  | 'kalimantan'
  | 'sulawesi'
  | 'maluku-papua';

export interface ShippingRateZone {
  id: ShippingZoneId;
  label: string;
  description: string;
  jntPerKg: number;
  jnePerKg: number;
  jntEta: string;
  jneEta: string;
}

export type HeaderLogoMode = 'text' | 'image' | 'both';

export type ArticleCategory =
  | 'Panduan Cover'
  | 'Perawatan Mobil'
  | 'Perbandingan Bahan'
  | 'Tips Berkendara';

export type ArticleStatus = 'Draft' | 'Terbit';

export interface ColorOption {
  id: string;
  label: string;
  hexPrimary: string;
  hexSecondary?: string;
}

export interface Product {
  id: string;
  slug: string;
  nama: string;
  subjudul: string;
  kategoriBodi: BodyType;
  bahan: MaterialType;
  hargaDasar: number;
  hargaPolyesterStandar?: number;
  hargaPolyesterPremium?: number;
  hargaTaslan?: number;
  hargaCoretPolyesterStandar?: number;
  hargaCoretPolyesterPremium?: number;
  hargaCoretTaslan?: number;
  hargaPolyester?: number;
  ratingAntiAir: string;
  ratingUV: string;
  labelStok: string;
  featured: boolean;
  popularitas: number;
  merekCocok: string[];
  contohMobil: string[];
  fiturUtama: string[];
  pilihanWarna: ColorOption[];
  gambar: string;
  galeriGambar?: string[];
  kodeSeri?: string;
  deskripsi: string;
}

export interface SiteSettings {
  brandName: string;
  companyName: string;
  domain: string;
  tagline: string;
  faviconUrl: string;
  headerLogoUrl: string;
  headerLogoMode: HeaderLogoMode;
  footerLogoUrl: string;
  footerDescription: string;
  homeTitle: string;
  homeMetaDescription: string;
  catalogTitle: string;
  catalogMetaDescription: string;
  articlesTitle: string;
  articlesMetaDescription: string;
  ogImageUrl: string;
  keywords: string;
  whatsappDisplay: string;
  whatsappIntl: string;
  email: string;
  address: string;
  hours: string;
  qrisImageUrl: string;
  qrisMerchantName: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  bankName2: string;
  bankAccountNumber2: string;
  bankAccountHolder2: string;
  paymentInstructionsNote: string;
  shippingOrigin: string;
  weightPolyesterStandar: number;
  weightPolyesterPremium: number;
  weightTaslan: number;
  shippingRates: ShippingRateZone[];
}

export interface SeoArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: ArticleCategory;
  coverImage: string;
  author: string;
  readMinutes: number;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  status: ArticleStatus;
  publishedAt: string;
}

export interface CategoryItem {
  id: string;
  kind: CategoryKind;
  name: string;
  code: string;
  subtitle: string;
  examples: string;
  accentColor: string;
  secondaryColor: string;
  iconType: CategoryIconType;
  iconPreset: string;
  iconUrl: string;
  sortOrder: number;
  isDeleted: boolean;
}

export interface CarBrandCategory {
  id: string;
  name: string;
  country: string;
  accentColor: string;
  secondaryColor: string;
  monogram: string;
  popularModels: string[];
  iconType?: CategoryIconType;
  iconPreset?: string;
  iconUrl?: string;
  sortOrder?: number;
}

export interface BodyTypeCategory {
  id: BodyType;
  docId?: string;
  label: string;
  subtitle: string;
  examples: string;
  accentColor?: string;
  secondaryColor?: string;
  iconType?: CategoryIconType;
  iconPreset?: string;
  iconUrl?: string;
  sortOrder?: number;
}

export interface AddOnOption {
  id: string;
  label: string;
  description: string;
  price: number;
}

export interface MaterialVariantSpec {
  id: MaterialType;
  label: string;
  colorLabel: string;
  waColorLabel: string;
  outerHex: string;
  innerHex: string;
  hasRedStripes: boolean;
  shortDesc: string;
  parkingRec: string;
}

export interface MaterialComparisonRow {
  aspect: string;
  polyesterStandar: string;
  polyesterPremium: string;
  taslan: string;
}

export interface CartItem {
  key: string;
  productId: string;
  productSlug: string;
  productName: string;
  kodeSeri?: string;
  image: string;
  carBrand: string;
  carModel: string;
  carYear: string;
  material: MaterialType;
  colorLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  productName: string;
  kodeSeri?: string;
  image: string;
  carBrand: string;
  carModel: string;
  carYear: string;
  material: MaterialType;
  colorLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface PreOrderInput {
  productId: string;
  productName: string;
  carBrand: string;
  carModel: string;
  carYear: string;
  material: MaterialType;
  color: string;
  addOns: string[];
  quantity: number;
  totalPrice: number;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  notes: string;
  items?: OrderItemSnapshot[];
  subtotal?: number;
  shippingProvince?: string;
  shippingCity?: string;
  shippingDistrict?: string;
  shippingPostalCode?: string;
  shippingZone?: string;
  shippingCourier?: CourierCode;
  shippingWeightKg?: number;
  shippingCost?: number;
  paymentMethod?: PaymentMethod;
  paymentProofUrl?: string;
  paymentProofName?: string;
  paymentSubmittedAt?: string;
  paymentDeadlineIso?: string;
  trackingNumber?: string;
  rejectionReason?: string;
  accessToken?: string;
}

export interface PreOrderRecord extends PreOrderInput {
  id: string;
  orderCode: string;
  userId: string;
  status: OrderStatus;
  createdAtIso: string;
  updatedAtIso: string;
  source: 'cloud' | 'local';
}
