import React, { useState } from 'react';
import { Award, Check, X } from 'lucide-react';

export interface PremiumPlanId {
  id: 'free' | 'pass3' | 'pass7' | 'monthly';
  title: string;
}

interface PackageTier {
  id: 'free' | 'pass3' | 'pass7' | 'monthly';
  title: string;
  originalPrice?: string;
  price: string;
  discountBadge?: string;
  recommended?: boolean;
  benefits: string[];
  highlightNote?: string;
}

const PACKAGES: PackageTier[] = [
  {
    id: 'free',
    title: 'Gratis',
    price: 'Rp 0',
    benefits: [
      'Kuota AI dasar untuk ngobrol dengan Suro AI, terisi ulang tiap 5 jam',
      'Buat 1 itinerary per minggu',
      'Lemari digital: 5 slot aktif',
      'Akses 5 outfit dari koleksi SuroGuide',
      'AR Try-On 1x per minggu',
      'AI Try-On 1x per minggu',
    ],
  },
  {
    id: 'pass3',
    title: 'Paket Trip\nPass 3 Hari',
    originalPrice: 'Rp 17.500',
    price: 'Rp 14.900',
    discountBadge: '-15%',
    benefits: [
      'Kuota AI 5x lebih banyak dari Free (reset tiap 5 jam).',
      '1 itinerary yang bisa diedit dan dibagikan.',
      '10 slot lemari digital aktif.',
      'Akses 15 koleksi outfit SuroGuide.',
      '5x AR Try-On dan 3x AI Try-On.',
      '3x rekomendasi outfit personal.',
      '5 voucher diskon dan cashback.',
    ],
  },
  {
    id: 'pass7',
    title: 'Paket Trip\nPass 7 Hari',
    originalPrice: 'Rp 24.900',
    price: 'Rp 19.900',
    discountBadge: '-20%',
    recommended: true,
    benefits: [
      'Kuota AI 10x lebih banyak dari Free (reset tiap 5 jam).',
      '2 itinerary yang bisa diedit dan dibagikan.',
      '20 slot lemari digital aktif.',
      'Akses 20 koleksi outfit SuroGuide.',
      '8x AR Try-On dan 5x AI Try-On.',
      '5x rekomendasi outfit personal.',
      '10 voucher diskon dan cashback.',
    ],
  },
  {
    id: 'monthly',
    title: 'Paket Reguler\nBulanan',
    originalPrice: 'Rp 53.200',
    price: 'Rp 39.900',
    discountBadge: '-25%',
    benefits: [
      'Kuota AI 20x lebih banyak dari Free (reset tiap 5 jam).',
      '15 itinerary per bulan, bisa diedit dan dibagikan.',
      '50 slot lemari digital aktif.',
      'Akses seluruh koleksi outfit SuroGuide.',
      '25x AR Try-On dan 10x AI Try-On per bulan.',
      '15 rekomendasi outfit personal per bulan.',
      '50 voucher diskon dan cashback per bulan.',
    ],
    highlightNote: 'Harga khusus pelajar: Rp24.900/bulan dengan seluruh benefit yang sama.',
  },
];

const StarburstIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    {[0, 60, 120, 180, 240, 300].map((angle) => (
      <path
        key={angle}
        d="M32 30C27 18 22 10 32 6C42 10 37 18 32 30Z"
        fill="url(#sgSparkGrad)"
        transform={`rotate(${angle} 32 32)`}
      />
    ))}
    <circle cx="32" cy="32" r="4" fill="#FFFFFF" opacity="0.9" />
    <defs>
      <linearGradient id="sgSparkGrad" x1="20" y1="6" x2="44" y2="54" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFFFF" />
        <stop offset="0.55" stopColor="#7CF5C0" />
        <stop offset="1" stopColor="#0AA86B" />
      </linearGradient>
    </defs>
  </svg>
);

const CouponTicketSvg: React.FC<{ className?: string; flip?: boolean }> = ({
  className = 'w-20 h-14',
  flip = false,
}) => (
  <svg
    viewBox="0 0 110 72"
    className={className}
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M8 10C8 6 11 4 15 4H95C99 4 102 6 102 10V25C95 25 90 30 90 36C90 42 95 47 102 47V62C102 66 99 68 95 68H15C11 68 8 66 8 62V47C15 47 20 42 20 36C20 30 15 25 8 25V10Z"
      fill="url(#sgTicketGrad)"
      stroke="#E69A00"
      strokeWidth="2.5"
    />
    <line x1="34" y1="12" x2="34" y2="60" stroke="#D97706" strokeWidth="2" strokeDasharray="4 4" />
    <circle cx="56" cy="27" r="6" stroke="#FFFFFF" strokeWidth="3.2" />
    <circle cx="76" cy="45" r="6" stroke="#FFFFFF" strokeWidth="3.2" />
    <line x1="77" y1="22" x2="55" y2="50" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
    <defs>
      <linearGradient id="sgTicketGrad" x1="8" y1="4" x2="102" y2="68" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFF06A" />
        <stop offset="0.6" stopColor="#FFD22B" />
        <stop offset="1" stopColor="#F59E0B" />
      </linearGradient>
    </defs>
  </svg>
);

interface SGPremiumModalProps {
  onClose: () => void;
  onSelectPlan: (planId: PackageTier['id'], title: string, price: string) => void;
  activePlanId?: PackageTier['id'];
}

export const SGPremiumModal: React.FC<SGPremiumModalProps> = ({
  onClose,
  onSelectPlan,
  activePlanId = 'free',
}) => {
  const [selectedId, setSelectedId] = useState<PackageTier['id']>(activePlanId);

  const handleActivate = (tier: PackageTier) => {
    setSelectedId(tier.id);
    onSelectPlan(tier.id, tier.title.replace(/\n/g, ' '), tier.price);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[3px] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Package SuroGuide"
    >
      <div
        className="relative w-full max-w-[980px] my-auto pt-7 pb-5 sg-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Floating Pill Header: Package SuroGuide */}
        <div className="flex justify-center mb-3 relative z-20">
          <div
            className="px-7 sm:px-9 py-2 rounded-full font-display text-[22px] sm:text-[28px] font-extrabold text-white tracking-tight shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
            style={{
              background: 'linear-gradient(135deg, #064E26 0%, #0C6B35 100%)',
              border: '3px solid transparent',
              backgroundImage:
                'linear-gradient(135deg, #064E26 0%, #0C6B35 100%), linear-gradient(90deg, #E7FF3B 0%, #22C55E 100%)',
              backgroundOrigin: 'border-box',
              backgroundClip: 'padding-box, border-box',
            }}
          >
            Package SuroGuide
          </div>
        </div>

        {/* Main Emerald Promo Banner */}
        <div
          className="relative rounded-[28px] px-4 sm:px-7 pt-7 pb-8 sm:pb-10 shadow-[0_24px_60px_rgba(0,0,0,0.6)] border-2 border-[#C8F532]/85"
          style={{
            background:
              'linear-gradient(180deg, #00A854 0%, #049C50 45%, #068946 100%)',
          }}
        >
          {/* Close button overlapping top-right corner */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup paket premium"
            className="absolute -top-4 -right-3 sm:-top-5 sm:-right-4 z-30 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-[#021208] shadow-[0_8px_20px_rgba(0,0,0,0.5)] border-2 border-[#9EF2C1]/60 hover:scale-105 active:scale-95 transition-transform"
            style={{
              background:
                'radial-gradient(circle at 30% 25%, #55E68B 0%, #0E6E3B 55%, #052D18 100%)',
            }}
          >
            <X className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.8} />
          </button>

          {/* Decorative Floating Starbursts */}
          <StarburstIcon className="hidden sm:block w-12 h-12 absolute -left-5 top-12 drop-shadow-lg pointer-events-none" />
          <StarburstIcon className="hidden sm:block w-16 h-16 absolute -left-4 -bottom-6 drop-shadow-lg pointer-events-none" />
          <StarburstIcon className="hidden sm:block w-10 h-10 absolute left-[24%] -bottom-4 drop-shadow-md pointer-events-none" />
          <StarburstIcon className="hidden sm:block w-12 h-12 absolute -right-5 top-16 drop-shadow-lg pointer-events-none" />
          <StarburstIcon className="hidden sm:block w-14 h-14 absolute -right-5 top-[44%] drop-shadow-lg pointer-events-none" />
          <StarburstIcon className="hidden sm:block w-16 h-16 absolute right-[13%] -bottom-7 drop-shadow-lg pointer-events-none" />

          {/* Decorative Golden % Coupon Tickets */}
          <div className="hidden md:block absolute -left-9 top-[36%] -rotate-[18deg] z-20 drop-shadow-xl pointer-events-none">
            <CouponTicketSvg className="w-24 h-16" />
          </div>
          <div className="hidden md:block absolute -right-10 -bottom-6 rotate-[22deg] z-20 drop-shadow-xl pointer-events-none">
            <CouponTicketSvg className="w-28 h-[76px]" flip />
          </div>

          {/* PROMO TERBATAS! Floating Heading */}
          <div className="flex items-center justify-center gap-2 sm:gap-4 -mt-11 sm:-mt-12 mb-5 relative z-20">
            <StarburstIcon className="w-7 h-7 sm:w-9 sm:h-9 shrink-0" />
            <h2
              className="font-display text-[26px] sm:text-[42px] md:text-[48px] font-black tracking-wide text-center leading-none uppercase"
              style={{
                background: 'linear-gradient(180deg, #E8FF3B 0%, #FFE01B 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.45))',
              }}
            >
              PROMO TERBATAS!
            </h2>
            <StarburstIcon className="w-7 h-7 sm:w-9 sm:h-9 shrink-0" />
          </div>

          {/* 4 Tier Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 relative z-10 items-stretch">
            {PACKAGES.map((tier) => {
              const isSelected = selectedId === tier.id;
              return (
                <div
                  key={tier.id}
                  className={`relative rounded-[20px] p-3.5 sm:p-4 flex flex-col text-white shadow-[0_12px_28px_rgba(0,0,0,0.28)] transition-transform hover:-translate-y-1 ${
                    tier.recommended
                      ? 'border-2 border-[#E3FF42] ring-2 ring-[#E3FF42]/35'
                      : 'border border-white/15'
                  }`}
                  style={{
                    background:
                      'linear-gradient(180deg, #047C42 0%, #066C3B 55%, #075933 100%)',
                  }}
                >
                  {/* Dark Emerald Tier Name Header */}
                  <div className="relative -mt-6 sm:-mt-7 mx-auto w-[92%] min-h-[46px] rounded-xl bg-[#045C33] border border-white/15 shadow-md flex items-center justify-center px-2 py-1.5 text-center">
                    <h3 className="font-display text-[14.5px] sm:text-[15.5px] font-extrabold leading-tight whitespace-pre-line">
                      {tier.title}
                    </h3>
                  </div>

                  {/* Discount Starburst Badge (-15%, -20%, -25%) */}
                  {tier.discountBadge ? (
                    <div className="absolute -right-2 top-8 sm:top-9 z-20 w-12 h-12 rounded-full bg-white text-[#D91B24] border-2 border-[#D91B24] shadow-lg flex items-center justify-center rotate-6">
                      <span className="font-display text-[13px] font-black tabular-nums">
                        {tier.discountBadge}
                      </span>
                    </div>
                  ) : null}

                  {/* Pricing Block */}
                  <div className="text-center mt-3 mb-3 min-h-[60px] flex flex-col justify-center">
                    {tier.originalPrice ? (
                      <p className="text-[14px] sm:text-[15px] font-bold text-white/80 line-through decoration-[#EF4444] decoration-2 tabular-nums leading-none">
                        {tier.originalPrice}
                      </p>
                    ) : (
                      <p className="text-[12px] text-white/70 font-semibold leading-none mb-1">
                        Akses awal
                      </p>
                    )}
                    <p className="font-display text-[25px] sm:text-[27px] font-black tracking-tight tabular-nums mt-0.5 leading-none">
                      {tier.price}
                    </p>
                  </div>

                  {/* Benefits Bullet List */}
                  <ul className="space-y-1.5 text-[11px] sm:text-[11.5px] leading-snug text-white/95 flex-1">
                    {tier.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-white mt-1.5 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                    {tier.highlightNote ? (
                      <li className="flex items-start gap-1.5 font-semibold text-[#FEF08A]">
                        <span className="w-1 h-1 rounded-full bg-[#FEF08A] mt-1.5 shrink-0" />
                        <span>{tier.highlightNote}</span>
                      </li>
                    ) : null}
                  </ul>

                  {/* Action button / Active indicator */}
                  <div className="mt-4 pt-2">
                    <button
                      type="button"
                      onClick={() => handleActivate(tier)}
                      className={`w-full h-9 rounded-xl font-display text-[12.5px] font-extrabold inline-flex items-center justify-center gap-1.5 transition-all ${
                        isSelected
                          ? 'bg-[#E8FF3B] text-[#05351D] shadow-md'
                          : tier.recommended
                          ? 'bg-[#22C55E] hover:bg-[#E8FF3B] hover:text-[#05351D] text-white shadow-sm'
                          : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={3} />
                          Paket Aktif
                        </>
                      ) : tier.id === 'free' ? (
                        'Pakai Gratis'
                      ) : (
                        'Pilih Paket'
                      )}
                    </button>
                  </div>

                  {/* Recommended badge pill + golden medal on 7-day pass */}
                  {tier.recommended ? (
                    <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0">
                      <span
                        className="px-4 py-1 rounded-full font-display text-[13px] font-extrabold text-white shadow-lg whitespace-nowrap"
                        style={{
                          background: 'linear-gradient(135deg, #065F33 0%, #0A8647 100%)',
                          border: '2.5px solid #E7FF3B',
                        }}
                      >
                        Rekomendasi
                      </span>
                      <span className="-ml-2 w-8 h-8 rounded-full bg-[#F5B400] border-2 border-[#FFF3B0] shadow-md flex items-center justify-center text-[#8B1E1E]">
                        <Award className="w-4.5 h-4.5" />
                      </span>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
