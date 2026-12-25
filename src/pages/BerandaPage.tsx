import React from 'react';
import {
  BellRing,
  CalendarClock,
  Calculator,
  CloudSun,
  Coins,
  Map,
  MapPin,
  Percent,
  QrCode,
  Route,
  Shirt,
  Star,
  TicketPercent,
  Wallet,
} from 'lucide-react';
import { SGQRCode } from '../components/sg/SGQRCode';
import {
  COUPON_BANNERS,
  EVENT_POSTERS,
  HOTEL_ITEMS,
  SG_IMAGES,
  type HotelItem,
  type SGPageId,
} from '../data/figmaData';
import { formatRupiah } from '../utils/format';

interface BerandaPageProps {
  spoin: number;
  voucherCount: number;
  onNavigate: (page: SGPageId) => void;
  onOpenModal: (modal: 'spoin' | 'voucher' | 'suropay' | 'scan' | 'search') => void;
  onSelectCoupon: (code: string, title: string, targetPage: SGPageId) => void;
  onSelectHotel: (hotel: HotelItem) => void;
  onSelectEvent: (title: string, price?: number, venue?: string) => void;
  onOpenMobile: () => void;
  onToast: (title: string, desc?: string) => void;
}

export const BerandaPage: React.FC<BerandaPageProps> = ({
  spoin,
  voucherCount,
  onNavigate,
  onOpenModal,
  onSelectCoupon,
  onSelectHotel,
  onSelectEvent,
  onOpenMobile,
  onToast,
}) => {
  const hubFeatures: {
    id: SGPageId;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    tint: string;
    image: string;
  }[] = [
    {
      id: 'travel',
      title: 'Smart Travel',
      desc: 'Destinasi, Kuliner, Event & akomodasi dalam satu tempat',
      icon: Map,
      tint: '#249E26',
      image: SG_IMAGES.kotaLamaBuilding,
    },
    {
      id: 'itinerary',
      title: 'Smart Itinerary',
      desc: 'Susun rute dan jadwal otomatis sesuai kebutuhanmu',
      icon: Route,
      tint: '#1F8A1C',
      image: SG_IMAGES.suroboyoBus,
    },
    {
      id: 'budget',
      title: 'Smart Budget',
      desc: 'Rencanakan biaya dan cek opsi hemat perjalanan',
      icon: Calculator,
      tint: '#168020',
      image: SG_IMAGES.rawon,
    },
    {
      id: 'ar-outfit',
      title: 'AR Outfit',
      desc: 'Rekomendasi Outfit dan Virtual Try-On',
      icon: Shirt,
      tint: '#2FB12D',
      image: SG_IMAGES.tuguPahlawan,
    },
  ];

  return (
    <div className="w-full sg-fade-up">
      {/* Hero section inside lush green canopy */}
      <section className="relative pt-4 pb-10 px-4 md:px-8 max-w-[1280px] mx-auto">
        <div className="max-w-[760px]">
          <h1
            className="font-display text-[28px] sm:text-[36px] md:text-[44px] font-extrabold text-white leading-[1.12] tracking-tight drop-shadow-md"
            style={{ textWrap: 'balance' }}
          >
            Rencanakan perjalananmu di Surabaya dalam satu tempat
          </h1>
          <p className="mt-2.5 text-[14px] md:text-[15.5px] text-white/95 drop-shadow">
            Temukan destinasi wisata, susun itinerary, atur anggaran, dan pilih outfit sesuai kebutuhanmu!
          </p>
        </div>

        {/* White Floating Hub Card + Top Green Bar */}
        <div className="mt-8 relative">
          {/* Overlapping green bar */}
          <div className="flex justify-center relative z-10 -mb-6 px-2">
            <div
              className="rounded-full bg-white p-1.5 shadow-xl flex flex-wrap items-center justify-center gap-1.5 border border-black/5"
            >
              <button
                type="button"
                onClick={() => onOpenModal('spoin')}
                className="h-11 px-4 rounded-full text-white flex items-center gap-2 hover:brightness-105 transition-all"
                style={{ backgroundColor: '#259B24' }}
              >
                <span className="w-7 h-7 rounded-full bg-[#F5C518] text-[#8B5E00] flex items-center justify-center shrink-0">
                  <Coins className="w-4 h-4" />
                </span>
                <span className="text-left leading-tight">
                  <span className="block text-[9.5px] text-white/90 whitespace-nowrap">
                    Tukarkan S-Poin
                  </span>
                  <span className="block font-display text-[14px] font-extrabold tabular-nums leading-none">
                    {spoin.toLocaleString('id-ID')}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('voucher')}
                className="h-11 px-4 rounded-full text-white flex items-center gap-2 hover:brightness-105 transition-all"
                style={{ backgroundColor: '#259B24' }}
              >
                <TicketPercent className="w-5 h-5 shrink-0" />
                <span className="text-left leading-tight">
                  <span className="block text-[9.5px] text-white/90">Voucher</span>
                  <span className="block font-display text-[14px] font-extrabold tabular-nums leading-none">
                    {voucherCount}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('suropay')}
                className="h-11 px-4 rounded-full text-white flex items-center gap-2 hover:brightness-105 transition-all"
                style={{ backgroundColor: '#259B24' }}
              >
                <Wallet className="w-5 h-5 shrink-0" />
                <span className="text-left leading-tight">
                  <span className="block font-display text-[13px] font-extrabold leading-none">
                    SuroPay
                  </span>
                  <span className="block text-[9.5px] text-white/90 whitespace-nowrap">
                    Hingga 25 juta
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('scan')}
                className="h-11 px-4 rounded-full text-white flex items-center gap-2 hover:brightness-105 transition-all"
                style={{ backgroundColor: '#259B24' }}
              >
                <QrCode className="w-5 h-5 shrink-0" />
                <span className="font-display text-[13.5px] font-bold">Scan</span>
              </button>
            </div>
          </div>

          {/* 4 Main Feature Cards inside White Hub */}
          <div className="bg-white rounded-[28px] pt-10 pb-6 px-4 md:px-6 shadow-xl border border-black/5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {hubFeatures.map((feat) => {
                const Icon = feat.icon;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => onNavigate(feat.id)}
                    className="group p-3.5 rounded-2xl bg-[#EFEFEF] hover:bg-[#E4F6E2] border border-transparent hover:border-[#1F8A1C]/35 text-left flex items-center gap-3.5 transition-all"
                  >
                    <span className="relative w-16 h-16 rounded-2xl overflow-hidden shrink-0 shadow-sm border-2 border-white group-hover:scale-105 transition-transform bg-[#196C15]">
                      <img
                        src={feat.image}
                        alt={feat.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span
                        className="absolute bottom-1 right-1 w-6 h-6 rounded-lg flex items-center justify-center text-white shadow"
                        style={{ backgroundColor: feat.tint }}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12] leading-tight">
                        {feat.title}
                      </h2>
                      <p className="text-[11px] text-[#4E6151] leading-snug mt-1">
                        {feat.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Location & Weather Banner (Ketintang, Surabaya) */}
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate('travel')}
            className="relative w-full max-w-[680px] rounded-2xl overflow-hidden shadow-lg border-2 border-white/75 flex items-center justify-between px-4 md:px-6 py-3 bg-[#E9ECEF] hover:scale-[1.01] transition-transform"
          >
            {/* Subtle map grid texture */}
            <svg
              viewBox="0 0 680 90"
              className="absolute inset-0 w-full h-full opacity-55 pointer-events-none"
              preserveAspectRatio="xMidYMid slice"
            >
              <rect width="680" height="90" fill="#EAECEF" />
              <path d="M0 30L680 65M120 0L220 90M420 0L340 90M580 0L610 90" stroke="#FFFFFF" strokeWidth="9" />
              <path d="M0 70L680 12" stroke="#D2DAE0" strokeWidth="5" />
            </svg>

            <div className="relative z-10 rounded-xl px-3.5 py-2 text-white flex items-center gap-2.5 shadow-sm" style={{ background: 'linear-gradient(135deg, #279DF4 0%, #74C6FF 100%)' }}>
              <CloudSun className="w-7 h-7 text-[#FFE066] shrink-0" />
              <div className="text-left">
                <p className="font-display text-[17px] font-extrabold leading-none tabular-nums">
                  38°C
                </p>
                <p className="text-[10.5px] font-semibold mt-0.5 leading-none whitespace-nowrap">
                  Cerah Berawan
                </p>
              </div>
            </div>

            <div className="relative z-10 text-center px-2">
              <p className="font-display text-[18px] sm:text-[23px] font-extrabold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]">
                Ketintang, Surabaya
              </p>
            </div>

            <span className="relative z-10 w-11 h-11 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
              <MapPin className="w-6 h-6 text-[#E11D2A]" />
            </span>
          </button>
        </div>

        {/* Events Heading over bottom of green canopy */}
        <div className="mt-10">
          <h2 className="font-display text-[22px] md:text-[25px] font-extrabold text-white drop-shadow">
            Temukan event favoritmu di sini!
          </h2>
        </div>
      </section>

      {/* Mint Green Canvas Body */}
      <div className="w-full" style={{ backgroundColor: 'var(--sg-mint)' }}>
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 pb-12 space-y-10">
          {/* Overlapping Event Posters Row */}
          <div className="-mt-6 flex gap-4 sg-scroll-x pb-2">
            {EVENT_POSTERS.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onSelectEvent(ev.title, ev.price, ev.venue)}
                className="w-[224px] h-[250px] shrink-0 rounded-2xl overflow-hidden relative shadow-lg text-left text-white group transition-transform hover:-translate-y-1"
                style={{
                  background: `linear-gradient(155deg, ${ev.palette[0]} 0%, ${ev.palette[1]} 100%)`,
                }}
              >
                {ev.image ? (
                  <img
                    src={ev.image}
                    alt={ev.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:scale-105 transition-transform duration-300"
                  />
                ) : null}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.78) 100%)',
                  }}
                />
                <div className="relative z-10 h-full p-4 flex flex-col justify-between">
                  <span
                    className="self-start text-[10.5px] font-bold px-2.5 py-1 rounded-full text-black"
                    style={{ backgroundColor: ev.accent }}
                  >
                    {ev.dateLabel}
                  </span>
                  <div>
                    <p className="font-display text-[19px] font-extrabold leading-tight">
                      {ev.title}
                    </p>
                    <p className="text-[12px] text-white/85 mt-1">{ev.subtitle}</p>
                    <p className="text-[11px] font-semibold text-white/95 mt-2 tabular-nums">
                      {ev.venue} · {ev.price === 0 ? 'Gratis' : formatRupiah(ev.price)}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Kupon buat kamu! */}
          <section>
            <h2 className="font-display text-[22px] md:text-[26px] font-extrabold text-[#0F1F12] mb-4">
              Kupon buat kamu!
            </h2>
            <div className="flex gap-4 sg-scroll-x pb-2">
              {COUPON_BANNERS.map((cp) => (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => onSelectCoupon(cp.code, cp.title, cp.targetPage)}
                  className="w-[330px] sm:w-[430px] shrink-0 rounded-2xl p-4 text-white shadow-md relative overflow-hidden text-left flex items-center gap-3 hover:scale-[1.01] transition-transform"
                  style={{
                    background: `linear-gradient(130deg, ${cp.bgFrom} 0%, ${cp.bgTo} 100%)`,
                  }}
                >
                  <div className="w-24 h-24 rounded-2xl bg-white/95 p-1 shrink-0 shadow-sm overflow-hidden">
                    <img
                      src={SG_IMAGES.crocMascot}
                      alt="Maskot promo SuroGuide"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-[11px] font-bold text-[#FEF08A] uppercase tracking-wide">
                      {cp.tag} · {cp.discount}
                    </p>
                    <h3 className="font-display text-[19px] font-extrabold leading-tight">
                      {cp.title}
                    </h3>
                    <p className="text-[11.5px] text-white/90 line-clamp-2">
                      {cp.subtitle}
                    </p>
                    <span className="inline-block mt-1.5 px-3 py-1 rounded-full bg-[#FFE033] text-[#113D14] font-display text-[11px] font-extrabold">
                      {cp.ctaLabel} →
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Rekomendasi Hotel */}
          <section>
            <h2 className="font-display text-[22px] md:text-[26px] font-extrabold text-[#0F1F12] mb-4">
              Rekomendasi Hotel
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {HOTEL_ITEMS.map((hotel) => (
                <button
                  key={hotel.id}
                  type="button"
                  onClick={() => onSelectHotel(hotel)}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg border border-black/5 text-left transition-all flex flex-col"
                >
                  <div className="h-[155px] w-full overflow-hidden bg-[#1E3A5F]">
                    {hotel.image ? (
                      <img
                        src={hotel.image}
                        alt={hotel.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-end p-4 text-white font-display font-bold text-lg"
                        style={{
                          background: `linear-gradient(135deg, ${hotel.palette[0]}, ${hotel.palette[1]})`,
                        }}
                      >
                        {hotel.name}
                      </div>
                    )}
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col">
                    <h3 className="font-display text-[15px] font-bold text-[#0F1F12] leading-snug">
                      {hotel.name}
                    </h3>
                    <div className="flex items-center gap-0.5 mt-1">
                      {Array.from({ length: hotel.stars }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 fill-[#F5B400] text-[#F5B400]"
                        />
                      ))}
                    </div>
                    <p className="text-[11.5px] text-[#4E6151] mt-1 truncate">
                      {hotel.address}
                    </p>
                    <p className="text-[11.5px] font-semibold text-[#0F1F12] mt-0.5 tabular-nums">
                      {hotel.rating.toFixed(1)}/5{' '}
                      <span className="text-[#607563] font-normal">
                        ({hotel.reviewCountLabel})
                      </span>
                    </p>

                    <div className="mt-auto pt-3">
                      <p className="text-[12px] text-[#607563] line-through tabular-nums decoration-[#D91B24]">
                        {formatRupiah(hotel.originalPrice)}
                      </p>
                      <p className="font-display text-[18px] font-extrabold text-[#D91B24] leading-tight tabular-nums">
                        {formatRupiah(hotel.discountPrice)}
                      </p>
                      <p className="text-[10.5px] text-[#607563]">
                        Belum Termasuk Pajak
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* All-In-One Travel App in Surabaya Banner */}
      <section className="relative w-full py-12 px-4 md:px-8 overflow-hidden text-white">
        <img
          src={SG_IMAGES.kotaLamaBuilding}
          alt="Kota Lama Surabaya"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(22,110,20,0.88) 0%, rgba(25,108,21,0.72) 55%, rgba(20,75,18,0.84) 100%)',
          }}
        />

        <div className="relative z-10 max-w-[1280px] mx-auto space-y-6">
          <h2 className="font-display text-[28px] md:text-[38px] font-extrabold tracking-tight">
            All-In-One Travel App in Surabaya
          </h2>

          <div className="flex flex-wrap gap-2.5">
            {[
              { icon: CalendarClock, label: 'Mudah Menjadwalkan Ulang' },
              { icon: Percent, label: 'Promo khusus aplikasi' },
              { icon: BellRing, label: 'Notifikasi Instan' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#0F1F12] text-[13px] font-bold shadow-md"
                >
                  <Icon className="w-4 h-4 text-[#1F8A1C]" />
                  {item.label}
                </span>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <SGQRCode onClick={onOpenMobile} size={112} />

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onOpenMobile}
                className="flex items-center gap-3 hover:opacity-90 transition-opacity"
              >
                <span className="px-4 py-2.5 rounded-xl bg-black text-white text-left leading-tight shadow-md">
                  <span className="block text-[9.5px] opacity-80">Download di</span>
                  <span className="block font-display text-[15px] font-bold">App Store</span>
                </span>
                <div className="text-left">
                  <p className="font-display text-[26px] font-extrabold leading-none tabular-nums">
                    4.7<span className="text-[15px] font-medium">/5</span>
                  </p>
                  <p className="text-[12px] text-white/90">Rating Aplikasi</p>
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenMobile}
                className="flex items-center gap-3 hover:opacity-90 transition-opacity"
              >
                <span className="px-4 py-2.5 rounded-xl bg-black text-white text-left leading-tight shadow-md">
                  <span className="block text-[9.5px] opacity-80">DAPATKAN DI</span>
                  <span className="block font-display text-[15px] font-bold">Google Play</span>
                </span>
                <div className="text-left">
                  <p className="font-display text-[26px] font-extrabold leading-none tabular-nums">
                    4.8<span className="text-[15px] font-medium">/5</span>
                  </p>
                  <p className="text-[12px] text-white/90">Rating Aplikasi</p>
                </div>
              </button>
            </div>
          </div>

          <p className="text-[12px] text-white/85">
            Klik QR Code atau tombol di atas untuk langsung membuka versi aplikasi mobile di{' '}
            <button
              type="button"
              onClick={onOpenMobile}
              className="underline font-bold"
            >
              /mobile
            </button>{' '}
            atau{' '}
            <button
              type="button"
              onClick={() => onToast('Link SuroGuide siap dibagikan', window.location.origin)}
              className="underline font-bold"
            >
              salin tautan
            </button>
            .
          </p>
        </div>
      </section>
    </div>
  );
};
