import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Package,
  QrCode,
  Truck,
  Upload,
} from 'lucide-react';
import { useSiteSettings } from '../context/SiteContext';
import {
  fetchOrderById,
  submitPaymentProofToFirestore,
  updateOrderPaymentMethod,
} from '../lib/firebase';
import { compressImageFile } from '../lib/imageUpload';
import {
  findLocalOrderById,
  formatCurrencyIDR,
  isOrderExpired,
  saveLocalOrder,
  updateLocalOrder,
} from '../lib/whatsapp';
import { OrderStatus, PreOrderRecord } from '../types/nuscart';

function formatCountdown(deadlineIso?: string): { text: string; expired: boolean } {
  if (!deadlineIso) return { text: '24:00:00', expired: false };
  const diff = Date.parse(deadlineIso) - Date.now();
  if (Number.isNaN(diff)) return { text: '24:00:00', expired: false };
  if (diff <= 0) return { text: '00:00:00', expired: true };
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return { text: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`, expired: false };
}

function statusBadgeStyle(status: OrderStatus): string {
  switch (status) {
    case 'Selesai':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Dikirim':
      return 'bg-blue-50 text-blue-800 border-blue-200';
    case 'Sedang Diproses':
    case 'Sedang Dikemas':
    case 'Quality Control':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'Menunggu Verifikasi':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Bukti Ditolak':
    case 'Kedaluwarsa':
      return 'bg-red-50 text-red-800 border-red-200';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
}

export const PaymentPage: React.FC = () => {
  const { orderId = '' } = useParams<{ orderId: string }>();
  const { settings } = useSiteSettings();

  const [order, setOrder] = useState<PreOrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState<'qris' | 'bank' | null>(null);
  const [savingMethod, setSavingMethod] = useState(false);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [proofPreview, setProofPreview] = useState<string>('');
  const [proofName, setProofName] = useState<string>('');
  const [compressing, setCompressing] = useState(false);
  const [submittingProof, setSubmittingProof] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const localMatch = findLocalOrderById(orderId);
    if (localMatch) {
      setOrder(localMatch);
      if (localMatch.paymentMethod === 'qris' || localMatch.paymentMethod === 'bank') {
        setSelectedMethod(localMatch.paymentMethod);
      }
    }

    fetchOrderById(orderId)
      .then((cloudOrder) => {
        if (!active) return;
        if (cloudOrder) {
          setOrder(cloudOrder);
          saveLocalOrder(cloudOrder);
          if (cloudOrder.paymentMethod === 'qris' || cloudOrder.paymentMethod === 'bank') {
            setSelectedMethod(cloudOrder.paymentMethod);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  const countdown = useMemo(() => {
    void tick;
    return formatCountdown(order?.paymentDeadlineIso);
  }, [order?.paymentDeadlineIso, tick]);

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setErrorMsg('Gagal menyalin otomatis. Silakan salin manual.');
    }
  };

  const handleChooseMethod = async (method: 'qris' | 'bank') => {
    if (!order) return;
    setSelectedMethod(method);
    setErrorMsg('');
    if (
      (order.status === 'Menunggu Pembayaran' || order.status === 'Bukti Ditolak') &&
      order.paymentMethod !== method
    ) {
      setSavingMethod(true);
      try {
        await updateOrderPaymentMethod(order.id, method);
        const updated = { ...order, paymentMethod: method };
        setOrder(updated);
        updateLocalOrder(order.id, { paymentMethod: method });
      } catch {
        // Still allow viewing instructions even if transient network/permission issue occurs
        updateLocalOrder(order.id, { paymentMethod: method });
      } finally {
        setSavingMethod(false);
      }
    }
  };

  const handleProofFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setCompressing(true);
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 900,
        maxHeight: 1200,
        mimeType: 'image/webp',
        quality: 0.78,
        maxLength: 112000,
      });
      setProofPreview(compressed);
      setProofName(file.name);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal membaca file gambar bukti pembayaran.'
      );
    } finally {
      setCompressing(false);
    }
  };

  const handleSubmitProof = async () => {
    if (!order || !selectedMethod) {
      setErrorMsg('Pilih metode pembayaran (QRIS atau Rekening Bank) terlebih dahulu.');
      return;
    }
    if (!proofPreview) {
      setErrorMsg('Unggah foto atau screenshot bukti pembayaran terlebih dahulu.');
      return;
    }
    setSubmittingProof(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const submittedAt = await submitPaymentProofToFirestore({
        orderId: order.id,
        paymentMethod: selectedMethod,
        paymentProofUrl: proofPreview,
        paymentProofName: proofName,
      });
      const updated: PreOrderRecord = {
        ...order,
        paymentMethod: selectedMethod,
        paymentProofUrl: proofPreview,
        paymentProofName: proofName,
        paymentSubmittedAt: submittedAt,
        rejectionReason: '',
        status: 'Menunggu Verifikasi',
      };
      setOrder(updated);
      updateLocalOrder(order.id, {
        paymentMethod: selectedMethod,
        paymentSubmittedAt: submittedAt,
        rejectionReason: '',
        status: 'Menunggu Verifikasi',
      });
      setProofPreview('');
      setProofName('');
      setSuccessMsg(
        'Bukti pembayaran berhasil dikirim! Admin Nuscart akan segera memverifikasi pesanan Anda.'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal mengirim bukti pembayaran. Mohon coba kembali.'
      );
    } finally {
      setSubmittingProof(false);
    }
  };

  if (loading && !order) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6 bg-slate-50">
        <div className="inline-flex items-center gap-3 text-sm text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-blue-700" />
          Memuat rincian pesanan &amp; pembayaran...
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-amber-600 mx-auto" />
          <h1 className="font-display text-xl font-bold text-slate-900">
            Pesanan Tidak Ditemukan
          </h1>
          <p className="text-sm text-slate-600">
            Pastikan tautan pembayaran sudah benar atau periksa daftar pesanan Anda.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              to="/pesanan"
              className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
            >
              Lihat Pesanan Saya
            </Link>
            <Link
              to="/katalog"
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Ke Katalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const expired = isOrderExpired(order) || (order.status === 'Menunggu Pembayaran' && countdown.expired);
  const canPayOrUpload =
    (order.status === 'Menunggu Pembayaran' || order.status === 'Bukti Ditolak') && !expired;

  const hasBank2 = Boolean(settings.bankName2 && settings.bankAccountNumber2);
  const displayItems =
    order.items && order.items.length > 0
      ? order.items
      : [
          {
            productId: order.productId,
            productName: order.productName,
            image: '',
            carBrand: order.carBrand,
            carModel: order.carModel,
            carYear: order.carYear,
            material: order.material,
            colorLabel: order.color,
            unitPrice: Math.round((order.subtotal ?? order.totalPrice) / Math.max(1, order.quantity)),
            quantity: order.quantity,
          },
        ];

  return (
    <div className="bg-section-mist min-h-screen py-8 lg:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/pesanan"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Lihat Semua Pesanan Saya
          </Link>
          <span
            className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-md border ${statusBadgeStyle(
              expired && order.status === 'Menunggu Pembayaran' ? 'Kedaluwarsa' : order.status
            )}`}
          >
            {expired && order.status === 'Menunggu Pembayaran' ? 'Kedaluwarsa' : order.status}
          </span>
        </div>

        {/* Order Header & Countdown */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500">Kode Pesanan</div>
            <div className="flex items-center gap-2 mt-0.5">
              <h1 className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {order.orderCode}
              </h1>
              <button
                type="button"
                onClick={() => copyValue('code', order.orderCode)}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
              >
                {copiedKey === 'code' ? (
                  <Check className="w-3 h-3 text-emerald-700" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copiedKey === 'code' ? 'Disalin' : 'Salin'}
              </button>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Simpan tautan halaman ini atau cek lewat menu <strong>Pesanan Saya</strong>.
            </div>
          </div>

          <div className="sm:text-right">
            <div className="text-xs font-medium text-slate-500">Total Pembayaran</div>
            <div className="flex sm:justify-end items-center gap-2 mt-0.5">
              <span className="font-mono text-2xl font-bold text-blue-700 tabular-nums">
                {formatCurrencyIDR(order.totalPrice)}
              </span>
              <button
                type="button"
                onClick={() => copyValue('amount', String(order.totalPrice))}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md"
              >
                {copiedKey === 'amount' ? (
                  <Check className="w-3 h-3 text-emerald-700" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copiedKey === 'amount' ? 'Disalin' : 'Salin'}
              </button>
            </div>
            {canPayOrUpload && order.paymentDeadlineIso && (
              <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <Clock className="w-3.5 h-3.5" />
                Selesaikan dalam{' '}
                <span className="font-mono tabular-nums">{countdown.text}</span>
              </div>
            )}
          </div>
        </div>

        {/* Rejected Proof Alert */}
        {order.status === 'Bukti Ditolak' && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-red-900 leading-relaxed">
              <strong className="font-semibold">Bukti transfer sebelumnya perlu diunggah ulang.</strong>{' '}
              {order.rejectionReason
                ? `Catatan admin: ${order.rejectionReason}`
                : 'Mohon unggah ulang foto bukti transfer yang jelas sesuai nominal.'}
            </div>
          </div>
        )}

        {/* Expired Alert */}
        {expired && order.status === 'Menunggu Pembayaran' && (
          <div className="p-5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 space-y-2">
            <div className="font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Batas Waktu Pembayaran 24 Jam Telah Berakhir
            </div>
            <p className="text-xs text-red-800">
              Silakan buat pesanan baru dari katalog jika Anda masih ingin membeli produk tersebut.
            </p>
            <Link
              to="/katalog"
              className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg"
            >
              Kembali ke Katalog
            </Link>
          </div>
        )}

        {successMsg && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-sm text-emerald-900">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Payment Methods / Instructions / Proof Upload OR Status Timeline */}
          <div className="lg:col-span-7 space-y-6">
            {canPayOrUpload ? (
              <>
                {/* Step 1: Choose Payment Method */}
                <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-slate-900">
                      1. Pilih Metode Pembayaran
                    </h2>
                    {savingMethod && <Loader2 className="w-4 h-4 animate-spin text-blue-700" />}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleChooseMethod('qris')}
                      aria-pressed={selectedMethod === 'qris'}
                      className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 ${
                        selectedMethod === 'qris'
                          ? 'border-blue-700 bg-blue-50/70 ring-1 ring-blue-700/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                        <QrCode className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">QRIS</div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          Scan dari semua e-wallet &amp; mobile banking
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleChooseMethod('bank')}
                      aria-pressed={selectedMethod === 'bank'}
                      className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 ${
                        selectedMethod === 'bank'
                          ? 'border-blue-700 bg-blue-50/70 ring-1 ring-blue-700/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">
                          Transfer Rekening
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {settings.bankName || 'Transfer Bank'} · Siap tombol salin
                        </div>
                      </div>
                    </button>
                  </div>
                </section>

                {/* Step 2: Instructions (Shown ONLY AFTER method selected!) */}
                {selectedMethod && (
                  <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                    <h2 className="font-display text-base font-bold text-slate-900">
                      2. Cara Pembayaran ({selectedMethod === 'qris' ? 'QRIS' : 'Transfer Rekening'})
                    </h2>

                    {selectedMethod === 'qris' ? (
                      <div className="space-y-4">
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center text-center gap-3">
                          {settings.qrisImageUrl ? (
                            <img
                              src={settings.qrisImageUrl}
                              alt={`QRIS ${settings.qrisMerchantName}`}
                              className="w-64 max-w-full rounded-lg border border-slate-200 bg-white p-2 object-contain"
                            />
                          ) : (
                            <div className="w-56 h-56 rounded-lg border border-dashed border-slate-300 bg-white flex flex-col items-center justify-center p-4 text-center gap-2">
                              <QrCode className="w-12 h-12 text-slate-300" />
                              <p className="text-xs text-slate-500">
                                Gambar QRIS belum diunggah oleh admin di menu Pengaturan Website.
                              </p>
                            </div>
                          )}
                          <div>
                            <div className="text-xs font-bold text-slate-900">
                              {settings.qrisMerchantName || settings.companyName}
                            </div>
                            <div className="font-mono text-lg font-bold text-blue-700 mt-0.5 tabular-nums">
                              {formatCurrencyIDR(order.totalPrice)}
                            </div>
                          </div>
                        </div>

                        <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                          <li>Buka aplikasi e-wallet (GoPay, OVO, DANA, ShopeePay) atau mobile banking Anda.</li>
                          <li>Pilih menu <strong>Scan / Bayar QRIS</strong> lalu arahkan ke kode QR di atas.</li>
                          <li>
                            Masukkan nominal tepat{' '}
                            <strong className="font-mono tabular-nums">
                              {formatCurrencyIDR(order.totalPrice)}
                            </strong>
                            .
                          </li>
                          <li>Selesaikan pembayaran sebelum 24 jam dan simpan screenshot bukti transaksi.</li>
                        </ol>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <div className="text-xs font-semibold text-slate-500">
                                {settings.bankName || 'Bank Transfer'}
                              </div>
                              <div className="font-mono text-xl font-bold text-slate-900 tabular-nums tracking-wide mt-0.5">
                                {settings.bankAccountNumber || 'Belum diatur admin'}
                              </div>
                              <div className="text-xs text-slate-600 mt-0.5">
                                a.n. {settings.bankAccountHolder || settings.companyName}
                              </div>
                            </div>
                            {settings.bankAccountNumber && (
                              <button
                                type="button"
                                onClick={() =>
                                  copyValue('bank1', settings.bankAccountNumber)
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 rounded-lg whitespace-nowrap shrink-0"
                              >
                                {copiedKey === 'bank1' ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                {copiedKey === 'bank1' ? 'Tersalin' : 'Salin Rekening'}
                              </button>
                            )}
                          </div>

                          {hasBank2 && (
                            <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                              <div>
                                <div className="text-xs font-semibold text-slate-500">
                                  {settings.bankName2}
                                </div>
                                <div className="font-mono text-lg font-bold text-slate-900 tabular-nums tracking-wide mt-0.5">
                                  {settings.bankAccountNumber2}
                                </div>
                                <div className="text-xs text-slate-600 mt-0.5">
                                  a.n. {settings.bankAccountHolder2 || settings.companyName}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  copyValue('bank2', settings.bankAccountNumber2)
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 rounded-lg whitespace-nowrap shrink-0"
                              >
                                {copiedKey === 'bank2' ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                {copiedKey === 'bank2' ? 'Tersalin' : 'Salin Rekening'}
                              </button>
                            </div>
                          )}
                        </div>

                        <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                          <li>Salin nomor rekening tujuan di atas dan lakukan transfer via ATM / mobile banking.</li>
                          <li>
                            Pastikan nominal transfer tepat{' '}
                            <strong className="font-mono tabular-nums">
                              {formatCurrencyIDR(order.totalPrice)}
                            </strong>
                            .
                          </li>
                          <li>Simpan foto struk atau screenshot bukti transfer yang berhasil.</li>
                        </ol>
                      </div>
                    )}

                    {settings.paymentInstructionsNote && (
                      <p className="text-xs text-slate-600 bg-blue-50/50 border border-blue-100 rounded-lg p-3 leading-relaxed">
                        {settings.paymentInstructionsNote}
                      </p>
                    )}

                    {/* Step 3: Upload Payment Proof */}
                    <div className="pt-4 border-t border-slate-100 space-y-3">
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        3. Upload Bukti Pembayaran
                      </h3>

                      <label className="block border-2 border-dashed border-slate-300 hover:border-blue-600 rounded-xl p-5 text-center cursor-pointer bg-slate-50 transition-colors">
                        {proofPreview ? (
                          <div className="space-y-2">
                            <img
                              src={proofPreview}
                              alt="Pratinjau bukti transfer"
                              className="max-h-64 mx-auto rounded-lg border border-slate-200 bg-white object-contain"
                            />
                            <div className="text-xs text-slate-600">
                              {proofName} · Klik untuk ganti gambar
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {compressing ? (
                              <Loader2 className="w-8 h-8 animate-spin text-blue-700 mx-auto" />
                            ) : (
                              <Upload className="w-8 h-8 text-slate-400 mx-auto" />
                            )}
                            <div className="text-sm font-semibold text-slate-800">
                              {compressing
                                ? 'Memproses gambar...'
                                : 'Klik untuk Upload Foto / Screenshot Bukti'}
                            </div>
                            <div className="text-xs text-slate-500">
                              Format JPG, PNG, atau WebP (otomatis dikompres)
                            </div>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProofFileChange}
                          className="sr-only"
                        />
                      </label>

                      <button
                        type="button"
                        disabled={!proofPreview || submittingProof || compressing}
                        onClick={handleSubmitProof}
                        className="w-full h-12 px-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 rounded-lg transition-colors"
                      >
                        {submittingProof ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        Kirim Bukti Pembayaran untuk Diverifikasi
                      </button>
                    </div>
                  </section>
                )}
              </>
            ) : (
              /* Status Card when proof submitted / processing / shipped / completed */
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex items-start gap-3">
                  {order.status === 'Dikirim' ? (
                    <Truck className="w-6 h-6 text-blue-700 shrink-0 mt-0.5" />
                  ) : order.status === 'Selesai' ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <Package className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Status Pesanan: {order.status}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                      {order.status === 'Menunggu Verifikasi' &&
                        'Bukti pembayaran Anda sudah diterima dan masuk ke dashboard admin Nuscart untuk diverifikasi.'}
                      {order.status === 'Sedang Diproses' &&
                        'Pembayaran telah diverifikasi! Pesanan Anda sedang disiapkan dan dikemas rapi oleh tim gudang.'}
                      {order.status === 'Dikirim' &&
                        `Paket Anda telah diserahkan ke kurir ${order.shippingCourier || ''}. Pantau pengiriman dengan nomor resi di bawah.`}
                      {order.status === 'Selesai' &&
                        'Pesanan telah selesai. Terima kasih telah berbelanja di Nuscart!'}
                    </p>
                  </div>
                </div>

                {order.trackingNumber && (
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-blue-800">
                        Nomor Resi {order.shippingCourier || 'Kurir'}
                      </div>
                      <div className="font-mono text-lg font-bold text-blue-950 tabular-nums mt-0.5">
                        {order.trackingNumber}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue('resi', order.trackingNumber || '')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-800 bg-white border border-blue-200 rounded-lg"
                    >
                      {copiedKey === 'resi' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedKey === 'resi' ? 'Disalin' : 'Salin Resi'}
                    </button>
                  </div>
                )}

                {order.paymentProofUrl && (
                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <div className="text-xs font-semibold text-slate-700">
                      Bukti Pembayaran yang Diunggah ({order.paymentMethod === 'qris' ? 'QRIS' : 'Transfer Bank'})
                    </div>
                    <img
                      src={order.paymentProofUrl}
                      alt="Bukti pembayaran"
                      className="max-h-72 rounded-lg border border-slate-200 bg-slate-50 object-contain"
                    />
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Right: Order Details Summary */}
          <aside className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h2 className="font-display text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                Rincian Produk &amp; Pengiriman
              </h2>

              <div className="divide-y divide-slate-100">
                {displayItems.map((it, idx) => (
                  <div key={`${it.productId}-${idx}`} className="py-2.5 flex justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900">{it.productName}</div>
                      <div className="text-slate-600">
                        {it.carBrand} {it.carModel} ({it.carYear})
                      </div>
                      <div className="text-blue-700">
                        {it.material} · {it.quantity} unit
                      </div>
                    </div>
                    <div className="font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatCurrencyIDR(it.unitPrice * it.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Produk</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrencyIDR(order.subtotal ?? order.totalPrice)}
                  </span>
                </div>
                {typeof order.shippingCost === 'number' && (
                  <div className="flex justify-between text-slate-600">
                    <span>
                      Ongkir {order.shippingCourier || ''}{' '}
                      {order.shippingWeightKg ? `(${order.shippingWeightKg} kg)` : ''}
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatCurrencyIDR(order.shippingCost)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-slate-900 text-sm pt-2 border-t border-slate-200">
                  <span>Total Bayar</span>
                  <span className="font-mono text-blue-700 tabular-nums">
                    {formatCurrencyIDR(order.totalPrice)}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs space-y-1">
                <div className="font-semibold text-slate-900">Penerima &amp; Alamat</div>
                <div className="text-slate-700">
                  {order.customerName} ·{' '}
                  <span className="font-mono tabular-nums">{order.customerPhone}</span>
                </div>
                <div className="text-slate-600 leading-relaxed">{order.shippingAddress}</div>
                {order.notes && (
                  <div className="text-slate-500 pt-1">Catatan: {order.notes}</div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
