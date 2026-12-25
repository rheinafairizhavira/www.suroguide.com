import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Compass,
  Landmark,
  ShoppingBag,
  Trees,
  Utensils,
} from 'lucide-react';
import { INTEREST_OPTIONS } from '../data/surabayaData';
import type { InterestCategory } from '../types';
import { formatRupiah } from '../utils/format';

interface PersonalizeScreenProps {
  initialInterests: InterestCategory[];
  initialBudget: number;
  initialDuration: number;
  onBack: () => void;
  onSave: (prefs: {
    interests: InterestCategory[];
    dailyBudget: number;
    visitDuration: number;
  }) => void;
}

const BUDGET_PRESETS = [150000, 250000, 400000, 600000];
const DURATION_OPTIONS = [1, 2, 3, 4];

function getInterestIcon(id: InterestCategory) {
  switch (id) {
    case 'sejarah':
      return Landmark;
    case 'kuliner':
      return Utensils;
    case 'alam':
      return Trees;
    case 'belanja':
      return ShoppingBag;
    case 'budaya':
      return Compass;
  }
}

export const PersonalizeScreen: React.FC<PersonalizeScreenProps> = ({
  initialInterests,
  initialBudget,
  initialDuration,
  onBack,
  onSave,
}) => {
  const [interests, setInterests] = useState<InterestCategory[]>(
    initialInterests.length > 0 ? initialInterests : ['sejarah', 'kuliner']
  );
  const [dailyBudget, setDailyBudget] = useState(initialBudget || 250000);
  const [visitDuration, setVisitDuration] = useState(initialDuration || 2);

  const toggleInterest = (id: InterestCategory) => {
    setInterests((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  return (
    <div className="h-full flex flex-col sg-screen-enter">
      {/* Header */}
      <div className="px-5 pt-4 pb-3 flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="w-11 h-11 rounded-2xl flex items-center justify-center border bg-white shrink-0"
          style={{ borderColor: 'var(--sg-border)' }}
        >
          <ArrowLeft className="w-5 h-5" style={{ color: 'var(--sg-ink)' }} />
        </button>
        <div className="min-w-0">
          <h1
            className="font-display text-[17px] font-extrabold truncate"
            style={{ color: 'var(--sg-ink)' }}
          >
            Personalisasi Wisata
          </h1>
          <p className="text-[12px]" style={{ color: 'var(--sg-ink-muted)' }}>
            Biar rekomendasi makin cocok dengan gayamu
          </p>
        </div>
      </div>

      {/* Scroll Body */}
      <div className="flex-1 sg-scroll px-5 pb-6 space-y-6">
        {/* Step 1: Interests */}
        <section>
          <h2
            className="font-display text-[15px] font-bold"
            style={{ color: 'var(--sg-ink)' }}
          >
            1. Minat utama kamu di Surabaya
          </h2>
          <p className="text-[12.5px] mt-0.5 mb-3" style={{ color: 'var(--sg-ink-muted)' }}>
            Pilih minimal satu kategori
          </p>

          <div className="space-y-2">
            {INTEREST_OPTIONS.map((opt) => {
              const Icon = getInterestIcon(opt.id);
              const selected = interests.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleInterest(opt.id)}
                  className="w-full min-h-[58px] px-3.5 py-2.5 rounded-2xl border flex items-center gap-3 text-left transition-all"
                  style={{
                    backgroundColor: selected
                      ? 'var(--sg-primary-soft)'
                      : 'var(--sg-surface)',
                    borderColor: selected
                      ? 'var(--sg-primary)'
                      : 'var(--sg-border)',
                  }}
                >
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: selected
                        ? 'var(--sg-primary)'
                        : 'var(--sg-surface-muted)',
                      color: selected ? '#FFFFFF' : 'var(--sg-ink-secondary)',
                    }}
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-[13.5px] font-bold leading-snug"
                      style={{ color: 'var(--sg-ink)' }}
                    >
                      {opt.label}
                    </p>
                    <p
                      className="text-[12px] leading-snug truncate"
                      style={{ color: 'var(--sg-ink-muted)' }}
                    >
                      {opt.desc}
                    </p>
                  </div>
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: selected
                        ? 'var(--sg-primary)'
                        : 'var(--sg-surface-muted)',
                      color: selected ? '#FFFFFF' : 'transparent',
                    }}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Daily Budget */}
        <section
          className="rounded-2xl p-4 border"
          style={{
            backgroundColor: 'var(--sg-surface)',
            borderColor: 'var(--sg-border)',
          }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2
              className="font-display text-[15px] font-bold"
              style={{ color: 'var(--sg-ink)' }}
            >
              2. Budget harian
            </h2>
            <span
              className="font-display text-[16px] font-extrabold tabular-nums"
              style={{ color: 'var(--sg-primary)' }}
            >
              {formatRupiah(dailyBudget)}
            </span>
          </div>

          <input
            type="range"
            min={100000}
            max={1000000}
            step={50000}
            value={dailyBudget}
            onChange={(e) => setDailyBudget(Number(e.target.value))}
            aria-label="Budget harian"
            className="w-full mt-4 accent-[#0F4C5C]"
          />

          <div className="grid grid-cols-4 gap-2 mt-3">
            {BUDGET_PRESETS.map((val) => {
              const active = dailyBudget === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => setDailyBudget(val)}
                  className="min-h-[38px] rounded-xl text-[11.5px] font-semibold tabular-nums transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'var(--sg-primary)'
                      : 'var(--sg-surface-muted)',
                    color: active ? '#FFFFFF' : 'var(--sg-ink-secondary)',
                  }}
                >
                  {val / 1000} rb
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 3: Visit Duration */}
        <section>
          <h2
            className="font-display text-[15px] font-bold mb-2.5"
            style={{ color: 'var(--sg-ink)' }}
          >
            3. Lama kunjungan
          </h2>
          <div className="grid grid-cols-4 gap-2">
            {DURATION_OPTIONS.map((days) => {
              const active = visitDuration === days;
              return (
                <button
                  key={days}
                  type="button"
                  onClick={() => setVisitDuration(days)}
                  className="min-h-[54px] rounded-2xl border flex flex-col items-center justify-center transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'var(--sg-primary)'
                      : 'var(--sg-surface)',
                    borderColor: active
                      ? 'var(--sg-primary)'
                      : 'var(--sg-border)',
                    color: active ? '#FFFFFF' : 'var(--sg-ink)',
                  }}
                >
                  <span className="font-display text-[16px] font-extrabold tabular-nums leading-none">
                    {days}
                  </span>
                  <span className="text-[11px] mt-1 opacity-85">hari</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Sticky CTA */}
      <div
        className="shrink-0 px-5 pt-3 pb-4 pb-safe border-t bg-white"
        style={{ borderColor: 'var(--sg-border)' }}
      >
        <button
          type="button"
          onClick={() =>
            onSave({
              interests,
              dailyBudget,
              visitDuration,
            })
          }
          className="w-full min-h-[50px] rounded-2xl text-[14.5px] font-bold transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--sg-primary)',
            color: 'var(--sg-primary-ink)',
          }}
        >
          Simpan & Masuk Beranda
        </button>
      </div>
    </div>
  );
};
