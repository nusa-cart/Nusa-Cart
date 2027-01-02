import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  Truck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSiteSettings } from '../context/SiteContext';
import {
  INDONESIAN_PROVINCES,
  calculateShippingOptions,
} from '../data/shipping';
import { createCheckoutOrder } from '../lib/firebase';
import {
  formatCurrencyIDR,
  generateGuestAccessToken,
  generateOrderCode,
  saveLocalOrder,
} from '../lib/whatsapp';
import { CourierCode } from '../types/nuscart';

export const CartPage: React.FC = () => {
  const { items, subtotal, totalWeightKg, updateQuantity, removeItem, clearCart } =
    useCart();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [province, setProvince] = useState('Jawa Barat');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedCourier, setSelectedCourier] = useState<CourierCode>('J&T');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const shippingCalc = useMemo(
    () =>
      calculateShippingOptions({
        province,
        city,
        totalWeightKg,
        zones: settings.shippingRates,
      }),
    [province, city, totalWeightKg, settings.shippingRates]
  );

  const activeCourierOption =
    shippingCalc.options.find((opt) => opt.courier === selectedCourier) ??
    shippingCalc.options[0];

  const isAddressReadyForShipping = Boolean(
    province.trim() && city.trim().length >= 3
  );
  const shippingCost = isAddressReadyForShipping ? activeCourierOption.cost : 0;
  const grandTotal = subtotal + shippingCost;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('Keranjang belanja Anda masih kosong.');
      return;
    }
    if (customerName.trim().length < 2) {
      setErrorMsg('Masukkan nama lengkap penerima.');
      return;
    }
    if (!/^[0-9+\-\s]{8,25}$/.test(customerPhone.trim())) {
      setErrorMsg('Masukkan nomor HP / WhatsApp yang valid (8–25 digit).');
      return;
    }
    if (!province.trim()) {
      setErrorMsg('Pilih provinsi tujuan pengiriman.');
      return;
    }
    if (city.trim().length < 3) {
      setErrorMsg('Tuliskan kota atau kabupaten tujuan untuk menghitung ongkir.');
      return;
    }
    if (district.trim().length < 2) {
      setErrorMsg('Tuliskan kecamatan tujuan pengiriman.');
      return;
    }
    if (streetAddress.trim().length < 5) {
      setErrorMsg('Tuliskan detail alamat lengkap (jalan, nomor rumah, RT/RW).');
      return;
    }

    const fullAddress = [
      streetAddress.trim(),
      `Kec. ${district.trim()}`,
      city.trim(),
      province.trim(),
      postalCode.trim(),
    ]
      .filter(Boolean)
      .join(', ')
      .slice(0, 300);

    setSubmitting(true);
    try {
      const orderCode = generateOrderCode();
      const accessToken = generateGuestAccessToken(20);
      const record = await createCheckoutOrder({
        orderCode,
        accessToken,
        items: items.map((it) => ({
          productId: it.productId,
          productName: it.productName,
          kodeSeri: (it.kodeSeri ?? '').trim().slice(0, 40),
          image: it.image,
          carBrand: it.carBrand,
          carModel: it.carModel,
          carYear: it.carYear,
          material: it.material,
          colorLabel: it.colorLabel,
          unitPrice: it.unitPrice,
          quantity: it.quantity,
        })),
        subtotal,
        shippingProvince: province.trim(),
        shippingCity: city.trim(),
        shippingDistrict: district.trim(),
        shippingPostalCode: postalCode.trim(),
        shippingZone: shippingCalc.zone.label,
        shippingCourier: activeCourierOption.courier,
        shippingWeightKg: shippingCalc.billableKg,
        shippingCost: activeCourierOption.cost,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        shippingAddress: fullAddress,
        notes: notes.trim(),
      });

      saveLocalOrder(record);
      clearCart();
      navigate(`/pembayaran/${record.id}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal membuat pesanan. Mohon periksa koneksi dan coba kembali.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-slate-50 min-h-[70vh] py-16 px-4">
        <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <ShoppingCart className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Keranjang Belanja Kosong
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Pilih seri cover mobil siap kirim sesuai merek dan tipe kendaraan Anda, lalu masukkan ke keranjang untuk menghitung ongkir J&amp;T atau JNE.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/katalog"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
            >
              Jelajahi Katalog
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/pesanan"
              className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cek Pesanan Saya
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-section-ice min-h-screen py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/katalog"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Tambah Produk Lain dari Katalog
            </Link>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Keranjang Belanja &amp; Pengiriman
            </h1>
          </div>
          <div className="text-xs text-slate-500">
            Checkout cepat tanpa wajib login · Pembayaran QRIS / Transfer Bank
          </div>
        </div>

        <form
          onSubmit={handleCheckout}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Column: Cart Items + Shipping Form */}
          <div className="lg:col-span-8 space-y-6">
            {/* Cart Items List */}
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Produk di Keranjang ({items.reduce((s, i) => s + i.quantity, 0)} unit)
                </h2>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  Estimasi berat: {totalWeightKg} kg
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="p-4 sm:p-5 flex gap-4 items-start"
                  >
                    <Link
                      to={`/produk/${item.productSlug}`}
                      className="w-20 h-20 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0"
                    >
                      <img
                        src={item.image}
                        alt={item.productName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to={`/produk/${item.productSlug}`}
                            className="font-display text-sm sm:text-base font-semibold text-slate-900 hover:text-blue-700 line-clamp-1"
                          >
                            {item.productName}
                          </Link>
                          <div className="text-xs text-slate-600 mt-0.5">
                            {item.carBrand} {item.carModel} ({item.carYear})
                          </div>
                          <div className="text-xs text-blue-700 font-medium mt-0.5">
                            {item.material} · {item.colorLabel}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Hapus ${item.productName}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            aria-label="Kurangi jumlah"
                            className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            aria-label="Tambah jumlah"
                            className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                            {formatCurrencyIDR(item.unitPrice)} × {item.quantity}
                          </div>
                          <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                            {formatCurrencyIDR(item.unitPrice * item.quantity)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Shipping Address & Courier Cost */}
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Alamat Pengiriman &amp; Ongkos Kirim
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Dikirim dari gudang Nuscart:{' '}
                      <strong className="font-semibold text-slate-700">
                        {settings.shippingOrigin}
                      </strong>
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="ck-name"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Nama Lengkap Penerima
                  </label>
                  <input
                    id="ck-name"
                    type="text"
                    required
                    maxLength={100}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama penerima paket"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ck-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Nomor HP / WhatsApp Aktif
                  </label>
                  <input
                    id="ck-phone"
                    type="tel"
                    required
                    maxLength={25}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="ck-province"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Provinsi Tujuan
                  </label>
                  <select
                    id="ck-province"
                    required
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-blue-700"
                  >
                    {INDONESIAN_PROVINCES.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ck-city"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Kota / Kabupaten
                  </label>
                  <input
                    id="ck-city"
                    type="text"
                    required
                    maxLength={80}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Contoh: Kota Bekasi / Bandung / Surabaya"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="ck-district"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Kecamatan / Kelurahan
                  </label>
                  <input
                    id="ck-district"
                    type="text"
                    required
                    maxLength={80}
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Contoh: Cikarang Barat, Mekarwangi"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ck-postal"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Kode Pos
                  </label>
                  <input
                    id="ck-postal"
                    type="text"
                    maxLength={12}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="17530"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ck-address"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Alamat Lengkap (Jalan, Nomor Rumah, RT/RW, Patokan)
                </label>
                <textarea
                  id="ck-address"
                  rows={2}
                  required
                  maxLength={220}
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  placeholder="Contoh: Jl. Melati No. 12 RT 03/RW 04 (depan mushola)"
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label
                  htmlFor="ck-notes"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Catatan Pesanan (Opsional: spoiler, roof rack, antena)
                </label>
                <input
                  id="ck-notes"
                  type="text"
                  maxLength={300}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Mobil memakai spoiler belakang"
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              {/* Courier Selection: J&T & JNE only */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <Truck className="w-4 h-4 text-blue-700" />
                    Pilih Kurir Pengiriman (J&amp;T / JNE)
                  </div>
                  {isAddressReadyForShipping && (
                    <span className="text-xs text-slate-500 tabular-nums">
                      Zona: <strong className="text-slate-700">{shippingCalc.zone.label}</strong> · Berat tagih {shippingCalc.billableKg} kg
                    </span>
                  )}
                </div>

                {!isAddressReadyForShipping ? (
                  <div className="p-4 rounded-lg bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-600">
                    Isi <strong>Provinsi</strong> dan <strong>Kota / Kabupaten</strong> tujuan di atas untuk melihat biaya ongkir J&amp;T &amp; JNE dari {settings.shippingOrigin}.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {shippingCalc.options.map((opt) => {
                      const active = selectedCourier === opt.courier;
                      return (
                        <button
                          key={opt.courier}
                          type="button"
                          onClick={() => setSelectedCourier(opt.courier)}
                          aria-pressed={active}
                          className={`p-4 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
                            active
                              ? 'border-blue-700 bg-blue-50/70 ring-1 ring-blue-700/20'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div>
                            <div className="text-sm font-bold text-slate-900">
                              {opt.serviceLabel}
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5">
                              Estimasi tiba {opt.eta}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 mt-1 tabular-nums">
                              {formatCurrencyIDR(opt.ratePerKg)}/kg × {shippingCalc.billableKg} kg
                            </div>
                          </div>
                          <div className="font-mono text-sm font-bold text-blue-700 tabular-nums whitespace-nowrap">
                            {formatCurrencyIDR(opt.cost)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right Sticky Summary Column */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <h2 className="font-display text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                Ringkasan Pembayaran
              </h2>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Subtotal Produk</span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    {formatCurrencyIDR(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>
                    Ongkir ({activeCourierOption.courier} · {shippingCalc.billableKg} kg)
                  </span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    {isAddressReadyForShipping
                      ? formatCurrencyIDR(shippingCost)
                      : 'Isi alamat'}
                  </span>
                </div>
                <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    Total Pembayaran
                  </span>
                  <span className="font-mono text-xl font-bold text-blue-700 tabular-nums">
                    {formatCurrencyIDR(grandTotal)}
                  </span>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !isAddressReadyForShipping}
                className="w-full h-12 px-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
                Selesaikan Pembayaran
              </button>

              <p className="text-[11px] text-slate-500 leading-relaxed text-center">
                Setelah ini Anda akan memilih pembayaran <strong>QRIS</strong> atau{' '}
                <strong>Transfer Rekening</strong> dan mengunggah bukti pembayaran sebelum 24 jam.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
};
