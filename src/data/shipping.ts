import { MaterialType, ShippingRateZone, ShippingZoneId } from '../types/nuscart';

export const DEFAULT_SHIPPING_ORIGIN = 'Cikarang Barat, Kab. Bekasi 17530';

export const DEFAULT_VARIANT_WEIGHTS: Record<MaterialType, number> = {
  'Polyester Standar': 1.5,
  'Polyester Premium': 1.8,
  Taslan: 2.5,
};

export const INDONESIAN_PROVINCES: string[] = [
  'DKI Jakarta',
  'Banten',
  'Jawa Barat',
  'Jawa Tengah',
  'DI Yogyakarta',
  'Jawa Timur',
  'Bali',
  'Nusa Tenggara Barat',
  'Nusa Tenggara Timur',
  'Aceh',
  'Sumatera Utara',
  'Sumatera Barat',
  'Riau',
  'Kepulauan Riau',
  'Jambi',
  'Sumatera Selatan',
  'Kepulauan Bangka Belitung',
  'Bengkulu',
  'Lampung',
  'Kalimantan Barat',
  'Kalimantan Tengah',
  'Kalimantan Selatan',
  'Kalimantan Timur',
  'Kalimantan Utara',
  'Sulawesi Utara',
  'Gorontalo',
  'Sulawesi Tengah',
  'Sulawesi Barat',
  'Sulawesi Selatan',
  'Sulawesi Tenggara',
  'Maluku',
  'Maluku Utara',
  'Papua Barat',
  'Papua Barat Daya',
  'Papua',
  'Papua Tengah',
  'Papua Pegunungan',
  'Papua Selatan',
];

export const DEFAULT_SHIPPING_ZONES: ShippingRateZone[] = [
  {
    id: 'jabodetabek',
    label: 'Jabodetabek',
    description: 'DKI Jakarta, Bekasi, Bogor, Depok, Tangerang',
    jntPerKg: 10000,
    jnePerKg: 11000,
    jntEta: '1–2 hari',
    jneEta: '1–2 hari',
  },
  {
    id: 'jawa-barat',
    label: 'Jawa Barat & Banten',
    description: 'Bandung, Karawang, Cirebon, Sukabumi, Serang, dll.',
    jntPerKg: 13000,
    jnePerKg: 14000,
    jntEta: '2–3 hari',
    jneEta: '2–3 hari',
  },
  {
    id: 'jawa-tengah',
    label: 'Jawa Tengah & DI Yogyakarta',
    description: 'Semarang, Solo, Yogyakarta, Magelang, Purwokerto',
    jntPerKg: 16000,
    jnePerKg: 17000,
    jntEta: '2–4 hari',
    jneEta: '2–4 hari',
  },
  {
    id: 'jawa-timur',
    label: 'Jawa Timur',
    description: 'Surabaya, Malang, Sidoarjo, Kediri, Banyuwangi',
    jntPerKg: 18000,
    jnePerKg: 19000,
    jntEta: '3–4 hari',
    jneEta: '3–4 hari',
  },
  {
    id: 'sumatera',
    label: 'Sumatera & Kepulauan',
    description: 'Lampung, Palembang, Pekanbaru, Medan, Padang, Batam',
    jntPerKg: 26000,
    jnePerKg: 28000,
    jntEta: '3–6 hari',
    jneEta: '3–6 hari',
  },
  {
    id: 'bali-nusa',
    label: 'Bali, NTB & NTT',
    description: 'Denpasar, Badung, Mataram, Kupang, Labuan Bajo',
    jntPerKg: 28000,
    jnePerKg: 30000,
    jntEta: '3–6 hari',
    jneEta: '3–6 hari',
  },
  {
    id: 'kalimantan',
    label: 'Kalimantan',
    description: 'Pontianak, Balikpapan, Samarinda, Banjarmasin',
    jntPerKg: 36000,
    jnePerKg: 38000,
    jntEta: '4–7 hari',
    jneEta: '4–7 hari',
  },
  {
    id: 'sulawesi',
    label: 'Sulawesi',
    description: 'Makassar, Manado, Palu, Kendari, Gorontalo',
    jntPerKg: 40000,
    jnePerKg: 42000,
    jntEta: '4–8 hari',
    jneEta: '4–8 hari',
  },
  {
    id: 'maluku-papua',
    label: 'Maluku & Papua',
    description: 'Ambon, Ternate, Jayapura, Sorong, Timika, Merauke',
    jntPerKg: 65000,
    jnePerKg: 68000,
    jntEta: '6–10 hari',
    jneEta: '6–10 hari',
  },
];

const JABODETABEK_CITY_KEYWORDS = [
  'jakarta',
  'bekasi',
  'bogor',
  'depok',
  'tangerang',
  'cikarang',
  'tambun',
  'cibitung',
  'bintaro',
  'serpong',
  'bsd',
];

export function resolveShippingZoneId(
  province: string,
  city: string
): ShippingZoneId {
  const prov = province.trim().toLowerCase();
  const cty = city.trim().toLowerCase();

  if (prov === 'dki jakarta') return 'jabodetabek';
  if (prov === 'jawa barat' || prov === 'banten') {
    if (JABODETABEK_CITY_KEYWORDS.some((kw) => cty.includes(kw))) {
      return 'jabodetabek';
    }
    return 'jawa-barat';
  }
  if (prov === 'jawa tengah' || prov === 'di yogyakarta') return 'jawa-tengah';
  if (prov === 'jawa timur') return 'jawa-timur';
  if (
    prov === 'bali' ||
    prov === 'nusa tenggara barat' ||
    prov === 'nusa tenggara timur'
  ) {
    return 'bali-nusa';
  }
  if (
    prov === 'aceh' ||
    prov.includes('sumatera') ||
    prov.includes('riau') ||
    prov === 'jambi' ||
    prov.includes('bangka') ||
    prov === 'bengkulu' ||
    prov === 'lampung'
  ) {
    return 'sumatera';
  }
  if (prov.includes('kalimantan')) return 'kalimantan';
  if (prov.includes('sulawesi') || prov === 'gorontalo') return 'sulawesi';
  if (prov.includes('maluku') || prov.includes('papua')) return 'maluku-papua';

  return 'jawa-barat';
}

export function getShippingZoneById(
  zones: ShippingRateZone[] | undefined,
  zoneId: ShippingZoneId
): ShippingRateZone {
  const list = zones && zones.length > 0 ? zones : DEFAULT_SHIPPING_ZONES;
  return (
    list.find((z) => z.id === zoneId) ??
    DEFAULT_SHIPPING_ZONES.find((z) => z.id === zoneId) ??
    DEFAULT_SHIPPING_ZONES[0]
  );
}

export function mergeShippingZones(
  rawZones?: Partial<ShippingRateZone>[]
): ShippingRateZone[] {
  return DEFAULT_SHIPPING_ZONES.map((def) => {
    const found = rawZones?.find((z) => z.id === def.id);
    if (!found) return def;
    return {
      ...def,
      jntPerKg: Math.max(
        5000,
        Math.min(500000, Math.round(Number(found.jntPerKg ?? def.jntPerKg)))
      ),
      jnePerKg: Math.max(
        5000,
        Math.min(500000, Math.round(Number(found.jnePerKg ?? def.jnePerKg)))
      ),
      jntEta: String(found.jntEta || def.jntEta).slice(0, 30),
      jneEta: String(found.jneEta || def.jneEta).slice(0, 30),
    };
  });
}

export function calculateShippingOptions(params: {
  province: string;
  city: string;
  totalWeightKg: number;
  zones?: ShippingRateZone[];
}) {
  const zoneId = resolveShippingZoneId(params.province, params.city);
  const zone = getShippingZoneById(params.zones, zoneId);
  const billableKg = Math.max(1, Math.ceil(params.totalWeightKg));

  return {
    zone,
    billableKg,
    options: [
      {
        courier: 'J&T' as const,
        serviceLabel: 'J&T Express EZ',
        eta: zone.jntEta,
        ratePerKg: zone.jntPerKg,
        cost: zone.jntPerKg * billableKg,
      },
      {
        courier: 'JNE' as const,
        serviceLabel: 'JNE Reguler',
        eta: zone.jneEta,
        ratePerKg: zone.jnePerKg,
        cost: zone.jnePerKg * billableKg,
      },
    ],
  };
}
