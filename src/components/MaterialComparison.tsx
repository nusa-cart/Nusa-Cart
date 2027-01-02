import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { MATERIAL_COMPARISON, MATERIAL_VARIANTS } from '../data/catalog';

export const MaterialComparison: React.FC = () => {
  return (
    <section className="relative py-16 lg:py-20 bg-section-sand border-y border-stone-200/80 overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
            Panduan Pemilihan 3 Varian Bahan
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Polyester Standar vs Polyester Premium vs Taslan
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
            Setiap seri cover mobil tersedia dalam 3 varian bahan dengan warna baku. Pilih sesuai lokasi parkir harian Anda agar perlindungan debu, hujan, dan UV bekerja optimal.
          </p>
        </div>

        {/* 3-Column Comparison Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className="py-4 px-5 text-xs font-semibold text-slate-500 w-[22%]">
                    Spesifikasi Teknis
                  </th>
                  {MATERIAL_VARIANTS.map((variant) => {
                    const isTop = variant.id === 'Taslan';
                    return (
                      <th
                        key={variant.id}
                        className={`py-4 px-5 text-sm font-semibold text-slate-900 w-[26%] border-l border-slate-200 ${
                          isTop ? 'bg-blue-50/60' : ''
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="relative w-8 h-8 rounded-md border border-slate-300 shrink-0 overflow-hidden mt-0.5"
                          >
                            {variant.hasRedStripes ? (
                              <span
                                className="absolute inset-0"
                                style={{ backgroundColor: variant.outerHex }}
                              >
                                <span className="absolute inset-y-0 left-[28%] w-[13%] bg-red-600" />
                                <span className="absolute inset-y-0 right-[28%] w-[13%] bg-red-600" />
                              </span>
                            ) : (
                              <span
                                className="absolute inset-0"
                                style={{
                                  background: `linear-gradient(135deg, ${variant.outerHex} 50%, ${variant.innerHex} 50%)`,
                                }}
                              />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div
                              className={`font-display text-sm sm:text-base leading-snug ${
                                isTop ? 'text-blue-900' : 'text-slate-900'
                              }`}
                            >
                              {variant.label}
                            </div>
                            <div className="text-[11px] font-medium text-slate-600 mt-0.5">
                              {variant.colorLabel}
                            </div>
                            <div
                              className={`text-[11px] font-medium mt-0.5 ${
                                isTop ? 'text-blue-700' : 'text-slate-500'
                              }`}
                            >
                              {variant.parkingRec}
                            </div>
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {MATERIAL_COMPARISON.map((row) => (
                  <tr key={row.aspect} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-5 font-medium text-slate-900 align-top">
                      {row.aspect}
                    </td>
                    <td className="py-4 px-5 text-slate-700 border-l border-slate-200 align-top leading-relaxed">
                      <span className="inline-flex items-start gap-2">
                        <Check className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <span>{row.polyesterStandar}</span>
                      </span>
                    </td>
                    <td className="py-4 px-5 text-slate-700 border-l border-slate-200 align-top leading-relaxed">
                      <span className="inline-flex items-start gap-2">
                        <Check className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                        <span>{row.polyesterPremium}</span>
                      </span>
                    </td>
                    <td className="py-4 px-5 text-slate-700 bg-blue-50/20 border-l border-slate-200 align-top leading-relaxed">
                      <span className="inline-flex items-start gap-2">
                        <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                        <span>{row.taslan}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <p className="text-xs text-slate-600">
              Seluruh seri di katalog menyediakan ketiga varian bahan di atas dan berstatus siap kirim.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/katalog?varian=Polyester%20Standar"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
              >
                Cek Polyester Standar
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/katalog?varian=Polyester%20Premium"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
              >
                Cek Polyester Premium
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/katalog?varian=Taslan"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
              >
                Cek Varian Taslan
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
