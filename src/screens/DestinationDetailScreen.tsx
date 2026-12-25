import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CalendarPlus,
  Clock,
  MapPin,
  Navigation,
  Shirt,
  Star,
  Ticket,
  X,
} from 'lucide-react';
import { MediaCardImage } from '../components/MediaCardImage';
import type { Destination } from '../types';
import { formatRupiah } from '../utils/format';

interface DestinationDetailScreenProps {
  destination: Destination;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: (id: string) => void;
  onAddToItinerary: (dest: Destination) => void;
  onOpenWardrobeForDest: (dest: Destination) => void;
  onStartNavigation: (dest: Destination, mode: string) => void;
}

export const DestinationDetailScreen: React.FC<DestinationDetailScreenProps> = ({
  destination,
  isFavorite,
  onBack,
  onToggleFavorite,
  onAddToItinerary,
  onOpenWardrobeForDest,
  onStartNavigation,
}) => {
  const [showNavSheet, setShowNavSheet] = useState(false);
  const [navMode, setNavMode] = useState<'Suroboyo Bus' | 'Motor' | 'Jalan Kaki'>('Suroboyo Bus');

  const routeSteps =
    navMode === 'Suroboyo Bus'
      ? [
          { step: 'Jalan kaki 4 menit menuju Halte Gubeng / Balaikota', time: '4 mnt' },
          { step: `Naik Suroboyo Bus koridor menuju area ${destination.district}`, time: `${Math.max(6, destination.travelTimeMin - 4)} mnt` },
          { step: `Turun di halte terdekat lalu lanjut jalan kaki ke ${destination.shortName}`, time: '4 mnt' },
        ]
      : navMode === 'Motor'
      ? [
          { step: 'Mulai dari pusat kota (Jl. Pemuda / Alun-alun)', time: '0 mnt' },
          { step: `Ikuti jalur arteri utama menuju ${destination.district} (${destination.distanceKm} km)`, time: `${destination.travelTimeMin} mnt` },
          { step: `Tersedia area parkir resmi di dekat pintu masuk ${destination.shortName}`, time: '2 mnt' },
        ]
      : [
          { step: 'Ikuti trotoar ramah pejalan kaki dari pusat kawasan', time: '0 mnt' },
          { step: `Jarak tempuh ${destination.distanceKm} km — disarankan pagi/sore`, time: `${Math.round(destination.distanceKm * 12)} mnt` },
          { step: `Tiba di ${destination.shortName}`, time: 'Selesai' },
        ];

  return (
    <div className="h-full flex flex-col relative sg-screen-enter bg-white">
      <div className="flex-1 sg-scroll pb-24">
        {/* Hero Image */}
        <div className="relative h-[265px] w-full shrink-0">
          <MediaCardImage
            src={destination.imageUrl}
            alt={destination.name}
            title={destination.shortName}
            category={destination.category}
            palette={destination.palette}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(15,33,40,0.48) 0%, rgba(15,33,40,0) 40%, rgba(15,33,40,0.65) 100%)',
            }}
          />

          {/* Overlay Top Bar */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              aria-label="Kembali"
              className="w-11 h-11 rounded-2xl bg-white/92 backdrop-blur-md flex items-center justify-center shadow-sm"
            >
              <ArrowLeft className="w-5 h-5" style={{ color: 'var(--sg-ink)' }} />
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(destination.id)}
              aria-label={isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
              className="w-11 h-11 rounded-2xl bg-white/92 backdrop-blur-md flex items-center justify-center shadow-sm"
            >
              <Bookmark
                className="w-5 h-5"
                style={{
                  color: isFavorite ? 'var(--sg-accent)' : 'var(--sg-ink)',
                  fill: isFavorite ? 'var(--sg-accent)' : 'none',
                }}
              />
            </button>
          </div>

          <div className="absolute bottom-4 left-5 right-5 text-white">
            <p className="text-[12px] font-semibold text-white/90">
              {destination.categoryLabel} · {destination.district} · {destination.distanceKm} km
            </p>
            <h1 className="font-display text-[22px] font-extrabold leading-tight mt-0.5">
              {destination.name}
            </h1>
          </div>
        </div>

        {/* Body Content */}
        <div className="px-5 pt-5 space-y-5">
          {/* Quick Meta Grid */}
          <div
            className="grid grid-cols-3 gap-2 rounded-2xl p-3 border"
            style={{
              backgroundColor: 'var(--sg-bg)',
              borderColor: 'var(--sg-border)',
            }}
          >
            <div className="text-center">
              <p className="text-[11px] font-medium" style={{ color: 'var(--sg-ink-muted)' }}>
                Rating
              </p>
              <p className="font-display text-[15px] font-extrabold tabular-nums flex items-center justify-center gap-1 mt-0.5">
                <Star className="w-3.5 h-3.5 fill-[#E07A3D] text-[#E07A3D]" />
                {destination.rating.toFixed(1)}
              </p>
            </div>
            <div
              className="text-center border-x"
              style={{ borderColor: 'var(--sg-border-strong)' }}
            >
              <p className="text-[11px] font-medium" style={{ color: 'var(--sg-ink-muted)' }}>
                Tiket
              </p>
              <p
                className="font-display text-[14px] font-extrabold tabular-nums mt-0.5 truncate px-1"
                style={{ color: 'var(--sg-primary)' }}
              >
                {destination.ticketPrice === 0 ? 'Gratis' : formatRupiah(destination.ticketPrice)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-[11px] font-medium" style={{ color: 'var(--sg-ink-muted)' }}>
                Waktu
              </p>
              <p className="font-display text-[15px] font-extrabold tabular-nums mt-0.5">
                {destination.travelTimeMin} mnt
              </p>
            </div>
          </div>

          {/* Info Rows */}
          <div className="space-y-2.5 text-[13px]" style={{ color: 'var(--sg-ink-secondary)' }}>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--sg-primary)' }} />
              <span>
                <strong style={{ color: 'var(--sg-ink)' }}>Jam buka:</strong> {destination.openHours}
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <Ticket className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--sg-primary)' }} />
              <span>
                <strong style={{ color: 'var(--sg-ink)' }}>Info tiket:</strong> {destination.ticketLabel}
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--sg-primary)' }} />
              <span>{destination.address}</span>
            </div>
          </div>

          {/* Description */}
          <section>
            <h2 className="font-display text-[15px] font-bold mb-1.5" style={{ color: 'var(--sg-ink)' }}>
              Tentang destinasi
            </h2>
            <p className="text-[13.5px] leading-relaxed" style={{ color: 'var(--sg-ink-secondary)' }}>
              {destination.description}
            </p>
            <ul className="mt-3 space-y-1.5">
              {destination.highlights.map((item) => (
                <li
                  key={item}
                  className="text-[12.5px] flex items-start gap-2"
                  style={{ color: 'var(--sg-ink-secondary)' }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                    style={{ backgroundColor: 'var(--sg-accent)' }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Outfit AR Shortcut */}
          <button
            type="button"
            onClick={() => onOpenWardrobeForDest(destination)}
            className="w-full rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left border transition-colors"
            style={{
              backgroundColor: 'var(--sg-teal-soft)',
              borderColor: 'rgba(29, 138, 138, 0.2)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--sg-teal)', color: '#FFFFFF' }}
              >
                <Shirt className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-bold truncate" style={{ color: 'var(--sg-ink)' }}>
                  Bingung pakai baju apa?
                </p>
                <p className="text-[11.5px] truncate" style={{ color: 'var(--sg-ink-secondary)' }}>
                  Lihat rekomendasi outfit AR untuk {destination.shortName}
                </p>
              </div>
            </div>
            <span className="text-[12px] font-bold shrink-0" style={{ color: 'var(--sg-teal)' }}>
              Coba AR
            </span>
          </button>

          {/* Stylized Surabaya Map Location */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display text-[15px] font-bold" style={{ color: 'var(--sg-ink)' }}>
                Peta lokasi
              </h2>
              <button
                type="button"
                onClick={() => setShowNavSheet(true)}
                className="text-[12px] font-semibold"
                style={{ color: 'var(--sg-primary)' }}
              >
                Lihat rute
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowNavSheet(true)}
              className="relative w-full h-[164px] rounded-2xl overflow-hidden border block text-left"
              style={{
                borderColor: 'var(--sg-border-strong)',
                backgroundColor: '#E4ECEF',
              }}
              aria-label={`Buka navigasi ke ${destination.shortName}`}
            >
              {/* Stylized Surabaya Grid + Kalimas River */}
              <svg viewBox="0 0 360 164" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                <rect width="360" height="164" fill="#E3ECEE" />
                <path d="M0 112C70 100 120 125 180 95C240 65 290 78 360 55V164H0Z" fill="#D5E4E8" />
                {/* Kalimas river */}
                <path d="M168 0C160 40 192 66 176 105C168 126 178 148 184 164" stroke="#9ACCD6" strokeWidth="10" fill="none" />
                {/* Major roads */}
                <path d="M0 44L360 32" stroke="#FFFFFF" strokeWidth="5" />
                <path d="M0 98L360 88" stroke="#FFFFFF" strokeWidth="4" />
                <path d="M88 0L116 164" stroke="#FFFFFF" strokeWidth="4" />
                <path d="M250 0L234 164" stroke="#FFFFFF" strokeWidth="4" />
                <path d="M40 156L320 18" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="6 6" />
                {/* Origin dot */}
                <circle cx="192" cy="112" r="6" fill="#0F4C5C" stroke="#FFFFFF" strokeWidth="2.5" />
                {/* Dashed route line */}
                <line
                  x1="192"
                  y1="112"
                  x2={destination.mapPos.x * 3.6}
                  y2={destination.mapPos.y * 1.64}
                  stroke="#E07A3D"
                  strokeWidth="2.8"
                  strokeDasharray="5 5"
                />
                {/* Destination Pin */}
                <circle
                  cx={destination.mapPos.x * 3.6}
                  cy={destination.mapPos.y * 1.64}
                  r="11"
                  fill="#E07A3D"
                  fillOpacity="0.22"
                />
                <circle
                  cx={destination.mapPos.x * 3.6}
                  cy={destination.mapPos.y * 1.64}
                  r="6.5"
                  fill="#E07A3D"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              </svg>
              <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between px-3 py-2 rounded-xl bg-white/92 backdrop-blur-sm text-[11.5px] font-semibold">
                <span style={{ color: 'var(--sg-ink)' }} className="truncate">
                  {destination.shortName} · {destination.district}
                </span>
                <span className="tabular-nums shrink-0 ml-2" style={{ color: 'var(--sg-primary)' }}>
                  {destination.distanceKm} km
                </span>
              </div>
            </button>
          </section>

          {/* Reviews */}
          <section>
            <div className="flex items-baseline justify-between mb-2.5">
              <h2 className="font-display text-[15px] font-bold" style={{ color: 'var(--sg-ink)' }}>
                Ulasan pengunjung
              </h2>
              <span className="text-[12px] tabular-nums" style={{ color: 'var(--sg-ink-muted)' }}>
                {destination.reviewCount.toLocaleString('id-ID')} ulasan
              </span>
            </div>

            <div className="space-y-2.5">
              {destination.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl p-3.5 border"
                  style={{
                    backgroundColor: 'var(--sg-bg)',
                    borderColor: 'var(--sg-border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold truncate" style={{ color: 'var(--sg-ink)' }}>
                        {rev.author}
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--sg-ink-muted)' }}>
                        {rev.role} · {rev.date}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[12px] font-bold tabular-nums shrink-0">
                      <Star className="w-3.5 h-3.5 fill-[#E07A3D] text-[#E07A3D]" />
                      {rev.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-[12.5px] leading-relaxed mt-2" style={{ color: 'var(--sg-ink-secondary)' }}>
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Fixed Bottom Action Bar */}
      <div
        className="absolute bottom-0 left-0 right-0 px-5 pt-3 pb-4 pb-safe bg-white/95 backdrop-blur-md border-t flex items-center gap-2.5"
        style={{ borderColor: 'var(--sg-border)' }}
      >
        <button
          type="button"
          onClick={() => onAddToItinerary(destination)}
          className="flex-1 min-h-[48px] rounded-2xl text-[13.5px] font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--sg-primary)',
            color: 'var(--sg-primary-ink)',
          }}
        >
          <CalendarPlus className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Tambah Itinerary</span>
        </button>
        <button
          type="button"
          onClick={() => setShowNavSheet(true)}
          className="min-h-[48px] px-4 rounded-2xl border text-[13.5px] font-bold flex items-center justify-center gap-1.5 shrink-0"
          style={{
            borderColor: 'var(--sg-primary)',
            color: 'var(--sg-primary)',
            backgroundColor: 'var(--sg-primary-soft)',
          }}
        >
          <Navigation className="w-4 h-4" />
          <span>Navigasi</span>
        </button>
      </div>

      {/* Navigation Guidance Sheet */}
      {showNavSheet ? (
        <div
          className="absolute inset-0 z-50 flex items-end bg-black/45 backdrop-blur-[1px]"
          onClick={() => setShowNavSheet(false)}
        >
          <div
            className="sg-sheet-enter w-full rounded-t-[28px] bg-white p-5 pb-6 pb-safe shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-slate-200 mx-auto mb-3" />
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-[17px] font-extrabold" style={{ color: 'var(--sg-ink)' }}>
                  Navigasi ke {destination.shortName}
                </h3>
                <p className="text-[12px] mt-0.5 tabular-nums" style={{ color: 'var(--sg-ink-muted)' }}>
                  Estimasi {destination.distanceKm} km dari pusat Surabaya
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNavSheet(false)}
                aria-label="Tutup navigasi"
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--sg-surface-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl mt-4" style={{ backgroundColor: 'var(--sg-surface-muted)' }}>
              {(['Suroboyo Bus', 'Motor', 'Jalan Kaki'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setNavMode(m)}
                  className="min-h-[38px] rounded-xl text-[11.5px] font-semibold transition-all"
                  style={{
                    backgroundColor: navMode === m ? '#FFFFFF' : 'transparent',
                    color: navMode === m ? 'var(--sg-primary)' : 'var(--sg-ink-muted)',
                    boxShadow: navMode === m ? 'var(--sg-shadow-card)' : 'none',
                  }}
                >
                  {m}
                </button>
              ))}
            </div>

            <ol className="mt-4 space-y-3">
              {routeSteps.map((s, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span
                    className="w-6 h-6 rounded-full text-[11.5px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums"
                    style={{
                      backgroundColor: 'var(--sg-primary-soft)',
                      color: 'var(--sg-primary)',
                    }}
                  >
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] leading-snug" style={{ color: 'var(--sg-ink)' }}>
                      {s.step}
                    </p>
                  </div>
                  <span className="text-[11.5px] font-semibold tabular-nums shrink-0" style={{ color: 'var(--sg-ink-muted)' }}>
                    {s.time}
                  </span>
                </li>
              ))}
            </ol>

            <button
              type="button"
              onClick={() => {
                setShowNavSheet(false);
                onStartNavigation(destination, navMode);
              }}
              className="mt-5 w-full min-h-[48px] rounded-2xl text-[14px] font-bold flex items-center justify-center gap-2"
              style={{
                backgroundColor: 'var(--sg-primary)',
                color: '#FFFFFF',
              }}
            >
              <Navigation className="w-4 h-4" />
              Mulai Panduan Rute
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
