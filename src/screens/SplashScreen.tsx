import React, { useEffect, useState } from 'react';
import { BrandMark } from '../components/BrandMark';
import { IMAGES } from '../data/surabayaData';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 2000;

    const frame = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed >= duration) {
        window.clearInterval(frame);
        onComplete();
      }
    }, 40);

    return () => window.clearInterval(frame);
  }, [onComplete]);

  return (
    <button
      type="button"
      onClick={onComplete}
      className="relative w-full h-full flex flex-col items-center justify-between px-8 py-14 text-center text-white overflow-hidden"
      style={{
        background: 'linear-gradient(160deg, #092E38 0%, #0F4C5C 52%, #1D757E 100%)',
      }}
      aria-label="Lanjut ke Onboarding"
    >
      {/* Subtle architectural background photo with measured scrim */}
      <img
        src={IMAGES.suramadu}
        alt="Jembatan Suramadu Surabaya"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity pointer-events-none"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(9,46,56,0.7) 0%, rgba(15,76,92,0.58) 50%, rgba(9,46,56,0.92) 100%)',
        }}
      />

      <div className="relative z-10 h-6" />

      <div className="relative z-10 flex flex-col items-center sg-screen-enter">
        <div
          className="rounded-3xl p-2 shadow-2xl"
          style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
        >
          <BrandMark size={80} inverted />
        </div>

        <h1 className="font-display text-[32px] font-extrabold tracking-tight mt-6 leading-none">
          SuroGuide
        </h1>
        <p className="mt-2.5 text-[14px] text-white/85 max-w-[250px] leading-relaxed">
          Asisten wisata digital berbasis AI dan AR untuk menjelajahi Surabaya
        </p>
      </div>

      <div className="relative z-10 w-full max-w-[220px] flex flex-col items-center gap-3">
        <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-75"
            style={{
              width: `${progress}%`,
              backgroundColor: 'var(--sg-accent)',
            }}
          />
        </div>
        <span className="text-[11.5px] font-medium text-white/70">
          Menyiapkan panduan kota · Ketuk untuk lewati
        </span>
      </div>
    </button>
  );
};
