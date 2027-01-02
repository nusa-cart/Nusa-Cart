import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Cloud,
  Copy,
  CreditCard,
  Loader2,
  LogIn,
  LogOut,
  PackageCheck,
  RefreshCw,
  Shield,
  Truck,
} from 'lucide-react';
import {
  fetchAllOrdersForAdmin,
  fetchOrderById,
  fetchUserOrders,
  getGoogleAuthErrorMessage,
  isAdminUser,
  signInWithGoogle,
  signOutUser,
  subscribeAuth,
  updateOrderStatusInFirestore,
} from '../lib/firebase';
import {
  formatCurrencyIDR,
  isOrderExpired,
  loadLocalOrders,
  updateLocalOrder,
} from '../lib/whatsapp';
import { OrderStatus, PreOrderRecord } from '../types/nuscart';

const STATUS_OPTIONS: OrderStatus[] = [
  'Menunggu Pembayaran',
  'Menunggu Verifikasi',
  'Sedang Diproses',
  'Dikirim',
  'Selesai',
  'Bukti Ditolak',
  'Kedaluwarsa',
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

export const OrdersPage: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [localOrders, setLocalOrders] = useState<PreOrderRecord[]>([]);
  const [cloudOrders, setCloudOrders] = useState<PreOrderRecord[]>([]);
  const [adminOrders, setAdminOrders] = useState<PreOrderRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'my' | 'admin'>('my');
  const [loading, setLoading] = useState(false);
  const [syncingGuest, setSyncingGuest] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const isAdmin = isAdminUser(user);

  const syncLocalOrdersFromCloud = async (initialLocal: PreOrderRecord[]) => {
    const candidates = initialLocal.filter((o) => o.id && o.id.includes('_'));
    if (candidates.length === 0) return;

    setSyncingGuest(true);
    try {
      const results = await Promise.all(
        candidates.slice(0, 12).map(async (local) => {
          const fresh = await fetchOrderById(local.id);
          if (fresh) {
            updateLocalOrder(fresh.id, fresh);
            return fresh;
          }
          return null;
        })
      );
      const updatedMap = new Map<string, PreOrderRecord>();
      for (const r of results) {
        if (r) updatedMap.set(r.id, r);
      }
      if (updatedMap.size > 0) {
        setLocalOrders((prev) => prev.map((ord) => updatedMap.get(ord.id) ?? ord));
      }
    } finally {
      setSyncingGuest(false);
    }
  };

  useEffect(() => {
    const initial = loadLocalOrders();
    setLocalOrders(initial);
    syncLocalOrdersFromCloud(initial);

    const unsub = subscribeAuth((currentUser, ready) => {
      setUser(currentUser);
      setAuthReady(ready);
    });
    return unsub;
  }, []);

  const loadOrders = async (currentUser: User | null) => {
    if (!currentUser) {
      setCloudOrders([]);
      setAdminOrders([]);
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const myCloud = await fetchUserOrders();
      setCloudOrders(myCloud);
      if (isAdminUser(currentUser)) {
        const allAdmin = await fetchAllOrdersForAdmin();
        setAdminOrders(allAdmin);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? 'Gagal memuat pesanan cloud. Periksa koneksi atau izin akses Anda.'
          : 'Gagal memuat data pesanan.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authReady) {
      loadOrders(user);
    }
  }, [authReady, user]);

  const handleRefreshAll = async () => {
    const latestLocal = loadLocalOrders();
    setLocalOrders(latestLocal);
    await Promise.all([
      syncLocalOrdersFromCloud(latestLocal),
      user ? loadOrders(user) : Promise.resolve(),
    ]);
  };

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

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingId(orderId);
    setErrorMsg('');
    try {
      await updateOrderStatusInFirestore(orderId, nextStatus);
      setAdminOrders((prev) =>
        prev.map((ord) =>
          ord.id === orderId ? { ...ord, status: nextStatus } : ord
        )
      );
      setCloudOrders((prev) =>
        prev.map((ord) =>
          ord.id === orderId ? { ...ord, status: nextStatus } : ord
        )
      );
    } catch {
      setErrorMsg('Gagal memperbarui status pesanan.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  // Merge cloud orders and local-only guest orders without duplicates
  const mergedMyOrders = React.useMemo(() => {
    const cloudCodes = new Set(cloudOrders.map((o) => o.orderCode));
    const localOnly = localOrders.filter((o) => !cloudCodes.has(o.orderCode));
    return [...cloudOrders, ...localOnly];
  }, [cloudOrders, localOrders]);

  const displayedOrders =
    activeTab === 'admin' && isAdmin ? adminOrders : mergedMyOrders;

  return (
    <div className="bg-section-sand min-h-screen py-10 lg:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header & Auth Controls */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <p className="text-xs font-semibold text-blue-700 mb-1">
              Manajemen &amp; Pelacakan Pesanan
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Pesanan Cover Mobil Saya
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Selesaikan pembayaran, upload bukti transfer, dan pantau status verifikasi hingga nomor resi J&amp;T/JNE langsung di sini.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={syncingGuest || loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${syncingGuest || loading ? 'animate-spin' : ''}`}
              />
              Perbarui Status
            </button>

            {!user ? (
              <button
                type="button"
                disabled={signingIn}
                onClick={handleSignIn}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
              >
                {signingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                {signingIn ? 'Membuka Google...' : 'Masuk Google (Sinkron Akun)'}
              </button>
            ) : (
              <div className="flex items-center gap-3 pl-2">
                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-900">
                    {user.displayName || user.email}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isAdmin ? 'Admin PT Nusacart Asri Niaga' : 'Akun Tersinkron Cloud'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => signOutUser()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Keluar
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Admin Mode Tab Switcher */}
        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setActiveTab('my')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeTab === 'my'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pesanan Saya ({mergedMyOrders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeTab === 'admin'
                    ? 'bg-white text-blue-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Ringkasan Semua Pesanan ({adminOrders.length})
              </button>
            </div>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap"
            >
              Buka Verifikasi Bukti di Dashboard Admin
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
          >
            {errorMsg}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 flex items-center justify-center gap-3 text-sm text-slate-600">
            <Loader2 className="w-5 h-5 animate-spin text-blue-700" />
            Memuat daftar pesanan...
          </div>
        ) : displayedOrders.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
              <PackageCheck className="w-6 h-6" />
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Belum ada pesanan tersimpan
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Pilih seri cover mobil siap kirim di katalog, masukkan ke keranjang, cek ongkir J&amp;T/JNE, lalu lanjutkan ke pembayaran. Anda dapat memesan sebagai tamu tanpa login.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                to="/katalog"
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                Pilih Cover di Katalog
              </Link>
              <Link
                to="/keranjang"
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Buka Keranjang
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedOrders.map((order) => {
              const expired = isOrderExpired(order);
              const displayStatus: OrderStatus =
                expired && order.status === 'Menunggu Pembayaran'
                  ? 'Kedaluwarsa'
                  : order.status;
              const needsPayment =
                displayStatus === 'Menunggu Pembayaran' ||
                displayStatus === 'Bukti Ditolak';
              const hasOnlinePayment = order.id && order.id.includes('_');
              const itemCount =
                order.items && order.items.length > 0
                  ? order.items.reduce((acc, it) => acc + it.quantity, 0)
                  : order.quantity;

              return (
                <article
                  key={order.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                          {order.orderCode}
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-md border ${statusStyle(
                            displayStatus
                          )}`}
                        >
                          {displayStatus}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Cloud className="w-3.5 h-3.5" />
                          {order.userId === 'guest' ? 'Pesanan Tamu' : order.source === 'cloud' ? 'Tersimpan Cloud' : 'Perangkat'}
                        </span>
                      </div>
                      <h2 className="font-display text-lg font-semibold text-slate-900 mt-1.5">
                        {order.items && order.items.length > 1
                          ? `${order.items[0].productName} (+${order.items.length - 1} produk lain)`
                          : order.productName}
                      </h2>
                    </div>

                    <div className="sm:text-right">
                      <div className="text-xs text-slate-500">
                        Total Bayar{order.shippingCost ? ' (termasuk ongkir)' : ''}
                      </div>
                      <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                        {formatCurrencyIDR(order.totalPrice)}
                      </div>
                    </div>
                  </div>

                  {/* Rejection Banner */}
                  {displayStatus === 'Bukti Ditolak' && order.rejectionReason && (
                    <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-900">
                      <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold">Bukti pembayaran perlu diunggah ulang: </span>
                        {order.rejectionReason}
                      </div>
                    </div>
                  )}

                  {/* Tracking Number Strip */}
                  {order.trackingNumber && (
                    <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-xs text-blue-950">
                        <Truck className="w-4 h-4 text-blue-700 shrink-0" />
                        <span>
                          Dikirim via{' '}
                          <strong>{order.shippingCourier || 'Kurir'}</strong> · Nomor Resi:{' '}
                          <span className="font-mono font-bold tracking-wide">
                            {order.trackingNumber}
                          </span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(`resi-${order.id}`, order.trackingNumber || '')
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-800 bg-white border border-blue-200 hover:bg-blue-100 rounded-md transition-colors"
                      >
                        {copiedKey === `resi-${order.id}` ? (
                          <>
                            <Check className="w-3 h-3" />
                            Disalin
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Salin Resi
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {/* Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-xs font-medium text-slate-500">
                        Produk &amp; Kendaraan ({itemCount} unit)
                      </div>
                      {order.items && order.items.length > 0 ? (
                        <ul className="mt-1 space-y-1 text-xs text-slate-700">
                          {order.items.slice(0, 3).map((it, idx) => (
                            <li key={`${order.id}-it-${idx}`}>
                              <strong className="text-slate-900">
                                {it.quantity}× {it.carBrand} {it.carModel} ({it.carYear})
                              </strong>{' '}
                              — {it.material}
                            </li>
                          ))}
                          {order.items.length > 3 && (
                            <li className="text-slate-500">
                              +{order.items.length - 3} item lainnya
                            </li>
                          )}
                        </ul>
                      ) : (
                        <>
                          <div className="text-slate-900 font-medium mt-0.5">
                            {order.carBrand} {order.carModel} ({order.carYear})
                          </div>
                          <div className="text-xs text-slate-600 mt-0.5">
                            {order.material} · {order.color} · {order.quantity} unit
                          </div>
                        </>
                      )}
                    </div>

                    <div>
                      <div className="text-xs font-medium text-slate-500">
                        Pengiriman &amp; Pembayaran
                      </div>
                      <div className="text-slate-900 font-medium mt-0.5 text-xs sm:text-sm">
                        {order.shippingCourier
                          ? `${order.shippingCourier} · ${formatCurrencyIDR(order.shippingCost || 0)}`
                          : 'Kurir belum ditentukan'}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        Metode:{' '}
                        {order.paymentMethod === 'qris'
                          ? 'QRIS'
                          : order.paymentMethod === 'bank'
                            ? 'Transfer Rekening'
                            : 'Belum dipilih'}
                        {order.shippingWeightKg ? ` · ${order.shippingWeightKg} kg` : ''}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-medium text-slate-500">
                        Penerima &amp; Alamat
                      </div>
                      <div className="text-xs font-semibold text-slate-900 mt-0.5">
                        {order.customerName} ({order.customerPhone})
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5 leading-relaxed line-clamp-2">
                        {order.shippingAddress}
                      </div>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    {activeTab === 'admin' && isAdmin ? (
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`status-${order.id}`}
                          className="text-xs font-semibold text-slate-700"
                        >
                          Ubah Status:
                        </label>
                        <select
                          id={`status-${order.id}`}
                          disabled={updatingId === order.id}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value as OrderStatus)
                          }
                          className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        {updatingId === order.id && (
                          <Loader2 className="w-4 h-4 animate-spin text-blue-700" />
                        )}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500">
                        {order.notes ? `Catatan: ${order.notes}` : 'Tanpa catatan khusus'}
                      </div>
                    )}

                    {hasOnlinePayment && (
                      <Link
                        to={`/pembayaran/${order.id}`}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                          needsPayment
                            ? 'text-white bg-blue-700 hover:bg-blue-800'
                            : 'text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200'
                        }`}
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        {needsPayment
                          ? displayStatus === 'Bukti Ditolak'
                            ? 'Upload Ulang Bukti'
                            : 'Bayar / Upload Bukti'
                          : 'Lihat Detail Pembayaran'}
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
