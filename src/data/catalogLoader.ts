export type OfficialCategory =
  | 'Destinasi'
  | 'Restoran'
  | 'Kafe'
  | 'Bar'
  | 'Wisata Bahari'
  | 'Event'
  | 'Penginapan'
  | 'Transportasi'
  | 'Oleh-Oleh';

export type OrderItemType =
  | 'wisata'
  | 'hotel'
  | 'kuliner'
  | 'kafe'
  | 'bar'
  | 'event'
  | 'transport'
  | 'premium';

export interface CatalogPlace {
  id: string;
  name: string;
  cat: OfficialCategory;
  area: string;
  addr: string;
  phone: string;
  price: number;
  desc?: string;
  image?: string;
  active: boolean;
  source: 'resmi' | 'override' | 'curated';
  seasonalMonths?: { periode: string; tahun: number }[];
}

interface RawOfficialJson {
  meta: {
    source: string;
    counts: {
      restoran: number;
      kafe: number;
      bar: number;
      bahari: number;
      total: number;
    };
    wisataBahari: {
      id: string;
      name: string;
      alamat: string;
      kodeKota: string;
      kodePropinsi: string;
      price: number;
      jadwalBulan: { periode: string; tahun: number }[];
    };
  };
  items: {
    id: string;
    no: number;
    n: string;
    c: 'Restoran' | 'Kafe' | 'Bar';
    a: string;
    p: string;
    r: string;
    pr: number;
  }[];
}

export interface OfficialCatalogBundle {
  meta: RawOfficialJson['meta'];
  places: CatalogPlace[];
  areas: string[];
}

let cachedBundle: OfficialCatalogBundle | null = null;

export async function loadOfficialCatalog(): Promise<OfficialCatalogBundle> {
  if (cachedBundle) return cachedBundle;
  const res = await fetch('/data/surabaya-catalog.json');
  if (!res.ok) {
    throw new Error('Gagal memuat katalog resmi Surabaya.');
  }
  const raw = (await res.json()) as RawOfficialJson;
  const areaSet = new Set<string>();

  const bahari: CatalogPlace = {
    id: raw.meta.wisataBahari.id,
    name: raw.meta.wisataBahari.name,
    cat: 'Wisata Bahari',
    area: 'Kenjeran & Utara',
    addr: raw.meta.wisataBahari.alamat,
    phone: '031-3812345',
    price: raw.meta.wisataBahari.price,
    desc: 'Destinasi wisata bahari resmi Kota Surabaya dengan data operasional musiman Januari 2025 – Desember 2026.',
    image: '/src/assets/images/surabaya_kenjeran_1797822934955.jpg',
    active: true,
    source: 'resmi',
    seasonalMonths: raw.meta.wisataBahari.jadwalBulan,
  };
  areaSet.add(bahari.area);

  const items: CatalogPlace[] = raw.items.map((item) => {
    areaSet.add(item.r);
    return {
      id: item.id,
      name: item.n,
      cat: item.c,
      area: item.r,
      addr: item.a,
      phone: item.p,
      price: item.pr,
      active: true,
      source: 'resmi',
    };
  });

  cachedBundle = {
    meta: raw.meta,
    places: [bahari, ...items],
    areas: Array.from(areaSet).sort(),
  };
  return cachedBundle;
}

export function mapCategoryToOrderType(cat: OfficialCategory | string): OrderItemType {
  switch (cat) {
    case 'Restoran':
    case 'Kuliner':
    case 'Oleh-Oleh':
      return 'kuliner';
    case 'Kafe':
      return 'kafe';
    case 'Bar':
      return 'bar';
    case 'Penginapan':
      return 'hotel';
    case 'Event':
      return 'event';
    case 'Transportasi':
      return 'transport';
    case 'Premium':
      return 'premium';
    default:
      return 'wisata';
  }
}

export function generateBookingCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `SGB-${y}${m}${d}-${rand}`;
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}
