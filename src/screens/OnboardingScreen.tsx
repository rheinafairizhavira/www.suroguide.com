import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck2,
  Shirt,
  Store,
  WalletCards,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { IMAGES } from '../data/surabayaData';

interface OnboardingScreenProps {
  onFinish: () => void;
}

const SLIDES = [
  {
    id: 'slide-1',
    kicker: 'AI Smart Itinerary',
    title: 'Rute Surabaya tersusun otomatis sesuai waktumu',
    description:
      'Masukkan tanggal, budget, dan minatmu. AI menyusun jadwal harian lengkap dengan jam, estimasi biaya, dan jarak tempuh.',
    image: IMAGES.tuguPahlawan,
    features: [
      { icon: CalendarCheck2, label: 'Jadwal fleksibel per hari' },
    ],
  },
  {
    id: 'slide-2',
    kicker: 'Smart Travel Budget',
    title: 'Liburan seru tanpa takut over-budget',
    description:
      'Pantau sisa dana real-time dari tiket, kuliner rawon, hingga transportasi. Peringatan otomatis muncul sebelum anggaran lewat batas.',
    image: IMAGES.kotaLama,
    features: [
      { icon: WalletCards, label: 'Grafik kategori otomatis' },
    ],
  },
  {
    id: 'slide-3',
    kicker: 'AR Wardrobe & UMKM',
    title: 'Outfit pas cuaca plus promo lokal Surabaya',
    description:
      'Coba padu padan pakaian lewat kamera AR sesuai destinasi, lalu klaim voucher eksklusif kuliner dan oleh-oleh UMKM.',
    image: IMAGES.kenjeran,
    features: [
      { icon: Shirt, label: 'Coba outfit dengan AR' },
      { icon: Store, label: 'Voucher mitra UMKM' },
    ],
  },
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onFinish,
}) => {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  const handleNext = () => {
    if (isLast) {
      onFinish();
      return;
    }
    setIndex((prev) => Math.min(SLIDES.length - 1, prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 45 && index < SLIDES.length - 1) {
      setIndex(index + 1);
    } else if (diff < -45 && index > 0) {
      setIndex(index - 1);
    }
    touchStartX.current = null;
  };

  return (
    <div
      className="h-full flex flex-col bg-white sg-screen-enter"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar */}
      <div className="px-5 pt-4 pb-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <BrandMark size={28} />
          <span
            className="font-display text-[15px] font-bold tracking-tight"
            style={{ color: 'var(--sg-ink)' }}
          >
            SuroGuide
          </span>
        </div>
        <button
          type="button"
          onClick={onFinish}
          className="min-h-[40px] px-3 text-[13px] font-semibold transition-colors"
          style={{ color: 'var(--sg-ink-muted)' }}
        >
          Lewati
        </button>
      </div>

      {/* Hero Photo */}
      <div className="px-5 pt-2 shrink-0">
        <div className="relative w-full h-[330px] rounded-[26px] overflow-hidden">
          <img
            key={slide.id}
            src={slide.image}
            alt={slide.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover sg-screen-enter"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(15,33,40,0.06) 0%, rgba(15,33,40,0.68) 100%)',
            }}
          />
          <div className="absolute bottom-4 left-4 right-4 text-white flex flex-wrap gap-3">
            {slide.features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.label}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/18 backdrop-blur-md text-[12px] font-semibold"
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{feat.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Copy */}
      <div className="flex-1 px-6 pt-6 flex flex-col justify-between pb-6 pb-safe">
        <div key={slide.id} className="sg-screen-enter">
          <p
            className="text-[12px] font-bold tracking-wide"
            style={{ color: 'var(--sg-accent)' }}
          >
            {slide.kicker}
          </p>
          <h2
            className="font-display text-[24px] font-extrabold leading-[1.2] tracking-tight mt-1.5"
            style={{ color: 'var(--sg-ink)', textWrap: 'balance' }}
          >
            {slide.title}
          </h2>
          <p
            className="mt-3 text-[14px] leading-relaxed"
            style={{ color: 'var(--sg-ink-secondary)' }}
          >
            {slide.description}
          </p>
        </div>

        {/* Indicator & CTA */}
        <div className="pt-5 flex flex-col gap-5">
          <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Slide onboarding">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={idx === index}
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setIndex(idx)}
                className="h-2 rounded-full transition-all"
                style={{
                  width: idx === index ? '28px' : '8px',
                  backgroundColor:
                    idx === index ? 'var(--sg-primary)' : 'var(--sg-border-strong)',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="w-full min-h-[50px] rounded-2xl text-[14.5px] font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--sg-primary)',
              color: 'var(--sg-primary-ink)',
            }}
          >
            <span>{isLast ? 'Mulai Sekarang' : 'Lanjut'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
