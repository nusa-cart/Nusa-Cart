import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { DEFAULT_SITE_SETTINGS } from '../data/articlesSeed';
import {
  COLOR_PALETTE,
  COMPANY_INFO,
  DEFAULT_CATEGORY_IDS,
  PRODUCTS,
  normalizeMaterial,
} from '../data/catalog';
import { mergeShippingZones } from '../data/shipping';
import {
  ArticleCategory,
  ArticleStatus,
  CategoryIconType,
  CategoryItem,
  CategoryKind,
  CourierCode,
  HeaderLogoMode,
  MaterialType,
  OrderItemSnapshot,
  OrderStatus,
  PaymentMethod,
  PreOrderInput,
  PreOrderRecord,
  Product,
  SeoArticle,
  SiteSettings,
} from '../types/nuscart';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

export function subscribeAuth(
  callback: (user: User | null, authReady: boolean) => void
) {
  return onAuthStateChanged(auth, (user) => {
    callback(user, true);
  });
}

export function getGoogleAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const hostname =
    typeof window !== 'undefined' && window.location?.hostname
      ? window.location.hostname
      : 'domain ini';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `Domain "${hostname}" belum diizinkan di Firebase Authentication. Tambahkan domain ini di Firebase Console → Authentication → Settings → Authorized domains.`;
    case 'auth/popup-blocked':
      return 'Popup login Google diblokir oleh browser. Izinkan popup untuk situs ini atau buka halaman ini langsung di tab browser baru.';
    case 'auth/popup-closed-by-user':
      return 'Jendela login Google ditutup sebelum proses selesai. Silakan coba lagi dan selesaikan pemilihan akun.';
    case 'auth/cancelled-popup-request':
      return 'Permintaan login sebelumnya dibatalkan karena tombol diklik lebih dari sekali. Silakan klik tombol login satu kali.';
    case 'auth/operation-not-allowed':
      return 'Metode login Google belum diaktifkan di Firebase Console (Authentication → Sign-in method → Google).';
    case 'auth/network-request-failed':
      return 'Koneksi ke layanan login Google gagal. Periksa koneksi internet, ad-blocker, atau VPN Anda lalu coba lagi.';
    case 'auth/web-storage-unsupported':
      return 'Browser memblokir penyimpanan sesi (cookie/storage) yang dibutuhkan untuk login Google. Pastikan cookie pihak ketiga atau penyimpanan browser diaktifkan.';
    case 'auth/user-disabled':
      return 'Akun Google ini dinonaktifkan pada sistem autentikasi.';
    case 'auth/internal-error':
      return 'Terjadi kendala internal pada layanan autentikasi Google. Pastikan domain sudah terdaftar di Authorized domains dan coba lagi.';
    default:
      return code
        ? `Login Google gagal diproses (${code}). Silakan coba lagi.`
        : 'Login Google dibatalkan atau gagal diproses. Silakan coba lagi.';
  }
}

export async function signInWithGoogle(): Promise<User> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code || '')
        : 'unknown';
    console.error('Google Sign-In Error:', code, error);
    throw error;
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export function isAdminUser(user: User | null): boolean {
  if (!user || !user.emailVerified) return false;
  return user.email?.toLowerCase() === COMPANY_INFO.email.toLowerCase();
}

const ORDER_CODE_PATTERN = /^NSC-[0-9]{4}-[A-Z0-9]{4,8}$/;
const PHONE_PATTERN = /^[0-9+\-\s]{8,25}$/;
const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const SLUG_PATTERN = /^[a-z0-9-]+$/;

function sanitizeAndValidateOrder(
  input: PreOrderInput,
  orderCode: string,
  userId: string
) {
  const cleanCode = orderCode.trim().toUpperCase();
  if (!ORDER_CODE_PATTERN.test(cleanCode) || cleanCode.length > 32) {
    throw new Error('Format kode pesanan tidak valid.');
  }
  if (!SAFE_ID_PATTERN.test(userId) || userId.length > 128) {
    throw new Error('Identitas akun tidak valid.');
  }
  if (!SAFE_ID_PATTERN.test(input.productId) || input.productId.length > 64) {
    throw new Error('ID produk tidak valid.');
  }
  const cleanPhone = input.customerPhone.trim();
  if (!PHONE_PATTERN.test(cleanPhone) || cleanPhone.length < 8 || cleanPhone.length > 25) {
    throw new Error('Nomor WhatsApp harus berisi 8-25 angka yang valid.');
  }
  const cleanName = input.customerName.trim().slice(0, 100);
  if (cleanName.length < 2) {
    throw new Error('Nama pemesan minimal 2 karakter.');
  }
  const cleanAddress = input.shippingAddress.trim().slice(0, 300);
  if (cleanAddress.length < 5) {
    throw new Error('Alamat pengiriman minimal 5 karakter.');
  }
  const cleanBrand = input.carBrand.trim().slice(0, 50);
  const cleanModel = input.carModel.trim().slice(0, 80);
  const cleanYear = input.carYear.trim().slice(0, 20);
  if (cleanBrand.length < 2 || cleanModel.length < 1 || cleanYear.length < 2) {
    throw new Error('Lengkapi merek, tipe, dan tahun kendaraan.');
  }

  return {
    orderCode: cleanCode,
    userId,
    productId: input.productId,
    productName: input.productName.trim().slice(0, 120),
    carBrand: cleanBrand,
    carModel: cleanModel,
    carYear: cleanYear,
    material: normalizeMaterial(input.material),
    color: input.color.trim().slice(0, 60),
    addOns: [] as string[],
    quantity: Math.max(1, Math.min(20, Math.round(input.quantity))),
    totalPrice: Math.max(100000, Math.min(100000000, Math.round(input.totalPrice))),
    customerName: cleanName,
    customerPhone: cleanPhone,
    shippingAddress: cleanAddress,
    notes: input.notes.trim().slice(0, 300),
    status: 'Menunggu Konfirmasi' as OrderStatus,
  };
}

function mapDocToOrder(id: string, data: Record<string, unknown>): PreOrderRecord {
  const createdTs = data.createdAt as Timestamp | undefined;
  const updatedTs = data.updatedAt as Timestamp | undefined;
  const rawItems = Array.isArray(data.items) ? data.items : undefined;
  const mappedItems: OrderItemSnapshot[] | undefined = rawItems
    ? rawItems
        .filter((it): it is Record<string, unknown> => Boolean(it && typeof it === 'object'))
        .map((it) => ({
          productId: String(it.productId ?? ''),
          productName: String(it.productName ?? ''),
          kodeSeri: String(it.kodeSeri ?? ''),
          image: String(it.image ?? ''),
          carBrand: String(it.carBrand ?? ''),
          carModel: String(it.carModel ?? ''),
          carYear: String(it.carYear ?? ''),
          material: normalizeMaterial(it.material),
          colorLabel: String(it.colorLabel ?? ''),
          unitPrice: Number(it.unitPrice ?? 0),
          quantity: Number(it.quantity ?? 1),
        }))
    : undefined;

  const courierRaw = String(data.shippingCourier ?? '');
  const shippingCourier: CourierCode | undefined =
    courierRaw === 'J&T' || courierRaw === 'JNE' ? courierRaw : undefined;

  const pmRaw = String(data.paymentMethod ?? 'unselected');
  const paymentMethod: PaymentMethod =
    pmRaw === 'qris' || pmRaw === 'bank' ? pmRaw : 'unselected';

  return {
    id,
    orderCode: String(data.orderCode ?? ''),
    userId: String(data.userId ?? ''),
    productId: String(data.productId ?? ''),
    productName: String(data.productName ?? ''),
    carBrand: String(data.carBrand ?? ''),
    carModel: String(data.carModel ?? ''),
    carYear: String(data.carYear ?? ''),
    material: normalizeMaterial(data.material),
    color: String(data.color ?? ''),
    addOns: Array.isArray(data.addOns) ? data.addOns.map(String) : [],
    quantity: Number(data.quantity ?? 1),
    totalPrice: Number(data.totalPrice ?? 0),
    customerName: String(data.customerName ?? ''),
    customerPhone: String(data.customerPhone ?? ''),
    shippingAddress: String(data.shippingAddress ?? ''),
    notes: String(data.notes ?? ''),
    status: (data.status as OrderStatus) ?? 'Menunggu Pembayaran',
    items: mappedItems,
    subtotal: typeof data.subtotal === 'number' ? data.subtotal : undefined,
    shippingProvince:
      typeof data.shippingProvince === 'string' ? data.shippingProvince : undefined,
    shippingCity: typeof data.shippingCity === 'string' ? data.shippingCity : undefined,
    shippingDistrict:
      typeof data.shippingDistrict === 'string' ? data.shippingDistrict : undefined,
    shippingPostalCode:
      typeof data.shippingPostalCode === 'string' ? data.shippingPostalCode : undefined,
    shippingZone: typeof data.shippingZone === 'string' ? data.shippingZone : undefined,
    shippingCourier,
    shippingWeightKg:
      typeof data.shippingWeightKg === 'number' ? data.shippingWeightKg : undefined,
    shippingCost: typeof data.shippingCost === 'number' ? data.shippingCost : undefined,
    paymentMethod,
    paymentProofUrl:
      typeof data.paymentProofUrl === 'string' ? data.paymentProofUrl : '',
    paymentProofName:
      typeof data.paymentProofName === 'string' ? data.paymentProofName : '',
    paymentSubmittedAt:
      typeof data.paymentSubmittedAt === 'string' ? data.paymentSubmittedAt : '',
    paymentDeadlineIso:
      typeof data.paymentDeadlineIso === 'string' ? data.paymentDeadlineIso : '',
    trackingNumber: typeof data.trackingNumber === 'string' ? data.trackingNumber : '',
    rejectionReason:
      typeof data.rejectionReason === 'string' ? data.rejectionReason : '',
    accessToken: typeof data.accessToken === 'string' ? data.accessToken : '',
    createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : new Date().toISOString(),
    updatedAtIso: updatedTs?.toDate ? updatedTs.toDate().toISOString() : new Date().toISOString(),
    source: 'cloud',
  };
}

export async function createCheckoutOrder(params: {
  orderCode: string;
  accessToken: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  shippingProvince: string;
  shippingCity: string;
  shippingDistrict: string;
  shippingPostalCode: string;
  shippingZone: string;
  shippingCourier: CourierCode;
  shippingWeightKg: number;
  shippingCost: number;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  notes: string;
}): Promise<PreOrderRecord> {
  const user = auth.currentUser;
  const isVerifiedSignedIn = Boolean(user && user.emailVerified);
  const userId = isVerifiedSignedIn && user ? user.uid : 'guest';
  const cleanCode = params.orderCode.trim().toUpperCase();
  const cleanToken = params.accessToken.replace(/[^a-zA-Z0-9]/g, '').slice(0, 32);

  if (!ORDER_CODE_PATTERN.test(cleanCode)) {
    throw new Error('Format kode pesanan tidak valid.');
  }
  if (cleanToken.length < 16) {
    throw new Error('Token akses pesanan tidak valid.');
  }
  if (params.items.length === 0) {
    throw new Error('Keranjang belanja kosong.');
  }

  const cleanPhone = params.customerPhone.trim();
  if (!PHONE_PATTERN.test(cleanPhone) || cleanPhone.length < 8 || cleanPhone.length > 25) {
    throw new Error('Nomor HP/WhatsApp harus berisi 8-25 angka yang valid.');
  }
  const cleanName = params.customerName.trim().slice(0, 100);
  if (cleanName.length < 2) {
    throw new Error('Nama penerima minimal 2 karakter.');
  }
  const cleanAddress = params.shippingAddress.trim().slice(0, 300);
  if (cleanAddress.length < 5) {
    throw new Error('Alamat pengiriman lengkap minimal 5 karakter.');
  }

  const sanitizedItems: OrderItemSnapshot[] = params.items.slice(0, 20).map((it) => ({
    productId: it.productId.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'produk',
    productName: it.productName.trim().slice(0, 120),
    kodeSeri: (it.kodeSeri ?? '').trim().slice(0, 40),
    image: (it.image.startsWith('data:') ? '' : it.image).trim().slice(0, 400),
    carBrand: it.carBrand.trim().slice(0, 50),
    carModel: it.carModel.trim().slice(0, 80),
    carYear: it.carYear.trim().slice(0, 20),
    material: normalizeMaterial(it.material),
    colorLabel: it.colorLabel.trim().slice(0, 60),
    unitPrice: Math.max(50000, Math.min(20000000, Math.round(it.unitPrice))),
    quantity: Math.max(1, Math.min(20, Math.round(it.quantity))),
  }));

  const first = sanitizedItems[0];
  const totalQty = Math.max(
    1,
    Math.min(50, sanitizedItems.reduce((sum, it) => sum + it.quantity, 0))
  );
  const subtotal = Math.max(0, Math.min(150000000, Math.round(params.subtotal)));
  const shippingCost = Math.max(0, Math.min(10000000, Math.round(params.shippingCost)));
  const totalPrice = Math.max(50000, Math.min(150000000, subtotal + shippingCost));
  const shippingWeightKg = Math.max(
    0.5,
    Math.min(200, Math.round(params.shippingWeightKg * 10) / 10)
  );
  const paymentDeadlineIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  const docId = `${cleanCode}_${cleanToken}`;
  const path = 'orders';

  const payload = {
    orderCode: cleanCode,
    userId,
    productId: first.productId,
    productName:
      sanitizedItems.length > 1
        ? `${first.productName} (+${sanitizedItems.length - 1} produk lainnya)`.slice(0, 120)
        : first.productName,
    carBrand: first.carBrand,
    carModel: first.carModel,
    carYear: first.carYear,
    material: first.material,
    color: first.colorLabel,
    addOns: [] as string[],
    quantity: totalQty,
    totalPrice,
    customerName: cleanName,
    customerPhone: cleanPhone,
    shippingAddress: cleanAddress,
    notes: params.notes.trim().slice(0, 300),
    status: 'Menunggu Pembayaran' as OrderStatus,
    items: sanitizedItems,
    subtotal,
    shippingProvince: params.shippingProvince.trim().slice(0, 60),
    shippingCity: params.shippingCity.trim().slice(0, 80),
    shippingDistrict: params.shippingDistrict.trim().slice(0, 80),
    shippingPostalCode: params.shippingPostalCode.trim().slice(0, 12),
    shippingZone: params.shippingZone.trim().slice(0, 60),
    shippingCourier: params.shippingCourier === 'JNE' ? ('JNE' as const) : ('J&T' as const),
    shippingWeightKg,
    shippingCost,
    paymentMethod: 'unselected' as PaymentMethod,
    paymentProofUrl: '',
    paymentProofName: '',
    paymentSubmittedAt: '',
    paymentDeadlineIso,
    trackingNumber: '',
    rejectionReason: '',
    accessToken: cleanToken,
  };

  try {
    await setDoc(doc(db, path, docId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const nowIso = new Date().toISOString();
    return {
      ...payload,
      id: docId,
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
      source: 'cloud',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${path}/${docId}`);
  }
}

export async function saveOrderToFirestore(
  input: PreOrderInput,
  orderCode: string
): Promise<PreOrderRecord> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Silakan masuk dengan Google untuk menyimpan pesanan ke cloud.');
  }
  const validated = sanitizeAndValidateOrder(input, orderCode, user.uid);
  const docId = `${validated.orderCode}_${Date.now()}`;
  const path = 'orders';

  try {
    await setDoc(doc(db, path, docId), {
      ...validated,
      status: 'Menunggu Pembayaran',
      paymentMethod: 'unselected',
      paymentProofUrl: '',
      paymentProofName: '',
      paymentSubmittedAt: '',
      paymentDeadlineIso: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      trackingNumber: '',
      rejectionReason: '',
      accessToken: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const nowIso = new Date().toISOString();
    return {
      ...validated,
      id: docId,
      status: 'Menunggu Pembayaran',
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
      source: 'cloud',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${path}/${docId}`);
  }
}

export async function fetchOrderById(orderId: string): Promise<PreOrderRecord | null> {
  const cleanId = orderId.trim();
  if (!SAFE_ID_PATTERN.test(cleanId)) return null;
  try {
    const snap = await getDoc(doc(db, 'orders', cleanId));
    if (!snap.exists()) return null;
    return mapDocToOrder(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    console.warn('Order lookup skipped:', error);
    return null;
  }
}

export async function updateOrderPaymentMethod(
  orderId: string,
  paymentMethod: 'qris' | 'bank'
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      paymentMethod,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitPaymentProofToFirestore(params: {
  orderId: string;
  paymentMethod: 'qris' | 'bank';
  paymentProofUrl: string;
  paymentProofName: string;
}): Promise<string> {
  const path = `orders/${params.orderId}`;
  const cleanUrl = params.paymentProofUrl.trim().slice(0, 115000);
  if (cleanUrl.length < 10) {
    throw new Error('Gambar bukti transfer tidak valid.');
  }
  const safeName =
    params.paymentProofName
      .trim()
      .replace(/[\r\n\t]/g, ' ')
      .slice(0, 100) || 'bukti-transfer.webp';
  const submittedAt = new Date().toISOString();
  try {
    await updateDoc(doc(db, 'orders', params.orderId), {
      paymentMethod: params.paymentMethod,
      paymentProofUrl: cleanUrl,
      paymentProofName: safeName,
      paymentSubmittedAt: submittedAt,
      rejectionReason: '',
      status: 'Menunggu Verifikasi' as OrderStatus,
      updatedAt: serverTimestamp(),
    });
    return submittedAt;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserOrders(): Promise<PreOrderRecord[]> {
  const user = auth.currentUser;
  if (!user) return [];
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllOrdersForAdmin(): Promise<PreOrderRecord[]> {
  const user = auth.currentUser;
  if (!isAdminUser(user)) return [];
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus,
  options?: {
    notes?: string;
    trackingNumber?: string;
    rejectionReason?: string;
  }
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const payload: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (typeof options?.notes === 'string') {
      payload.notes = options.notes.trim().slice(0, 300);
    }
    if (typeof options?.trackingNumber === 'string') {
      payload.trackingNumber = options.trackingNumber.trim().slice(0, 60);
    }
    if (typeof options?.rejectionReason === 'string') {
      payload.rejectionReason = options.rejectionReason.trim().slice(0, 240);
    }
    await updateDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function mapDocToProduct(id: string, data: Record<string, unknown>): Product {
  const kategoriBodi = String(data.kategoriBodi ?? 'MPV').trim() || 'MPV';
  const bahan: MaterialType = normalizeMaterial(data.bahan);
  const legacyBase = Number(data.hargaDasar ?? 300000);
  const hargaPolyesterStandar = Number(
    data.hargaPolyesterStandar ?? data.hargaPolyester ?? legacyBase
  );
  const hargaPolyesterPremium = Number(
    data.hargaPolyesterPremium ?? hargaPolyesterStandar + 50000
  );
  const hargaTaslan = Number(data.hargaTaslan ?? legacyBase + 120000);
  const hargaDasar = Math.min(
    hargaPolyesterStandar,
    hargaPolyesterPremium,
    hargaTaslan
  );

  const sanitizeCompare = (val: unknown): number => {
    const n = Number(val);
    return Number.isFinite(n) && n > 0 ? Math.min(25000000, Math.round(n)) : 0;
  };

  return {
    id,
    slug: String(data.slug ?? id),
    nama: String(data.nama ?? ''),
    subjudul: String(data.subjudul ?? ''),
    kategoriBodi,
    bahan,
    hargaDasar,
    hargaPolyesterStandar,
    hargaPolyesterPremium,
    hargaTaslan,
    hargaCoretPolyesterStandar: sanitizeCompare(data.hargaCoretPolyesterStandar),
    hargaCoretPolyesterPremium: sanitizeCompare(data.hargaCoretPolyesterPremium),
    hargaCoretTaslan: sanitizeCompare(data.hargaCoretTaslan),
    hargaPolyester: hargaPolyesterStandar,
    ratingAntiAir: String(data.ratingAntiAir ?? '3.500 mm'),
    ratingUV: String(data.ratingUV ?? 'UPF 50+'),
    labelStok: String(data.labelStok ?? 'Siap Kirim'),
    featured: Boolean(data.featured),
    popularitas: Number(data.popularitas ?? 85),
    merekCocok: Array.isArray(data.merekCocok) ? data.merekCocok.map(String) : ['Toyota'],
    contohMobil: Array.isArray(data.contohMobil) ? data.contohMobil.map(String) : ['Avanza'],
    fiturUtama: Array.isArray(data.fiturUtama) ? data.fiturUtama.map(String) : [],
    pilihanWarna: COLOR_PALETTE.slice(0, 3),
    gambar: String(data.gambar ?? '/src/assets/images/cover_taslan_mpv_1797215737818.jpg'),
    galeriGambar: Array.isArray(data.galeriGambar)
      ? data.galeriGambar.map(String).filter(Boolean).slice(0, 5)
      : undefined,
    kodeSeri: String(data.kodeSeri ?? '').trim().slice(0, 40),
    deskripsi: String(data.deskripsi ?? ''),
  };
}

export async function fetchCloudProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(
      collection(db, path),
      where('labelStok', 'in', ['Siap Kirim', 'Stok Terbatas', 'Habis', 'Arsip']),
      limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => mapDocToProduct(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    console.warn('Catalog cloud sync skipped:', error);
    return [];
  }
}

export function subscribeCloudProducts(
  onData: (products: Product[]) => void
): () => void {
  const q = query(
    collection(db, 'products'),
    where('labelStok', 'in', ['Siap Kirim', 'Stok Terbatas', 'Habis', 'Arsip']),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => mapDocToProduct(d.id, d.data() as Record<string, unknown>))
      );
    },
    (error) => {
      console.warn('Product real-time sync paused:', error);
    }
  );
}

export async function saveProductToFirestore(product: Product): Promise<Product> {
  const user = auth.currentUser;
  if (!isAdminUser(user)) {
    throw new Error('Hanya akun admin resmi yang dapat menyimpan perubahan produk.');
  }
  const cleanId = product.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
  const cleanSlug = product.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
  if (!SAFE_ID_PATTERN.test(cleanId) || cleanId.length > 64) {
    throw new Error('ID produk tidak valid.');
  }
  if (!SLUG_PATTERN.test(cleanSlug) || cleanSlug.length < 2 || cleanSlug.length > 80) {
    throw new Error('Slug produk hanya boleh berisi huruf kecil, angka, dan tanda hubung.');
  }
  const cleanName = product.nama.trim().slice(0, 120);
  if (cleanName.length < 2) {
    throw new Error('Nama produk minimal 2 karakter.');
  }
  const cleanBody = (product.kategoriBodi.trim() || 'MPV').slice(0, 40);
  if (cleanBody.length < 2) {
    throw new Error('Kategori tipe bodi minimal 2 karakter.');
  }

  const labelStok =
    product.labelStok === 'Stok Terbatas' ||
    product.labelStok === 'Habis' ||
    product.labelStok === 'Arsip'
      ? product.labelStok
      : 'Siap Kirim';

  const clampPrice = (value: number) =>
    Math.max(50000, Math.min(20000000, Math.round(value)));
  const hargaPolyesterStandar = clampPrice(
    product.hargaPolyesterStandar ?? product.hargaPolyester ?? product.hargaDasar
  );
  const hargaPolyesterPremium = clampPrice(
    product.hargaPolyesterPremium ?? hargaPolyesterStandar + 50000
  );
  const hargaTaslan = clampPrice(product.hargaTaslan ?? product.hargaDasar);
  const hargaDasar = Math.min(
    hargaPolyesterStandar,
    hargaPolyesterPremium,
    hargaTaslan
  );

  const clampComparePrice = (value: unknown) => {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.max(0, Math.min(25000000, Math.round(n)));
  };
  const hargaCoretPolyesterStandar = clampComparePrice(
    product.hargaCoretPolyesterStandar
  );
  const hargaCoretPolyesterPremium = clampComparePrice(
    product.hargaCoretPolyesterPremium
  );
  const hargaCoretTaslan = clampComparePrice(product.hargaCoretTaslan);

  const payload = {
    slug: cleanSlug,
    nama: cleanName,
    subjudul: (product.subjudul.trim() || cleanName).slice(0, 160),
    kategoriBodi: cleanBody,
    bahan: normalizeMaterial(product.bahan),
    hargaDasar,
    hargaPolyesterStandar,
    hargaPolyesterPremium,
    hargaTaslan,
    hargaCoretPolyesterStandar,
    hargaCoretPolyesterPremium,
    hargaCoretTaslan,
    hargaPolyester: hargaPolyesterStandar,
    ratingAntiAir: (product.ratingAntiAir.trim() || '3.500 mm').slice(0, 30),
    ratingUV: (product.ratingUV.trim() || 'UPF 50+').slice(0, 30),
    labelStok,
    featured: Boolean(product.featured),
    popularitas: Math.max(0, Math.min(100, Math.round(product.popularitas))),
    merekCocok: product.merekCocok.slice(0, 20).map((s) => s.trim().slice(0, 50)).filter(Boolean),
    contohMobil: product.contohMobil.slice(0, 20).map((s) => s.trim().slice(0, 60)).filter(Boolean),
    fiturUtama: product.fiturUtama.slice(0, 10).map((s) => s.trim().slice(0, 160)).filter(Boolean),
    gambar: (product.gambar.trim() || '/src/assets/images/cover_taslan_mpv_1797215737818.jpg').slice(0, 80000),
    galeriGambar: (product.galeriGambar ?? [])
      .map((g) => g.trim().slice(0, 58000))
      .filter(Boolean)
      .slice(0, 5),
    kodeSeri: (product.kodeSeri ?? '').trim().slice(0, 40),
    deskripsi: (product.deskripsi.trim() || cleanName).slice(0, 15000),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'products', cleanId), payload);
    return {
      ...product,
      ...payload,
      id: cleanId,
      pilihanWarna: product.pilihanWarna?.length ? product.pilihanWarna : COLOR_PALETTE.slice(0, 3),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${cleanId}`);
  }
}

export async function deleteProductFromFirestore(
  productId: string,
  existingProduct?: Product
): Promise<void> {
  const user = auth.currentUser;
  if (!isAdminUser(user)) {
    throw new Error('Hanya akun admin resmi yang dapat menghapus produk.');
  }
  const isBuiltInSeed = PRODUCTS.some((p) => p.id === productId);
  if (isBuiltInSeed && existingProduct) {
    await saveProductToFirestore({
      ...existingProduct,
      featured: false,
      labelStok: 'Arsip',
    });
    return;
  }
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

/* ---------- Dynamic Categories (/categories/{categoryId}) ---------- */

function mapDocToCategory(id: string, data: Record<string, unknown>): CategoryItem {
  const kind: CategoryKind = data.kind === 'body' ? 'body' : 'brand';
  const iconType: CategoryIconType = data.iconType === 'custom' ? 'custom' : 'preset';
  return {
    id,
    kind,
    name: String(data.name ?? ''),
    code: String(data.code ?? ''),
    subtitle: String(data.subtitle ?? ''),
    examples: String(data.examples ?? ''),
    accentColor: String(data.accentColor ?? '#1D4ED8'),
    secondaryColor: String(data.secondaryColor ?? '#1E3A8A'),
    iconType,
    iconPreset: String(data.iconPreset ?? (kind === 'body' ? 'mpv' : 'emblem')),
    iconUrl: String(data.iconUrl ?? ''),
    sortOrder: Math.max(0, Math.min(999, Number(data.sortOrder ?? 10))),
    isDeleted: Boolean(data.isDeleted),
  };
}

export async function fetchCloudCategories(): Promise<CategoryItem[]> {
  try {
    const q = query(
      collection(db, 'categories'),
      where('isDeleted', 'in', [false, true]),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToCategory(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    console.warn('Category cloud sync skipped:', error);
    return [];
  }
}

export function subscribeCloudCategories(
  onData: (categories: CategoryItem[]) => void
): () => void {
  const q = query(
    collection(db, 'categories'),
    where('isDeleted', 'in', [false, true]),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => mapDocToCategory(d.id, d.data() as Record<string, unknown>)));
    },
    (error) => {
      console.warn('Category real-time sync paused:', error);
    }
  );
}

export async function saveCategoryToFirestore(category: CategoryItem): Promise<CategoryItem> {
  const user = auth.currentUser;
  if (!isAdminUser(user)) {
    throw new Error('Hanya akun admin resmi yang dapat menyimpan kategori.');
  }

  const cleanId = category.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
  if (!SAFE_ID_PATTERN.test(cleanId) || cleanId.length > 80) {
    throw new Error('ID kategori tidak valid.');
  }
  const cleanName = category.name.trim().slice(0, 60);
  if (cleanName.length < 2) {
    throw new Error('Nama kategori minimal 2 karakter.');
  }
  const cleanCode = (category.code.trim() || cleanName.slice(0, 10)).slice(0, 30);

  const payload = {
    kind: category.kind === 'body' ? ('body' as const) : ('brand' as const),
    name: cleanName,
    code: cleanCode,
    subtitle: category.subtitle.trim().slice(0, 100),
    examples: category.examples.trim().slice(0, 300),
    accentColor: (category.accentColor.trim() || '#1D4ED8').slice(0, 20),
    secondaryColor: (category.secondaryColor.trim() || '#1E3A8A').slice(0, 20),
    iconType: category.iconType === 'custom' ? ('custom' as const) : ('preset' as const),
    iconPreset: (category.iconPreset.trim() || 'mpv').slice(0, 30),
    iconUrl: category.iconUrl.trim().slice(0, 60000),
    sortOrder: Math.max(0, Math.min(999, Math.round(category.sortOrder || 10))),
    isDeleted: Boolean(category.isDeleted),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'categories', cleanId), payload);
    const { updatedAt: _ts, ...clean } = payload;
    void _ts;
    return {
      ...clean,
      id: cleanId,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${cleanId}`);
  }
}

export async function deleteCategoryFromFirestore(category: CategoryItem): Promise<void> {
  const user = auth.currentUser;
  if (!isAdminUser(user)) {
    throw new Error('Hanya akun admin resmi yang dapat menghapus kategori.');
  }
  if (DEFAULT_CATEGORY_IDS.has(category.id)) {
    await saveCategoryToFirestore({
      ...category,
      isDeleted: true,
    });
    return;
  }
  try {
    await deleteDoc(doc(db, 'categories', category.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${category.id}`);
  }
}

export async function cascadeCategoryRenameInFirestore(
  kind: CategoryKind,
  oldValue: string,
  newValue: string,
  currentProducts: Product[]
): Promise<number> {
  const user = auth.currentUser;
  if (!isAdminUser(user)) return 0;

  const trimmedOld = oldValue.trim();
  const trimmedNew = newValue.trim();
  if (!trimmedOld || !trimmedNew || trimmedOld === trimmedNew) return 0;

  const affected = currentProducts.filter((p) => {
    if (kind === 'body') {
      return p.kategoriBodi.toLowerCase() === trimmedOld.toLowerCase();
    }
    return p.merekCocok.some((b) => b.toLowerCase() === trimmedOld.toLowerCase());
  });

  if (affected.length === 0) return 0;

  try {
    const batch = writeBatch(db);
    for (const prod of affected) {
      const nextKategoriBodi = kind === 'body' ? trimmedNew : prod.kategoriBodi;
      const nextMerekCocok =
        kind === 'brand'
          ? prod.merekCocok.map((b) =>
              b.toLowerCase() === trimmedOld.toLowerCase() ? trimmedNew : b
            )
          : prod.merekCocok;

      const hargaPolyesterStandar = Math.max(
        50000,
        Math.min(
          20000000,
          Math.round(prod.hargaPolyesterStandar ?? prod.hargaPolyester ?? prod.hargaDasar)
        )
      );
      const hargaPolyesterPremium = Math.max(
        50000,
        Math.min(
          20000000,
          Math.round(prod.hargaPolyesterPremium ?? hargaPolyesterStandar + 50000)
        )
      );
      const hargaTaslan = Math.max(
        50000,
        Math.min(20000000, Math.round(prod.hargaTaslan ?? prod.hargaDasar))
      );
      const hargaDasar = Math.min(
        hargaPolyesterStandar,
        hargaPolyesterPremium,
        hargaTaslan
      );

      batch.set(doc(db, 'products', prod.id), {
        slug: prod.slug,
        nama: prod.nama,
        subjudul: prod.subjudul,
        kategoriBodi: nextKategoriBodi.slice(0, 40),
        bahan: normalizeMaterial(prod.bahan),
        hargaDasar,
        hargaPolyesterStandar,
        hargaPolyesterPremium,
        hargaTaslan,
        hargaPolyester: hargaPolyesterStandar,
        ratingAntiAir: prod.ratingAntiAir.slice(0, 30),
        ratingUV: prod.ratingUV.slice(0, 30),
        labelStok: prod.labelStok,
        featured: Boolean(prod.featured),
        popularitas: Math.max(0, Math.min(100, Math.round(prod.popularitas))),
        merekCocok: nextMerekCocok.slice(0, 20),
        contohMobil: prod.contohMobil.slice(0, 20),
        fiturUtama: prod.fiturUtama.slice(0, 10),
        gambar: prod.gambar.slice(0, 80000),
        galeriGambar: (prod.galeriGambar ?? []).map((g) => g.slice(0, 58000)).slice(0, 5),
        deskripsi: prod.deskripsi.slice(0, 600),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return affected.length;
  } catch (error) {
    console.warn('Category cascade update failed:', error);
    return 0;
  }
}

/* ---------- Website Settings (/settings/site) ---------- */

function mapDocToSiteSettings(data: Record<string, unknown>): SiteSettings {
  const modeRaw = String(data.headerLogoMode ?? 'text');
  const headerLogoMode: HeaderLogoMode =
    modeRaw === 'image' || modeRaw === 'both' ? modeRaw : 'text';

  return {
    brandName: String(data.brandName ?? DEFAULT_SITE_SETTINGS.brandName),
    companyName: String(data.companyName ?? DEFAULT_SITE_SETTINGS.companyName),
    domain: String(data.domain ?? DEFAULT_SITE_SETTINGS.domain),
    tagline: String(data.tagline ?? DEFAULT_SITE_SETTINGS.tagline),
    faviconUrl: String(data.faviconUrl ?? ''),
    headerLogoUrl: String(data.headerLogoUrl ?? ''),
    headerLogoMode,
    footerLogoUrl: String(data.footerLogoUrl ?? ''),
    footerDescription: String(
      data.footerDescription ?? DEFAULT_SITE_SETTINGS.footerDescription
    ),
    homeTitle: String(data.homeTitle ?? DEFAULT_SITE_SETTINGS.homeTitle),
    homeMetaDescription: String(
      data.homeMetaDescription ?? DEFAULT_SITE_SETTINGS.homeMetaDescription
    ),
    catalogTitle: String(data.catalogTitle ?? DEFAULT_SITE_SETTINGS.catalogTitle),
    catalogMetaDescription: String(
      data.catalogMetaDescription ?? DEFAULT_SITE_SETTINGS.catalogMetaDescription
    ),
    articlesTitle: String(data.articlesTitle ?? DEFAULT_SITE_SETTINGS.articlesTitle),
    articlesMetaDescription: String(
      data.articlesMetaDescription ?? DEFAULT_SITE_SETTINGS.articlesMetaDescription
    ),
    ogImageUrl: String(data.ogImageUrl ?? DEFAULT_SITE_SETTINGS.ogImageUrl),
    keywords: String(data.keywords ?? DEFAULT_SITE_SETTINGS.keywords),
    whatsappDisplay: String(
      data.whatsappDisplay ?? DEFAULT_SITE_SETTINGS.whatsappDisplay
    ),
    whatsappIntl: String(data.whatsappIntl ?? DEFAULT_SITE_SETTINGS.whatsappIntl),
    email: String(data.email ?? DEFAULT_SITE_SETTINGS.email),
    address: String(data.address ?? DEFAULT_SITE_SETTINGS.address),
    hours: String(data.hours ?? DEFAULT_SITE_SETTINGS.hours),
    qrisImageUrl: String(data.qrisImageUrl ?? DEFAULT_SITE_SETTINGS.qrisImageUrl),
    qrisMerchantName: String(
      data.qrisMerchantName ?? DEFAULT_SITE_SETTINGS.qrisMerchantName
    ),
    bankName: String(data.bankName ?? DEFAULT_SITE_SETTINGS.bankName),
    bankAccountNumber: String(
      data.bankAccountNumber ?? DEFAULT_SITE_SETTINGS.bankAccountNumber
    ),
    bankAccountHolder: String(
      data.bankAccountHolder ?? DEFAULT_SITE_SETTINGS.bankAccountHolder
    ),
    bankName2: String(data.bankName2 ?? ''),
    bankAccountNumber2: String(data.bankAccountNumber2 ?? ''),
    bankAccountHolder2: String(data.bankAccountHolder2 ?? ''),
    paymentInstructionsNote: String(
      data.paymentInstructionsNote ?? DEFAULT_SITE_SETTINGS.paymentInstructionsNote
    ),
    shippingOrigin: String(
      data.shippingOrigin ?? DEFAULT_SITE_SETTINGS.shippingOrigin
    ),
    weightPolyesterStandar: Number(
      data.weightPolyesterStandar ?? DEFAULT_SITE_SETTINGS.weightPolyesterStandar
    ),
    weightPolyesterPremium: Number(
      data.weightPolyesterPremium ?? DEFAULT_SITE_SETTINGS.weightPolyesterPremium
    ),
    weightTaslan: Number(data.weightTaslan ?? DEFAULT_SITE_SETTINGS.weightTaslan),
    shippingRates: mergeShippingZones(
      Array.isArray(data.shippingRates) ? data.shippingRates : undefined
    ),
  };
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) return null;
    return mapDocToSiteSettings(snap.data() as Record<string, unknown>);
  } catch (error) {
    console.warn('Site settings sync skipped:', error);
    return null;
  }
}

export async function saveSiteSettingsToFirestore(
  settings: SiteSettings
): Promise<SiteSettings> {
  const user = auth.currentUser;
  if (!isAdminUser(user)) {
    throw new Error('Hanya akun admin resmi yang dapat menyimpan pengaturan website.');
  }

  const cleanWaDigits = settings.whatsappIntl.replace(/[^0-9]/g, '');
  const normalizedWaIntl = cleanWaDigits.startsWith('0')
    ? `62${cleanWaDigits.slice(1)}`
    : cleanWaDigits || DEFAULT_SITE_SETTINGS.whatsappIntl;

  const clampWeight = (val: number, fallback: number) => {
    const num = Number(val);
    if (Number.isNaN(num)) return fallback;
    return Math.max(0.2, Math.min(20, Math.round(num * 10) / 10));
  };

  const payload: Omit<SiteSettings, never> & { updatedAt: ReturnType<typeof serverTimestamp> } = {
    brandName: (settings.brandName.trim() || DEFAULT_SITE_SETTINGS.brandName).slice(0, 60),
    companyName: (settings.companyName.trim() || DEFAULT_SITE_SETTINGS.companyName).slice(0, 100),
    domain: (settings.domain.trim() || DEFAULT_SITE_SETTINGS.domain).slice(0, 80),
    tagline: settings.tagline.trim().slice(0, 160),
    faviconUrl: settings.faviconUrl.trim().slice(0, 80000),
    headerLogoUrl: settings.headerLogoUrl.trim().slice(0, 80000),
    headerLogoMode:
      settings.headerLogoMode === 'image' || settings.headerLogoMode === 'both'
        ? settings.headerLogoMode
        : 'text',
    footerLogoUrl: settings.footerLogoUrl.trim().slice(0, 80000),
    footerDescription: (
      settings.footerDescription.trim() || DEFAULT_SITE_SETTINGS.footerDescription
    ).slice(0, 400),
    homeTitle: (settings.homeTitle.trim() || DEFAULT_SITE_SETTINGS.homeTitle).slice(0, 120),
    homeMetaDescription: (
      settings.homeMetaDescription.trim() || DEFAULT_SITE_SETTINGS.homeMetaDescription
    ).slice(0, 300),
    catalogTitle: (settings.catalogTitle.trim() || DEFAULT_SITE_SETTINGS.catalogTitle).slice(0, 120),
    catalogMetaDescription: (
      settings.catalogMetaDescription.trim() || DEFAULT_SITE_SETTINGS.catalogMetaDescription
    ).slice(0, 300),
    articlesTitle: (
      settings.articlesTitle.trim() || DEFAULT_SITE_SETTINGS.articlesTitle
    ).slice(0, 120),
    articlesMetaDescription: (
      settings.articlesMetaDescription.trim() || DEFAULT_SITE_SETTINGS.articlesMetaDescription
    ).slice(0, 300),
    ogImageUrl: settings.ogImageUrl.trim().slice(0, 80000),
    keywords: settings.keywords.trim().slice(0, 300),
    whatsappDisplay: (
      settings.whatsappDisplay.trim() || DEFAULT_SITE_SETTINGS.whatsappDisplay
    ).slice(0, 30),
    whatsappIntl: normalizedWaIntl.slice(0, 25),
    email: (settings.email.trim() || DEFAULT_SITE_SETTINGS.email).slice(0, 120),
    address: (settings.address.trim() || DEFAULT_SITE_SETTINGS.address).slice(0, 300),
    hours: (settings.hours.trim() || DEFAULT_SITE_SETTINGS.hours).slice(0, 100),
    qrisImageUrl: (settings.qrisImageUrl ?? '').trim().slice(0, 120000),
    qrisMerchantName: (
      settings.qrisMerchantName ?? DEFAULT_SITE_SETTINGS.qrisMerchantName
    )
      .trim()
      .slice(0, 100),
    bankName: (settings.bankName ?? '').trim().slice(0, 60),
    bankAccountNumber: (settings.bankAccountNumber ?? '').trim().slice(0, 40),
    bankAccountHolder: (settings.bankAccountHolder ?? '').trim().slice(0, 100),
    bankName2: (settings.bankName2 ?? '').trim().slice(0, 60),
    bankAccountNumber2: (settings.bankAccountNumber2 ?? '').trim().slice(0, 40),
    bankAccountHolder2: (settings.bankAccountHolder2 ?? '').trim().slice(0, 100),
    paymentInstructionsNote: (
      settings.paymentInstructionsNote ?? DEFAULT_SITE_SETTINGS.paymentInstructionsNote
    )
      .trim()
      .slice(0, 300),
    shippingOrigin: (
      settings.shippingOrigin ?? DEFAULT_SITE_SETTINGS.shippingOrigin
    )
      .trim()
      .slice(0, 120),
    weightPolyesterStandar: clampWeight(
      settings.weightPolyesterStandar,
      DEFAULT_SITE_SETTINGS.weightPolyesterStandar
    ),
    weightPolyesterPremium: clampWeight(
      settings.weightPolyesterPremium,
      DEFAULT_SITE_SETTINGS.weightPolyesterPremium
    ),
    weightTaslan: clampWeight(
      settings.weightTaslan,
      DEFAULT_SITE_SETTINGS.weightTaslan
    ),
    shippingRates: mergeShippingZones(settings.shippingRates),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'site'), payload);
    const { updatedAt: _ts, ...cleanSettings } = payload;
    void _ts;
    return cleanSettings;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/site');
  }
}

/* ---------- SEO Articles (/articles/{articleId}) ---------- */

function mapDocToArticle(id: string, data: Record<string, unknown>): SeoArticle {
  const validCategories: ArticleCategory[] = [
    'Panduan Cover',
    'Perawatan Mobil',
    'Perbandingan Bahan',
    'Tips Berkendara',
  ];
  const rawCat = String(data.category ?? 'Panduan Cover') as ArticleCategory;
  const category: ArticleCategory = validCategories.includes(rawCat)
    ? rawCat
    : 'Panduan Cover';
  const status: ArticleStatus = data.status === 'Draft' ? 'Draft' : 'Terbit';

  return {
    id,
    slug: String(data.slug ?? id),
    title: String(data.title ?? ''),
    excerpt: String(data.excerpt ?? ''),
    content: String(data.content ?? ''),
    category,
    coverImage: String(
      data.coverImage ?? '/src/assets/images/cover_taslan_mpv_1797215737818.jpg'
    ),
    author: String(data.author ?? 'Tim Nuscart'),
    readMinutes: Math.max(1, Math.min(60, Number(data.readMinutes ?? 4))),
    seoTitle: String(data.seoTitle ?? ''),
    seoDescription: String(data.seoDescription ?? ''),
    seoKeywords: String(data.seoKeywords ?? ''),
    status,
    publishedAt: String(data.publishedAt ?? new Date().toISOString().slice(0, 10)),
  };
}

export async function fetchPublishedArticles(): Promise<SeoArticle[]> {
  try {
    const q = query(
      collection(db, 'articles'),
      where('status', '==', 'Terbit'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToArticle(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    console.warn('Published articles sync skipped:', error);
    return [];
  }
}

export async function fetchAllArticlesForAdmin(): Promise<SeoArticle[]> {
  const user = auth.currentUser;
  if (!isAdminUser(user)) return [];
  try {
    const q = query(
      collection(db, 'articles'),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToArticle(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'articles');
  }
}

export async function saveArticleToFirestore(article: SeoArticle): Promise<SeoArticle> {
  const user = auth.currentUser;
  if (!isAdminUser(user)) {
    throw new Error('Hanya akun admin resmi yang dapat menyimpan artikel.');
  }

  const cleanId = article.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
  const cleanSlug = article.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '');

  if (!SAFE_ID_PATTERN.test(cleanId) || cleanId.length > 100) {
    throw new Error('ID artikel tidak valid.');
  }
  if (!SLUG_PATTERN.test(cleanSlug) || cleanSlug.length < 2 || cleanSlug.length > 100) {
    throw new Error('Slug URL artikel hanya boleh huruf kecil, angka, dan tanda hubung.');
  }
  const cleanTitle = article.title.trim().slice(0, 140);
  if (cleanTitle.length < 4) {
    throw new Error('Judul artikel minimal 4 karakter.');
  }
  const cleanExcerpt = article.excerpt.trim().slice(0, 300);
  if (cleanExcerpt.length < 10) {
    throw new Error('Ringkasan artikel minimal 10 karakter.');
  }
  const cleanContent = article.content.trim().slice(0, 12000);
  if (cleanContent.length < 20) {
    throw new Error('Isi artikel minimal 20 karakter.');
  }

  const payload = {
    slug: cleanSlug,
    title: cleanTitle,
    excerpt: cleanExcerpt,
    content: cleanContent,
    category: article.category,
    coverImage: (
      article.coverImage.trim() || '/src/assets/images/cover_taslan_mpv_1797215737818.jpg'
    ).slice(0, 80000),
    author: (article.author.trim() || 'Tim Nuscart').slice(0, 80),
    readMinutes: Math.max(1, Math.min(60, Math.round(article.readMinutes || 4))),
    seoTitle: article.seoTitle.trim().slice(0, 120),
    seoDescription: article.seoDescription.trim().slice(0, 300),
    seoKeywords: article.seoKeywords.trim().slice(0, 250),
    status: article.status === 'Draft' ? ('Draft' as const) : ('Terbit' as const),
    publishedAt: (article.publishedAt.trim() || new Date().toISOString().slice(0, 10)).slice(
      0,
      40
    ),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'articles', cleanId), payload);
    const { updatedAt: _ts, ...saved } = payload;
    void _ts;
    return {
      ...saved,
      id: cleanId,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `articles/${cleanId}`);
  }
}

export async function deleteArticleFromFirestore(articleId: string): Promise<void> {
  const user = auth.currentUser;
  if (!isAdminUser(user)) {
    throw new Error('Hanya akun admin resmi yang dapat menghapus artikel.');
  }
  try {
    await deleteDoc(doc(db, 'articles', articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `articles/${articleId}`);
  }
}
