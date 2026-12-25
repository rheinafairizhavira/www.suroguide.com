import React, { useState } from 'react';
import {
  Bus,
  CalendarClock,
  Calculator,
  CloudSun,
  Coins,
  Compass,
  Crown,
  Home,
  MapPin,
  Monitor,
  Plus,
  Search,
  Shirt,
  Star,
  Ticket,
  TicketPercent,
  User,
  Wallet,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { SGAIChatFab } from '../components/sg/SGAIChatFab';
import { SGGarmentArt } from '../components/sg/SGGarmentArt';
import { SGLogo } from '../components/sg/SGLogo';
import type { ActiveModalType } from '../components/sg/SGModals';
import { SGOfficialCatalogSection } from '../components/sg/SGOfficialCatalogSection';
import type { CatalogPlace } from '../data/catalogLoader';
import {
  COUPON_BANNERS,
  EVENT_POSTERS,
  HOTEL_ITEMS,
  SG_IMAGES,
  TRAVEL_PLACES,
  type InvoiceBreakdown,
  type SGPageId,
  type SuroPayTx,
  type TimelineStop,
  type TravelPlace,
  type WardrobeGarment,
} from '../data/figmaData';
import { formatRupiah } from '../utils/format';

interface MobileAppViewProps {
  spoin: number;
  voucherCount: number;
  suroPayBalance: number;
  transactions: SuroPayTx[];
  timeline: TimelineStop[];
  garments: WardrobeGarment[];
  activeInvoice: InvoiceBreakdown | null;
  officialPlaces?: CatalogPlace[];
  officialAreas?: string[];
  catalogLoading?: boolean;
  onOpenModal: (m: ActiveModalType) => void;
  onOpenMyOrders?: () => void;
  onAddPlaceToItinerary: (place: TravelPlace) => void;
  onBookCuratedPlace?: (place: TravelPlace) => void;
  onBookOfficialPlace?: (place: CatalogPlace) => void;
  onAddOfficialToItinerary?: (place: CatalogPlace) => void;
  onBookHotel?: (hotel: typeof HOTEL_ITEMS[number]) => void;
  onBookEvent?: (title: string, price: number, venue: string) => void;
  onClaimCoupon: (code: string, title: string) => void;
  onSwitchToDesktop: () => void;
  onToast: (title: string, desc?: string) => void;
}

const MOBILE_TABS: {
  id: SGPageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Beranda', icon: Home },
  { id: 'travel', label: 'Travel', icon: Compass },
  { id: 'itinerary', label: 'Itinerary', icon: CalendarClock },
  { id: 'budget', label: 'Budget', icon: Calculator },
  { id: 'ar-outfit', label: 'AR Outfit', icon: Shirt },
];

export const MobileAppView: React.FC<MobileAppViewProps> = ({
  spoin,
  voucherCount,
  suroPayBalance,
  transactions,
  timeline,
  garments,
  activeInvoice,
  officialPlaces = [],
  officialAreas = [],
  catalogLoading = false,
  onOpenModal,
  onOpenMyOrders,
  onAddPlaceToItinerary,
  onBookCuratedPlace,
  onBookOfficialPlace,
  onAddOfficialToItinerary,
  onBookHotel,
  onBookEvent,
  onClaimCoupon,
  onSwitchToDesktop,
  onToast,
}) => {
  const [tab, setTab] = useState<SGPageId>('home');
  const [travelFilter, setTravelFilter] = useState<string>('semua');
  const [selectedGarments, setSelectedGarments] = useState<string[]>(['g-2', 'g-3', 'g-7']);

  const filteredPlaces =
    travelFilter === 'semua'
      ? TRAVEL_PLACES
      : TRAVEL_PLACES.filter((p) => p.category === travelFilter);

  const totalCost = timeline.reduce((sum, s) => sum + s.cost, 0);

  return (
    <div className="min-h-[100dvh] w-full bg-[#DFF9DC] text-[#0F1F12] flex flex-col">
      {/* Sticky Lush Green Canopy Mobile Header */}
      <header className="relative overflow-hidden shrink-0">
        <img
          src={SG_IMAGES.canopyHero}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,66,14,0.78) 0%, rgba(21,92,20,0.86) 100%)',
          }}
        />
        <div className="relative z-10 px-4 pt-4 pb-5 flex items-center justify-between gap-2">
          <SGLogo onClick={() => setTab('home')} />
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOpenModal('premium')}
              className="h-9 px-2.5 rounded-full bg-[#E8FF3B] text-[#05351D] text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Pro</span>
            </button>
            {onOpenMyOrders ? (
              <button
                type="button"
                onClick={onOpenMyOrders}
                aria-label="Tiket Saya"
                className="w-9 h-9 rounded-full bg-white/20 text-white flex items-center justify-center backdrop-blur-xs"
              >
                <Ticket className="w-4 h-4" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => onOpenModal('search')}
              aria-label="Cari"
              className="w-9 h-9 rounded-full bg-white text-[#1F8A1C] flex items-center justify-center shadow-sm"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('profile')}
              aria-label="Akun Google"
              className="w-9 h-9 rounded-full bg-white/20 text-white flex items-center justify-center backdrop-blur-xs"
            >
              <User className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onSwitchToDesktop}
              aria-label="Buka versi Desktop"
              className="w-9 h-9 rounded-full bg-white/20 text-white flex items-center justify-center backdrop-blur-xs"
            >
              <Monitor className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[600px] mx-auto px-4 py-4 pb-24 space-y-4">
        {/* ---------------- BERANDA MOBILE ---------------- */}
        {tab === 'home' ? (
          <>
            {/* Compact S-Poin / Voucher / SuroPay Row */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onOpenModal('spoin')}
                className="rounded-2xl bg-[#1F8A1C] text-white p-2.5 text-left shadow-sm"
              >
                <div className="flex items-center gap-1 text-[10px] text-white/85 font-semibold">
                  <Coins className="w-3.5 h-3.5 text-[#FBBF24]" />
                  <span>S-Poin</span>
                </div>
                <p className="font-display text-[15px] font-extrabold tabular-nums mt-0.5">
                  {spoin.toLocaleString('id-ID')}
                </p>
              </button>
              <button
                type="button"
                onClick={() => onOpenModal('voucher')}
                className="rounded-2xl bg-[#1F8A1C] text-white p-2.5 text-left shadow-sm"
              >
                <div className="flex items-center gap-1 text-[10px] text-white/85 font-semibold">
                  <TicketPercent className="w-3.5 h-3.5 text-[#A3E635]" />
                  <span>Voucher</span>
                </div>
                <p className="font-display text-[15px] font-extrabold tabular-nums mt-0.5">
                  {voucherCount} Aktif
                </p>
              </button>
              <button
                type="button"
                onClick={() => onOpenModal('suropay')}
                className="rounded-2xl bg-[#155C14] text-white p-2.5 text-left shadow-sm"
              >
                <div className="flex items-center gap-1 text-[10px] text-white/85 font-semibold">
                  <Wallet className="w-3.5 h-3.5 text-[#D8F9C5]" />
                  <span>SuroPay</span>
                </div>
                <p className="font-display text-[13.5px] font-extrabold tabular-nums mt-0.5 truncate">
                  {formatRupiah(suroPayBalance)}
                </p>
              </button>
            </div>

            {/* Weather bar */}
            <div className="rounded-2xl bg-white p-3.5 shadow-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#EBF9E8] flex items-center justify-center text-[#1F8A1C]">
                  <CloudSun className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-display text-[15px] font-extrabold text-[#0F1F12]">
                    38°C · Cerah Berawan
                  </p>
                  <p className="text-[11.5px] text-[#607563] flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#D91B24]" />
                    Ketintang, Surabaya
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTab('travel')}
                className="px-3 py-1.5 rounded-xl bg-[#EBF9E8] text-[#155C14] text-[11.5px] font-bold shrink-0"
              >
                Peta
              </button>
            </div>

            {/* 4 Quick Features with Surabaya Photos */}
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'travel' as SGPageId, title: 'Smart Travel', desc: 'Wisata & Kuliner', icon: Compass, image: SG_IMAGES.kotaLamaBuilding },
                { id: 'itinerary' as SGPageId, title: 'Smart Itinerary', desc: 'Rute otomatis AI', icon: CalendarClock, image: SG_IMAGES.suroboyoBus },
                { id: 'budget' as SGPageId, title: 'Smart Budget', desc: 'Atur pengeluaran', icon: Calculator, image: SG_IMAGES.rawon },
                { id: 'ar-outfit' as SGPageId, title: 'AR Outfit', desc: 'Lemari & Try-On', icon: Shirt, image: SG_IMAGES.tuguPahlawan },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTab(f.id)}
                    className="rounded-2xl bg-white p-2.5 shadow-sm flex items-center gap-2.5 text-left active:scale-[0.98] transition-transform"
                  >
                    <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#196C15] shrink-0">
                      <img src={f.image} alt={f.title} className="w-full h-full object-cover" />
                      <span className="absolute bottom-0.5 right-0.5 w-4.5 h-4.5 rounded-md bg-[#1F8A1C] text-white flex items-center justify-center shadow">
                        <Icon className="w-2.5 h-2.5" />
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-[12.5px] font-extrabold text-[#0F1F12] truncate">
                        {f.title}
                      </p>
                      <p className="text-[10.5px] text-[#607563] truncate">{f.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Install PWA card */}
            <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2.5">
              <p className="font-display text-[13.5px] font-extrabold text-[#155C14]">
                Pasang SuroGuide sebagai Aplikasi HP
              </p>
              <PWAInstallButton fullWidth variant="primary" />
            </div>

            {/* Events horizontal */}
            <section className="space-y-2">
              <h2 className="font-display text-[16px] font-extrabold text-[#0F1F12]">
                Event Surabaya Terdekat
              </h2>
              <div className="flex gap-2.5 sg-scroll-x pb-1">
                {EVENT_POSTERS.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() =>
                      onBookEvent
                        ? onBookEvent(ev.title, ev.price, ev.venue)
                        : onToast(ev.title, `${ev.dateLabel} · ${ev.venue}`)
                    }
                    className="w-44 rounded-2xl overflow-hidden bg-white shadow-sm text-left shrink-0"
                  >
                    <div className="h-24 w-full bg-[#155C14] relative">
                      {ev.image ? (
                        <img src={ev.image} alt={ev.title} className="w-full h-full object-cover" />
                      ) : null}
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold">
                        {ev.dateLabel}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <p className="font-display text-[12.5px] font-extrabold truncate">
                        {ev.title}
                      </p>
                      <p className="text-[10.5px] text-[#607563] truncate">{ev.venue}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Kupon */}
            <section className="space-y-2">
              <h2 className="font-display text-[16px] font-extrabold text-[#0F1F12]">
                Kupon buat kamu!
              </h2>
              <div className="flex gap-2.5 sg-scroll-x pb-1">
                {COUPON_BANNERS.map((cp) => (
                  <div
                    key={cp.id}
                    className="w-64 rounded-2xl p-3.5 text-white shrink-0 shadow-sm flex flex-col justify-between gap-2"
                    style={{ background: `linear-gradient(135deg, ${cp.bgFrom}, ${cp.bgTo})` }}
                  >
                    <div>
                      <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full">
                        {cp.discount}
                      </span>
                      <p className="font-display text-[14px] font-extrabold mt-1">{cp.title}</p>
                      <p className="text-[11px] text-white/90">{cp.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onClaimCoupon(cp.code, cp.title)}
                      className="self-start px-3 py-1 rounded-full bg-[#FDE047] text-[#0F1F12] text-[11px] font-extrabold"
                    >
                      Klaim {cp.code}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Hotels */}
            <section className="space-y-2">
              <h2 className="font-display text-[16px] font-extrabold text-[#0F1F12]">
                Rekomendasi Hotel
              </h2>
              <div className="space-y-2.5">
                {HOTEL_ITEMS.map((ht) => (
                  <div
                    key={ht.id}
                    className="rounded-2xl bg-white p-3 shadow-sm flex items-center gap-3"
                  >
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#155C14] shrink-0">
                      <img
                        src={ht.image || SG_IMAGES.hotelSurabaya}
                        alt={ht.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-[13.5px] font-extrabold truncate">
                        {ht.name}
                      </p>
                      <p className="text-[11px] text-[#607563] truncate">{ht.address}</p>
                      <div className="flex items-center gap-1 mt-0.5 text-[11px] font-bold text-[#B45309]">
                        <Star className="w-3.5 h-3.5 fill-[#F5B400] text-[#F5B400]" />
                        <span>{ht.rating}/5</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p className="font-display text-[13.5px] font-extrabold text-[#D91B24] tabular-nums">
                          {formatRupiah(ht.discountPrice)}
                        </p>
                        {onBookHotel ? (
                          <button
                            type="button"
                            onClick={() => onBookHotel(ht)}
                            className="px-2.5 py-1 rounded-lg bg-[#1F8A1C] text-white text-[11px] font-bold"
                          >
                            Pesan
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : null}

        {/* ---------------- TRAVEL MOBILE ---------------- */}
        {tab === 'travel' ? (
          <>
            <h2 className="font-display text-[18px] font-extrabold text-[#0F1F12]">
              Jelajahi Surabaya
            </h2>
            <div className="flex gap-1.5 sg-scroll-x pb-1">
              {[
                { id: 'semua', label: 'Semua' },
                { id: 'destinasi', label: 'Destinasi' },
                { id: 'kuliner', label: 'Kuliner' },
                { id: 'penginapan', label: 'Hotel' },
                { id: 'transportasi', label: 'Transport' },
                { id: 'oleh-oleh', label: 'Oleh-Oleh' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setTravelFilter(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold whitespace-nowrap shrink-0 ${
                    travelFilter === cat.id
                      ? 'bg-[#1F8A1C] text-white'
                      : 'bg-white text-[#344A37]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              {filteredPlaces.map((p) => (
                <div key={p.id} className="rounded-2xl bg-white p-3 shadow-sm flex gap-3">
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-[#155C14] shrink-0">
                    {p.image ? (
                      <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white">
                        <Bus className="w-7 h-7" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <p className="font-display text-[14px] font-extrabold truncate">{p.name}</p>
                      <p className="text-[11px] text-[#607563] line-clamp-2">{p.address}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-2">
                      <span className="font-display text-[13.5px] font-extrabold text-[#1F8A1C] tabular-nums">
                        {p.price === 0 ? 'Gratis' : formatRupiah(p.price)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {onBookCuratedPlace ? (
                          <button
                            type="button"
                            onClick={() => onBookCuratedPlace(p)}
                            className="px-2.5 py-1 rounded-xl bg-[#155C14] text-white text-[11px] font-bold"
                          >
                            Pesan
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => onAddPlaceToItinerary(p)}
                          className="px-2.5 py-1 rounded-xl bg-[#EBF9E8] text-[#155C14] text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          Rute
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {officialPlaces.length > 0 && onBookOfficialPlace && onAddOfficialToItinerary ? (
              <SGOfficialCatalogSection
                places={officialPlaces}
                loading={catalogLoading}
                areas={officialAreas}
                onBookPlace={onBookOfficialPlace}
                onAddItinerary={onAddOfficialToItinerary}
                compact
              />
            ) : null}
          </>
        ) : null}

        {/* ---------------- ITINERARY MOBILE ---------------- */}
        {tab === 'itinerary' ? (
          <>
            <div className="rounded-2xl bg-[#196C15] p-4 text-white flex items-center justify-between">
              <div>
                <p className="text-[11.5px] text-white/80">Total Estimasi Rute</p>
                <p className="font-display text-[22px] font-extrabold tabular-nums">
                  {formatRupiah(totalCost)}
                </p>
              </div>
              <Bus className="w-9 h-9 text-[#A3E635]" />
            </div>
            <div className="space-y-2.5 relative pl-6">
              <div className="absolute left-[9px] top-4 bottom-4 w-0.5 bg-[#1F8A1C]" />
              {timeline.map((s) => (
                <div key={s.id} className="relative bg-white rounded-2xl p-3 shadow-sm">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#1F8A1C] border-2 border-white absolute -left-[22px] top-1/2 -translate-y-1/2" />
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-[13.5px] font-extrabold">{s.title}</p>
                    <span className="px-2 py-0.5 rounded-lg bg-[#1F8A1C] text-white text-[10px] font-bold whitespace-nowrap">
                      {s.timeRange}
                    </span>
                  </div>
                  <p className="text-[12px] font-bold text-[#1F8A1C] tabular-nums mt-0.5">
                    {s.costLabel}
                  </p>
                  <p className="text-[11px] text-[#607563] mt-0.5">{s.notes}</p>
                </div>
              ))}
            </div>
          </>
        ) : null}

        {/* ---------------- BUDGET MOBILE ---------------- */}
        {tab === 'budget' ? (
          <>
            <div
              className="rounded-2xl p-4 text-white shadow-md"
              style={{
                background: 'linear-gradient(135deg, #135312 0%, #1F8A1C 100%)',
              }}
            >
              <p className="text-[12px] text-white/80">Saldo SuroPay</p>
              <p className="font-display text-[26px] font-extrabold tabular-nums mt-0.5">
                {formatRupiah(suroPayBalance)}
              </p>
              <button
                type="button"
                onClick={() => onOpenModal('suropay')}
                className="mt-3 px-4 py-1.5 rounded-full bg-[#76D418] text-[#0F1F12] text-[12px] font-extrabold"
              >
                Isi saldo
              </button>
            </div>
            {activeInvoice ? (
              <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2">
                <p className="font-display text-[14px] font-extrabold">Invoice Tersimpan</p>
                <div className="flex justify-between text-[13px]">
                  <span>Total tagihan</span>
                  <span className="font-bold tabular-nums">
                    {formatRupiah(activeInvoice.totalBill)}
                  </span>
                </div>
                <div className="flex justify-between text-[13px] text-[#1F8A1C] font-bold">
                  <span>Sisa anggaran</span>
                  <span className="tabular-nums">
                    {formatRupiah(activeInvoice.remaining)}
                  </span>
                </div>
              </div>
            ) : null}
            <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2.5">
              <p className="font-display text-[14.5px] font-extrabold">History Transaksi</p>
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between text-[13px] py-1">
                  <div>
                    <p className="font-bold">{tx.title}</p>
                    <p className="text-[11px] text-[#607563]">{tx.date}</p>
                  </div>
                  <span
                    className={`font-extrabold tabular-nums ${
                      tx.amount > 0 ? 'text-[#1F8A1C]' : 'text-[#D91B24]'
                    }`}
                  >
                    {tx.amount > 0 ? '+' : '-'}
                    {formatRupiah(Math.abs(tx.amount))}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : null}

        {/* ---------------- AR OUTFIT MOBILE ---------------- */}
        {tab === 'ar-outfit' ? (
          <>
            <h2 className="font-display text-[18px] font-extrabold text-[#0F1F12]">
              Lemari Digital ({selectedGarments.length} dipilih)
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {garments.map((g) => {
                const active = selectedGarments.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() =>
                      setSelectedGarments((prev) =>
                        prev.includes(g.id) ? prev.filter((id) => id !== g.id) : [...prev, g.id]
                      )
                    }
                    className={`rounded-2xl p-3 bg-white border-2 flex flex-col items-center gap-1.5 ${
                      active ? 'border-[#1F8A1C] bg-[#EBF9E8]' : 'border-transparent'
                    }`}
                  >
                    <SGGarmentArt garment={g} className="w-16 h-16" />
                    <span className="font-display text-[12px] font-bold truncate w-full text-center">
                      {g.name}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => onToast('Outfit Surabaya tersimpan!', `${selectedGarments.length} item dipilih.`)}
              className="w-full h-12 rounded-2xl bg-[#1F8A1C] text-white font-display text-[14px] font-extrabold shadow-md"
            >
              Simpan Kombinasi Outfit
            </button>
          </>
        ) : null}
      </main>

      {/* Floating SuroBot AI (lifted above bottom bar) */}
      <SGAIChatFab mobileOffset />

      {/* Fixed Bottom Navigation */}
      <nav
        aria-label="Navigasi aplikasi mobile"
        className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-black/10 pb-safe shadow-[0_-6px_20px_rgba(15,48,18,0.08)]"
      >
        <div className="max-w-[600px] mx-auto grid grid-cols-5 h-16">
          {MOBILE_TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-bold transition-colors ${
                  active ? 'text-[#1F8A1C]' : 'text-[#607563]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
