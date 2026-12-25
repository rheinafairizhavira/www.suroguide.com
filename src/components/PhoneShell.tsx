import React from 'react';
import {
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { ScreenId } from '../types';
import { BrandMark } from './BrandMark';
import { PWAInstallButton } from './PWAInstallButton';

interface PhoneShellProps {
  currentScreen: ScreenId;
  onJumpScreen: (screen: ScreenId) => void;
  onResetDemo: () => void;
  children: React.ReactNode;
}

const UAT_SHORTCUTS: { id: ScreenId; label: string; group: string }[] = [
  { id: 'splash', label: '01. Splash Screen', group: 'Awal' },
  { id: 'onboarding', label: '02. Onboarding', group: 'Awal' },
  { id: 'login', label: '03. Login / Daftar', group: 'Awal' },
  { id: 'personalize', label: '04. Personalisasi', group: 'Awal' },
  { id: 'home', label: '05. Beranda Hub', group: 'Utama' },
  { id: 'detail', label: '06. Detail Destinasi', group: 'Utama' },
  { id: 'itinerary', label: '07. AI Smart Itinerary', group: 'Utama' },
  { id: 'budget', label: '08. Smart Travel Budget', group: 'Utama' },
  { id: 'wardrobe', label: '09. AR Digital Wardrobe', group: 'Utama' },
  { id: 'umkm', label: '10. Mitra & UMKM', group: 'Utama' },
  { id: 'profile', label: '11. Profil & Pengaturan', group: 'Utama' },
];

export const PhoneShell: React.FC<PhoneShellProps> = ({
  currentScreen,
  onJumpScreen,
  onResetDemo,
  children,
}) => {
  return (
    <div
      className="min-h-screen w-full flex flex-col md:flex-row md:items-center md:justify-center md:gap-10 lg:gap-14 md:p-6"
      style={{ backgroundColor: 'var(--sg-bg-outer)' }}
    >
      {/* Desktop UAT Companion Panel (hidden on actual mobile devices) */}
      <aside className="hidden md:flex flex-col w-[300px] lg:w-[328px] shrink-0 gap-5">
        <div>
          <div className="flex items-center gap-3">
            <BrandMark size={44} />
            <div>
              <h1
                className="font-display text-xl font-extrabold tracking-tight leading-none"
                style={{ color: 'var(--sg-ink)' }}
              >
                SuroGuide
              </h1>
              <p
                className="text-[12.5px] mt-1 font-medium"
                style={{ color: 'var(--sg-ink-muted)' }}
              >
                Asisten Wisata Digital Surabaya
              </p>
            </div>
          </div>

          <p
            className="mt-4 text-[13px] leading-relaxed"
            style={{ color: 'var(--sg-ink-secondary)' }}
          >
            Prototipe interaktif 390×844 siap pakai untuk UAT. Di layar HP, tampilan otomatis melebar penuh sebagai aplikasi PWA.
          </p>
        </div>

        {/* UAT Quick Flow Navigator */}
        <div
          className="rounded-2xl p-4 border"
          style={{
            backgroundColor: 'var(--sg-surface)',
            borderColor: 'var(--sg-border)',
            boxShadow: 'var(--sg-shadow-card)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span
              className="font-display text-[13px] font-bold"
              style={{ color: 'var(--sg-ink)' }}
            >
              Pintasan Alur UAT
            </span>
            <span
              className="text-[11px] font-medium tabular-nums"
              style={{ color: 'var(--sg-ink-muted)' }}
            >
              11 layar
            </span>
          </div>

          <div className="grid grid-cols-1 gap-1 max-h-[340px] overflow-y-auto pr-1">
            {UAT_SHORTCUTS.map((item) => {
              const active =
                currentScreen === item.id ||
                (item.id === 'umkm' && currentScreen === 'umkm-detail');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onJumpScreen(item.id)}
                  className="w-full text-left px-3 py-2 rounded-xl text-[12.5px] transition-colors flex items-center justify-between"
                  style={{
                    backgroundColor: active
                      ? 'var(--sg-primary-soft)'
                      : 'transparent',
                    color: active
                      ? 'var(--sg-primary)'
                      : 'var(--sg-ink-secondary)',
                    fontWeight: active ? 700 : 500,
                  }}
                >
                  <span className="truncate">{item.label}</span>
                  {active ? (
                    <span
                      className="text-[10.5px] font-semibold shrink-0 ml-2"
                      style={{ color: 'var(--sg-primary)' }}
                    >
                      Aktif
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2.5">
          <PWAInstallButton fullWidth variant="primary" />
          <button
            type="button"
            onClick={onResetDemo}
            className="w-full min-h-[40px] px-4 py-2 rounded-xl text-[12.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors border"
            style={{
              backgroundColor: 'var(--sg-surface)',
              color: 'var(--sg-ink-secondary)',
              borderColor: 'var(--sg-border-strong)',
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Data Simulasi
          </button>
        </div>

        {/* Subtle Figma Sync Note */}
        <div
          className="rounded-xl p-3 flex items-start gap-2.5 text-[11.5px] leading-relaxed"
          style={{
            backgroundColor: 'var(--sg-surface-tint)',
            color: 'var(--sg-ink-secondary)',
          }}
        >
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--sg-primary)' }} />
          <span>
            Tema warna dan tipografi tersusun terpusat agar siap disesuaikan penuh setelah screenshot Figma dilampirkan.
          </span>
        </div>
      </aside>

      {/* Mobile Frame (390x844 on Desktop, full-bleed on Mobile) */}
      <main
        className="w-full h-[100dvh] md:w-[390px] md:h-[844px] md:max-h-[calc(100vh-36px)] md:rounded-[40px] overflow-hidden relative flex flex-col shrink-0 md:border-[8px] border-[#111E24]"
        style={{
          backgroundColor: 'var(--sg-bg)',
          boxShadow: 'var(--sg-shadow-phone)',
        }}
      >
        {/* Subtle desktop phone status strip (aesthetic only, minimal height) */}
        <div
          className="hidden md:flex items-center justify-between px-6 pt-2 pb-1 text-[11px] font-semibold shrink-0 select-none"
          style={{
            backgroundColor:
              currentScreen === 'splash' || currentScreen === 'wardrobe'
                ? 'transparent'
                : 'var(--sg-bg)',
            color:
              currentScreen === 'splash'
                ? '#FFFFFF'
                : 'var(--sg-ink)',
            position: currentScreen === 'splash' ? 'absolute' : 'relative',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 45,
          }}
          aria-hidden="true"
        >
          <span className="tabular-nums">09:41</span>
          <span className="w-[78px] h-[20px] rounded-full bg-[#111E24]" />
          <span className="inline-flex items-center gap-1 opacity-80">
            <Smartphone className="w-3 h-3" />
            <span>5G</span>
          </span>
        </div>

        {/* App Viewport Content */}
        <div className="flex-1 min-h-0 flex flex-col relative overflow-hidden">
          {children}
        </div>
      </main>
    </div>
  );
};
