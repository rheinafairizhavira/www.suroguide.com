import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BedDouble,
  Bookmark,
  Bus,
  Compass,
  Gift,
  History,
  MapPin,
  MoreHorizontal,
  PartyPopper,
  Plus,
  Search,
  Share2,
  Star,
  Ticket,
  Utensils,
} from 'lucide-react';
import { SGOfficialCatalogSection } from '../components/sg/SGOfficialCatalogSection';
import type { CatalogPlace } from '../data/catalogLoader';
import {
  SG_IMAGES,
  TRAVEL_PLACES,
  type TravelCategory,
  type TravelPlace,
} from '../data/figmaData';
import { formatRupiah } from '../utils/format';

interface SmartTravelPageProps {
  initialPlaceId?: string;
  officialPlaces?: CatalogPlace[];
  officialAreas?: string[];
  catalogLoading?: boolean;
  onBackHome: () => void;
  onAddPlaceToItinerary: (place: TravelPlace) => void;
  onBookCuratedPlace?: (place: TravelPlace) => void;
  onBookOfficialPlace?: (place: CatalogPlace) => void;
  onAddOfficialToItinerary?: (place: CatalogPlace) => void;
  onToast: (title: string, desc?: string) => void;
}

const CATEGORIES: {
  id: TravelCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  bg: string;
  color: string;
  image: string;
}[] = [
  { id: 'destinasi', label: 'Destinasi', icon: Compass, bg: '#FEF3C7', color: '#B45309', image: SG_IMAGES.kotaLamaBuilding },
  { id: 'kuliner', label: 'Kuliner', icon: Utensils, bg: '#FEE2E2', color: '#B91C1C', image: SG_IMAGES.rawon },
  { id: 'event', label: 'Event', icon: PartyPopper, bg: '#E0E7FF', color: '#4338CA', image: SG_IMAGES.suramadu },
  { id: 'penginapan', label: 'Penginapan', icon: BedDouble, bg: '#FFEDD5', color: '#C2410C', image: SG_IMAGES.hotelSurabaya },
  { id: 'transportasi', label: 'Transportasi', icon: Bus, bg: '#DCFCE7', color: '#15803D', image: SG_IMAGES.suroboyoBus },
  { id: 'oleh-oleh', label: 'Oleh-Oleh', icon: Gift, bg: '#FCE7F3', color: '#BE185D', image: SG_IMAGES.houseSampoerna },
];

export const SmartTravelPage: React.FC<SmartTravelPageProps> = ({
  initialPlaceId,
  officialPlaces = [],
  officialAreas = [],
  catalogLoading = false,
  onBackHome,
  onAddPlaceToItinerary,
  onBookCuratedPlace,
  onBookOfficialPlace,
  onAddOfficialToItinerary,
  onToast,
}) => {
  const [view, setView] = useState<'list' | 'maps'>('list');
  const [activeCat, setActiveCat] = useState<TravelCategory | 'semua'>('destinasi');
  const [query, setQuery] = useState('');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>(
    initialPlaceId || TRAVEL_PLACES[0].id
  );
  const [savedIds, setSavedIds] = useState<string[]>(['kota-lama']);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRAVEL_PLACES.filter((p) => {
      const catOk = activeCat === 'semua' || p.category === activeCat;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [activeCat, query]);

  const selectedPlace =
    TRAVEL_PLACES.find((p) => p.id === selectedPlaceId) || TRAVEL_PLACES[0];

  const toggleSave = (id: string, name: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      onToast(exists ? 'Dihapus dari Disimpan' : 'Disimpan ke koleksi', name);
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  return (
    <div className="w-full sg-fade-up">
      {/* Sub-toolbar */}
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 pt-2 pb-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => (view === 'maps' ? setView('list') : onBackHome())}
          aria-label="Kembali"
          className="w-9 h-9 rounded-xl bg-white text-[#1F8A1C] shadow flex items-center justify-center shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="relative flex-1 min-w-[200px] max-w-[300px]">
          <Search className="w-4 h-4 text-[#1F8A1C] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari destinasi, kuliner..."
            className="w-full h-9 pl-9 pr-3 rounded-full bg-white text-[13px] shadow border-none"
          />
        </div>

        {view === 'maps' ? (
          <div className="flex items-center gap-1.5 sg-scroll-x">
            <button
              type="button"
              onClick={() => setActiveCat('semua')}
              className={`h-8 px-3.5 rounded-full text-[12px] font-bold whitespace-nowrap ${
                activeCat === 'semua'
                  ? 'bg-[#1F8A1C] text-white'
                  : 'bg-white text-[#0F1F12]'
              }`}
            >
              Pilihan kamu
            </button>
            {CATEGORIES.slice(0, 5).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className={`h-8 px-3.5 rounded-full text-[12px] font-bold whitespace-nowrap ${
                  activeCat === cat.id
                    ? 'bg-[#1F8A1C] text-white'
                    : 'bg-white text-[#0F1F12]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {view === 'list' ? (
        /* Smart Travel List View (Matching Figma Screenshot 4) */
        <div className="w-full min-h-[70vh] py-6" style={{ backgroundColor: 'var(--sg-mint)' }}>
          <div className="max-w-[1280px] mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-5">
            {/* Left Sidebar */}
            <aside className="space-y-4">
              {/* Lihat Maps Mini Card */}
              <button
                type="button"
                onClick={() => setView('maps')}
                className="relative w-full h-[112px] rounded-2xl overflow-hidden shadow-md border border-black/10 group flex items-center justify-center"
              >
                <svg viewBox="0 0 290 112" className="absolute inset-0 w-full h-full">
                  <rect width="290" height="112" fill="#DCE6EE" />
                  <path d="M0 40L290 78M80 0L125 112M210 0L180 112" stroke="#FFFFFF" strokeWidth="7" />
                  <circle cx="95" cy="48" r="8" fill="#1F8A1C" />
                  <circle cx="195" cy="64" r="7" fill="#2563EB" />
                  <circle cx="145" cy="30" r="6" fill="#E11D2A" />
                </svg>
                <span className="relative z-10 px-6 py-2 rounded-xl bg-white text-[#1F8A1C] font-display text-[14px] font-bold shadow-md group-hover:scale-105 transition-transform">
                  Lihat Maps
                </span>
              </button>

              {/* 2x3 Category Cards */}
              <div className="grid grid-cols-2 gap-3">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const active = activeCat === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCat(cat.id)}
                      className={`bg-white rounded-2xl p-2.5 flex flex-col items-center justify-center gap-2 shadow-sm border-2 transition-all group ${
                        active ? 'border-[#1F8A1C] shadow-md' : 'border-transparent hover:border-[#1F8A1C]/30'
                      }`}
                    >
                      <span className="relative w-full h-16 rounded-xl overflow-hidden bg-[#196C15]">
                        <img
                          src={cat.image}
                          alt={cat.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span
                          className="absolute bottom-1 right-1 w-6 h-6 rounded-lg flex items-center justify-center shadow"
                          style={{ backgroundColor: cat.bg, color: cat.color }}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                      </span>
                      <span className="font-display text-[13px] font-bold text-[#0F1F12]">
                        {cat.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setActiveCat('semua')}
                className="w-full py-2.5 rounded-xl bg-white/80 hover:bg-white text-[12.5px] font-bold text-[#1F8A1C] border border-[#1F8A1C]/20"
              >
                Tampilkan Semua Kategori ({TRAVEL_PLACES.length})
              </button>
            </aside>

            {/* Right Results Feed */}
            <div className="space-y-4">
              {filtered.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
                  <p className="font-display text-[16px] font-bold text-[#0F1F12]">
                    Tidak ada hasil yang cocok
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveCat('semua');
                    }}
                    className="mt-3 px-4 py-2 rounded-xl bg-[#1F8A1C] text-white text-[13px] font-bold"
                  >
                    Reset Filter
                  </button>
                </div>
              ) : (
                filtered.map((place) => (
                  <article
                    key={place.id}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm border border-black/5 flex flex-col md:flex-row hover:shadow-md transition-shadow"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPlaceId(place.id);
                        setView('maps');
                      }}
                      className="md:w-[270px] h-[190px] md:h-auto shrink-0 overflow-hidden bg-[#196C15]"
                    >
                      {place.image ? (
                        <img
                          src={place.image}
                          alt={place.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center p-4 text-white font-display font-bold text-center text-lg"
                          style={{
                            background: `linear-gradient(135deg, ${place.palette[0]}, ${place.palette[1]})`,
                          }}
                        >
                          {place.name}
                        </div>
                      )}
                    </button>

                    <div className="p-4 flex-1 min-w-0 flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPlaceId(place.id);
                              setView('maps');
                            }}
                            className="font-display text-[20px] font-extrabold text-[#0F1F12] text-left hover:text-[#1F8A1C]"
                          >
                            {place.name}
                          </button>
                          <div className="flex items-center gap-0.5 mt-0.5">
                            {[1, 2, 3, 4, 5].map((i) => (
                              <Star key={i} className="w-4 h-4 fill-[#F5B400] text-[#F5B400]" />
                            ))}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSave(place.id, place.name)}
                          aria-label="Simpan destinasi"
                          className="w-9 h-9 rounded-xl bg-[#F0F2F0] flex items-center justify-center shrink-0"
                        >
                          <Bookmark
                            className="w-4 h-4"
                            style={{
                              color: savedIds.includes(place.id) ? '#1F8A1C' : '#607563',
                              fill: savedIds.includes(place.id) ? '#1F8A1C' : 'none',
                            }}
                          />
                        </button>
                      </div>

                      <p className="text-[12px] text-[#4E6151]">{place.address}</p>

                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-display text-[22px] font-extrabold text-[#1F8A1C] tabular-nums">
                          {place.price === 0 ? 'Gratis' : formatRupiah(place.price)}
                        </span>
                        <span className="text-[11px] font-semibold text-[#1F8A1C]">
                          ({place.priceNote})
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[12px]">
                        <span className="px-2 py-0.5 rounded bg-[#77D36A] text-[#0F2A10] font-bold tabular-nums">
                          {place.rating.toFixed(1)}/5
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#9EE392] text-[#0F2A10] font-semibold tabular-nums">
                          ({place.reviewCountLabel})
                        </span>
                        <div className="ml-auto flex items-center gap-1.5">
                          {onBookCuratedPlace ? (
                            <button
                              type="button"
                              onClick={() => onBookCuratedPlace(place)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#155C14] text-white text-[11.5px] font-bold hover:brightness-105"
                            >
                              <Ticket className="w-3.5 h-3.5" />
                              Pesan Tiket
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => onAddPlaceToItinerary(place)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1F8A1C] text-white text-[11.5px] font-bold hover:brightness-105"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Itinerary
                          </button>
                        </div>
                      </div>

                      {/* Top Comments mini row matching Figma */}
                      <div className="pt-1">
                        <span className="inline-block text-[10px] font-bold bg-[#FEF08A] text-[#713F12] px-2 py-0.5 rounded mb-1.5">
                          Komentar teratas
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {place.comments.map((cm) => (
                            <div
                              key={cm.author}
                              className="p-2 rounded-xl bg-[#F2F3F2] flex items-start gap-2"
                            >
                              <span
                                className="w-7 h-7 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0"
                                style={{ backgroundColor: cm.bg }}
                              >
                                {cm.initials}
                              </span>
                              <div className="min-w-0">
                                <p className="text-[10.5px] font-bold text-[#0F1F12] truncate">
                                  {cm.author}
                                </p>
                                <p className="text-[9.5px] text-[#4E6151] line-clamp-2 leading-tight">
                                  {cm.text}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>

          {/* Complete Official Disbudpar Surabaya Directory (1,543+ Records) */}
          {officialPlaces.length > 0 && onBookOfficialPlace && onAddOfficialToItinerary ? (
            <div className="max-w-[1280px] mx-auto px-4 md:px-8 pt-8">
              <SGOfficialCatalogSection
                places={officialPlaces}
                loading={catalogLoading}
                areas={officialAreas}
                onBookPlace={onBookOfficialPlace}
                onAddItinerary={onAddOfficialToItinerary}
              />
            </div>
          ) : null}
        </div>
      ) : (
        /* AI Maps View (Matching Figma Screenshot 5) */
        <div className="w-full bg-white grid grid-cols-1 lg:grid-cols-[72px_1fr_360px] min-h-[620px]">
          {/* Far-left vertical rail */}
          <div className="hidden lg:flex flex-col items-center py-4 gap-5 border-r border-black/8" style={{ backgroundColor: '#DCF8DA' }}>
            {[
              { icon: Compass, label: 'AI Maps', action: () => setActiveCat('semua') },
              { icon: Bookmark, label: 'Disimpan', action: () => onToast(`${savedIds.length} destinasi tersimpan`) },
              { icon: History, label: 'Riwayat', action: () => onToast('Riwayat pencarian ditampilkan') },
              { icon: Share2, label: 'Berbagi Lokasi', action: () => onToast('Link lokasi Surabaya disalin') },
              { icon: MapPin, label: 'Surabaya', action: () => setSelectedPlaceId('kota-lama') },
              { icon: MoreHorizontal, label: 'Lainnya', action: () => setView('list') },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="flex flex-col items-center gap-1 text-[#176D15] hover:opacity-80 px-1 text-center"
                >
                  <span className="w-9 h-9 rounded-xl bg-white/85 flex items-center justify-center shadow-xs">
                    <Icon className="w-4.5 h-4.5" />
                  </span>
                  <span className="text-[9.5px] font-bold leading-tight">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Center Interactive Surabaya Map */}
          <div className="relative min-h-[420px] bg-[#E5EFEA] overflow-hidden">
            <svg viewBox="0 0 800 560" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
              <rect width="800" height="560" fill="#EDF3F0" />
              {/* Parks */}
              <ellipse cx="360" cy="400" rx="68" ry="42" fill="#C9E9C6" />
              <ellipse cx="640" cy="180" rx="58" ry="38" fill="#C9E9C6" />
              {/* Kalimas River */}
              <path d="M350 0C325 110 385 180 355 290C330 375 375 450 380 560" stroke="#A6D8F0" strokeWidth="18" fill="none" />
              {/* Roads */}
              <path d="M0 150L800 120" stroke="#FFFFFF" strokeWidth="10" />
              <path d="M0 280L800 250" stroke="#FFFFFF" strokeWidth="9" />
              <path d="M0 420L800 390" stroke="#FFFFFF" strokeWidth="8" />
              <path d="M180 0L240 560" stroke="#FFFFFF" strokeWidth="9" />
              <path d="M490 0L465 560" stroke="#FFFFFF" strokeWidth="10" />
              <path d="M680 0L640 560" stroke="#FFFFFF" strokeWidth="8" />
              {/* Green active route line */}
              <path
                d={`M 352 385 Q 340 290 ${selectedPlace.mapPos.x * 8} ${selectedPlace.mapPos.y * 5.6}`}
                stroke="#32C82E"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
              {/* Labels */}
              <text x="415" y="218" fill="#4B5E54" fontSize="22" fontWeight="700">Surabaya</text>
              <text x="275" y="420" fill="#2A7A3A" fontSize="13" fontWeight="600">Taman Bungkul</text>
              <text x="530" y="128" fill="#4B5E54" fontSize="13" fontWeight="600">Jembatan Suramadu</text>
              <text x="260" y="168" fill="#4B5E54" fontSize="12" fontWeight="600">OLD TOWN</text>
              {/* User location green pin */}
              <circle cx="352" cy="385" r="14" fill="#1F8A1C" stroke="#FFFFFF" strokeWidth="4" />
            </svg>

            {/* Clickable Destination Pins */}
            {filtered.map((place, idx) => {
              const isSelected = place.id === selectedPlace.id;
              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => setSelectedPlaceId(place.id)}
                  style={{
                    left: `${place.mapPos.x}%`,
                    top: `${place.mapPos.y}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center font-display font-extrabold text-[12px] shadow-lg transition-transform ${
                    isSelected
                      ? 'w-9 h-9 bg-white text-[#D91B24] border-[3px] border-[#D91B24] scale-110 z-20'
                      : 'w-7 h-7 bg-[#1F8A1C] text-white border-2 border-white hover:scale-110 z-10'
                  }`}
                  aria-label={place.name}
                >
                  {idx + 1}
                </button>
              );
            })}

            {/* Floating Popup Card */}
            <div className="hidden sm:flex absolute top-4 left-4 bg-white rounded-2xl shadow-xl p-2.5 gap-3 max-w-[300px] border border-black/8 z-20">
              <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#196C15]">
                {selectedPlace.image ? (
                  <img src={selectedPlace.image} alt={selectedPlace.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13px] font-extrabold truncate">{selectedPlace.name}</p>
                <div className="flex gap-0.5 mt-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="w-3 h-3 fill-[#F5B400] text-[#F5B400]" />
                  ))}
                </div>
                <p className="font-display text-[14px] font-extrabold text-[#1F8A1C] mt-1 tabular-nums">
                  {selectedPlace.price === 0 ? 'Gratis' : formatRupiah(selectedPlace.price)}
                </p>
                <button
                  type="button"
                  onClick={() => onAddPlaceToItinerary(selectedPlace)}
                  className="mt-1 px-2 py-0.5 rounded bg-[#1F8A1C] text-white text-[10px] font-bold"
                >
                  + Tambah ke Itinerary
                </button>
              </div>
            </div>
          </div>

          {/* Right Detail Panel */}
          <aside className="p-5 border-l border-black/8 bg-white flex flex-col gap-3 sg-scroll-y max-h-[680px]">
            <div className="grid grid-cols-3 gap-1.5 h-[145px]">
              <div className="col-span-2 rounded-xl overflow-hidden bg-[#196C15]">
                {selectedPlace.image ? (
                  <img src={selectedPlace.image} alt={selectedPlace.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                ) : null}
              </div>
              <div className="grid grid-rows-2 gap-1.5">
                <div className="rounded-xl overflow-hidden bg-[#DCF8DA]">
                  {TRAVEL_PLACES[1].image ? (
                    <img src={TRAVEL_PLACES[1].image} alt="Galeri" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  ) : null}
                </div>
                <div className="rounded-xl overflow-hidden bg-[#DCF8DA]">
                  {TRAVEL_PLACES[4].image ? (
                    <img src={TRAVEL_PLACES[4].image} alt="Galeri" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  ) : null}
                </div>
              </div>
            </div>

            <div>
              <h2 className="font-display text-[21px] font-extrabold text-[#0F1F12]">
                {selectedPlace.name}
              </h2>
              <div className="flex items-center gap-0.5 mt-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-[#F5B400] text-[#F5B400]" />
                ))}
              </div>
              <p className="text-[11.5px] text-[#4E6151] mt-1">{selectedPlace.address}</p>
            </div>

            <div>
              <h3 className="font-display text-[13.5px] font-bold text-[#0F1F12]">Deskripsi</h3>
              <p className="text-[12.5px] text-[#344A37] leading-relaxed mt-1">
                {selectedPlace.description}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onAddPlaceToItinerary(selectedPlace)}
                className="flex-1 min-h-[42px] rounded-xl bg-[#1F8A1C] text-white text-[12.5px] font-bold"
              >
                + Tambah ke Itinerary
              </button>
              <button
                type="button"
                onClick={() => toggleSave(selectedPlace.id, selectedPlace.name)}
                className="min-h-[42px] px-3 rounded-xl border border-[#1F8A1C]/30 text-[#1F8A1C] text-[12.5px] font-bold"
              >
                {savedIds.includes(selectedPlace.id) ? 'Tersimpan' : 'Simpan'}
              </button>
            </div>

            <div>
              <h3 className="font-display text-[13.5px] font-bold text-[#0F1F12] mb-2">
                Komentar
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {selectedPlace.comments.map((cm) => (
                  <div key={cm.author} className="p-2.5 rounded-xl bg-[#F0F2F0] space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-6 h-6 rounded-full text-white text-[9.5px] font-bold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: cm.bg }}
                      >
                        {cm.initials}
                      </span>
                      <p className="text-[10.5px] font-bold text-[#0F1F12] truncate">
                        {cm.author}
                      </p>
                    </div>
                    <p className="text-[10px] text-[#4E6151] line-clamp-3 leading-tight">
                      {cm.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
