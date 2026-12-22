import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Factory, MapPin, ShieldCheck } from 'lucide-react';
import { useSiteSettings } from '../context/SiteContext';
import { buildWhatsAppInquiryUrl } from '../lib/whatsapp';

export const AboutPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const waUrl = buildWhatsAppInquiryUrl(
    `Halo ${settings.companyName}, saya ingin bekerja sama / bertanya mengenai produksi cover mobil ${settings.brandName}.`,
    settings.whatsappIntl
  );

  return (
    <div className="bg-white">
      {/* Header Section */}
      <section className="bg-slate-50 border-b border-slate-200 py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold text-blue-700">
              Profil Perusahaan · {settings.domain}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
              Tentang {settings.companyName}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Kami adalah produsen langsung sarung mobil siap kirim yang berbasis di Cikarang Barat, Kabupaten Bekasi. Setiap cover dirancang mengikuti pola bodi asli kendaraan di Indonesia—bukan ukuran umum yang mudah tersingkap angin.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Fokus Kualitas Bahan Taslan &amp; Polyester
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Banyak pemilik mobil mengalami cat kusam, baret halus, atau rembesan air hujan karena memakai cover tipis berserat kasar. Di workshop {settings.companyName}, kami menyeleksi kain Taslan ber-coating anti-air serta Polyester lembut bersirkulasi udara yang dilengkapi perlindungan sinar UV.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <Factory className="w-6 h-6 text-blue-700" />
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Produksi Pola Presisi
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Pemotongan kain disesuaikan dimensi panjang, tinggi atap, spion, hingga varian bodykit tiap merek mobil.
                </p>
              </div>
              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <ShieldCheck className="w-6 h-6 text-blue-700" />
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Jahitan Ganda &amp; Karet Keliling
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Keliman sambungan dijahit ganda agar tahan tarikan saat pemasangan rutin dan tidak mudah sobek.
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Keunggulan Memesan Langsung di {settings.brandName}
              </h2>
              <ul className="space-y-3">
                {[
                  'Tersedia stok siap kirim untuk semua merek mobil Jepang, Korea, Tiongkok (EV), Eropa, hingga kendaraan niaga.',
                  'Seluruh produk sudah melalui pemeriksaan kualitas jahitan dan bahan sebelum dikirim ke alamat Anda.',
                  'Mendukung pemesanan satuan maupun pengadaan armada perusahaan dan showroom.',
                  'Layanan konsultasi langsung melalui WhatsApp untuk memastikan ukuran pas sesuai tipe dan tahun mobil.',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Company Card */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-blue-700">Identitas Resmi</p>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {settings.companyName}
              </h2>
              <p className="text-sm text-slate-600">{settings.domain}</p>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-1" />
                <div>
                  <div className="font-semibold text-slate-900">Alamat Workshop</div>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">
                    {settings.address}
                  </p>
                </div>
              </div>

              <div>
                <div className="font-semibold text-slate-900">Jam Operasional</div>
                <p className="text-slate-600 mt-0.5">{settings.hours}</p>
              </div>

              <div>
                <div className="font-semibold text-slate-900">WhatsApp Layanan Pelanggan</div>
                <p className="font-mono text-slate-800 mt-0.5 tabular-nums">
                  {settings.whatsappDisplay}
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <Link
                to="/katalog"
                className="w-full h-11 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                Lihat Katalog Produk
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 inline-flex items-center justify-center text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Hubungi via WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
