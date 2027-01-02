import { BodyType, Product } from '../types/nuscart';
import {
  DEFAULT_FITUR,
  DEFAULT_GALLERY_SLIDES,
  DEFAULT_VARIANT_COLOR,
  buildNusacartDescription,
} from './nusacartProducts';

export const PLACEHOLDER_PRODUCT_IMAGE = '/images/placeholder-cover.svg';

type TierKey =
  | 'hatchSmall'
  | 'compactMpv'
  | 'mediumMpvSuv'
  | 'minivanBox'
  | 'bigSuvMpv'
  | 'pickUp'
  | 'doubleCabPremium'
  | 'sedanSmall'
  | 'sedanMedium'
  | 'sedanLarge'
  | 'sedanXl';

const TIER_PRICES: Record<TierKey, [number, number, number]> = {
  // [Polyester Standar, Polyester Premium, Taslan]
  hatchSmall: [132000, 137000, 195000],
  compactMpv: [145000, 155000, 215000],
  mediumMpvSuv: [160000, 170000, 235000],
  minivanBox: [175000, 185000, 255000],
  bigSuvMpv: [185000, 195000, 275000],
  pickUp: [165000, 175000, 245000],
  doubleCabPremium: [205000, 215000, 295000],
  sedanSmall: [140000, 150000, 205000],
  sedanMedium: [150000, 160000, 220000],
  sedanLarge: [165000, 175000, 240000],
  sedanXl: [175000, 185000, 255000],
};

interface ExpansionSeed {
  carName: string;
  brands: string[];
  body: BodyType;
  tier: TierKey;
  keywords?: string[];
  pop?: number;
}

function toSafeSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

function makeExpansionProduct(seed: ExpansionSeed): Product {
  const [ps, pp, ta] = TIER_PRICES[seed.tier];
  const slugBase = toSafeSlug(seed.carName);
  const fullName = `Cover Mobil ${seed.carName}`;
  const contoh = Array.from(
    new Set([seed.carName, ...(seed.keywords ?? [])].filter(Boolean))
  );

  return {
    id: `nc-${slugBase}`.slice(0, 60).replace(/-+$/, ''),
    slug: `cover-mobil-${slugBase}`,
    nama: fullName,
    subjudul: 'Siap kirim · 3 pilihan bahan: Polyester Standar, Premium & Taslan',
    kategoriBodi: seed.body,
    bahan: 'Polyester Standar',
    hargaDasar: ps,
    hargaPolyesterStandar: ps,
    hargaPolyesterPremium: pp,
    hargaTaslan: ta,
    hargaPolyester: ps,
    ratingAntiAir: 'Tahan Air',
    ratingUV: 'Anti UV',
    labelStok: 'Siap Kirim',
    featured: false,
    popularitas: seed.pop ?? 72,
    merekCocok: seed.brands,
    contohMobil: contoh,
    fiturUtama: DEFAULT_FITUR,
    pilihanWarna: [DEFAULT_VARIANT_COLOR],
    gambar: PLACEHOLDER_PRODUCT_IMAGE,
    galeriGambar: DEFAULT_GALLERY_SLIDES,
    deskripsi: buildNusacartDescription(seed.carName),
  };
}

const EXPANSION_SEEDS: ExpansionSeed[] = [
  // === TIER 1: Hatchback & Compact Crossover (duplikat blok awal sudah dibersihkan) ===
  { carName: 'Mazda 2', brands: ['Mazda'], body: 'Hatchback', tier: 'hatchSmall', keywords: ['Mazda2'] },
  { carName: 'Honda All New Jazz', brands: ['Honda'], body: 'Hatchback', tier: 'hatchSmall', keywords: ['Jazz'] },
  { carName: 'Datsun Cross', brands: ['Datsun'], body: 'Hatchback', tier: 'hatchSmall', keywords: ['Cross'] },
  { carName: 'Ford Fiesta', brands: ['Ford'], body: 'Hatchback', tier: 'hatchSmall', keywords: ['Fiesta'] },
  { carName: 'Hyundai i20', brands: ['Hyundai'], body: 'Hatchback', tier: 'hatchSmall', keywords: ['i20'] },
  { carName: 'Suzuki Aerio', brands: ['Suzuki'], body: 'Hatchback', tier: 'hatchSmall', keywords: ['Aerio'] },
  { carName: 'MINI Cooper', brands: ['MINI'], body: 'Hatchback', tier: 'hatchSmall', keywords: ['Mini Cooper', 'Cooper'] },
  { carName: 'Kia Rio', brands: ['Kia'], body: 'Hatchback', tier: 'hatchSmall', keywords: ['Rio'] },
  { carName: 'Nissan Juke', brands: ['Nissan'], body: 'SUV', tier: 'hatchSmall', keywords: ['Juke'] },
  { carName: 'Honda WR-V', brands: ['Honda'], body: 'SUV', tier: 'hatchSmall', keywords: ['WRV', 'WR-V'] },

  // === TIER 2: Compact MPV / LCGC / Crossover ===
  { carName: 'Toyota Calya / Daihatsu Sigra Lama', brands: ['Toyota', 'Daihatsu'], body: 'MPV', tier: 'compactMpv', keywords: ['Calya Lama', 'Sigra Lama', 'Calya', 'Sigra'], pop: 79 },
  { carName: 'Toyota All New Calya / Daihatsu All New Sigra', brands: ['Toyota', 'Daihatsu'], body: 'MPV', tier: 'compactMpv', keywords: ['All New Calya', 'All New Sigra', 'Calya', 'Sigra'], pop: 79 },
  { carName: 'Toyota Avanza / Daihatsu Xenia / Veloz 2021 Kebawah', brands: ['Toyota', 'Daihatsu'], body: 'MPV', tier: 'compactMpv', keywords: ['Avanza', 'Xenia', 'Veloz', 'Velos', 'Avanza 2021'], pop: 79 },
  { carName: 'Datsun GO+', brands: ['Datsun'], body: 'MPV', tier: 'compactMpv', keywords: ['GO+', 'GO Plus'] },
  { carName: 'Nissan Livina X-Gear', brands: ['Nissan'], body: 'MPV', tier: 'compactMpv', keywords: ['Livina XGear', 'X-Gear'] },
  { carName: 'Honda Mobilio', brands: ['Honda'], body: 'MPV', tier: 'compactMpv', keywords: ['Mobilio'], pop: 77 },
  { carName: 'Honda Freed', brands: ['Honda'], body: 'MPV', tier: 'compactMpv', keywords: ['Freed'] },
  { carName: 'Toyota Sienta', brands: ['Toyota'], body: 'MPV', tier: 'compactMpv', keywords: ['Sienta'] },
  { carName: 'Daihatsu Feroza', brands: ['Daihatsu'], body: 'SUV', tier: 'compactMpv', keywords: ['Feroza'] },
  { carName: 'Suzuki Escudo Lama', brands: ['Suzuki'], body: 'SUV', tier: 'compactMpv', keywords: ['Escudo'] },
  { carName: 'Daihatsu Taruna Short', brands: ['Daihatsu'], body: 'SUV', tier: 'compactMpv', keywords: ['Taruna'] },
  { carName: 'Suzuki New Baleno', brands: ['Suzuki'], body: 'Hatchback', tier: 'compactMpv', keywords: ['Baleno', 'New Baleno'] },
  { carName: 'Honda Civic Turbo', brands: ['Honda'], body: 'Sedan', tier: 'compactMpv', keywords: ['Civic Turbo', 'Civic'], pop: 76 },
  { carName: 'Kia Sonet', brands: ['Kia'], body: 'SUV', tier: 'compactMpv', keywords: ['Sonet'] },
  { carName: 'Honda City Hatchback', brands: ['Honda'], body: 'Hatchback', tier: 'compactMpv', keywords: ['City Hatchback'], pop: 76 },
  { carName: 'Hyundai Grand Avega', brands: ['Hyundai'], body: 'Hatchback', tier: 'compactMpv', keywords: ['Grand Avega', 'Avega'] },
  { carName: 'Suzuki SX4 S-Cross', brands: ['Suzuki'], body: 'SUV', tier: 'compactMpv', keywords: ['SX4', 'S-Cross', 'S Cross'] },
  { carName: 'Toyota All New Yaris', brands: ['Toyota'], body: 'Hatchback', tier: 'compactMpv', keywords: ['Yaris', 'All New Yaris'], pop: 76 },
  { carName: 'Toyota Wish', brands: ['Toyota'], body: 'MPV', tier: 'compactMpv', keywords: ['Wish'] },
  { carName: 'Toyota Raize', brands: ['Toyota'], body: 'SUV', tier: 'compactMpv', keywords: ['Raize'], pop: 77 },
  { carName: 'Daihatsu Rocky', brands: ['Daihatsu'], body: 'SUV', tier: 'compactMpv', keywords: ['Rocky'], pop: 77 },

  // === TIER 3: Medium MPV & SUV ===
  { carName: 'Mitsubishi Xpander All Type', brands: ['Mitsubishi'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Xpander', 'Xpander Cross'], pop: 79 },
  { carName: 'Toyota All New Rush', brands: ['Toyota'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['Rush', 'All New Rush'], pop: 78 },
  { carName: 'Daihatsu All New Terios', brands: ['Daihatsu'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['Terios', 'All New Terios'], pop: 78 },
  { carName: 'Suzuki XL7', brands: ['Suzuki'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['XL 7', 'XL7'], pop: 77 },
  { carName: 'Suzuki All New Ertiga', brands: ['Suzuki'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Ertiga', 'All New Ertiga'], pop: 77 },
  { carName: 'Honda CR-V Lama', brands: ['Honda'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['CRV Lama', 'CR-V'] },
  { carName: 'Honda New CR-V', brands: ['Honda'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['New CRV', 'CR-V'] },
  { carName: 'Honda CR-V Prestige', brands: ['Honda'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['CRV Prestige', 'CR-V'] },
  { carName: 'Toyota Innova Lama', brands: ['Toyota'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Innova Lama', 'Innova'] },
  { carName: 'Wuling Confero', brands: ['Wuling'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Confero'] },
  { carName: 'Isuzu Panther Lama', brands: ['Isuzu'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Panther Lama', 'Panther'] },
  { carName: 'Isuzu Panther Turbo', brands: ['Isuzu'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Panther Turbo', 'Panther'] },
  { carName: 'Isuzu Panther Touring', brands: ['Isuzu'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Panther Touring', 'Panther'] },
  { carName: 'Toyota Kijang Lama', brands: ['Toyota'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Kijang Lama', 'Kijang'] },
  { carName: 'Toyota Kijang LGX / Long', brands: ['Toyota'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Kijang LGX', 'Kijang Long', 'Kijang'] },
  { carName: 'Toyota Kijang Krista', brands: ['Toyota'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Kijang Krista', 'Kijang'] },
  { carName: 'Hyundai Stargazer', brands: ['Hyundai'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Stargazer'], pop: 77 },
  { carName: 'Nissan New X-Trail', brands: ['Nissan'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['New Xtrail', 'X-Trail'] },
  { carName: 'Toyota Avanza / Daihatsu Xenia / Veloz 2022 Keatas', brands: ['Toyota', 'Daihatsu'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Avanza 2022', 'Xenia 2022', 'Veloz', 'Velos'], pop: 79 },
  { carName: 'Nissan X-Trail Lama', brands: ['Nissan'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['Xtrail Lama', 'X-Trail'] },
  { carName: 'Mazda CX-5', brands: ['Mazda'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['CX 5', 'CX-5'] },
  { carName: 'Mitsubishi Grandis', brands: ['Mitsubishi'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Grandis'] },
  { carName: 'Hyundai Trajet', brands: ['Hyundai'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Trajet'] },
  { carName: 'Honda Stream', brands: ['Honda'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Stream'] },
  { carName: 'Wuling Almaz', brands: ['Wuling'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['Almaz'] },
  { carName: 'Chevrolet Captiva', brands: ['Chevrolet'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['Captiva'] },
  { carName: 'Nissan New Livina', brands: ['Nissan'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['New Livina', 'Livina'] },
  { carName: 'Toyota Rush Lama', brands: ['Toyota'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['Rush Lama', 'Rush'] },
  { carName: 'Daihatsu Terios Lama', brands: ['Daihatsu'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['Terios Lama', 'Terios'] },
  { carName: 'Honda BR-V Lama', brands: ['Honda'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['BRV Lama', 'BR-V'] },
  { carName: 'Honda New BR-V', brands: ['Honda'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['New BRV', 'BR-V'] },
  { carName: 'Suzuki Ertiga Lama', brands: ['Suzuki'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Ertiga Lama', 'Ertiga'] },
  { carName: 'Nissan Grand Livina', brands: ['Nissan'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Grand Livina', 'Livina'] },
  { carName: 'Chevrolet Spin', brands: ['Chevrolet'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Spin'] },
  { carName: 'Daihatsu Taruna Long', brands: ['Daihatsu'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['Taruna Long', 'Taruna'] },
  { carName: 'Daihatsu Taft GT', brands: ['Daihatsu'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['Taft GT', 'Taft'] },
  { carName: 'Suzuki New Escudo', brands: ['Suzuki'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['New Escudo', 'Escudo'] },
  { carName: 'Kia Sportage', brands: ['Kia'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['Sportage'] },
  { carName: 'Ford EcoSport', brands: ['Ford'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['EcoSport'] },
  { carName: 'Proton Exora', brands: ['Proton'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Exora'] },
  { carName: 'Hyundai Creta', brands: ['Hyundai'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['Creta'], pop: 76 },
  { carName: 'Honda HR-V Lama', brands: ['Honda'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['HRV Lama', 'HR-V'] },
  { carName: 'Honda New HR-V', brands: ['Honda'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['New HRV', 'HR-V'], pop: 76 },
  { carName: 'Mitsubishi Kuda Grandia', brands: ['Mitsubishi'], body: 'MPV', tier: 'mediumMpvSuv', keywords: ['Kuda Grandia', 'Kuda'] },
  { carName: 'Suzuki Grand Vitara', brands: ['Suzuki'], body: 'SUV', tier: 'mediumMpvSuv', keywords: ['Grand Vitara', 'Vitara'] },
  { carName: 'Wuling Formo', brands: ['Wuling'], body: 'Niaga', tier: 'mediumMpvSuv', keywords: ['Formo'] },

  // === TIER 4: Minibus & Van Box ===
  { carName: 'Suzuki Carry Minibus', brands: ['Suzuki'], body: 'Niaga', tier: 'minivanBox', keywords: ['Carry'] },
  { carName: 'Suzuki Carry Futura Jumbo', brands: ['Suzuki'], body: 'Niaga', tier: 'minivanBox', keywords: ['Carry Futura', 'Futura Jumbo'] },
  { carName: 'Daihatsu Espass', brands: ['Daihatsu'], body: 'Niaga', tier: 'minivanBox', keywords: ['Espass'] },
  { carName: 'Mitsubishi Colt 120 SS Minibus', brands: ['Mitsubishi'], body: 'Niaga', tier: 'minivanBox', keywords: ['Colt 120 SS', 'T120SS'] },
  { carName: 'Daihatsu Luxio', brands: ['Daihatsu'], body: 'Niaga', tier: 'minivanBox', keywords: ['Luxio'] },
  { carName: 'Daihatsu Gran Max', brands: ['Daihatsu'], body: 'Niaga', tier: 'minivanBox', keywords: ['Gran Max', 'Granmax'] },
  { carName: 'Suzuki APV', brands: ['Suzuki'], body: 'MPV', tier: 'minivanBox', keywords: ['APV'] },
  { carName: 'Mitsubishi Maven', brands: ['Mitsubishi'], body: 'MPV', tier: 'minivanBox', keywords: ['Maven'] },

  // === TIER 5: Big SUV & Big MPV (duplikat CORTES digabung ke Cortez) ===
  { carName: 'Toyota Innova Reborn', brands: ['Toyota'], body: 'MPV', tier: 'bigSuvMpv', keywords: ['Innova Reborn', 'Innova'], pop: 79 },
  { carName: 'Toyota Innova Zenix', brands: ['Toyota'], body: 'MPV', tier: 'bigSuvMpv', keywords: ['Innova Zenix', 'Zenix'], pop: 79 },
  { carName: 'Mitsubishi Pajero Lama', brands: ['Mitsubishi'], body: 'SUV', tier: 'bigSuvMpv', keywords: ['Pajero Lama', 'Pajero'] },
  { carName: 'Mitsubishi Pajero Sport', brands: ['Mitsubishi'], body: 'SUV', tier: 'bigSuvMpv', keywords: ['Pajero Sport', 'Pajero'], pop: 78 },
  { carName: 'Toyota Fortuner Lama', brands: ['Toyota'], body: 'SUV', tier: 'bigSuvMpv', keywords: ['Fortuner Lama', 'Fortuner'] },
  { carName: 'Toyota New Fortuner', brands: ['Toyota'], body: 'SUV', tier: 'bigSuvMpv', keywords: ['New Fortuner', 'Fortuner'], pop: 78 },
  { carName: 'Toyota Land Cruiser', brands: ['Toyota'], body: 'SUV', tier: 'bigSuvMpv', keywords: ['Land Cruiser'] },
  { carName: 'Wuling Cortez', brands: ['Wuling'], body: 'MPV', tier: 'bigSuvMpv', keywords: ['Cortez', 'Cortes'] },
  { carName: 'Kia Carnival', brands: ['Kia'], body: 'MPV', tier: 'bigSuvMpv', keywords: ['Carnival'] },
  { carName: 'Kia Carens', brands: ['Kia'], body: 'MPV', tier: 'bigSuvMpv', keywords: ['Carens'] },
  { carName: 'Nissan Terrano', brands: ['Nissan'], body: 'SUV', tier: 'bigSuvMpv', keywords: ['Terrano'] },
  { carName: 'Honda Odyssey', brands: ['Honda'], body: 'MPV', tier: 'bigSuvMpv', keywords: ['Odyssey', 'Odissey'] },

  // === TIER 6: Pick Up / Niaga ===
  { carName: 'Daihatsu Gran Max Pick Up', brands: ['Daihatsu'], body: 'Niaga', tier: 'pickUp', keywords: ['Gran Max Pick Up', 'Gran Max'] },
  { carName: 'Suzuki Carry Pick Up', brands: ['Suzuki'], body: 'Niaga', tier: 'pickUp', keywords: ['Carry Pick Up', 'Carry'] },
  { carName: 'Mitsubishi Colt 120 SS Pick Up', brands: ['Mitsubishi'], body: 'Niaga', tier: 'pickUp', keywords: ['Colt 120 SS Pick Up', 'T120SS'] },
  { carName: 'Mitsubishi L300 Pick Up', brands: ['Mitsubishi'], body: 'Niaga', tier: 'pickUp', keywords: ['L300', 'L300 Pick Up'] },
  { carName: 'Isuzu Traga Pick Up', brands: ['Isuzu'], body: 'Niaga', tier: 'pickUp', keywords: ['Traga', 'Traga Pick Up'] },

  // === TIER 7: Double Cabin & Luxury High MPV ===
  { carName: 'Toyota Hilux Single Cabin', brands: ['Toyota'], body: 'Niaga', tier: 'doubleCabPremium', keywords: ['Hilux Single Cabin', 'Hilux'] },
  { carName: 'Toyota Hilux Double Cabin', brands: ['Toyota'], body: 'Niaga', tier: 'doubleCabPremium', keywords: ['Hilux Double Cabin', 'Hilux'] },
  { carName: 'Mitsubishi Triton Double Cabin', brands: ['Mitsubishi'], body: 'Niaga', tier: 'doubleCabPremium', keywords: ['Triton Double Cabin', 'Triton'] },
  { carName: 'Ford Ranger', brands: ['Ford'], body: 'Niaga', tier: 'doubleCabPremium', keywords: ['Ranger'] },
  { carName: 'Mitsubishi Strada', brands: ['Mitsubishi'], body: 'Niaga', tier: 'doubleCabPremium', keywords: ['Strada'] },
  { carName: 'Toyota Alphard Lama', brands: ['Toyota'], body: 'MPV', tier: 'doubleCabPremium', keywords: ['Alphard Lama', 'Alphard'] },
  { carName: 'Toyota New Alphard', brands: ['Toyota'], body: 'MPV', tier: 'doubleCabPremium', keywords: ['New Alphard', 'Alphard'], pop: 76 },
  { carName: 'Toyota NAV1', brands: ['Toyota'], body: 'MPV', tier: 'doubleCabPremium', keywords: ['NAV1'] },
  { carName: 'Toyota Voxy', brands: ['Toyota'], body: 'MPV', tier: 'doubleCabPremium', keywords: ['Voxy'] },
  { carName: 'Nissan Serena', brands: ['Nissan'], body: 'MPV', tier: 'doubleCabPremium', keywords: ['Serena'] },
  { carName: 'Nissan Evalia', brands: ['Nissan'], body: 'MPV', tier: 'doubleCabPremium', keywords: ['Evalia'] },

  // === TIER 8: Sedan Kecil ===
  { carName: 'Suzuki Esteem', brands: ['Suzuki'], body: 'Sedan', tier: 'sedanSmall', keywords: ['Esteem'] },
  { carName: 'Suzuki Baleno Lama', brands: ['Suzuki'], body: 'Sedan', tier: 'sedanSmall', keywords: ['Baleno Lama', 'Baleno'] },
  { carName: 'Honda Civic Excellent', brands: ['Honda'], body: 'Sedan', tier: 'sedanSmall', keywords: ['Civic Exelent', 'Civic Excellent'] },
  { carName: 'Honda Civic Genio', brands: ['Honda'], body: 'Sedan', tier: 'sedanSmall', keywords: ['Civic Genio', 'Genio'] },
  { carName: 'Honda Civic Estilo', brands: ['Honda'], body: 'Sedan', tier: 'sedanSmall', keywords: ['Civic Estilo', 'Estilo'] },
  { carName: 'Honda Accord Executive', brands: ['Honda'], body: 'Sedan', tier: 'sedanSmall', keywords: ['Accord Executive'] },
  { carName: 'Honda City Z Gen 1', brands: ['Honda'], body: 'Sedan', tier: 'sedanSmall', keywords: ['City Z', 'City Z Gen 1'] },
  { carName: 'Toyota Corolla Twin Cam', brands: ['Toyota'], body: 'Sedan', tier: 'sedanSmall', keywords: ['Corolla Twin Camp', 'Corolla Twin Cam', 'Twin Cam'] },
  { carName: 'Toyota Corolla DX', brands: ['Toyota'], body: 'Sedan', tier: 'sedanSmall', keywords: ['Corolla DX'] },

  // === TIER 9: Sedan Medium ===
  { carName: 'Honda Civic Ferio', brands: ['Honda'], body: 'Sedan', tier: 'sedanMedium', keywords: ['Civic Verio', 'Civic Ferio', 'Ferio'] },
  { carName: 'Toyota Great Corolla', brands: ['Toyota'], body: 'Sedan', tier: 'sedanMedium', keywords: ['Great Corolla', 'Greco'] },
  { carName: 'CS7 (Sedan Medium)', brands: [], body: 'Sedan', tier: 'sedanMedium', keywords: ['CS7'] },
  { carName: 'Honda Civic FD', brands: ['Honda'], body: 'Sedan', tier: 'sedanMedium', keywords: ['Civic FD'] },
  { carName: 'Mazda 3', brands: ['Mazda'], body: 'Sedan', tier: 'sedanMedium', keywords: ['Mazda3', 'Mazda 3'] },
  { carName: 'Toyota Vios Gen 1', brands: ['Toyota'], body: 'Sedan', tier: 'sedanMedium', keywords: ['Vios Gen 1', 'Vios'] },
  { carName: 'Toyota Vios Gen 2', brands: ['Toyota'], body: 'Sedan', tier: 'sedanMedium', keywords: ['Vios Gen 2', 'Vios'] },
  { carName: 'Toyota Vios Gen 3', brands: ['Toyota'], body: 'Sedan', tier: 'sedanMedium', keywords: ['Vios Gen 3', 'Vios'] },

  // === TIER 10: Sedan Besar (duplikat Civic Turbo sudah ada di atas) ===
  { carName: 'CS8 (Sedan Besar)', brands: [], body: 'Sedan', tier: 'sedanLarge', keywords: ['CS8'] },
  { carName: 'Honda Accord Maestro', brands: ['Honda'], body: 'Sedan', tier: 'sedanLarge', keywords: ['Accord Maestro', 'Maestro'] },
  { carName: 'Honda Accord Cielo', brands: ['Honda'], body: 'Sedan', tier: 'sedanLarge', keywords: ['Accord Ciello', 'Accord Cielo', 'Cielo'] },
  { carName: 'Mazda 6', brands: ['Mazda'], body: 'Sedan', tier: 'sedanLarge', keywords: ['Mazda6', 'Mazda 6'] },
  { carName: 'Honda Civic Gen 9', brands: ['Honda'], body: 'Sedan', tier: 'sedanLarge', keywords: ['Civic Gen 9', 'Civic'] },
  { carName: 'Honda All New Civic', brands: ['Honda'], body: 'Sedan', tier: 'sedanLarge', keywords: ['All New Civic', 'Civic'] },
  { carName: 'Honda Accord Gen 1', brands: ['Honda'], body: 'Sedan', tier: 'sedanLarge', keywords: ['Accord Gen 1', 'Accord'] },
  { carName: 'Nissan Teana', brands: ['Nissan'], body: 'Sedan', tier: 'sedanLarge', keywords: ['Teana'] },
  { carName: 'Nissan Almera', brands: ['Nissan'], body: 'Sedan', tier: 'sedanLarge', keywords: ['Almera'] },
  { carName: 'Toyota Camry', brands: ['Toyota'], body: 'Sedan', tier: 'sedanLarge', keywords: ['Camry'] },
  { carName: 'Toyota Corolla Altis', brands: ['Toyota'], body: 'Sedan', tier: 'sedanLarge', keywords: ['Corolla Altis', 'Altis'] },
  { carName: 'Mercedes-Benz C200', brands: ['Mercedes-Benz'], body: 'Sedan', tier: 'sedanLarge', keywords: ['Merc C200', 'C200', 'Mercedes C200'] },
  { carName: 'Mercedes-Benz Boxer', brands: ['Mercedes-Benz'], body: 'Sedan', tier: 'sedanLarge', keywords: ['Merc Boxer', 'Boxer', 'W124'] },

  // === TIER 11: Sedan Ekstra Besar ===
  { carName: 'Honda All New Accord', brands: ['Honda'], body: 'Sedan', tier: 'sedanXl', keywords: ['All New Accord', 'Accord'] },
  { carName: 'Mitsubishi Galant', brands: ['Mitsubishi'], body: 'Sedan', tier: 'sedanXl', keywords: ['Gallant', 'Galant'] },
];

export const EXPANSION_PRODUCTS: Product[] = EXPANSION_SEEDS.map(makeExpansionProduct);
