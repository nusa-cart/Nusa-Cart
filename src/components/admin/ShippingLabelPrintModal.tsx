import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X } from 'lucide-react';
import { PreOrderRecord, SiteSettings } from '../../types/nuscart';

interface ShippingLabelPrintModalProps {
  orders: PreOrderRecord[];
  settings: SiteSettings;
  onClose: () => void;
}

function getLabelItems(order: PreOrderRecord) {
  if (order.items && order.items.length > 0) {
    return order.items;
  }
  return [
    {
      productId: order.productId,
      productName: order.productName,
      kodeSeri: '',
      image: '',
      carBrand: order.carBrand,
      carModel: order.carModel,
      carYear: order.carYear,
      material: order.material,
      colorLabel: order.color,
      unitPrice: 0,
      quantity: order.quantity,
    },
  ];
}

const SingleA6Label: React.FC<{
  order: PreOrderRecord;
  settings: SiteSettings;
  index: number;
  total: number;
}> = ({ order, settings, index, total }) => {
  const items = getLabelItems(order);
  const totalUnits = items.reduce((sum, it) => sum + (it.quantity || 1), 0);
  const courierLabel = order.shippingCourier || 'J&T / JNE';
  const courierSub =
    order.shippingCourier === 'J&T'
      ? 'Express EZ'
      : order.shippingCourier === 'JNE'
        ? 'Reguler'
        : 'Ekspedisi';
  const formattedDate = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const fullRecipientAddress = [
    order.shippingAddress,
    order.shippingPostalCode && !order.shippingAddress.includes(order.shippingPostalCode)
      ? order.shippingPostalCode
      : '',
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <article
      className="shipping-label-a6 bg-white text-black border-2 border-black mx-auto flex flex-col justify-between p-[4mm] box-border"
      style={{ width: '105mm', height: '148mm' }}
    >
      {/* Top Section: Header + Order + Resi + Recipient + Sender */}
      <div className="space-y-[2.5mm]">
        {/* Brand & Courier Header */}
        <header className="flex items-center justify-between border-b-2 border-black pb-[2.5mm]">
          <div className="flex items-center gap-[2mm] min-w-0">
            {settings.headerLogoUrl ? (
              <img
                src={settings.headerLogoUrl}
                alt={settings.brandName}
                className="h-[8mm] w-auto max-w-[26mm] object-contain grayscale contrast-200 shrink-0"
              />
            ) : null}
            <div className="min-w-0">
              <div className="font-display text-[13pt] font-extrabold leading-none tracking-tight uppercase truncate">
                {settings.brandName}
              </div>
              <div className="text-[7pt] font-semibold tracking-wide text-black/80 mt-[0.5mm] truncate">
                {settings.domain}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="inline-block bg-black text-white font-display font-extrabold text-[13pt] leading-none px-[2.5mm] py-[1.2mm] tracking-tight">
              {courierLabel}
            </div>
            <div className="text-[6.5pt] font-bold uppercase tracking-wider mt-[0.8mm]">
              {courierSub}
            </div>
          </div>
        </header>

        {/* Order Meta & Tracking Number */}
        <div className="grid grid-cols-12 gap-[2mm] border-b-2 border-black pb-[2.5mm] text-[7.5pt]">
          <div className="col-span-6">
            <div className="text-[6pt] font-bold uppercase tracking-wider text-black/70">
              Kode Pesanan
            </div>
            <div className="font-mono text-[9.5pt] font-extrabold tracking-tight leading-tight">
              {order.orderCode}
            </div>
            <div className="text-[6.5pt] font-medium text-black/75 mt-[0.5mm]">
              Tgl: {formattedDate} · Hal {index + 1}/{total}
            </div>
          </div>

          <div className="col-span-3 border-l border-black pl-[2mm] flex flex-col justify-center">
            <div className="text-[6pt] font-bold uppercase tracking-wider text-black/70">
              Berat
            </div>
            <div className="font-mono text-[10pt] font-extrabold leading-tight">
              {order.shippingWeightKg ? `${order.shippingWeightKg} kg` : '-'}
            </div>
          </div>

          <div className="col-span-3 border-l border-black pl-[2mm] flex flex-col justify-center">
            <div className="text-[6pt] font-bold uppercase tracking-wider text-black/70">
              Jumlah
            </div>
            <div className="font-mono text-[10pt] font-extrabold leading-tight">
              {totalUnits} pcs
            </div>
          </div>

          <div className="col-span-12 border border-dashed border-black px-[2.5mm] py-[1.5mm] mt-[0.5mm]">
            <div className="text-[6pt] font-bold uppercase tracking-wider text-black/75">
              Nomor Resi {courierLabel}
            </div>
            {order.trackingNumber ? (
              <div className="font-mono text-[11pt] font-extrabold tracking-wider leading-tight mt-[0.3mm]">
                {order.trackingNumber}
              </div>
            ) : (
              <div className="text-[7pt] italic text-black/60 h-[4.5mm] flex items-end">
                (Tulis / tempel nomor resi ekspedisi)
              </div>
            )}
          </div>
        </div>

        {/* RECIPIENT — Most Prominent */}
        <section className="border-b-2 border-black pb-[2.8mm] space-y-[1mm]">
          <div className="inline-block bg-black text-white text-[6.5pt] font-bold uppercase tracking-wider px-[2mm] py-[0.5mm]">
            Kepada / Penerima
          </div>
          <div className="text-[11.5pt] font-extrabold leading-snug pt-[0.5mm]">
            {order.customerName}
          </div>
          <div className="font-mono text-[9.5pt] font-bold leading-none">
            HP/WA: {order.customerPhone}
          </div>
          <p className="text-[8.5pt] font-medium leading-[1.35] pt-[0.8mm] break-words">
            {fullRecipientAddress}
          </p>
          {order.notes ? (
            <div className="mt-[1.2mm] border border-black px-[2mm] py-[1mm] text-[7pt] leading-tight">
              <span className="font-bold uppercase">Catatan: </span>
              {order.notes}
            </div>
          ) : null}
        </section>

        {/* SENDER — Auto-filled from SiteSettings */}
        <section className="border-b-2 border-black pb-[2.5mm] space-y-[0.8mm]">
          <div className="text-[6.5pt] font-bold uppercase tracking-wider text-black/80">
            Dari / Pengirim
          </div>
          <div className="text-[9pt] font-extrabold leading-tight">
            {settings.brandName} ({settings.companyName})
          </div>
          <div className="font-mono text-[8pt] font-bold leading-none">
            WA: {settings.whatsappDisplay}
          </div>
          <p className="text-[7.2pt] leading-[1.3] text-black/90 break-words">
            {settings.address}
          </p>
        </section>

        {/* PACKING LIST — STRICTLY NO PRICES (Privacy-safe) */}
        <section className="space-y-[1mm]">
          <div className="flex items-center justify-between">
            <span className="text-[6.5pt] font-bold uppercase tracking-wider text-black/80">
              Isi Paket (Tanpa Harga)
            </span>
            <span className="text-[6.5pt] font-bold uppercase tracking-wider">
              Qty
            </span>
          </div>
          <div className="border border-black divide-y divide-black/40">
            {items.slice(0, 5).map((it, idx) => (
              <div
                key={`${order.id}-lbl-it-${idx}`}
                className="flex items-start justify-between gap-[2mm] px-[2mm] py-[1.2mm] text-[7.2pt] leading-[1.25]"
              >
                <div className="min-w-0">
                  <div className="font-bold leading-[1.25] break-words">
                    {it.kodeSeri?.trim() ? (
                      <span className="inline-block bg-black text-white font-mono text-[6.8pt] font-extrabold uppercase px-[1.4mm] py-[0.2mm] mr-[1.2mm] align-baseline tracking-wide">
                        {it.kodeSeri.trim()}
                      </span>
                    ) : null}
                    <span>{it.productName}</span>
                  </div>
                  <div className="text-[6.7pt] text-black/90 mt-[0.3mm]">
                    {it.carBrand} {it.carModel} ({it.carYear}) ·{' '}
                    <span className="font-bold">{it.material}</span>
                  </div>
                </div>
                <div className="font-mono font-extrabold text-[8pt] shrink-0">
                  ×{it.quantity}
                </div>
              </div>
            ))}
            {items.length > 5 && (
              <div className="px-[2mm] py-[1mm] text-[6.8pt] italic font-semibold">
                + {items.length - 5} item produk lainnya
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Footer Note */}
      <footer className="border-t border-black pt-[1.5mm] flex items-center justify-between text-[6.3pt] font-semibold">
        <span>Jaga paket tetap kering &amp; jangan dilipat keras</span>
        <span className="font-mono font-bold uppercase">{settings.domain}</span>
      </footer>
    </article>
  );
};

export const ShippingLabelPrintModal: React.FC<ShippingLabelPrintModalProps> = ({
  orders,
  settings,
  onClose,
}) => {
  useEffect(() => {
    document.body.classList.add('printing-labels');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('printing-labels');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const handlePrint = () => {
    window.print();
  };

  if (orders.length === 0) return null;

  return (
    <>
      {/* On-screen preview modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Pratinjau Cetak Label Pengiriman A6 (${orders.length} pesanan)`}
        className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex flex-col"
      >
        {/* Modal Toolbar */}
        <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Pratinjau Label Pengiriman A6 ({orders.length} pesanan)
            </h2>
            <p className="text-xs text-slate-500">
              Ukuran 105 × 148 mm (printer thermal / kertas A6) · Tanpa harga untuk menjaga privasi pembeli.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 h-10 px-4 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              Cetak / Simpan PDF ({orders.length})
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau cetak"
              className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Preview Canvas */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-200/80">
          <div className="flex flex-col items-center gap-6">
            {orders.map((ord, idx) => (
              <div key={`preview-${ord.id}`} className="shadow-lg">
                <SingleA6Label
                  order={ord}
                  settings={settings}
                  index={idx}
                  total={orders.length}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Portal mounted directly under document.body for crisp multi-page A6 printing */}
      {createPortal(
        <div id="shipping-label-print-root">
          {orders.map((ord, idx) => (
            <SingleA6Label
              key={`print-${ord.id}`}
              order={ord}
              settings={settings}
              index={idx}
              total={orders.length}
            />
          ))}
        </div>,
        document.body
      )}
    </>
  );
};
