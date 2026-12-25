import React, { useMemo, useState } from 'react';
import {
  Coffee,
  MapPin,
  Phone,
  Plus,
  Search,
  Ticket,
  Utensils,
  Waves,
  Wine,
} from 'lucide-react';
import type { CatalogPlace, OfficialCategory } from '../../data/catalogLoader';
import { formatRupiah } from '../../utils/format';

interface SGOfficialCatalogSectionProps {
  places: CatalogPlace[];
  loading: boolean;
  areas: string[];
  onBookPlace: (place: CatalogPlace) => void;
  onAddItinerary: (place: CatalogPlace) => void;
  compact?: boolean;
}

const CAT_TABS: {
  id: 'all' | OfficialCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'all', label: 'Semua', icon: Utensils },
  { id: 'Restoran', label: 'Restoran', icon: Utensils },
  { id: 'Kafe', label: 'Kafe', icon: Coffee },
  { id: 'Bar', label: 'Bar & Lounge', icon: Wine },
  { id: 'Wisata Bahari', label: 'Wisata Bahari', icon: Waves },
];

export const SGOfficialCatalogSection: React.FC<SGOfficialCatalogSectionProps> = ({
  places,
  loading,
  areas,
  onBookPlace,
  onAddItinerary,
  compact = false,
}) => {
  const [cat, setCat] = useState<'all' | OfficialCategory>('all');
  const [area, setArea] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(compact ? 12 : 24);

  const activePlaces = useMemo(() => places.filter((p) => p.active), [places]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: activePlaces.length };
    for (const p of activePlaces) {
      map[p.cat] = (map[p.cat] || 0) + 1;
    }
    return map;
  }, [activePlaces]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activePlaces.filter((p) => {
      if (cat !== 'all' && p.cat !== cat) return false;
      if (area !== 'all' && p.area !== area) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.addr.toLowerCase().includes(q) &&
        !p.area.toLowerCase().includes(q) &&
        !p.phone.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activePlaces, cat, area, search]);

  const slice = filtered.slice(0, visibleCount);

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-black/5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-[19px] md:text-[21px] font-extrabold text-[#0F1F12]">
              Direktori Resmi Surabaya ({activePlaces.length.toLocaleString('id-ID')} Data)
            </h2>
            <p className="text-[12px] text-[#4E6151]">
              Sumber resmi Disbudpar Kota Surabaya: Restoran, Kafe, Bar & Lounge, serta THP Kenjeran (2025–2026).
            </p>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#DCF9C2] text-[#155C14]">
            Tersedia Reservasi & E-Ticket
          </span>
        </div>

        {/* Category filter tabs */}
        <div className="flex gap-1.5 overflow-x-auto sg-scroll-x pb-0.5">
          {CAT_TABS.map((t) => {
            const Icon = t.icon;
            const active = cat === t.id;
            const c = counts[t.id] || 0;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setCat(t.id);
                  setVisibleCount(compact ? 12 : 24);
                }}
                className={`px-3 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition-colors ${
                  active
                    ? 'bg-[#1F8A1C] text-white border-[#1F8A1C]'
                    : 'bg-[#F4FBF3] text-[#155C14] border-[#1F8A1C]/20 hover:bg-[#E2F6DF]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                <span className={`text-[10.5px] tabular-nums ${active ? 'text-[#DCF9C2]' : 'text-[#4E6151]'}`}>
                  ({c.toLocaleString('id-ID')})
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Area filter */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#1F8A1C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(compact ? 12 : 24);
              }}
              placeholder="Cari nama resto, kafe, bar, jalan, atau telepon..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-black/15 text-[13px]"
            />
          </div>
          <select
            value={area}
            onChange={(e) => {
              setArea(e.target.value);
              setVisibleCount(compact ? 12 : 24);
            }}
            aria-label="Filter kawasan Surabaya"
            className="h-10 px-3 rounded-xl border border-black/15 text-[13px] font-semibold text-[#0F1F12] bg-white"
          >
            <option value="all">Semua Kawasan Surabaya</option>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-8 text-center text-[13px] text-[#607563]">
          Memuat 1.543 data resmi Surabaya...
        </div>
      ) : slice.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center space-y-2">
          <p className="font-display font-bold text-[15px] text-[#0F1F12]">
            Tidak ditemukan hasil yang sesuai
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setArea('all');
              setCat('all');
            }}
            className="px-4 py-2 rounded-xl bg-[#1F8A1C] text-white text-[12.5px] font-bold"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <>
          <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'}`}>
            {slice.map((place) => (
              <article
                key={place.id}
                className="bg-white rounded-2xl p-4 border border-black/6 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      <span className="text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#EBF9E8] text-[#155C14]">
                        {place.cat}
                      </span>
                      <span className="text-[10.5px] font-semibold text-[#607563]">
                        {place.area}
                      </span>
                      {place.source === 'override' ? (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E]">
                          Cloud
                        </span>
                      ) : null}
                    </div>
                    <h3 className="font-display text-[15px] font-extrabold text-[#0F1F12] leading-snug">
                      {place.name}
                    </h3>
                  </div>
                  <span className="font-display text-[13.5px] font-extrabold text-[#1F8A1C] tabular-nums shrink-0">
                    {formatRupiah(place.price)}
                  </span>
                </div>

                <p className="text-[12px] text-[#4E6151] flex items-start gap-1.5 leading-snug">
                  <MapPin className="w-3.5 h-3.5 text-[#1F8A1C] mt-0.5 shrink-0" />
                  <span>{place.addr}</span>
                </p>

                {place.phone ? (
                  <a
                    href={`tel:${place.phone.replace(/[^0-9+]/g, '')}`}
                    className="text-[11.5px] font-semibold text-[#155C14] hover:underline flex items-center gap-1.5 w-fit"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>{place.phone}</span>
                  </a>
                ) : null}

                {place.seasonalMonths && place.seasonalMonths.length > 0 ? (
                  <div className="p-2 rounded-xl bg-[#EBF9E8] text-[11px] font-semibold text-[#155C14]">
                    Jadwal Operasional Resmi: {place.seasonalMonths[0].periode} {place.seasonalMonths[0].tahun} – {place.seasonalMonths[place.seasonalMonths.length - 1].periode} {place.seasonalMonths[place.seasonalMonths.length - 1].tahun} ({place.seasonalMonths.length} bulan terdata)
                  </div>
                ) : null}

                <div className="mt-auto pt-2 flex items-center gap-2 border-t border-black/6">
                  <button
                    type="button"
                    onClick={() => onBookPlace(place)}
                    className="flex-1 min-h-[36px] rounded-xl bg-[#1F8A1C] hover:bg-[#176D15] text-white text-[12px] font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    {place.cat === 'Wisata Bahari' ? 'Pesan Tiket' : 'Reservasi / Voucher'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddItinerary(place)}
                    aria-label="Tambah ke itinerary"
                    className="min-h-[36px] px-3 rounded-xl bg-[#EBF9E8] text-[#155C14] text-[12px] font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Rute
                  </button>
                </div>
              </article>
            ))}
          </div>

          {filtered.length > visibleCount ? (
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + (compact ? 12 : 24))}
                className="min-h-[42px] px-6 rounded-2xl bg-white border border-[#1F8A1C]/35 text-[#155C14] font-display text-[13px] font-extrabold hover:bg-[#F4FBF3] shadow-sm"
              >
                Muat Lebih Banyak ({(filtered.length - visibleCount).toLocaleString('id-ID')} lagi)
              </button>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
};
