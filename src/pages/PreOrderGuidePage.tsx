import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useSiteSettings } from '../context/SiteContext';

const CARE_TIPS = [
  'Pastikan bodi mobil dalam kondisi bersih dan kering sebelum menutupkan cover agar debu tidak bergesekan dengan pernis cat.',
  'Tunggu knalpot dan kap mesin dingin sekitar 15-20 menit setelah perjalanan jauh sebelum memasang sarung mobil.',
  'Jika cover terkena hujan deras, jemur sebentar di tempat teduh atau biarkan mengering di atas mobil saat cuaca cerah sebelum dilipat.',
  'Pilih varian Taslan (Hitam 2 List Merah) jika mobil sering diparkir di lapangan terbuka agar lebih kokoh dan tahan hujan deras.',
];

export const PreOrderGuidePage: React.FC = () => {
  const { settings } = useSiteSettings();

  const ORDER_STEPS = [
    {
      step: '01. Pilih Seri & 1 dari 3 Varian Bahan',
      desc: 'Telusuri katalog sesuai merek atau tipe bodi mobil Anda, tentukan merek/tipe/tahun kendaraan, lalu pilih Polyester Standar (luar silver/dalam hitam), Polyester Premium (luar silver/dalam putih), atau Taslan (hitam 2 list merah).',
    },
    {
      step: '02. Masukkan Keranjang & Cek Ongkir J&T / JNE',
      desc: `Tambahkan satu atau beberapa produk ke keranjang. Isi alamat lengkap Anda dan pilih kurir J&T atau JNE — ongkir dihitung otomatis dari workshop kami (${settings.shippingOrigin}).`,
    },
    {
      step: '03. Bayar via QRIS atau Transfer Rekening (24 Jam)',
      desc: 'Setelah menekan Selesaikan Pembayaran (boleh sebagai tamu tanpa login), pilih metode QRIS atau Transfer Rekening dengan tombol salin nomor rekening dan selesaikan sebelum 24 jam.',
    },
    {
      step: '04. Upload Bukti, Verifikasi & Kirim Cepat',
      desc: 'Unggah bukti transfer langsung di halaman pembayaran. Tim admin memverifikasi bukti pembayaran Anda, lalu paket dikemas rapi dan nomor resi J&T/JNE tampil di halaman Pesanan Saya.',
    },
  ];

  return (
    <div className="bg-white">
      <section className="bg-slate-50 border-b border-slate-200 py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold text-blue-700">
              Panduan Pemesanan · {settings.companyName}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
              Cara Pemesanan Cover Mobil Siap Kirim {settings.brandName}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Seluruh produk sarung mobil {settings.brandName} berstatus siap kirim dengan pilihan ukuran yang menyesuaikan merek dan tipe kendaraan Anda agar langsung pas melindungi cat dari hujan serta sinar UV.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* 4 Steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {ORDER_STEPS.map((item) => (
              <div
                key={item.step}
                className="p-6 sm:p-7 rounded-xl border border-slate-200 bg-white space-y-2.5"
              >
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  {item.step}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Care Instructions & CTA */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-6 border-t border-slate-200">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Tips Pemakaian &amp; Perawatan Sarung Mobil
              </h2>
              <ul className="space-y-3">
                {CARE_TIPS.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed"
                  >
                    <Check className="w-4 h-4 text-blue-700 shrink-0 mt-1" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Siap Memesan Cover Mobil Pilihan Anda?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Pilih langsung produk sesuai merek dan tipe kendaraan Anda di katalog atau cek daftar pesanan yang sudah Anda simpan.
              </p>
              <div className="flex flex-col gap-2.5 pt-1">
                <Link
                  to="/katalog"
                  className="h-11 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
                >
                  Buka Katalog Produk
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/pesanan"
                  className="h-11 inline-flex items-center justify-center text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cek Riwayat Pesanan
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
