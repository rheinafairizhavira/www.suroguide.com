import React, { useMemo, useState } from 'react';
import {
  CalendarCheck2,
  ChevronRight,
  CloudSun,
  MapPin,
  Search,
  Shirt,
  Star,
  Store,
  WalletCards,
  Wind,
  Droplets,
  X,
} from 'lucide-react';
import { MediaCardImage } from '../components/MediaCardImage';
import {
  DESTINATIONS,
  LOCAL_EVENTS,
  LOCAL_PARTNERS,
  SURABAYA_WEATHER,
} from '../data/surabayaData';
import type { Destination, InterestCategory, LocalPartner, MainTabId } from '../types';
import { formatRupiahShort } from '../utils/format';

interface HomeScreenProps {
  userName: string;
  interests: InterestCategory[];
  claimedVoucherIds: string[];
  onOpenDestination: (dest: Destination) => void;
  onOpenPartner: (partner: LocalPartner) => void;
  onOpenTab: (tab: MainTabId) => void;
  onOpenUMKM: () => void;
  onQuickClaimVoucher: (voucherId: string, code: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  userName,
  interests,
  claimedVoucherIds,
  onOpenDestination,
  onOpenPartner,
  onOpenTab,
  onOpenUMKM,
  onQuickClaimVoucher,
}) => {
  const [query, setQuery] = useState('');
  const [showForecast, setShowForecast] = useState(false);

  const firstName = userName.trim().split(' ')[0] || 'Traveler';

  const filteredDestinations = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...DESTINATIONS].sort((a, b) => {
      const aPref = interests.includes(a.category) ? 1 : 0;
      const bPref = interests.includes(b.category) ? 1 : 0;
      if (bPref !== aPref) return bPref - aPref;
      return b.rating - a.rating;
    });

    if (!q) return sorted;
    return sorted.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.categoryLabel.toLowerCase().includes(q) ||
        d.district.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
    );
  }, [query, interests]);

  const promoPartner = LOCAL_PARTNERS[0];
  const promoVoucher = promoPartner.vouchers[0];
  const isPromoClaimed = claimedVoucherIds.includes(promoVoucher.id);

  const shortcuts = [
    {
      id: 'ai',
      label: 'AI Itinerary',
      sub: 'Rencana cepat',
      icon: CalendarCheck2,
      bg: 'var(--sg-primary-soft)',
      color: 'var(--sg-primary)',
      onClick: () => onOpenTab('itinerary'),
    },
    {
      id: 'budget',
      label: 'Travel Budget',
      sub: 'Pantau biaya',
      icon: WalletCards,
      bg: 'var(--sg-accent-soft)',
      color: 'var(--sg-accent)',
      onClick: () => onOpenTab('budget'),
    },
    {
      id: 'wardrobe',
      label: 'AR Wardrobe',
      sub: 'Padu outfit',
      icon: Shirt,
      bg: 'var(--sg-teal-soft)',
      color: 'var(--sg-teal)',
      onClick: () => onOpenTab('wardrobe'),
    },
    {
      id: 'umkm',
      label: 'Mitra UMKM',
      sub: 'Promo lokal',
      icon: Store,
      bg: 'var(--sg-surface-muted)',
      color: 'var(--sg-ink)',
      onClick: onOpenUMKM,
    },
  ];

  return (
    <div className="h-full sg-scroll pb-6 sg-screen-enter">
      {/* Greeting Header */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p
            className="text-[12px] font-medium flex items-center gap-1"
            style={{ color: 'var(--sg-ink-muted)' }}
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--sg-accent)' }} />
            <span className="truncate">Surabaya, Jawa Timur</span>
          </p>
          <h1
            className="font-display text-[21px] font-extrabold tracking-tight leading-snug truncate mt-0.5"
            style={{ color: 'var(--sg-ink)' }}
          >
            Halo, {firstName}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onOpenTab('profile')}
          aria-label="Buka profil"
          className="w-11 h-11 rounded-2xl font-display text-[15px] font-extrabold flex items-center justify-center shrink-0"
          style={{
            backgroundColor: 'var(--sg-primary)',
            color: '#FFFFFF',
          }}
        >
          {firstName.slice(0, 1).toUpperCase()}
        </button>
      </header>

      <div className="px-5 space-y-5">
        {/* Search Input */}
        <div className="relative">
          <Search
            className="w-4.5 h-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--sg-ink-muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari destinasi, rawon, atau kawasan..."
            aria-label="Cari destinasi Surabaya"
            className="w-full min-h-[46px] pl-10 pr-10 rounded-2xl border bg-white text-[13.5px]"
            style={{
              borderColor: 'var(--sg-border-strong)',
              color: 'var(--sg-ink)',
            }}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center"
              style={{ color: 'var(--sg-ink-muted)' }}
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>

        {/* Weather Summary Card (expandable hourly forecast) */}
        <section
          className="rounded-3xl p-4 text-white overflow-hidden relative"
          style={{
            background: 'linear-gradient(135deg, #0F4C5C 0%, #1C727F 100%)',
            boxShadow: 'var(--sg-shadow-card)',
          }}
        >
          <button
            type="button"
            onClick={() => setShowForecast((prev) => !prev)}
            className="w-full text-left flex items-center justify-between gap-3"
          >
            <div>
              <p className="text-[11.5px] font-medium text-white/80">
                Cuaca Surabaya hari ini
              </p>
              <div className="flex items-baseline gap-2.5 mt-0.5">
                <span className="font-display text-[30px] font-extrabold leading-none tabular-nums">
                  {SURABAYA_WEATHER.tempC}°C
                </span>
                <span className="text-[13px] font-semibold text-white/95">
                  {SURABAYA_WEATHER.conditionLabel}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-3 text-[11.5px] text-white/80 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5" />
                  {SURABAYA_WEATHER.humidity}%
                </span>
                <span className="inline-flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5" />
                  {SURABAYA_WEATHER.windKmh} km/j
                </span>
                <span>UV {SURABAYA_WEATHER.uvLabel}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <span className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                <CloudSun className="w-7 h-7 text-[#FFD18B]" />
              </span>
              <span className="text-[11px] font-medium text-white/80">
                {showForecast ? 'Tutup' : 'Per jam'}
              </span>
            </div>
          </button>

          {showForecast ? (
            <div className="mt-4 pt-3 border-t border-white/15 space-y-2.5">
              <div className="grid grid-cols-5 gap-1.5 text-center">
                {SURABAYA_WEATHER.forecast.map((slot) => (
                  <div
                    key={slot.hour}
                    className="rounded-xl py-2 px-1 bg-white/12"
                  >
                    <p className="text-[10.5px] text-white/75 tabular-nums">
                      {slot.hour}
                    </p>
                    <p className="text-[13px] font-bold tabular-nums mt-0.5">
                      {slot.temp}°
                    </p>
                    <p className="text-[9.5px] text-white/80 truncate mt-0.5">
                      {slot.label}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-[11.5px] text-white/85 leading-snug">
                {SURABAYA_WEATHER.advice}
              </p>
            </div>
          ) : null}
        </section>

        {/* 4 Feature Shortcuts */}
        <section>
          <div className="grid grid-cols-4 gap-2">
            {shortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="flex flex-col items-center text-center gap-1.5 py-2.5 px-1 rounded-2xl bg-white border transition-transform active:scale-[0.97]"
                  style={{ borderColor: 'var(--sg-border)' }}
                >
                  <span
                    className="w-11 h-11 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: item.bg, color: item.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span
                    className="text-[11px] font-bold leading-tight"
                    style={{ color: 'var(--sg-ink)' }}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Destination Recommendations */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2
                className="font-display text-[16px] font-extrabold tracking-tight"
                style={{ color: 'var(--sg-ink)' }}
              >
                {query ? `Hasil pencarian (${filteredDestinations.length})` : 'Rekomendasi untuk kamu'}
              </h2>
              {!query ? (
                <p className="text-[12px]" style={{ color: 'var(--sg-ink-muted)' }}>
                  Disusun sesuai minat pilihanmu
                </p>
              ) : null}
            </div>
          </div>

          {filteredDestinations.length === 0 ? (
            <div
              className="rounded-2xl border p-6 text-center bg-white"
              style={{ borderColor: 'var(--sg-border)' }}
            >
              <p className="text-[13.5px] font-bold" style={{ color: 'var(--sg-ink)' }}>
                Destinasi tidak ditemukan
              </p>
              <p className="text-[12px] mt-1" style={{ color: 'var(--sg-ink-muted)' }}>
                Coba kata kunci lain seperti Tugu, Kota Lama, atau Rawon.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-3 min-h-[40px] px-4 rounded-xl text-[12.5px] font-semibold"
                style={{
                  backgroundColor: 'var(--sg-primary-soft)',
                  color: 'var(--sg-primary)',
                }}
              >
                Tampilkan Semua
              </button>
            </div>
          ) : (
            <div className="flex gap-3 sg-scroll-x -mx-5 px-5 pb-1">
              {filteredDestinations.map((dest) => (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => onOpenDestination(dest)}
                  className="w-[218px] shrink-0 text-left rounded-3xl overflow-hidden bg-white border transition-transform active:scale-[0.98]"
                  style={{
                    borderColor: 'var(--sg-border)',
                    boxShadow: 'var(--sg-shadow-card)',
                  }}
                >
                  <div className="h-[132px] w-full overflow-hidden">
                    <MediaCardImage
                      src={dest.imageUrl}
                      alt={dest.name}
                      title={dest.shortName}
                      category={dest.category}
                      palette={dest.palette}
                    />
                  </div>
                  <div className="p-3">
                    <p
                      className="text-[11px] font-semibold"
                      style={{ color: 'var(--sg-ink-muted)' }}
                    >
                      {dest.categoryLabel} · {dest.district}
                    </p>
                    <h3
                      className="font-display text-[14px] font-bold leading-snug mt-0.5 truncate"
                      style={{ color: 'var(--sg-ink)' }}
                    >
                      {dest.shortName}
                    </h3>
                    <div className="mt-2 flex items-center justify-between text-[12px] tabular-nums">
                      <span
                        className="inline-flex items-center gap-1 font-semibold"
                        style={{ color: 'var(--sg-ink)' }}
                      >
                        <Star className="w-3.5 h-3.5 fill-[#E07A3D] text-[#E07A3D]" />
                        {dest.rating.toFixed(1)}
                      </span>
                      <span
                        className="font-semibold"
                        style={{ color: 'var(--sg-primary)' }}
                      >
                        {dest.ticketPrice === 0
                          ? 'Gratis'
                          : formatRupiahShort(dest.ticketPrice)}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Nearby Events */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2
              className="font-display text-[16px] font-extrabold tracking-tight"
              style={{ color: 'var(--sg-ink)' }}
            >
              Event terdekat
            </h2>
          </div>

          <div
            className="rounded-3xl bg-white border divide-y overflow-hidden"
            style={{
              borderColor: 'var(--sg-border)',
            }}
          >
            {LOCAL_EVENTS.map((evt) => {
              const targetDest = DESTINATIONS.find((d) => d.id === evt.destinationId);
              return (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => targetDest && onOpenDestination(targetDest)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors hover:bg-slate-50"
                  style={{ borderColor: 'var(--sg-border)' }}
                >
                  <div className="min-w-0">
                    <p
                      className="text-[11px] font-semibold"
                      style={{ color: 'var(--sg-accent)' }}
                    >
                      {evt.dateLabel} · {evt.timeLabel}
                    </p>
                    <h3
                      className="font-display text-[13.5px] font-bold leading-snug mt-0.5 truncate"
                      style={{ color: 'var(--sg-ink)' }}
                    >
                      {evt.title}
                    </h3>
                    <p
                      className="text-[12px] truncate mt-0.5"
                      style={{ color: 'var(--sg-ink-muted)' }}
                    >
                      {evt.location} · {evt.priceLabel}
                    </p>
                  </div>
                  <ChevronRight
                    className="w-4 h-4 shrink-0"
                    style={{ color: 'var(--sg-ink-muted)' }}
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Local UMKM Promo Spotlight */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2
              className="font-display text-[16px] font-extrabold tracking-tight"
              style={{ color: 'var(--sg-ink)' }}
            >
              Promo UMKM lokal
            </h2>
            <button
              type="button"
              onClick={onOpenUMKM}
              className="text-[12.5px] font-semibold min-h-[36px] px-1"
              style={{ color: 'var(--sg-primary)' }}
            >
              Lihat semua
            </button>
          </div>

          <div
            className="rounded-3xl p-4 border bg-white flex flex-col gap-3"
            style={{
              borderColor: 'var(--sg-border)',
              boxShadow: 'var(--sg-shadow-card)',
            }}
          >
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0">
                <MediaCardImage
                  src={promoPartner.imageUrl}
                  alt={promoPartner.name}
                  title={promoPartner.name}
                  category={promoPartner.category}
                  palette={promoPartner.palette}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className="text-[11px] font-semibold"
                  style={{ color: 'var(--sg-accent)' }}
                >
                  {promoPartner.categoryLabel} · {promoPartner.area}
                </p>
                <h3
                  className="font-display text-[14px] font-bold truncate"
                  style={{ color: 'var(--sg-ink)' }}
                >
                  {promoVoucher.title}
                </h3>
                <p
                  className="text-[12px] truncate"
                  style={{ color: 'var(--sg-ink-muted)' }}
                >
                  {promoPartner.name} · {promoVoucher.minSpend}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onOpenPartner(promoPartner)}
                className="min-h-[42px] rounded-xl border text-[12.5px] font-semibold"
                style={{
                  borderColor: 'var(--sg-border-strong)',
                  color: 'var(--sg-ink)',
                }}
              >
                Detail Mitra
              </button>
              <button
                type="button"
                onClick={() =>
                  isPromoClaimed
                    ? onOpenPartner(promoPartner)
                    : onQuickClaimVoucher(promoVoucher.id, promoVoucher.code)
                }
                className="min-h-[42px] rounded-xl text-[12.5px] font-bold"
                style={{
                  backgroundColor: isPromoClaimed
                    ? 'var(--sg-success-soft)'
                    : 'var(--sg-primary)',
                  color: isPromoClaimed ? 'var(--sg-success)' : '#FFFFFF',
                }}
              >
                {isPromoClaimed ? 'Terklaim' : 'Klaim Voucher'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
