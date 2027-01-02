import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  HardDrive,
  Layers,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Plus,
  Printer,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  Trash2,
  Truck,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { AdminArticlesPanel } from '../components/admin/AdminArticlesPanel';
import { AdminCategoriesPanel } from '../components/admin/AdminCategoriesPanel';
import { AdminMediaPanel } from '../components/admin/AdminMediaPanel';
import { AdminOverviewPanel, AdminSection } from '../components/admin/AdminOverviewPanel';
import { AdminSettingsPanel } from '../components/admin/AdminSettingsPanel';
import { ShippingLabelPrintModal } from '../components/admin/ShippingLabelPrintModal';
import { RichTextEditor } from '../components/RichTextEditor';
import { sanitizeRichHtml } from '../lib/richContent';
import { SEED_ARTICLES } from '../data/articlesSeed';
import {
  COLOR_PALETTE,
  COMPANY_INFO,
  MATERIAL_VARIANTS,
  getDiscountPercent,
  getProductGalleryImages,
  getProductMinVariantInfo,
  getProductVariantComparePrices,
  getProductVariantPrices,
} from '../data/catalog';
import { mergeArticles, useSiteSettings } from '../context/SiteContext';
import { useCatalogProducts } from '../hooks/useCatalogProducts';
import {
  deleteProductFromFirestore,
  fetchAllArticlesForAdmin,
  fetchAllOrdersForAdmin,
  getGoogleAuthErrorMessage,
  isAdminUser,
  saveProductToFirestore,
  signInWithGoogle,
  signOutUser,
  subscribeAuth,
  updateOrderStatusInFirestore,
} from '../lib/firebase';
import { uploadAdminImageWithFallback } from '../lib/imageUpload';
import { formatCurrencyIDR } from '../lib/whatsapp';
import {
  BodyType,
  MaterialType,
  OrderStatus,
  PreOrderRecord,
  Product,
  SeoArticle,
} from '../types/nuscart';

const STATUS_OPTIONS: OrderStatus[] = [
  'Menunggu Pembayaran',
  'Menunggu Verifikasi',
  'Sedang Diproses',
  'Dikirim',
  'Selesai',
  'Bukti Ditolak',
  'Kedaluwarsa',
];

const STOCK_STATUS_OPTIONS = ['Siap Kirim', 'Stok Terbatas', 'Habis'] as const;

const COVER_IMAGE_PRESETS = [
  { label: 'Taslan MPV (Silver/Navy)', url: '/src/assets/images/cover_taslan_mpv_1797215737818.jpg' },
  { label: 'Taslan SUV (Obsidian/Cobalt)', url: '/src/assets/images/cover_taslan_suv_1797215738488.jpg' },
  { label: 'Polyester Hatchback (Charcoal/White)', url: '/src/assets/images/cover_polyester_hatch_1797215736775.jpg' },
  { label: 'Sedan Premium (Navy/Silver)', url: '/src/assets/images/cover_sedan_premium_1797215738315.jpg' },
  { label: 'Silver UV Crossover', url: '/src/assets/images/cover_outdoor_silver_1797215737558.jpg' },
  { label: 'Garasi Flagship Dual-Tone', url: '/src/assets/images/hero_nuscart_garage_1797215739659.jpg' },
];

const SIDEBAR_ITEMS: Array<{
  id: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Dashboard Utama', icon: LayoutDashboard },
  { id: 'orders', label: 'Pesanan Masuk', icon: ShoppingBag },
  { id: 'products', label: 'Produk & Stok', icon: Package },
  { id: 'categories', label: 'Kategori & Ikon', icon: Layers },
  { id: 'articles', label: 'Artikel & SEO', icon: FileText },
  { id: 'media', label: 'R2 Media', icon: HardDrive },
  { id: 'settings', label: 'Pengaturan Website', icon: Settings },
];

function statusStyle(status: OrderStatus): string {
  switch (status) {
    case 'Selesai':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Dikirim':
      return 'bg-blue-50 text-blue-800 border-blue-200';
    case 'Sedang Diproses':
    case 'Quality Control':
    case 'Sedang Dikemas':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'Menunggu Verifikasi':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Bukti Ditolak':
      return 'bg-red-50 text-red-800 border-red-200';
    case 'Kedaluwarsa':
      return 'bg-slate-200 text-slate-600 border-slate-300';
    case 'Menunggu Pembayaran':
    case 'Menunggu Konfirmasi':
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
}

function stockBadgeStyle(label: string): string {
  if (label === 'Habis') return 'bg-red-50 text-red-800 border-red-200';
  if (label === 'Stok Terbatas') return 'bg-amber-50 text-amber-800 border-amber-200';
  return 'bg-emerald-50 text-emerald-800 border-emerald-200';
}

function toCustomerWaLink(
  phone: string,
  orderCode: string,
  customerName: string,
  companyName: string,
  domain: string
): string {
  const digits = phone.replace(/[^0-9]/g, '');
  const normalized = digits.startsWith('0')
    ? `62${digits.slice(1)}`
    : digits.startsWith('62')
      ? digits
      : `62${digits}`;
  const msg = `Halo ${customerName}, kami dari ${companyName} (${domain}) mengonfirmasi pesanan *${orderCode}*.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`;
}

const EMPTY_PRODUCT_FORM: Product = {
  id: '',
  slug: '',
  nama: '',
  subjudul: '',
  kategoriBodi: 'MPV',
  bahan: 'Taslan',
  hargaDasar: 295000,
  hargaPolyesterStandar: 295000,
  hargaPolyesterPremium: 345000,
  hargaTaslan: 445000,
  hargaCoretPolyesterStandar: 0,
  hargaCoretPolyesterPremium: 0,
  hargaCoretTaslan: 0,
  hargaPolyester: 295000,
  ratingAntiAir: '4.000 mm',
  ratingUV: 'UPF 50+',
  labelStok: 'Siap Kirim',
  featured: false,
  popularitas: 90,
  merekCocok: ['Toyota', 'Honda', 'Daihatsu', 'Suzuki', 'Mitsubishi'],
  contohMobil: ['Avanza', 'Innova Zenix', 'Xpander'],
  fiturUtama: [
    'Stok siap kirim sesuai merek dan tipe kendaraan',
    'Anti air dan proteksi sinar matahari UV',
    'Jahitan ganda dengan karet keliling bumper',
  ],
  pilihanWarna: COLOR_PALETTE.slice(0, 3),
  gambar: COVER_IMAGE_PRESETS[0].url,
  kodeSeri: '',
  deskripsi: '',
};

export const AdminPage: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const {
    settings,
    categories,
    brandCategories,
    bodyCategories,
    refreshSettings,
    refreshArticles,
    refreshCategories,
  } = useSiteSettings();
  const { products, refreshProducts } = useCatalogProducts();

  const [orders, setOrders] = useState<PreOrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('Semua');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [proofModalOrder, setProofModalOrder] = useState<PreOrderRecord | null>(null);
  const [labelModalOrders, setLabelModalOrders] = useState<PreOrderRecord[] | null>(null);
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectReasonInput, setRejectReasonInput] = useState('');
  const [resiDrafts, setResiDrafts] = useState<Record<string, string>>({});

  const [productSearch, setProductSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [brandsInput, setBrandsInput] = useState('');
  const [modelsInput, setModelsInput] = useState('');
  const [featuresInput, setFeaturesInput] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingProductImg, setUploadingProductImg] = useState(false);
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<string | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

  const [adminArticles, setAdminArticles] = useState<SeoArticle[]>(SEED_ARTICLES);
  const [articleCreateTrigger, setArticleCreateTrigger] = useState(0);

  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const isAdmin = isAdminUser(user);

  useEffect(() => {
    const unsub = subscribeAuth((currentUser, ready) => {
      setUser(currentUser);
      setAuthReady(ready);
    });
    return unsub;
  }, []);

  const loadAdminData = async () => {
    if (!isAdminUser(user)) return;
    setLoadingOrders(true);
    setErrorMsg('');
    try {
      const [ordersData, articlesData] = await Promise.all([
        fetchAllOrdersForAdmin(),
        fetchAllArticlesForAdmin(),
      ]);
      setOrders(ordersData);
      if (articlesData.length > 0) {
        setAdminArticles(mergeArticles(articlesData));
      } else {
        setAdminArticles(SEED_ARTICLES);
      }
    } catch {
      setErrorMsg('Gagal memuat sebagian data manajemen dari cloud.');
    } finally {
      setLoadingOrders(false);
    }
  };

  const refreshAdminArticles = async () => {
    const [articlesData] = await Promise.all([
      fetchAllArticlesForAdmin(),
      refreshArticles(),
    ]);
    if (articlesData.length > 0) {
      setAdminArticles(mergeArticles(articlesData));
    } else {
      setAdminArticles(SEED_ARTICLES);
    }
  };

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminData();
    }
  }, [authReady, isAdmin]);

  const handleSignIn = async () => {
    if (signingIn) return;
    setErrorMsg('');
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(getGoogleAuthErrorMessage(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleStatusUpdate = async (
    orderId: string,
    nextStatus: OrderStatus,
    options?: { trackingNumber?: string; rejectionReason?: string }
  ) => {
    setUpdatingOrderId(orderId);
    setErrorMsg('');
    setFeedbackMsg('');
    try {
      await updateOrderStatusInFirestore(orderId, nextStatus, options);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: nextStatus,
                ...(typeof options?.trackingNumber === 'string'
                  ? { trackingNumber: options.trackingNumber.trim() }
                  : {}),
                ...(typeof options?.rejectionReason === 'string'
                  ? { rejectionReason: options.rejectionReason.trim() }
                  : {}),
              }
            : o
        )
      );
      setProofModalOrder((prev) =>
        prev && prev.id === orderId
          ? {
              ...prev,
              status: nextStatus,
              ...(typeof options?.rejectionReason === 'string'
                ? { rejectionReason: options.rejectionReason.trim() }
                : {}),
            }
          : prev
      );
      setRejectingOrderId(null);
      setRejectReasonInput('');
      setFeedbackMsg(`Status pesanan diperbarui ke "${nextStatus}".`);
    } catch {
      setErrorMsg('Gagal memperbarui status pesanan.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleSaveTrackingNumber = async (order: PreOrderRecord) => {
    const draft = (resiDrafts[order.id] ?? order.trackingNumber ?? '').trim();
    if (!draft) {
      setErrorMsg('Masukkan nomor resi J&T/JNE terlebih dahulu.');
      return;
    }
    const nextStatus: OrderStatus =
      order.status === 'Selesai' ? 'Selesai' : 'Dikirim';
    await handleStatusUpdate(order.id, nextStatus, { trackingNumber: draft });
  };

  const openEditModal = (product: Product) => {
    setIsNewProduct(false);
    const prices = getProductVariantPrices(product);
    const compares = getProductVariantComparePrices(product);
    setEditingProduct({
      ...product,
      hargaPolyesterStandar: prices['Polyester Standar'],
      hargaPolyesterPremium: prices['Polyester Premium'],
      hargaTaslan: prices.Taslan,
      hargaCoretPolyesterStandar: compares['Polyester Standar'],
      hargaCoretPolyesterPremium: compares['Polyester Premium'],
      hargaCoretTaslan: compares.Taslan,
      hargaPolyester: prices['Polyester Standar'],
      hargaDasar: Math.min(
        prices['Polyester Standar'],
        prices['Polyester Premium'],
        prices.Taslan
      ),
      galeriGambar: getProductGalleryImages(product),
      kodeSeri: product.kodeSeri ?? '',
    });
    setBrandsInput(product.merekCocok.join(', '));
    setModelsInput(product.contohMobil.join(', '));
    setFeaturesInput(product.fiturUtama.join('\n'));
    setErrorMsg('');
  };

  const openCreateModal = () => {
    setIsNewProduct(true);
    const uniqueSuffix = Date.now().toString(36).slice(-4);
    const defaultBody = bodyCategories[0]?.id || 'MPV';
    const defaultBrands = brandCategories.slice(0, 5).map((b) => b.name);
    const fresh: Product = {
      ...EMPTY_PRODUCT_FORM,
      id: `cover-custom-${uniqueSuffix}`,
      slug: `cover-custom-${uniqueSuffix}`,
      kategoriBodi: defaultBody,
      merekCocok: defaultBrands.length > 0 ? defaultBrands : EMPTY_PRODUCT_FORM.merekCocok,
      galeriGambar: getProductGalleryImages(EMPTY_PRODUCT_FORM),
    };
    setEditingProduct(fresh);
    setBrandsInput(fresh.merekCocok.join(', '));
    setModelsInput(fresh.contohMobil.join(', '));
    setFeaturesInput(fresh.fiturUtama.join('\n'));
    setErrorMsg('');
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    setUploadingProductImg(true);
    try {
      const result = await uploadAdminImageWithFallback(file, 'products', {
        maxWidth: 720,
        maxHeight: 720,
        mimeType: 'image/webp',
        quality: 0.78,
      });
      setEditingProduct((prev) => (prev ? { ...prev, gambar: result.url } : prev));
      setFeedbackMsg(
        result.source === 'r2'
          ? 'Foto utama produk berhasil diunggah ke Cloudflare R2 (folder products).'
          : 'Foto utama produk siap digunakan (mode pratinjau/inline).'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses foto produk.');
    } finally {
      setUploadingProductImg(false);
    }
  };

  const handleGallerySlotUpload = async (
    slotIndex: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    setUploadingProductImg(true);
    try {
      const result = await uploadAdminImageWithFallback(file, 'products', {
        maxWidth: 680,
        maxHeight: 680,
        mimeType: 'image/webp',
        quality: 0.72,
        maxLength: 56000,
      });
      setEditingProduct((prev) => {
        if (!prev) return prev;
        const current = getProductGalleryImages(prev);
        const next = [...current];
        next[slotIndex] = result.url;
        return { ...prev, galeriGambar: next.slice(0, 5) };
      });
      setFeedbackMsg(
        result.source === 'r2'
          ? 'Foto galeri produk berhasil diunggah ke Cloudflare R2 (folder products).'
          : 'Foto galeri produk siap digunakan (mode pratinjau/inline).'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses foto galeri.');
    } finally {
      setUploadingProductImg(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    setErrorMsg('');
    setFeedbackMsg('');

    try {
      const standar = Number(
        editingProduct.hargaPolyesterStandar ??
          editingProduct.hargaPolyester ??
          editingProduct.hargaDasar
      );
      const premium = Number(
        editingProduct.hargaPolyesterPremium ?? standar + 50000
      );
      const taslan = Number(
        editingProduct.hargaTaslan ?? editingProduct.hargaDasar
      );
      const minPrice = Math.min(standar, premium, taslan);

      const sanitizeCompare = (val: unknown) => {
        const num = Number(val);
        return Number.isFinite(num) && num > 0 ? Math.min(25000000, Math.round(num)) : 0;
      };

      const prepared: Product = {
        ...editingProduct,
        hargaPolyesterStandar: standar,
        hargaPolyesterPremium: premium,
        hargaTaslan: taslan,
        hargaCoretPolyesterStandar: sanitizeCompare(
          editingProduct.hargaCoretPolyesterStandar
        ),
        hargaCoretPolyesterPremium: sanitizeCompare(
          editingProduct.hargaCoretPolyesterPremium
        ),
        hargaCoretTaslan: sanitizeCompare(editingProduct.hargaCoretTaslan),
        hargaPolyester: standar,
        hargaDasar: minPrice,
        kodeSeri: (editingProduct.kodeSeri ?? '').trim().slice(0, 40),
        slug:
          editingProduct.slug.trim() ||
          editingProduct.nama
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, ''),
        merekCocok: brandsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        contohMobil: modelsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        fiturUtama: featuresInput
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await saveProductToFirestore(prepared);
      await refreshProducts();
      setEditingProduct(null);
      setFeedbackMsg(`Produk "${prepared.nama}" berhasil disimpan dan tersinkron ke etalase.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal menyimpan produk ke Firestore.'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleQuickStockChange = async (
    product: Product,
    nextStock: 'Siap Kirim' | 'Stok Terbatas' | 'Habis'
  ) => {
    setErrorMsg('');
    setFeedbackMsg('');
    try {
      await saveProductToFirestore({ ...product, labelStok: nextStock });
      await refreshProducts();
      setFeedbackMsg(`Stok "${product.nama}" diubah menjadi ${nextStock}.`);
    } catch {
      setErrorMsg('Gagal memperbarui status stok produk.');
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    setErrorMsg('');
    setFeedbackMsg('');
    const nextFeatured = !product.featured;
    try {
      await saveProductToFirestore({ ...product, featured: nextFeatured });
      await refreshProducts();
      setFeedbackMsg(
        nextFeatured
          ? `"${product.nama}" sekarang tampil di Beranda.`
          : `"${product.nama}" dipindahkan ke Katalog Saja.`
      );
    } catch {
      setErrorMsg('Gagal memperbarui status tampil di beranda.');
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    setDeletingProductId(product.id);
    setErrorMsg('');
    setFeedbackMsg('');
    try {
      await deleteProductFromFirestore(product.id, product);
      await refreshProducts();
      setConfirmDeleteProductId(null);
      setFeedbackMsg(`Produk "${product.nama}" telah dihapus dari katalog.`);
    } catch {
      setErrorMsg('Gagal menghapus produk.');
    } finally {
      setDeletingProductId(null);
    }
  };

  const toggleBrandChip = (brandName: string) => {
    const current = brandsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.some((b) => b.toLowerCase() === brandName.toLowerCase());
    const next = exists
      ? current.filter((b) => b.toLowerCase() !== brandName.toLowerCase())
      : [...current, brandName];
    setBrandsInput(next.join(', '));
  };

  const awaitingVerificationCount = useMemo(
    () => orders.filter((o) => o.status === 'Menunggu Verifikasi').length,
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((ord) => {
      if (orderStatusFilter !== 'Semua' && ord.status !== orderStatusFilter) {
        return false;
      }
      if (q) {
        const itemCodes = (ord.items ?? [])
          .map((it) => `${it.kodeSeri ?? ''} ${it.productName ?? ''}`)
          .join(' ');
        const hay = `${ord.orderCode} ${ord.customerName} ${ord.carBrand} ${ord.carModel} ${ord.productName} ${itemCodes} ${ord.trackingNumber ?? ''} ${ord.shippingCourier ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.nama} ${p.kodeSeri ?? ''} ${p.kategoriBodi} ${p.bahan} ${p.contohMobil.join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [products, productSearch]);

  const selectSection = (sec: AdminSection) => {
    setActiveSection(sec);
    setMobileSidebarOpen(false);
    setFeedbackMsg('');
    setErrorMsg('');
  };

  const activeSectionMeta =
    SIDEBAR_ITEMS.find((i) => i.id === activeSection) ?? SIDEBAR_ITEMS[0];

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="inline-flex items-center gap-3 text-sm text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-blue-700" />
          Memeriksa sesi admin...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <Link
              to="/"
              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              ← Kembali ke Toko
            </Link>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-blue-700">
              {settings.companyName} · {settings.domain}
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Login Portal Admin
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Masuk menggunakan akun Google resmi admin (
              <strong className="font-semibold text-slate-900">
                {COMPANY_INFO.email}
              </strong>
              ) untuk mengelola pesanan, stok katalog, artikel SEO, serta logo &amp; pengaturan website.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleSignIn}
            className="w-full h-12 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors"
          >
            {signingIn ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogIn className="w-4 h-4" />
            )}
            {signingIn ? 'Membuka Login Google...' : 'Masuk Admin dengan Google'}
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 space-y-5">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-xl font-bold text-slate-900">
              Akses Terbatas Khusus Admin
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Anda saat ini masuk sebagai <strong>{user.email}</strong>. Portal ini hanya dapat diakses oleh akun administrator resmi ({COMPANY_INFO.email}).
            </p>
          </div>
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed">
              {errorMsg}
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="flex-1 h-11 px-4 inline-flex items-center justify-center gap-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              {signingIn && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {signingIn ? 'Membuka Google...' : 'Ganti Akun Admin'}
            </button>
            <button
              type="button"
              disabled={signingIn}
              onClick={() => signOutUser()}
              className="h-11 px-4 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              Keluar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="min-w-0">
          <div className="font-display text-lg font-bold text-slate-900 tracking-tight truncate">
            {settings.brandName} Admin
          </div>
          <div className="text-[11px] text-slate-500 truncate">{settings.domain}</div>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Tutup sidebar"
          className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Menu Admin" className="flex-1 p-3 space-y-1 overflow-y-auto">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectSection(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${active ? 'text-blue-700' : 'text-slate-500'}`} />
                {item.label}
              </span>
              {item.id === 'orders' && orders.length > 0 && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    awaitingVerificationCount > 0
                      ? 'px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold'
                      : 'text-slate-500'
                  }`}
                >
                  {awaitingVerificationCount > 0 ? awaitingVerificationCount : orders.length}
                </span>
              )}
              {item.id === 'products' && (
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {products.length}
                </span>
              )}
              {item.id === 'categories' && (
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {categories.length}
                </span>
              )}
              {item.id === 'articles' && (
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {adminArticles.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Quick Store Link & Account */}
      <div className="p-3 border-t border-slate-200 space-y-2 shrink-0">
        <Link
          to="/"
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          <Globe className="w-3.5 h-3.5" />
          Buka Website Toko
        </Link>
        <div className="px-2 py-1 flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 truncate">{user.email}</span>
          <button
            type="button"
            onClick={() => signOutUser()}
            title="Keluar Admin"
            className="text-slate-600 hover:text-red-700 font-semibold shrink-0 inline-flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Fixed Left Sidebar (260px) */}
      <aside className="hidden lg:block w-[260px] shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-[260px] max-w-[85vw] bg-white h-full border-r border-slate-200">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Breadcrumb Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Buka menu admin"
              className="lg:hidden w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span>Portal Admin</span>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-blue-700 truncate">
                  {activeSectionMeta.label}
                </span>
              </div>
              <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate">
                {activeSectionMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              Lihat Website
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {feedbackMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-medium text-emerald-900 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                {feedbackMsg}
              </span>
              <button
                type="button"
                onClick={() => setFeedbackMsg('')}
                className="text-emerald-700 hover:text-emerald-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm font-medium text-red-800 flex items-center justify-between gap-3"
            >
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => setErrorMsg('')}
                className="text-red-700 hover:text-red-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Section 1: Overview */}
          {activeSection === 'overview' && (
            <AdminOverviewPanel
              orders={orders}
              products={products}
              articles={adminArticles}
              settings={settings}
              onNavigate={(sec) => selectSection(sec)}
              onQuickCreateProduct={() => {
                selectSection('products');
                openCreateModal();
              }}
              onQuickCreateArticle={() => {
                selectSection('articles');
                setArticleCreateTrigger((n) => n + 1);
              }}
            />
          )}

          {/* Section 2: Orders & Payment Proof Verification */}
          {activeSection === 'orders' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Cari kode pesanan, kode seri, nama pembeli, kurir, resi, atau mobil..."
                      className="w-full h-10 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    aria-label="Filter status pesanan"
                    className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                  >
                    <option value="Semua">Semua Status ({orders.length})</option>
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st} ({orders.filter((o) => o.status === st).length})
                      </option>
                    ))}
                  </select>
                </div>

                {awaitingVerificationCount > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                      Ada <strong>{awaitingVerificationCount} pesanan</strong> telah mengunggah bukti transfer dan menunggu verifikasi Anda.
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setOrderStatusFilter(
                          orderStatusFilter === 'Menunggu Verifikasi'
                            ? 'Semua'
                            : 'Menunggu Verifikasi'
                        )
                      }
                      className="font-semibold text-amber-900 underline whitespace-nowrap"
                    >
                      {orderStatusFilter === 'Menunggu Verifikasi'
                        ? 'Tampilkan Semua'
                        : 'Saring Menunggu Verifikasi'}
                    </button>
                  </div>
                )}
              </div>

              {loadingOrders ? (
                <div className="bg-white border border-slate-200 rounded-xl p-12 flex items-center justify-center gap-3 text-sm text-slate-600">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-700" />
                  Memuat pesanan pelanggan...
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
                  Belum ada pesanan yang cocok dengan filter saat ini.
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Batch A6 Label Toolbar */}
                  <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-800 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={
                          filteredOrders.length > 0 &&
                          filteredOrders.every((o) => selectedOrderIds.includes(o.id))
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedOrderIds(filteredOrders.map((o) => o.id));
                          } else {
                            setSelectedOrderIds([]);
                          }
                        }}
                        className="w-4 h-4 accent-blue-700 rounded"
                      />
                      <span>
                        Pilih Semua ({filteredOrders.length})
                      </span>
                      {selectedOrderIds.length > 0 && (
                        <span className="text-blue-700 font-bold">
                          · {selectedOrderIds.length} dipilih
                        </span>
                      )}
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      {selectedOrderIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedOrderIds([])}
                          className="h-9 px-3 text-xs font-semibold text-slate-600 hover:text-slate-900"
                        >
                          Bersihkan
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={selectedOrderIds.length === 0}
                        onClick={() => {
                          const chosen = orders.filter((o) =>
                            selectedOrderIds.includes(o.id)
                          );
                          if (chosen.length > 0) setLabelModalOrders(chosen);
                        }}
                        className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Cetak Label A6 ({selectedOrderIds.length})
                      </button>
                    </div>
                  </div>

                  {filteredOrders.map((order) => {
                    const hasProof = Boolean(order.paymentProofUrl);
                    const isRejecting = rejectingOrderId === order.id;
                    const isSelected = selectedOrderIds.includes(order.id);
                    const resiValue =
                      resiDrafts[order.id] ?? order.trackingNumber ?? '';
                    return (
                      <div
                        key={order.id}
                        className={`bg-white border rounded-xl p-5 space-y-4 transition-colors ${
                          isSelected
                            ? 'border-blue-600 ring-1 ring-blue-600/20'
                            : order.status === 'Menunggu Verifikasi'
                              ? 'border-amber-300'
                              : 'border-slate-200'
                        }`}
                      >
                        {/* Header Row */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="checkbox"
                              aria-label={`Pilih pesanan ${order.orderCode} untuk cetak label A6`}
                              checked={isSelected}
                              onChange={(e) => {
                                setSelectedOrderIds((prev) =>
                                  e.target.checked
                                    ? Array.from(new Set([...prev, order.id]))
                                    : prev.filter((id) => id !== order.id)
                                );
                              }}
                              className="w-4 h-4 accent-blue-700 rounded cursor-pointer shrink-0 mr-1"
                            />
                            <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                              {order.orderCode}
                            </span>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-md border ${statusStyle(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                              <CreditCard className="w-3 h-3" />
                              {order.paymentMethod === 'qris'
                                ? 'QRIS'
                                : order.paymentMethod === 'bank'
                                  ? 'Transfer Bank'
                                  : 'Belum pilih metode'}
                            </span>
                            {order.userId === 'guest' && (
                              <span className="text-[11px] text-slate-500">· Tamu</span>
                            )}
                          </div>
                          <div className="sm:text-right">
                            <div className="font-mono text-base font-bold text-slate-900 tabular-nums">
                              {formatCurrencyIDR(order.totalPrice)}
                            </div>
                            {order.shippingCost ? (
                              <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                                Subtotal {formatCurrencyIDR(order.subtotal || order.totalPrice - order.shippingCost)} + Ongkir {formatCurrencyIDR(order.shippingCost)}
                              </div>
                            ) : null}
                          </div>
                        </div>

                        {/* Content Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs sm:text-sm">
                          <div className="lg:col-span-5 space-y-1.5">
                            <div className="text-xs font-medium text-slate-500">
                              Item Pesanan &amp; Kendaraan
                            </div>
                            {order.items && order.items.length > 0 ? (
                              <ul className="space-y-1 text-xs">
                                {order.items.map((it, idx) => (
                                  <li key={`${order.id}-item-${idx}`} className="text-slate-700 leading-relaxed">
                                    {it.kodeSeri?.trim() ? (
                                      <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wide bg-slate-900 text-white px-1.5 py-0.5 rounded mr-1.5 align-baseline">
                                        {it.kodeSeri.trim()}
                                      </span>
                                    ) : null}
                                    <span className="font-semibold text-slate-900">
                                      {it.quantity}× {it.productName}
                                    </span>{' '}
                                    — {it.carBrand} {it.carModel} ({it.carYear}) · {it.material}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <>
                                <div className="font-semibold text-slate-900">
                                  {order.productName}
                                </div>
                                <div className="text-xs text-slate-600">
                                  {order.carBrand} {order.carModel} ({order.carYear}) · {order.material} · {order.quantity} unit
                                </div>
                              </>
                            )}
                          </div>

                          <div className="lg:col-span-4 space-y-1">
                            <div className="text-xs font-medium text-slate-500">
                              Penerima &amp; Alamat ({order.shippingCourier || 'Kurir?'})
                            </div>
                            <div className="font-semibold text-slate-900 text-xs">
                              {order.customerName}{' '}
                              <span className="font-mono font-normal text-slate-600">
                                ({order.customerPhone})
                              </span>
                            </div>
                            <div className="text-xs text-slate-600 leading-relaxed">
                              {order.shippingAddress}
                            </div>
                            {order.shippingZone && (
                              <div className="text-[11px] text-slate-500">
                                Zona: {order.shippingZone} · {order.shippingWeightKg || 0} kg
                              </div>
                            )}
                          </div>

                          {/* Payment Proof Box */}
                          <div className="lg:col-span-3 space-y-2">
                            <div className="text-xs font-medium text-slate-500">
                              Bukti Pembayaran
                            </div>
                            {hasProof ? (
                              <div className="flex items-start gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => setProofModalOrder(order)}
                                  className="relative group w-16 h-16 rounded-lg overflow-hidden border border-slate-300 bg-slate-100 shrink-0"
                                  title="Perbesar bukti transfer"
                                >
                                  <img
                                    src={order.paymentProofUrl}
                                    alt={`Bukti ${order.orderCode}`}
                                    className="w-full h-full object-cover"
                                  />
                                  <span className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <Eye className="w-4 h-4 text-white" />
                                  </span>
                                </button>
                                <div className="space-y-1 min-w-0">
                                  <button
                                    type="button"
                                    onClick={() => setProofModalOrder(order)}
                                    className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    Lihat Penuh
                                  </button>
                                  {order.paymentSubmittedAt && (
                                    <div className="text-[11px] text-slate-500">
                                      Diunggah:{' '}
                                      {new Date(order.paymentSubmittedAt).toLocaleString(
                                        'id-ID',
                                        {
                                          day: '2-digit',
                                          month: 'short',
                                          hour: '2-digit',
                                          minute: '2-digit',
                                        }
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="text-xs text-slate-400 italic">
                                Belum ada bukti diunggah
                              </div>
                            )}

                            {order.rejectionReason && (
                              <div className="text-[11px] text-red-700 bg-red-50 border border-red-200 rounded px-2 py-1">
                                Alasan tolak: {order.rejectionReason}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Verification Action Bar (for proofs or Menunggu Verifikasi) */}
                        {(hasProof || order.status === 'Menunggu Verifikasi') &&
                          order.status !== 'Selesai' &&
                          order.status !== 'Dikirim' && (
                            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  disabled={updatingOrderId === order.id}
                                  onClick={() =>
                                    handleStatusUpdate(order.id, 'Sedang Diproses', {
                                      rejectionReason: '',
                                    })
                                  }
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-lg transition-colors"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Verifikasi &amp; Proses
                                </button>

                                <button
                                  type="button"
                                  disabled={updatingOrderId === order.id}
                                  onClick={() => {
                                    setRejectingOrderId(isRejecting ? null : order.id);
                                    setRejectReasonInput(order.rejectionReason || '');
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-800 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  Tolak / Minta Upload Ulang
                                </button>
                              </div>

                              {isRejecting && (
                                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                                  <input
                                    type="text"
                                    maxLength={200}
                                    value={rejectReasonInput}
                                    onChange={(e) => setRejectReasonInput(e.target.value)}
                                    placeholder="Alasan penolakan (mis. nominal kurang / foto buram)"
                                    className="flex-1 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs"
                                  />
                                  <button
                                    type="button"
                                    disabled={updatingOrderId === order.id}
                                    onClick={() =>
                                      handleStatusUpdate(order.id, 'Bukti Ditolak', {
                                        rejectionReason:
                                          rejectReasonInput.trim() ||
                                          'Bukti pembayaran belum terbaca atau nominal tidak sesuai.',
                                      })
                                    }
                                    className="h-9 px-4 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg whitespace-nowrap"
                                  >
                                    Kirim Penolakan
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                        {/* Tracking Number & Status Controls */}
                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <div className="flex items-center gap-1.5">
                              <label
                                htmlFor={`admin-st-${order.id}`}
                                className="text-xs font-semibold text-slate-700"
                              >
                                Status:
                              </label>
                              <select
                                id={`admin-st-${order.id}`}
                                disabled={updatingOrderId === order.id}
                                value={order.status}
                                onChange={(e) =>
                                  handleStatusUpdate(
                                    order.id,
                                    e.target.value as OrderStatus
                                  )
                                }
                                className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900"
                              >
                                {STATUS_OPTIONS.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <Truck className="w-3.5 h-3.5 text-slate-400" />
                              <input
                                type="text"
                                maxLength={60}
                                value={resiValue}
                                onChange={(e) =>
                                  setResiDrafts((prev) => ({
                                    ...prev,
                                    [order.id]: e.target.value,
                                  }))
                                }
                                placeholder={`No. resi ${order.shippingCourier || 'J&T/JNE'}`}
                                className="h-9 w-44 px-2.5 rounded-lg border border-slate-300 text-xs font-mono"
                              />
                              <button
                                type="button"
                                disabled={updatingOrderId === order.id}
                                onClick={() => handleSaveTrackingNumber(order)}
                                className="h-9 px-3 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg whitespace-nowrap"
                              >
                                Simpan Resi
                              </button>
                            </div>

                            {updatingOrderId === order.id && (
                              <Loader2 className="w-4 h-4 animate-spin text-blue-700" />
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setLabelModalOrders([order])}
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              Cetak Label A6
                            </button>

                            <a
                              href={toCustomerWaLink(
                                order.customerPhone,
                                order.orderCode,
                                order.customerName,
                                settings.companyName,
                                settings.domain
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              WA Pembeli
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Section 3: Products & Stock */}
          {activeSection === 'products' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Cari nama produk, kode seri, atau tipe mobil..."
                    className="w-full h-10 pl-10 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => selectSection('categories')}
                    className="inline-flex items-center justify-center gap-2 h-10 px-4 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Layers className="w-4 h-4" />
                    Atur Kategori &amp; Ikon
                  </button>
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center justify-center gap-2 h-10 px-4 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Produk Baru
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[780px]">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="py-3.5 px-4">Produk</th>
                        <th className="py-3.5 px-4">Kategori · Varian</th>
                        <th className="py-3.5 px-4">Harga (3 Varian)</th>
                        <th className="py-3.5 px-4">Status Stok</th>
                        <th className="py-3.5 px-4">Beranda</th>
                        <th className="py-3.5 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {filteredProducts.map((product) => {
                        const isConfirmingDel = confirmDeleteProductId === product.id;
                        const prices = getProductVariantPrices(product);
                        const minInfo = getProductMinVariantInfo(product);
                        const compares = getProductVariantComparePrices(product);
                        const hasAnyPromo =
                          compares['Polyester Standar'] > prices['Polyester Standar'] ||
                          compares['Polyester Premium'] > prices['Polyester Premium'] ||
                          compares.Taslan > prices.Taslan;
                        return (
                          <tr key={product.id} className="hover:bg-slate-50/60">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={product.gambar}
                                  alt={product.nama}
                                  referrerPolicy="no-referrer"
                                  className="w-12 h-12 object-cover rounded-md border border-slate-200 shrink-0 bg-slate-100"
                                />
                                <div>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-semibold text-slate-900">
                                      {product.nama}
                                    </span>
                                    {product.kodeSeri?.trim() ? (
                                      <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wide bg-slate-900 text-white px-1.5 py-0.5 rounded">
                                        {product.kodeSeri.trim()}
                                      </span>
                                    ) : (
                                      <span className="text-[11px] text-slate-400 italic">
                                        Seri kosong
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-slate-500 line-clamp-1">
                                    {product.contohMobil.slice(0, 4).join(', ')}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                              {product.kategoriBodi} · <strong className="text-blue-700">3 Varian</strong>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {minInfo.comparePrice > 0 && (
                                <div className="flex items-center gap-1.5 leading-none mb-0.5">
                                  <span className="font-mono text-[11px] text-slate-400 line-through tabular-nums">
                                    {formatCurrencyIDR(minInfo.comparePrice)}
                                  </span>
                                  <span className="text-[11px] font-semibold text-emerald-700 tabular-nums">
                                    -{minInfo.discountPercent}%
                                  </span>
                                </div>
                              )}
                              <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                                Mulai {formatCurrencyIDR(minInfo.price)}
                              </div>
                              <div className="font-mono text-[11px] text-slate-500 tabular-nums mt-0.5">
                                {Math.round(prices['Polyester Standar'] / 1000)}rb ·{' '}
                                {Math.round(prices['Polyester Premium'] / 1000)}rb ·{' '}
                                {Math.round(prices.Taslan / 1000)}rb
                                {hasAnyPromo && minInfo.comparePrice === 0 && (
                                  <span className="ml-1.5 font-sans font-semibold text-emerald-700">
                                    · Promo aktif
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                aria-label={`Ubah stok ${product.nama}`}
                                value={product.labelStok}
                                onChange={(e) =>
                                  handleQuickStockChange(
                                    product,
                                    e.target.value as 'Siap Kirim' | 'Stok Terbatas' | 'Habis'
                                  )
                                }
                                className={`h-8 px-2.5 rounded-md border text-xs font-semibold ${stockBadgeStyle(
                                  product.labelStok
                                )}`}
                              >
                                {STOCK_STATUS_OPTIONS.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleToggleFeatured(product)}
                                className={`px-2.5 py-1 rounded-md border text-xs font-semibold transition-colors ${
                                  product.featured
                                    ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {product.featured ? 'Tampil di Beranda' : 'Katalog Saja'}
                              </button>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              {isConfirmingDel ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteProductId(null)}
                                    className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
                                  >
                                    Batal
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deletingProductId === product.id}
                                    onClick={() => handleDeleteProduct(product)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-60"
                                  >
                                    {deletingProductId === product.id && (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    )}
                                    Ya, Hapus
                                  </button>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(product)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteProductId(product.id)}
                                    aria-label={`Hapus ${product.nama}`}
                                    className="inline-flex items-center p-1.5 text-red-700 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Section 4: Categories & Icons */}
          {activeSection === 'categories' && (
            <AdminCategoriesPanel
              categories={categories}
              products={products}
              onSynced={async () => {
                await Promise.all([refreshCategories(), refreshProducts()]);
              }}
              onFeedback={(msg) => {
                setErrorMsg('');
                setFeedbackMsg(msg);
              }}
              onError={(msg) => {
                setFeedbackMsg('');
                setErrorMsg(msg);
              }}
            />
          )}

          {/* Section 5: SEO Articles */}
          {activeSection === 'articles' && (
            <AdminArticlesPanel
              articles={adminArticles}
              onRefresh={refreshAdminArticles}
              onFeedback={(msg) => {
                setErrorMsg('');
                setFeedbackMsg(msg);
              }}
              onError={(msg) => {
                setFeedbackMsg('');
                setErrorMsg(msg);
              }}
              openCreateTrigger={articleCreateTrigger}
            />
          )}

          {/* Section 6: R2 Media Library */}
          {activeSection === 'media' && (
            <AdminMediaPanel
              products={products}
              onProductsUpdated={refreshProducts}
              onFeedback={(msg) => {
                setErrorMsg('');
                setFeedbackMsg(msg);
              }}
              onError={(msg) => {
                setFeedbackMsg('');
                setErrorMsg(msg);
              }}
            />
          )}

          {/* Section 7: Website Settings */}
          {activeSection === 'settings' && (
            <AdminSettingsPanel
              settings={settings}
              onRefresh={refreshSettings}
              onFeedback={(msg) => {
                setErrorMsg('');
                setFeedbackMsg(msg);
              }}
              onError={(msg) => {
                setFeedbackMsg('');
                setErrorMsg(msg);
              }}
            />
          )}
        </main>
      </div>

      {/* Product Edit / Create Modal */}
      {editingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isNewProduct ? 'Tambah Produk Baru' : 'Edit Produk'}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {isNewProduct
                  ? 'Tambah Produk Cover Mobil Baru'
                  : `Edit Produk: ${editingProduct.nama}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Tutup modal"
                className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Produk
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={editingProduct.nama}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, nama: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Slug URL
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={editingProduct.slug}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, slug: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Subjudul Singkat
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={editingProduct.subjudul}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, subjudul: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kode Seri (Internal Gudang)
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={editingProduct.kodeSeri ?? ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, kodeSeri: e.target.value })
                    }
                    placeholder="Mis. Seri A, Seri B, Seri C"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono uppercase placeholder:normal-case placeholder:font-sans"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Hanya tampil di Admin &amp; label resi A6.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tipe Bodi
                  </label>
                  <select
                    value={editingProduct.kategoriBodi}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        kategoriBodi: e.target.value as BodyType,
                      })
                    }
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    {bodyCategories.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.id} ({b.label})
                      </option>
                    ))}
                    {!bodyCategories.some(
                      (b) => b.id.toLowerCase() === editingProduct.kategoriBodi.toLowerCase()
                    ) && (
                      <option value={editingProduct.kategoriBodi}>
                        {editingProduct.kategoriBodi}
                      </option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Varian Default
                  </label>
                  <select
                    value={editingProduct.bahan}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        bahan: e.target.value as MaterialType,
                      })
                    }
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    {MATERIAL_VARIANTS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Status Stok
                  </label>
                  <select
                    value={editingProduct.labelStok}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, labelStok: e.target.value })
                    }
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    {STOCK_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.featured}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          featured: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-blue-700"
                    />
                    Tampil di Beranda
                  </label>
                </div>
              </div>

              <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">
                    Harga 3 Varian Bahan (Warna Baku)
                  </span>
                  <span className="text-[11px] font-mono text-slate-600 tabular-nums">
                    Harga tampil &ldquo;Mulai dari&rdquo;:{' '}
                    <strong className="text-blue-700">
                      {formatCurrencyIDR(
                        Math.min(
                          Number(
                            editingProduct.hargaPolyesterStandar ??
                              editingProduct.hargaPolyester ??
                              editingProduct.hargaDasar
                          ),
                          Number(
                            editingProduct.hargaPolyesterPremium ??
                              editingProduct.hargaDasar
                          ),
                          Number(
                            editingProduct.hargaTaslan ?? editingProduct.hargaDasar
                          )
                        )
                      )}
                    </strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-2.5 p-3 rounded-lg bg-white border border-slate-200">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-0.5">
                        Harga Polyester Standar (Rp)
                      </label>
                      <p className="text-[11px] text-slate-500 mb-1">
                        Luar Silver · Dalam Hitam
                      </p>
                      <input
                        type="number"
                        min={50000}
                        step={5000}
                        required
                        value={
                          editingProduct.hargaPolyesterStandar ??
                          editingProduct.hargaPolyester ??
                          editingProduct.hargaDasar
                        }
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          const premium = Number(
                            editingProduct.hargaPolyesterPremium ??
                              editingProduct.hargaDasar
                          );
                          const taslan = Number(
                            editingProduct.hargaTaslan ?? editingProduct.hargaDasar
                          );
                          setEditingProduct({
                            ...editingProduct,
                            hargaPolyesterStandar: val,
                            hargaPolyester: val,
                            hargaDasar: Math.min(val, premium, taslan),
                          });
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums"
                      />
                    </div>
                    {(() => {
                      const sale = Number(
                        editingProduct.hargaPolyesterStandar ??
                          editingProduct.hargaPolyester ??
                          editingProduct.hargaDasar
                      );
                      const coret = Number(editingProduct.hargaCoretPolyesterStandar ?? 0);
                      const disc = getDiscountPercent(sale, coret);
                      return (
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Harga Coret (Rp, opsional)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={5000}
                            placeholder="0 = tanpa coret"
                            value={coret > 0 ? coret : ''}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                hargaCoretPolyesterStandar:
                                  e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-mono tabular-nums"
                          />
                          <p className="mt-1 text-[10px] tabular-nums">
                            {disc > 0 ? (
                              <span className="font-semibold text-emerald-700">
                                Tampil coret · Hemat {disc}%
                              </span>
                            ) : coret > 0 ? (
                              <span className="text-amber-700">
                                Harus lebih besar dari harga jual
                              </span>
                            ) : (
                              <span className="text-slate-400">
                                Kosongkan / 0 untuk tanpa coret
                              </span>
                            )}
                          </p>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="space-y-2.5 p-3 rounded-lg bg-white border border-slate-200">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-0.5">
                        Harga Polyester Premium (Rp)
                      </label>
                      <p className="text-[11px] text-slate-500 mb-1">
                        Luar Silver · Dalam Putih
                      </p>
                      <input
                        type="number"
                        min={50000}
                        step={5000}
                        required
                        value={
                          editingProduct.hargaPolyesterPremium ??
                          editingProduct.hargaDasar
                        }
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          const standar = Number(
                            editingProduct.hargaPolyesterStandar ??
                              editingProduct.hargaPolyester ??
                              editingProduct.hargaDasar
                          );
                          const taslan = Number(
                            editingProduct.hargaTaslan ?? editingProduct.hargaDasar
                          );
                          setEditingProduct({
                            ...editingProduct,
                            hargaPolyesterPremium: val,
                            hargaDasar: Math.min(standar, val, taslan),
                          });
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums"
                      />
                    </div>
                    {(() => {
                      const sale = Number(
                        editingProduct.hargaPolyesterPremium ?? editingProduct.hargaDasar
                      );
                      const coret = Number(editingProduct.hargaCoretPolyesterPremium ?? 0);
                      const disc = getDiscountPercent(sale, coret);
                      return (
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Harga Coret (Rp, opsional)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={5000}
                            placeholder="0 = tanpa coret"
                            value={coret > 0 ? coret : ''}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                hargaCoretPolyesterPremium:
                                  e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-mono tabular-nums"
                          />
                          <p className="mt-1 text-[10px] tabular-nums">
                            {disc > 0 ? (
                              <span className="font-semibold text-emerald-700">
                                Tampil coret · Hemat {disc}%
                              </span>
                            ) : coret > 0 ? (
                              <span className="text-amber-700">
                                Harus lebih besar dari harga jual
                              </span>
                            ) : (
                              <span className="text-slate-400">
                                Kosongkan / 0 untuk tanpa coret
                              </span>
                            )}
                          </p>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="space-y-2.5 p-3 rounded-lg bg-white border border-slate-200">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-0.5">
                        Harga Taslan (Rp)
                      </label>
                      <p className="text-[11px] text-slate-500 mb-1">
                        Hitam · 2 List Merah
                      </p>
                      <input
                        type="number"
                        min={50000}
                        step={5000}
                        required
                        value={editingProduct.hargaTaslan ?? editingProduct.hargaDasar}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          const standar = Number(
                            editingProduct.hargaPolyesterStandar ??
                              editingProduct.hargaPolyester ??
                              editingProduct.hargaDasar
                          );
                          const premium = Number(
                            editingProduct.hargaPolyesterPremium ??
                              editingProduct.hargaDasar
                          );
                          setEditingProduct({
                            ...editingProduct,
                            hargaTaslan: val,
                            hargaDasar: Math.min(standar, premium, val),
                          });
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums"
                      />
                    </div>
                    {(() => {
                      const sale = Number(
                        editingProduct.hargaTaslan ?? editingProduct.hargaDasar
                      );
                      const coret = Number(editingProduct.hargaCoretTaslan ?? 0);
                      const disc = getDiscountPercent(sale, coret);
                      return (
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Harga Coret (Rp, opsional)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={5000}
                            placeholder="0 = tanpa coret"
                            value={coret > 0 ? coret : ''}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                hargaCoretTaslan:
                                  e.target.value === '' ? 0 : Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-mono tabular-nums"
                          />
                          <p className="mt-1 text-[10px] tabular-nums">
                            {disc > 0 ? (
                              <span className="font-semibold text-emerald-700">
                                Tampil coret · Hemat {disc}%
                              </span>
                            ) : coret > 0 ? (
                              <span className="text-amber-700">
                                Harus lebih besar dari harga jual
                              </span>
                            ) : (
                              <span className="text-slate-400">
                                Kosongkan / 0 untuk tanpa coret
                              </span>
                            )}
                          </p>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ketahanan Anti Air
                  </label>
                  <input
                    type="text"
                    maxLength={30}
                    value={editingProduct.ratingAntiAir}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, ratingAntiAir: e.target.value })
                    }
                    placeholder="4.000 mm"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Proteksi UV
                  </label>
                  <input
                    type="text"
                    maxLength={30}
                    value={editingProduct.ratingUV}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, ratingUV: e.target.value })
                    }
                    placeholder="UPF 50+"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Skor Urutan Populer (0-100)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={editingProduct.popularitas}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        popularitas: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <label className="block text-xs font-bold text-slate-900">
                  Foto Utama Produk (Rasio Square 1:1)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <img
                    src={editingProduct.gambar}
                    alt="Foto utama 1:1"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover border border-slate-300 bg-white shrink-0"
                  />
                  <select
                    value={
                      COVER_IMAGE_PRESETS.some((p) => p.url === editingProduct.gambar)
                        ? editingProduct.gambar
                        : ''
                    }
                    onChange={(e) =>
                      e.target.value &&
                      setEditingProduct({ ...editingProduct, gambar: e.target.value })
                    }
                    className="flex-1 min-w-[200px] h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option value="">-- Pilih Preset Studio / Upload Sendiri --</option>
                    {COVER_IMAGE_PRESETS.map((preset) => (
                      <option key={preset.url} value={preset.url}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer">
                    {uploadingProductImg ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    Upload Foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    5 Foto Detail Lainnya (Klik untuk mengganti dari file Anda)
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {getProductGalleryImages(editingProduct).map((gUrl, idx) => (
                      <label
                        key={`${idx}-${gUrl.slice(0, 24)}`}
                        className="group relative aspect-square rounded-lg overflow-hidden border border-slate-300 bg-white cursor-pointer"
                        title={`Ganti Foto Detail ${idx + 1}`}
                      >
                        <img
                          src={gUrl}
                          alt={`Galeri detail ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-slate-950/70 text-[10px] font-medium text-white text-center py-0.5 opacity-90 group-hover:opacity-100">
                          Ganti #{idx + 1}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleGallerySlotUpload(idx, e)}
                          className="sr-only"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Pilih Merek Mobil yang Cocok (Klik untuk aktifkan)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {brandCategories.map((b) => {
                    const selected = brandsInput
                      .split(',')
                      .map((s) => s.trim().toLowerCase())
                      .includes(b.name.toLowerCase());
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => toggleBrandChip(b.name)}
                        className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors ${
                          selected
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {b.name}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={brandsInput}
                  onChange={(e) => setBrandsInput(e.target.value)}
                  placeholder={brandCategories.slice(0, 4).map((b) => b.name).join(', ')}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Contoh Tipe Mobil (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={modelsInput}
                    onChange={(e) => setModelsInput(e.target.value)}
                    placeholder="Avanza, Innova Zenix, Xpander"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Keunggulan Konstruksi (1 poin per baris)
                  </label>
                  <textarea
                    rows={2}
                    value={featuresInput}
                    onChange={(e) => setFeaturesInput(e.target.value)}
                    placeholder="Stok siap kirim sesuai tipe mobil&#10;Anti air & UV UPF 50+"
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Deskripsi Produk Lengkap (Rich Text)
                </label>
                <RichTextEditor
                  value={editingProduct.deskripsi}
                  maxLength={15000}
                  uploadFolder="products"
                  getAuthToken={async () => {
                    try {
                      return user ? await user.getIdToken() : null;
                    } catch {
                      return null;
                    }
                  }}
                  onChange={(html) =>
                    setEditingProduct({
                      ...editingProduct,
                      deskripsi: sanitizeRichHtml(html).slice(0, 15000),
                    })
                  }
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="h-10 px-4 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="h-10 px-5 inline-flex items-center gap-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors"
                >
                  {savingProduct && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Simpan &amp; Sinkronkan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Payment Proof Zoom Modal */}
      {proofModalOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Bukti pembayaran ${proofModalOrder.orderCode}`}
          onClick={() => setProofModalOrder(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Bukti Pembayaran · {proofModalOrder.orderCode}
                </h2>
                <p className="text-xs text-slate-500">
                  {proofModalOrder.customerName} ·{' '}
                  <strong className="font-mono text-slate-900">
                    {formatCurrencyIDR(proofModalOrder.totalPrice)}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProofModalOrder(null)}
                aria-label="Tutup pratinjau bukti"
                className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center">
              <img
                src={proofModalOrder.paymentProofUrl}
                alt={`Bukti transfer ${proofModalOrder.orderCode}`}
                className="max-h-[60vh] w-auto object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setProofModalOrder(null)}
                className="h-9 px-4 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={updatingOrderId === proofModalOrder.id}
                onClick={() => {
                  const id = proofModalOrder.id;
                  handleStatusUpdate(id, 'Sedang Diproses', { rejectionReason: '' });
                  setProofModalOrder(null);
                }}
                className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verifikasi &amp; Proses Pesanan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* A6 Shipping Label Print Modal (Single & Batch) */}
      {labelModalOrders && labelModalOrders.length > 0 && (
        <ShippingLabelPrintModal
          orders={labelModalOrders}
          settings={settings}
          onClose={() => setLabelModalOrders(null)}
        />
      )}
    </div>
  );
};
