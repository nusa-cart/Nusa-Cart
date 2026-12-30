import React, { useId, useState } from 'react';
import { BodyType, CarBrandCategory, CategoryIconType } from '../types/nuscart';

interface Brand3DCardProps {
  brand: CarBrandCategory;
  active?: boolean;
  onClick: () => void;
}

export const Brand3DCard: React.FC<Brand3DCardProps> = ({
  brand,
  active = false,
  onClick,
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `brand-grad-${brand.id}-${uid}`;
  const glossId = `brand-gloss-${brand.id}-${uid}`;
  const [imgFailed, setImgFailed] = useState(false);

  const showCustomImage =
    brand.iconType === 'custom' && Boolean(brand.iconUrl) && !imgFailed;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group icon-3d-stage w-full h-full flex flex-col items-center text-center p-3.5 rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-blue-700 ${
        active
          ? 'bg-blue-50/70 border-blue-600'
          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
      }`}
    >
      <div
        data-active={active}
        className={`icon-3d-plate w-16 h-16 rounded-2xl flex items-center justify-center mb-3 relative overflow-hidden ${
          active
            ? 'bg-gradient-to-br from-blue-50 via-white to-blue-100 border border-blue-200'
            : 'bg-gradient-to-br from-slate-50 via-white to-slate-200/80 border border-slate-200/90'
        }`}
      >
        {/* Top specular gloss arc */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-5 -left-5 w-16 h-10 bg-white/70 rounded-full blur-[1px] -rotate-12"
        />

        {showCustomImage ? (
          <img
            src={brand.iconUrl}
            alt={`Ikon kategori ${brand.name}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-11 h-11 object-contain relative z-10 drop-shadow-[0_4px_6px_rgba(15,23,42,0.16)]"
          />
        ) : (
          <svg
            viewBox="0 0 64 64"
            className="w-12 h-12 relative z-10 drop-shadow-[0_4px_6px_rgba(15,23,42,0.18)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={brand.accentColor || '#1D4ED8'} />
                <stop offset="100%" stopColor={brand.secondaryColor || '#1E3A8A'} />
              </linearGradient>
              <linearGradient id={glossId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.15" />
              </linearGradient>
            </defs>

            <rect
              x="6"
              y="10"
              width="52"
              height="46"
              rx="14"
              fill="#94A3B8"
              opacity="0.35"
            />
            <rect
              x="6"
              y="6"
              width="52"
              height="46"
              rx="14"
              fill={`url(#${gradId})`}
            />
            <rect
              x="9"
              y="9"
              width="46"
              height="40"
              rx="11"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />
            <path
              d="M8 18 C8 11 13 7 20 7 H44 C51 7 56 11 56 18 V24 C42 29 22 29 8 24 Z"
              fill={`url(#${glossId})`}
            />
            <path
              d="M17 31 L22 23 H42 L47 31 L49 36 H15 Z"
              fill="#FFFFFF"
              fillOpacity="0.2"
            />
            <text
              x="32"
              y="34"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="14"
              fontWeight="700"
              fontFamily="Outfit, sans-serif"
              letterSpacing="0.8"
            >
              {brand.monogram.slice(0, 4)}
            </text>
            <rect
              x="20"
              y="40"
              width="24"
              height="3"
              rx="1.5"
              fill="#FFFFFF"
              fillOpacity="0.7"
            />
          </svg>
        )}
      </div>

      <span className="text-sm font-semibold text-slate-900 whitespace-nowrap truncate max-w-full">
        {brand.name}
      </span>
      <span className="text-xs text-slate-500 mt-0.5 whitespace-nowrap">
        {brand.popularModels.length > 0
          ? `${brand.popularModels.length}+ tipe mobil`
          : brand.country}
      </span>
    </button>
  );
};

interface BodyType3DButtonProps {
  bodyType: BodyType;
  label: string;
  subtitle: string;
  accentColor?: string;
  secondaryColor?: string;
  iconType?: CategoryIconType;
  iconPreset?: string;
  iconUrl?: string;
  active?: boolean;
  onClick: () => void;
}

export const BodyType3DButton: React.FC<BodyType3DButtonProps> = ({
  bodyType,
  label,
  subtitle,
  accentColor,
  secondaryColor,
  iconType = 'preset',
  iconPreset,
  iconUrl,
  active = false,
  onClick,
}) => {
  const uid = useId().replace(/:/g, '');
  const carGradId = `car-body-grad-${uid}`;
  const sheenGradId = `cover-sheen-${uid}`;
  const [imgFailed, setImgFailed] = useState(false);

  const showCustomImage =
    iconType === 'custom' && Boolean(iconUrl) && !imgFailed;

  const shapeKey = (iconPreset || bodyType || 'mpv').toLowerCase();

  const renderCarShape = () => {
    switch (shapeKey) {
      case 'mpv':
        return (
          <path
            d="M10 38 L14 23 C15 20 18 18 22 18 H44 C48 18 51 20 52 24 L54 38 H10 Z"
            fill={`url(#${carGradId})`}
          />
        );
      case 'suv':
      case 'crossover':
        return (
          <path
            d="M8 38 L12 24 C13 21 16 19 20 19 H42 C46 19 48 21 50 25 L55 31 L56 38 H8 Z"
            fill={`url(#${carGradId})`}
          />
        );
      case 'hatchback':
      case 'compact':
        return (
          <path
            d="M12 38 L16 25 C17 21 21 20 25 20 H42 C46 20 49 23 52 29 L53 38 H12 Z"
            fill={`url(#${carGradId})`}
          />
        );
      case 'sedan':
      case 'sport':
        return (
          <path
            d="M8 38 L11 30 L19 21 C21 19 24 19 28 19 H39 C43 19 46 21 49 27 L56 30 L56 38 H8 Z"
            fill={`url(#${carGradId})`}
          />
        );
      case 'niaga':
      case 'pickup':
        return (
          <path
            d="M8 38 L10 21 C10 19 12 18 15 18 H30 C32 18 33 19 34 21 L35 28 H55 V38 H8 Z"
            fill={`url(#${carGradId})`}
          />
        );
      default:
        return (
          <path
            d="M8 38 L12 24 C13 21 16 19 20 19 H42 C46 19 48 21 50 25 L55 31 L56 38 H8 Z"
            fill={`url(#${carGradId})`}
          />
        );
    }
  };

  const startColor = active ? '#1D4ED8' : accentColor || '#334155';
  const endColor = active ? '#1E3A8A' : secondaryColor || '#0F172A';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group icon-3d-stage w-full h-full flex items-center gap-4 p-3.5 rounded-xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-700 ${
        active
          ? 'bg-blue-50/80 border-blue-600'
          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
      }`}
    >
      <div
        data-active={active}
        className={`icon-3d-plate w-14 h-14 rounded-xl flex items-center justify-center shrink-0 relative overflow-hidden ${
          active
            ? 'bg-gradient-to-br from-blue-100 via-white to-blue-200/70 border border-blue-300'
            : 'bg-gradient-to-br from-slate-100 via-white to-slate-200/70 border border-slate-200'
        }`}
      >
        {showCustomImage ? (
          <img
            src={iconUrl}
            alt={`Ikon kategori ${label}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-10 h-10 object-contain relative z-10"
          />
        ) : (
          <svg viewBox="0 0 64 56" className="w-11 h-11" aria-hidden="true">
            <defs>
              <linearGradient id={carGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={startColor} />
                <stop offset="100%" stopColor={endColor} />
              </linearGradient>
              <linearGradient id={sheenGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <ellipse cx="32" cy="43" rx="22" ry="4" fill="#94A3B8" opacity="0.35" />
            {renderCarShape()}
            <path
              d="M15 26 C24 20 40 20 49 26"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="19" cy="39" r="5" fill="#0F172A" />
            <circle cx="19" cy="39" r="2.2" fill="#CBD5E1" />
            <circle cx="45" cy="39" r="5" fill="#0F172A" />
            <circle cx="45" cy="39" r="2.2" fill="#CBD5E1" />
          </svg>
        )}
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold text-slate-900 truncate">
          {label}
        </div>
        <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
          {subtitle}
        </div>
      </div>
    </button>
  );
};
