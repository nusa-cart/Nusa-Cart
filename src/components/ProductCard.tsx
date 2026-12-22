import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import {
  getDiscountPercent,
  getProductMinVariantInfo,
  getProductVariantComparePrices,
  getProductVariantPrices,
} from '../data/catalog';
import { formatCurrencyIDR } from '../lib/whatsapp';
import { MaterialType, Product } from '../types/nuscart';

interface ProductCardProps {
  product: Product;
  activeVariant?: MaterialType;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  activeVariant,
}) => {
  const [imgError, setImgError] = useState(false);
  const variantPrices = getProductVariantPrices(product);
  const variantCompares = getProductVariantComparePrices(product);
  const minInfo = getProductMinVariantInfo(product);
  const displayedPrice = activeVariant
    ? variantPrices[activeVariant]
    : minInfo.price;
  const displayedComparePrice = activeVariant
    ? variantCompares[activeVariant] > displayedPrice
      ? variantCompares[activeVariant]
      : 0
    : minInfo.comparePrice;
  const discountPercent = getDiscountPercent(
    displayedPrice,
    displayedComparePrice
  );
  const detailUrl = activeVariant
    ? `/produk/${product.slug}?varian=${encodeURIComponent(activeVariant)}`
    : `/produk/${product.slug}`;

  return (
    <Link
      to={detailUrl}
      className="group flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-blue-700"
    >
      {/* 1:1 Square Image Slot with Zero-Broken-Image Fallback */}
      <div className="relative aspect-square bg-slate-100 overflow-hidden">
        {!imgError ? (
          <img
            src={product.gambar}
            alt={`${product.nama} - cover mobil 3 varian bahan anti air`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 flex flex-col items-center justify-center p-6 text-center">
            <ShieldCheck className="w-10 h-10 text-blue-700 mb-2" />
            <span className="font-display text-sm font-semibold text-slate-800">
              {product.nama}
            </span>
            <span className="text-xs text-slate-500 mt-1">
              3 Varian · {product.kategoriBodi}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          {/* Unboxed Clean Metadata */}
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-slate-500 truncate">
            <span>{product.kategoriBodi}</span>
            <span aria-hidden="true">·</span>
            <span className="text-blue-700 font-semibold">3 Varian</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700 font-medium">{product.labelStok}</span>
          </div>

          <h3 className="font-display text-sm sm:text-[15px] font-semibold text-slate-900 mt-1.5 leading-snug line-clamp-2 group-hover:text-blue-700 transition-colors">
            {product.nama}
          </h3>

          <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
            {product.subjudul}
          </p>

          <p className="text-[11px] sm:text-xs text-slate-500 mt-2 truncate">
            Cocok: {product.contohMobil.slice(0, 3).join(', ')}
          </p>
        </div>

        <div className="pt-2.5 border-t border-slate-100 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] sm:text-[11px] text-slate-500 truncate">
              {activeVariant ? activeVariant : 'Mulai dari'}
            </div>
            {displayedComparePrice > 0 && (
              <div className="flex items-center gap-1.5 mt-0.5 leading-none">
                <span className="font-mono text-[11px] text-slate-400 line-through tabular-nums truncate">
                  {formatCurrencyIDR(displayedComparePrice)}
                </span>
                {discountPercent > 0 && (
                  <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-700 tabular-nums whitespace-nowrap shrink-0">
                    -{discountPercent}%
                  </span>
                )}
              </div>
            )}
            <div className="font-mono text-sm sm:text-[15px] font-semibold text-slate-900 tabular-nums truncate">
              {formatCurrencyIDR(displayedPrice)}
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0">
            Pesan
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
};
