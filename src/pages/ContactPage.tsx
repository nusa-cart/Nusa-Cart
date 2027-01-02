import React, { useState } from 'react';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSiteSettings } from '../context/SiteContext';
import { buildWhatsAppInquiryUrl } from '../lib/whatsapp';

export const ContactPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const [name, setName] = useState('');
  const [carInfo, setCarInfo] = useState('');
  const [question, setQuestion] = useState('');
  const [preparedUrl, setPreparedUrl] = useState('');

  const handlePrepare = (e: React.FormEvent) => {
    e.preventDefault();
    const message = [
      `Halo *${settings.companyName}*,`,
      name.trim() ? `Nama saya *${name.trim()}*.` : null,
      carInfo.trim() ? `Kendaraan: ${carInfo.trim()}.` : null,
      question.trim()
        ? `Pertanyaan: ${question.trim()}`
        : 'Saya ingin berkonsultasi mengenai pemesanan cover mobil siap kirim.',
    ]
      .filter(Boolean)
      .join('\n');

    setPreparedUrl(buildWhatsAppInquiryUrl(message, settings.whatsappIntl));
  };

  return (
    <div className="bg-section-sand min-h-screen py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold text-blue-700">
            Hubungi Kami · {settings.domain}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Kontak &amp; Lokasi Workshop
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Butuh konsultasi pilihan bahan Taslan vs Polyester, ukuran mobil langka, atau pemesanan grosir armada perusahaan? Tim kami siap membantu lewat WhatsApp maupun kunjungan workshop.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Company Details */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {settings.companyName}
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">{settings.domain}</p>
            </div>

            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Alamat Workshop</div>
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    {settings.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">WhatsApp Resmi</div>
                  <p className="font-mono text-slate-800 mt-1 tabular-nums">
                    {settings.whatsappDisplay}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Email</div>
                  <p className="text-slate-600 mt-1">{settings.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Jam Operasional</div>
                  <p className="text-slate-600 mt-1">{settings.hours}</p>
                </div>
              </div>
            </div>

            <a
              href={buildWhatsAppInquiryUrl(
                `Halo ${settings.companyName}, saya ingin konsultasi sarung mobil.`,
                settings.whatsappIntl
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat Langsung via WhatsApp
            </a>
          </div>

          {/* Right: Inquiry Message Builder */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
              Kirim Pertanyaan Cepat ke WhatsApp
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Tuliskan informasi mobil Anda agar tim pola kami dapat menyiapkan estimasi harga dan bahan yang paling tepat.
            </p>

            <form onSubmit={handlePrepare} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Nama Anda
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-car"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Merek &amp; Tipe Mobil
                  </label>
                  <input
                    id="contact-car"
                    type="text"
                    required
                    maxLength={100}
                    value={carInfo}
                    onChange={(e) => setCarInfo(e.target.value)}
                    placeholder="Contoh: Mitsubishi Xpander 2024"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-question"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Kebutuhan / Pertanyaan
                </label>
                <textarea
                  id="contact-question"
                  rows={4}
                  required
                  maxLength={400}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Contoh: Mobil parkir di luar tanpa kanopi, apakah lebih cocok Taslan atau Polyester?"
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              <button
                type="submit"
                className="h-11 px-6 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
              >
                Siapkan Pesan WhatsApp
              </button>
            </form>

            {preparedUrl && (
              <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="text-sm text-emerald-950 font-medium">
                  Pesan konsultasi siap dikirim ke WhatsApp {settings.whatsappDisplay}.
                </div>
                <a
                  href={preparedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Buka WhatsApp
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
