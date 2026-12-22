import { COMPANY_INFO, getMaterialVariant } from '../data/catalog';
import { PreOrderInput, PreOrderRecord } from '../types/nuscart';

const LOCAL_ORDERS_STORAGE_KEY = 'nuscart_local_preorders_v1';

export interface WhatsAppTargetConfig {
  whatsappIntl?: string;
  companyName?: string;
  domain?: string;
}

export function formatCurrencyIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateOrderCode(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `NSC-${year}-${suffix}`;
}

export function buildWhatsAppOrderUrl(
  order: PreOrderInput & { orderCode?: string },
  config?: WhatsAppTargetConfig
): string {
  const companyName = config?.companyName || COMPANY_INFO.companyName;
  const domain = config?.domain || COMPANY_INFO.domain;
  const whatsappIntl = config?.whatsappIntl || COMPANY_INFO.whatsappIntl;
  const variantSpec = getMaterialVariant(order.material);
  const colorDisplay = order.color || variantSpec.waColorLabel;

  const lines = [
    `Halo *${companyName}* (${domain}),`,
    `Saya ingin memesan *Cover Mobil Siap Kirim* sesuai pilihan merek dan tipe kendaraan berikut:`,
    '',
    order.orderCode ? `*Kode Referensi:* ${order.orderCode}` : null,
    `*Produk:* ${order.productName}`,
    `*Merek & Tipe Mobil:* ${order.carBrand} ${order.carModel} (${order.carYear})`,
    `*Varian Bahan:* ${order.material}`,
    `*Warna Baku:* ${colorDisplay}`,
    `*Jumlah:* ${order.quantity} unit`,
    `*Estimasi Total:* ${formatCurrencyIDR(order.totalPrice)}`,
    '',
    `*Data Pemesan:*`,
    `Nama: ${order.customerName}`,
    `No. WhatsApp: ${order.customerPhone}`,
    `Alamat Kirim: ${order.shippingAddress}`,
    order.notes ? `Catatan Khusus: ${order.notes}` : null,
    '',
    `Mohon konfirmasi total ongkos kirim & metode pembayaran untuk pengiriman segera. Terima kasih.`,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  return `https://wa.me/${whatsappIntl}?text=${encodeURIComponent(lines)}`;
}

export function buildWhatsAppInquiryUrl(
  message: string,
  whatsappIntl?: string
): string {
  const target = whatsappIntl || COMPANY_INFO.whatsappIntl;
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

export function generateGuestAccessToken(length = 20): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let token = '';
  for (let i = 0; i < length; i += 1) {
    token += chars[bytes[i] % chars.length];
  }
  return token;
}

export function isOrderExpired(order: PreOrderRecord): boolean {
  if (order.status === 'Kedaluwarsa') return true;
  if (order.status !== 'Menunggu Pembayaran') return false;
  if (!order.paymentDeadlineIso) return false;
  const deadlineMs = Date.parse(order.paymentDeadlineIso);
  if (Number.isNaN(deadlineMs)) return false;
  return Date.now() > deadlineMs;
}

export function loadLocalOrders(): PreOrderRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalOrder(record: PreOrderRecord): PreOrderRecord[] {
  const existing = loadLocalOrders();
  const deduped = existing.filter(
    (item) => item.id !== record.id && item.orderCode !== record.orderCode
  );
  // Avoid storing large base64 proof images inside localStorage quota
  const compactRecord: PreOrderRecord = {
    ...record,
    paymentProofUrl:
      record.paymentProofUrl && record.paymentProofUrl.length > 5000
        ? ''
        : record.paymentProofUrl,
  };
  const next = [compactRecord, ...deduped].slice(0, 30);
  try {
    localStorage.setItem(LOCAL_ORDERS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

export function findLocalOrderById(orderId: string): PreOrderRecord | undefined {
  return loadLocalOrders().find(
    (item) => item.id === orderId || item.orderCode === orderId
  );
}

export function updateLocalOrder(
  orderId: string,
  patch: Partial<PreOrderRecord>
): PreOrderRecord | undefined {
  const existing = loadLocalOrders();
  let updated: PreOrderRecord | undefined;
  const next = existing.map((item) => {
    if (item.id === orderId || item.orderCode === orderId) {
      updated = { ...item, ...patch };
      return updated;
    }
    return item;
  });
  if (updated) {
    try {
      const compact = next.map((r) => ({
        ...r,
        paymentProofUrl:
          r.paymentProofUrl && r.paymentProofUrl.length > 5000
            ? ''
            : r.paymentProofUrl,
      }));
      localStorage.setItem(LOCAL_ORDERS_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }
  return updated;
}
