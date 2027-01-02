import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingCart,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSiteSettings } from '../context/SiteContext';
import {
  MATERIAL_VARIANTS,
  getDiscountPercent,
  getMaterialVariant,
  getProductVariantComparePrices,
  getProductVariantPrices,
} from '../data/catalog';
import { formatCurrencyIDR } from '../lib/whatsapp';
import { MaterialType, Product } from '../types/nuscart';

interface PreOrderConfiguratorProps {
  product: Product;
  initialMaterial?: MaterialType;
}

export const PreOrderConfigurator: React.FC<PreOrderConfiguratorProps> = ({
  product,
  initialMaterial,
}) => {
  const { brandCategories } = useSiteSettings();
  const { addItem, totalCount } = useCart();
  const navigate = useNavigate();

  const [carBrand, setCarBrand] = useState<string>(
    product.merekCocok[0] || brandCategories[0]?.name || 'Toyota'
  );
  const [customBrand, setCustomBrand] = useState('');
  const [carModel, setCarModel] = useState<string>(product.contohMobil[0] || '');
  const [carYear, setCarYear] = useState('2023');
  const [material, setMaterial] = useState<MaterialType>(
    initialMaterial ?? product.bahan
  );
  const [quantity, setQuantity] = useState(1);

  const [errorMessage, setErrorMessage] = useState('');
  const [addedSuccess, setAddedSuccess] = useState(false);

  useEffect(() => {
    setMaterial(initialMaterial ?? product.bahan);
  }, [product.id, initialMaterial, product.bahan]);

  useEffect(() => {
    setAddedSuccess(false);
  }, [product.id, carBrand, carModel, carYear, material, quantity]);

  const selectedBrandObj = useMemo(
    () => brandCategories.find((b) => b.name === carBrand),
    [brandCategories, carBrand]
  );

  const variantPrices = useMemo(
    () => getProductVariantPrices(product),
    [product]
  );

  const variantComparePrices = useMemo(
    () => getProductVariantComparePrices(product),
    [product]
  );

  const selectedVariant = useMemo(
    () => getMaterialVariant(material),
    [material]
  );

  const unitBasePrice = variantPrices[material];
  const unitComparePrice =
    variantComparePrices[material] > unitBasePrice
      ? variantComparePrices[material]
      : 0;
  const totalPrice = unitBasePrice * quantity;
  const totalComparePrice = unitComparePrice * quantity;
  const selectedDiscountPercent = getDiscountPercent(
    unitBasePrice,
    unitComparePrice
  );
  const effectiveBrand =
    carBrand === 'Merek Lainnya' ? customBrand.trim() : carBrand;

  const validateVehicle = (): string | null => {
    if (!effectiveBrand || effectiveBrand.length < 2) {
      return 'Pilih atau tuliskan merek mobil Anda.';
    }
    if (!carModel.trim()) {
      return 'Tuliskan tipe atau model mobil Anda (misalnya Avanza, Brio, CR-V).';
    }
    if (!carYear.trim() || carYear.trim().length < 2) {
      return 'Tuliskan tahun keluaran mobil.';
    }
    return null;
  };

  const handleAddToCart = (goToCart: boolean) => {
    setErrorMessage('');
    const err = validateVehicle();
    if (err) {
      setErrorMessage(err);
      return;
    }

    addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.nama,
      kodeSeri: (product.kodeSeri ?? '').trim().slice(0, 40),
      image: product.gambar,
      carBrand: effectiveBrand,
      carModel: carModel.trim(),
      carYear: carYear.trim(),
      material,
      colorLabel: selectedVariant.waColorLabel,
      unitPrice: unitBasePrice,
      quantity,
    });

    if (goToCart) {
      navigate('/keranjang');
      return;
    }
    setAddedSuccess(true);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-semibold text-blue-700">
            Pilih Merek, Tipe Mobil &amp; Varian Bahan
          </span>
          <span className="text-xs font-medium text-emerald-700">
            Stok Siap Kirim
          </span>
        </div>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {formatCurrencyIDR(totalPrice)}
            </span>
            {totalComparePrice > totalPrice && (
              <span className="inline-flex items-baseline gap-1.5">
                <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                  {formatCurrencyIDR(totalComparePrice)}
                </span>
                {selectedDiscountPercent > 0 && (
                  <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                    Hemat {selectedDiscountPercent}%
                  </span>
                )}
              </span>
            )}
          </div>
          <span className="text-xs text-slate-500">
            ({quantity} unit · {material})
          </span>
        </div>
      </div>

      {/* Step 1: Vehicle Info */}
      <div className="space-y-4">
        <div>
          <label
            htmlFor="car-brand"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Merek Mobil
          </label>
          <select
            id="car-brand"
            value={carBrand}
            onChange={(e) => {
              const nextBrand = e.target.value;
              setCarBrand(nextBrand);
              const brandData = brandCategories.find((b) => b.name === nextBrand);
              if (brandData && brandData.popularModels.length > 0) {
                setCarModel(brandData.popularModels[0]);
              } else {
                setCarModel('');
              }
            }}
            className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-blue-700"
          >
            {brandCategories.map((brand) => (
              <option key={brand.id} value={brand.name}>
                {brand.name}
              </option>
            ))}
            <option value="Merek Lainnya">Merek Lainnya (Tulis Manual)</option>
          </select>
        </div>

        {carBrand === 'Merek Lainnya' && (
          <div>
            <label
              htmlFor="custom-brand"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nama Merek Mobil
            </label>
            <input
              id="custom-brand"
              type="text"
              maxLength={50}
              value={customBrand}
              onChange={(e) => setCustomBrand(e.target.value)}
              placeholder="Contoh: Chery, Kia, BMW, Mercedes-Benz"
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="car-model"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Tipe / Model Mobil
            </label>
            <input
              id="car-model"
              type="text"
              maxLength={80}
              value={carModel}
              onChange={(e) => setCarModel(e.target.value)}
              placeholder="Contoh: Innova Zenix Q"
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
            />
          </div>

          <div>
            <label
              htmlFor="car-year"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Tahun
            </label>
            <input
              id="car-year"
              type="text"
              maxLength={20}
              value={carYear}
              onChange={(e) => setCarYear(e.target.value)}
              placeholder="2024"
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-blue-700"
            />
          </div>
        </div>

        {selectedBrandObj && (
          <div className="flex flex-wrap gap-1.5">
            {selectedBrandObj.popularModels.slice(0, 6).map((modelName) => (
              <button
                key={modelName}
                type="button"
                onClick={() => setCarModel(modelName)}
                className={`px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap ${
                  carModel === modelName
                    ? 'bg-blue-50 border-blue-600 text-blue-800 font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {modelName}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Step 2: 3 Fixed Material Variants */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="block text-xs font-semibold text-slate-700">
            Pilih Varian Bahan (Warna Baku)
          </span>
          <span className="text-[11px] text-slate-500">3 Varian</span>
        </div>

        <div className="space-y-2.5">
          {MATERIAL_VARIANTS.map((variant) => {
            const price = variantPrices[variant.id];
            const comparePrice =
              variantComparePrices[variant.id] > price
                ? variantComparePrices[variant.id]
                : 0;
            const variantDiscount = getDiscountPercent(price, comparePrice);
            const active = material === variant.id;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => setMaterial(variant.id)}
                aria-pressed={active}
                className={`w-full p-3.5 rounded-lg border text-left transition-all flex items-start gap-3 ${
                  active
                    ? 'border-blue-700 bg-blue-50/70 ring-1 ring-blue-700/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="relative w-10 h-10 rounded-lg border border-slate-300 shrink-0 overflow-hidden mt-0.5"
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

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 leading-tight">
                        {variant.label}
                      </div>
                      <div className="text-[11px] font-medium text-slate-700 mt-0.5">
                        {variant.colorLabel}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {comparePrice > 0 && (
                        <div className="flex items-center justify-end gap-1 leading-none mb-0.5">
                          <span className="font-mono text-[10px] text-slate-400 line-through tabular-nums whitespace-nowrap">
                            {formatCurrencyIDR(comparePrice)}
                          </span>
                          {variantDiscount > 0 && (
                            <span className="text-[10px] font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                              -{variantDiscount}%
                            </span>
                          )}
                        </div>
                      )}
                      <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums whitespace-nowrap block">
                        {formatCurrencyIDR(price)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-500">
                    <span>{variant.shortDesc}</span>
                    <span className="font-medium text-slate-600 whitespace-nowrap">
                      {variant.parkingRec}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-slate-500 leading-relaxed">
          Warna aktif mengikuti varian baku:{' '}
          <strong className="font-semibold text-slate-700">
            {selectedVariant.waColorLabel}
          </strong>
          .
        </p>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs font-semibold text-slate-700">
            Jumlah Unit
          </span>
          <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Kurangi jumlah"
              className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-50"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-10 text-center font-mono text-sm font-semibold tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Tambah jumlah"
              className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-50"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {/* Actions: Add to Cart or Buy Now */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={() => handleAddToCart(false)}
          className="w-full h-12 px-5 flex items-center justify-center gap-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
        >
          <ShoppingCart className="w-4 h-4" />
          Masukkan ke Keranjang
        </button>

        <button
          type="button"
          onClick={() => handleAddToCart(true)}
          className="w-full h-11 px-4 flex items-center justify-center gap-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
        >
          Beli Sekarang &amp; Hitung Ongkir
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <p className="text-[11px] text-slate-500 text-center leading-relaxed">
          Ongkos kirim J&amp;T &amp; JNE dihitung otomatis di halaman keranjang.
        </p>
      </div>

      {addedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-900 leading-relaxed">
              <strong className="font-semibold">Berhasil masuk keranjang!</strong>{' '}
              ({effectiveBrand} {carModel.trim()} · {material} · {quantity} unit).
              Total di keranjang saat ini: <strong className="font-mono tabular-nums">{totalCount}</strong> unit.
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/keranjang"
              className="flex-1 min-w-[160px] h-10 px-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
            >
              Buka Keranjang &amp; Bayar
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/katalog"
              className="h-10 px-4 inline-flex items-center justify-center text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              Tambah Produk Lain
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
