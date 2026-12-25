import React, { useState } from 'react';
import {
  Bell,
  BookmarkCheck,
  CalendarCheck2,
  Camera,
  ChevronRight,
  Clock3,
  LogOut,
  RotateCcw,
  Settings2,
  Shirt,
  SlidersHorizontal,
  TicketPercent,
} from 'lucide-react';
import { OutfitIllustration } from '../components/OutfitIllustration';
import { PWAInstallButton } from '../components/PWAInstallButton';
import type {
  SavedItinerary,
  TripHistoryEntry,
  UserProfile,
  WardrobeCapture,
} from '../types';
import { formatRupiahShort } from '../utils/format';

interface ProfileScreenProps {
  profile: UserProfile;
  savedItineraries: SavedItinerary[];
  tripHistory: TripHistoryEntry[];
  wardrobeCollection: WardrobeCapture[];
  claimedVoucherCount: number;
  onOpenPersonalize: () => void;
  onLoadItinerary: (plan: SavedItinerary) => void;
  onOpenWardrobe: () => void;
  onOpenUMKM: () => void;
  onToggleSetting: (key: 'notificationsEnabled' | 'arCameraEnabled') => void;
  onResetDemo: () => void;
  onLogout: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  savedItineraries,
  tripHistory,
  wardrobeCollection,
  claimedVoucherCount,
  onOpenPersonalize,
  onLoadItinerary,
  onOpenWardrobe,
  onOpenUMKM,
  onToggleSetting,
  onResetDemo,
  onLogout,
}) => {
  const [section, setSection] = useState<'itinerary' | 'history' | 'wardrobe' | 'settings'>('itinerary');

  return (
    <div className="h-full flex flex-col sg-screen-enter">
      {/* Header */}
      <header className="px-5 pt-4 pb-3 shrink-0">
        <h1 className="font-display text-[20px] font-extrabold tracking-tight" style={{ color: 'var(--sg-ink)' }}>
          Profil
        </h1>
      </header>

      <div className="flex-1 sg-scroll px-5 pb-6 space-y-4">
        {/* User Summary Card */}
        <section
          className="rounded-3xl p-4 bg-white border space-y-4"
          style={{ borderColor: 'var(--sg-border)', boxShadow: 'var(--sg-shadow-card)' }}
        >
          <div className="flex items-center gap-3.5">
            <div
              className="w-14 h-14 rounded-2xl font-display text-[22px] font-extrabold flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--sg-primary)', color: '#FFFFFF' }}
            >
              {(profile.name.trim()[0] || 'S').toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-[16px] font-extrabold truncate" style={{ color: 'var(--sg-ink)' }}>
                {profile.name}
              </h2>
              <p className="text-[12px] truncate" style={{ color: 'var(--sg-ink-muted)' }}>
                {profile.email}
              </p>
              <p className="text-[11.5px] font-semibold mt-0.5 truncate" style={{ color: 'var(--sg-primary)' }}>
                {profile.status} · {profile.cityOrigin}
              </p>
            </div>
          </div>

          <div
            className="grid grid-cols-3 gap-2 pt-3 border-t text-center"
            style={{ borderColor: 'var(--sg-border)' }}
          >
            <button type="button" onClick={() => setSection('itinerary')} className="py-1">
              <p className="font-display text-[17px] font-extrabold tabular-nums" style={{ color: 'var(--sg-ink)' }}>
                {savedItineraries.length}
              </p>
              <p className="text-[11px]" style={{ color: 'var(--sg-ink-muted)' }}>
                Itinerary
              </p>
            </button>
            <button type="button" onClick={() => setSection('wardrobe')} className="py-1 border-x" style={{ borderColor: 'var(--sg-border)' }}>
              <p className="font-display text-[17px] font-extrabold tabular-nums" style={{ color: 'var(--sg-ink)' }}>
                {wardrobeCollection.length}
              </p>
              <p className="text-[11px]" style={{ color: 'var(--sg-ink-muted)' }}>
                Wardrobe
              </p>
            </button>
            <button type="button" onClick={onOpenUMKM} className="py-1">
              <p className="font-display text-[17px] font-extrabold tabular-nums" style={{ color: 'var(--sg-accent)' }}>
                {claimedVoucherCount}
              </p>
              <p className="text-[11px]" style={{ color: 'var(--sg-ink-muted)' }}>
                Voucher
              </p>
            </button>
          </div>
        </section>

        {/* Sub-navigation Tabs */}
        <div
          className="grid grid-cols-4 gap-1 p-1 rounded-2xl"
          style={{ backgroundColor: 'var(--sg-surface-muted)' }}
        >
          {[
            { id: 'itinerary' as const, label: 'Rencana' },
            { id: 'history' as const, label: 'Riwayat' },
            { id: 'wardrobe' as const, label: 'Koleksi' },
            { id: 'settings' as const, label: 'Atur' },
          ].map((tab) => {
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className="min-h-[38px] rounded-xl text-[12px] font-semibold transition-all"
                style={{
                  backgroundColor: active ? '#FFFFFF' : 'transparent',
                  color: active ? 'var(--sg-primary)' : 'var(--sg-ink-muted)',
                  boxShadow: active ? 'var(--sg-shadow-card)' : 'none',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Section Content */}
        {section === 'itinerary' ? (
          <section className="space-y-2.5">
            {savedItineraries.map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => onLoadItinerary(plan)}
                className="w-full rounded-2xl p-3.5 bg-white border flex items-center gap-3 text-left transition-colors hover:bg-slate-50"
                style={{ borderColor: 'var(--sg-border)' }}
              >
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--sg-primary-soft)', color: 'var(--sg-primary)' }}
                >
                  <BookmarkCheck className="w-4.5 h-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-[13.5px] font-bold truncate" style={{ color: 'var(--sg-ink)' }}>
                    {plan.title}
                  </h3>
                  <p className="text-[11.5px] truncate mt-0.5 tabular-nums" style={{ color: 'var(--sg-ink-muted)' }}>
                    {plan.durationDays} hari · {plan.transportMode} · {formatRupiahShort(plan.targetBudget)}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--sg-ink-muted)' }} />
              </button>
            ))}

            <button
              type="button"
              onClick={onOpenUMKM}
              className="w-full rounded-2xl p-3.5 bg-white border flex items-center gap-3 text-left"
              style={{ borderColor: 'var(--sg-border)' }}
            >
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--sg-accent-soft)', color: 'var(--sg-accent)' }}
              >
                <TicketPercent className="w-4.5 h-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-[13.5px] font-bold truncate" style={{ color: 'var(--sg-ink)' }}>
                  Voucher UMKM Saya
                </h3>
                <p className="text-[11.5px] truncate mt-0.5" style={{ color: 'var(--sg-ink-muted)' }}>
                  {claimedVoucherCount > 0
                    ? `${claimedVoucherCount} voucher aktif siap ditukarkan`
                    : 'Jelajahi promo kuliner & oleh-oleh lokal'}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--sg-ink-muted)' }} />
            </button>
          </section>
        ) : null}

        {section === 'history' ? (
          <section className="space-y-2.5">
            {tripHistory.map((hist) => (
              <div
                key={hist.id}
                className="rounded-2xl p-3.5 bg-white border space-y-1.5"
                style={{ borderColor: 'var(--sg-border)' }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-[13.5px] font-bold truncate" style={{ color: 'var(--sg-ink)' }}>
                      {hist.title}
                    </h3>
                    <p className="text-[11.5px] flex items-center gap-1 mt-0.5" style={{ color: 'var(--sg-ink-muted)' }}>
                      <Clock3 className="w-3.5 h-3.5" />
                      {hist.dateRange} · {hist.spotsCount} tempat
                    </p>
                  </div>
                  <span className="font-display text-[12.5px] font-extrabold tabular-nums shrink-0" style={{ color: 'var(--sg-primary)' }}>
                    {formatRupiahShort(hist.totalSpent)}
                  </span>
                </div>
                <p className="text-[12px]" style={{ color: 'var(--sg-ink-secondary)' }}>
                  {hist.highlight}
                </p>
              </div>
            ))}
          </section>
        ) : null}

        {section === 'wardrobe' ? (
          <section className="space-y-3">
            {wardrobeCollection.length === 0 ? (
              <div className="rounded-2xl p-5 bg-white border text-center" style={{ borderColor: 'var(--sg-border)' }}>
                <Shirt className="w-6 h-6 mx-auto mb-1.5" style={{ color: 'var(--sg-ink-muted)' }} />
                <p className="text-[12.5px]" style={{ color: 'var(--sg-ink-muted)' }}>
                  Belum ada look AR yang disimpan.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {wardrobeCollection.map((cap) => (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={onOpenWardrobe}
                    className="rounded-2xl p-3 bg-white border text-left"
                    style={{ borderColor: 'var(--sg-border)' }}
                  >
                    <div
                      className="h-[92px] rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: 'var(--sg-bg)' }}
                    >
                      <OutfitIllustration
                        primaryColor={cap.primaryColor}
                        secondaryColor={cap.secondaryColor}
                        accentColor={cap.accentColor}
                        silhouette={cap.silhouette}
                        className="w-14 h-22"
                      />
                    </div>
                    <p className="font-display text-[12.5px] font-bold truncate mt-2" style={{ color: 'var(--sg-ink)' }}>
                      {cap.outfitName}
                    </p>
                    <p className="text-[11px] truncate" style={{ color: 'var(--sg-ink-muted)' }}>
                      {cap.destinationName}
                    </p>
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="w-full min-h-[44px] rounded-2xl border bg-white text-[13px] font-bold inline-flex items-center justify-center gap-2"
              style={{ borderColor: 'var(--sg-border-strong)', color: 'var(--sg-primary)' }}
            >
              <CalendarCheck2 className="w-4 h-4" />
              Buka AR Digital Wardrobe
            </button>
          </section>
        ) : null}

        {section === 'settings' ? (
          <section className="space-y-2.5">
            <div className="rounded-3xl bg-white border divide-y overflow-hidden" style={{ borderColor: 'var(--sg-border)' }}>
              <button
                type="button"
                onClick={onOpenPersonalize}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left"
                style={{ borderColor: 'var(--sg-border)' }}
              >
                <span className="inline-flex items-center gap-3 text-[13.5px] font-semibold" style={{ color: 'var(--sg-ink)' }}>
                  <SlidersHorizontal className="w-4.5 h-4.5" style={{ color: 'var(--sg-primary)' }} />
                  Ubah Preferensi Wisata
                </span>
                <ChevronRight className="w-4 h-4" style={{ color: 'var(--sg-ink-muted)' }} />
              </button>

              <button
                type="button"
                onClick={() => onToggleSetting('notificationsEnabled')}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left"
                style={{ borderColor: 'var(--sg-border)' }}
              >
                <span className="inline-flex items-center gap-3 text-[13.5px] font-semibold" style={{ color: 'var(--sg-ink)' }}>
                  <Bell className="w-4.5 h-4.5" style={{ color: 'var(--sg-primary)' }} />
                  Notifikasi Event & Promo
                </span>
                <span
                  className="w-11 h-6 rounded-full p-0.5 transition-colors flex items-center"
                  style={{
                    backgroundColor: profile.notificationsEnabled
                      ? 'var(--sg-primary)'
                      : 'var(--sg-border-strong)',
                    justifyContent: profile.notificationsEnabled ? 'flex-end' : 'flex-start',
                  }}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSetting('arCameraEnabled')}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left"
                style={{ borderColor: 'var(--sg-border)' }}
              >
                <span className="inline-flex items-center gap-3 text-[13.5px] font-semibold" style={{ color: 'var(--sg-ink)' }}>
                  <Camera className="w-4.5 h-4.5" style={{ color: 'var(--sg-primary)' }} />
                  Utamakan Kamera AR Asli
                </span>
                <span
                  className="w-11 h-6 rounded-full p-0.5 transition-colors flex items-center"
                  style={{
                    backgroundColor: profile.arCameraEnabled
                      ? 'var(--sg-primary)'
                      : 'var(--sg-border-strong)',
                    justifyContent: profile.arCameraEnabled ? 'flex-end' : 'flex-start',
                  }}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                </span>
              </button>
            </div>

            <div className="pt-1 space-y-2">
              <PWAInstallButton fullWidth variant="primary" />
              <button
                type="button"
                onClick={onResetDemo}
                className="w-full min-h-[44px] rounded-2xl border bg-white text-[13px] font-semibold inline-flex items-center justify-center gap-2"
                style={{ borderColor: 'var(--sg-border-strong)', color: 'var(--sg-ink-secondary)' }}
              >
                <RotateCcw className="w-4 h-4" />
                Reset Data Simulasi
              </button>
            </div>

            <p className="text-[11.5px] text-center pt-1 flex items-center justify-center gap-1.5" style={{ color: 'var(--sg-ink-muted)' }}>
              <Settings2 className="w-3.5 h-3.5" />
              SuroGuide Mobile Prototype · Siap UAT
            </p>
          </section>
        ) : null}

        {/* Logout Button */}
        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-[48px] rounded-2xl border text-[13.5px] font-bold flex items-center justify-center gap-2 mt-2"
          style={{
            backgroundColor: 'var(--sg-danger-soft)',
            borderColor: 'rgba(185,28,28,0.16)',
            color: 'var(--sg-danger)',
          }}
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>
    </div>
  );
};
