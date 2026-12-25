import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkCheck,
  CalendarDays,
  Compass,
  Pencil,
  Share2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { INTEREST_OPTIONS } from '../data/surabayaData';
import type { InterestCategory, ItineraryItem, SavedItinerary } from '../types';
import { formatRupiah, formatRupiahShort } from '../utils/format';

interface ItineraryScreenProps {
  itinerary: SavedItinerary;
  defaultInterests: InterestCategory[];
  defaultBudget: number;
  defaultDuration: number;
  onGenerate: (params: {
    startDate: string;
    durationDays: number;
    targetBudget: number;
    interests: InterestCategory[];
    transportMode: string;
  }) => void;
  onUpdateItinerary: (updated: SavedItinerary) => void;
  onSaveItinerary: (plan: SavedItinerary) => void;
  onShareItinerary: (plan: SavedItinerary) => void;
  onOpenDestinationById: (id: string) => void;
}

const TRANSPORT_MODES = ['Suroboyo Bus', 'Motor Sewa', 'Ojol / Taksi'];

export const ItineraryScreen: React.FC<ItineraryScreenProps> = ({
  itinerary,
  defaultInterests,
  defaultBudget,
  defaultDuration,
  onGenerate,
  onUpdateItinerary,
  onSaveItinerary,
  onShareItinerary,
  onOpenDestinationById,
}) => {
  const [viewMode, setViewMode] = useState<'result' | 'form' | 'loading'>('result');
  const [activeDayIdx, setActiveDayIdx] = useState(0);

  // Generator form state
  const [startDate, setStartDate] = useState(itinerary.startDate);
  const [durationDays, setDurationDays] = useState(defaultDuration || itinerary.durationDays);
  const [targetBudget, setTargetBudget] = useState(
    Math.max(defaultBudget * (defaultDuration || 1), itinerary.targetBudget)
  );
  const [selectedInterests, setSelectedInterests] = useState<InterestCategory[]>(
    defaultInterests.length > 0 ? defaultInterests : itinerary.interests
  );
  const [transportMode, setTransportMode] = useState(itinerary.transportMode || 'Suroboyo Bus');

  // Edit modal state
  const [editingItem, setEditingItem] = useState<ItineraryItem | null>(null);
  const [editTime, setEditTime] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editCost, setEditCost] = useState('');
  const [editNotes, setEditNotes] = useState('');

  useEffect(() => {
    if (activeDayIdx >= itinerary.days.length) {
      setActiveDayIdx(0);
    }
  }, [itinerary.days.length, activeDayIdx]);

  const currentDay = itinerary.days[activeDayIdx] || itinerary.days[0];
  const dayTotalCost = currentDay
    ? currentDay.items.reduce((sum, item) => sum + item.estimatedCost, 0)
    : 0;
  const dayTotalDist = currentDay
    ? currentDay.items.reduce((sum, item) => sum + item.distanceKm, 0)
    : 0;

  const toggleInterest = (id: InterestCategory) => {
    setSelectedInterests((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setViewMode('loading');
    window.setTimeout(() => {
      onGenerate({
        startDate,
        durationDays,
        targetBudget,
        interests: selectedInterests,
        transportMode,
      });
      setActiveDayIdx(0);
      setViewMode('result');
    }, 1700);
  };

  const handleMoveItem = (itemIdx: number, direction: -1 | 1) => {
    const targetIdx = itemIdx + direction;
    if (!currentDay || targetIdx < 0 || targetIdx >= currentDay.items.length) return;
    const nextItems = [...currentDay.items];
    const [moved] = nextItems.splice(itemIdx, 1);
    nextItems.splice(targetIdx, 0, moved);

    const nextDays = itinerary.days.map((d, idx) =>
      idx === activeDayIdx ? { ...d, items: nextItems } : d
    );
    onUpdateItinerary({ ...itinerary, days: nextDays });
  };

  const handleDeleteItem = (itemId: string) => {
    const nextDays = itinerary.days.map((d, idx) =>
      idx === activeDayIdx
        ? { ...d, items: d.items.filter((it) => it.id !== itemId) }
        : d
    );
    onUpdateItinerary({ ...itinerary, days: nextDays });
  };

  const openEditModal = (item: ItineraryItem) => {
    setEditingItem(item);
    setEditTime(item.time);
    setEditTitle(item.title);
    setEditCost(String(item.estimatedCost));
    setEditNotes(item.notes);
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const parsedCost = Math.max(0, Number(editCost) || 0);
    const nextDays = itinerary.days.map((d, idx) =>
      idx === activeDayIdx
        ? {
            ...d,
            items: d.items.map((it) =>
              it.id === editingItem.id
                ? {
                    ...it,
                    time: editTime.trim() || it.time,
                    title: editTitle.trim() || it.title,
                    estimatedCost: parsedCost,
                    notes: editNotes.trim(),
                  }
                : it
            ),
          }
        : d
    );
    onUpdateItinerary({ ...itinerary, days: nextDays });
    setEditingItem(null);
  };

  if (viewMode === 'loading') {
    return (
      <div className="h-full flex flex-col items-center justify-center px-8 text-center sg-screen-enter">
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center relative"
          style={{ backgroundColor: 'var(--sg-primary-soft)' }}
        >
          <div
            className="w-12 h-12 rounded-full border-[3.5px] border-t-transparent sg-spin"
            style={{
              borderColor: 'var(--sg-primary)',
              borderTopColor: 'transparent',
            }}
          />
          <Sparkles
            className="w-5 h-5 absolute"
            style={{ color: 'var(--sg-accent)' }}
          />
        </div>
        <h2
          className="font-display text-[19px] font-extrabold mt-6"
          style={{ color: 'var(--sg-ink)' }}
        >
          AI sedang menyusun perjalananmu...
        </h2>
        <p
          className="text-[13px] mt-2 leading-relaxed max-w-[260px]"
          style={{ color: 'var(--sg-ink-secondary)' }}
        >
          Menghitung rute terbaik di Surabaya, estimasi biaya {formatRupiahShort(targetBudget)}, dan moda {transportMode}.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col relative sg-screen-enter">
      {/* Header */}
      <header className="px-5 pt-4 pb-3 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-[20px] font-extrabold tracking-tight" style={{ color: 'var(--sg-ink)' }}>
              AI Smart Itinerary
            </h1>
            <p className="text-[12px]" style={{ color: 'var(--sg-ink-muted)' }}>
              Susun dan atur rencana perjalanan Surabaya
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div
          className="grid grid-cols-2 gap-1 p-1 rounded-2xl mt-3"
          style={{ backgroundColor: 'var(--sg-surface-muted)' }}
        >
          <button
            type="button"
            onClick={() => setViewMode('result')}
            className="min-h-[40px] rounded-xl text-[12.5px] font-semibold transition-all"
            style={{
              backgroundColor: viewMode === 'result' ? '#FFFFFF' : 'transparent',
              color: viewMode === 'result' ? 'var(--sg-primary)' : 'var(--sg-ink-muted)',
              boxShadow: viewMode === 'result' ? 'var(--sg-shadow-card)' : 'none',
            }}
          >
            Jadwal Aktif
          </button>
          <button
            type="button"
            onClick={() => setViewMode('form')}
            className="min-h-[40px] rounded-xl text-[12.5px] font-semibold transition-all inline-flex items-center justify-center gap-1.5"
            style={{
              backgroundColor: viewMode === 'form' ? '#FFFFFF' : 'transparent',
              color: viewMode === 'form' ? 'var(--sg-primary)' : 'var(--sg-ink-muted)',
              boxShadow: viewMode === 'form' ? 'var(--sg-shadow-card)' : 'none',
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Buat Baru (AI)
          </button>
        </div>
      </header>

      {viewMode === 'form' ? (
        <form onSubmit={handleSubmitForm} className="flex-1 sg-scroll px-5 pb-6 space-y-4">
          <div className="rounded-3xl p-4 bg-white border space-y-4" style={{ borderColor: 'var(--sg-border)' }}>
            <div>
              <label htmlFor="it-date" className="block text-[12.5px] font-semibold mb-1.5" style={{ color: 'var(--sg-ink-secondary)' }}>
                Tanggal mulai
              </label>
              <input
                id="it-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[46px] px-3.5 rounded-2xl border bg-white text-[13.5px] tabular-nums"
                style={{ borderColor: 'var(--sg-border-strong)' }}
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold mb-1.5" style={{ color: 'var(--sg-ink-secondary)' }}>
                Durasi perjalanan
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDurationDays(d)}
                    className="min-h-[42px] rounded-xl text-[12.5px] font-bold tabular-nums"
                    style={{
                      backgroundColor: durationDays === d ? 'var(--sg-primary)' : 'var(--sg-surface-muted)',
                      color: durationDays === d ? '#FFFFFF' : 'var(--sg-ink-secondary)',
                    }}
                  >
                    {d} hari
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <label htmlFor="it-budget" className="text-[12.5px] font-semibold" style={{ color: 'var(--sg-ink-secondary)' }}>
                  Total budget
                </label>
                <span className="font-display text-[14px] font-extrabold tabular-nums" style={{ color: 'var(--sg-primary)' }}>
                  {formatRupiah(targetBudget)}
                </span>
              </div>
              <input
                id="it-budget"
                type="range"
                min={150000}
                max={2000000}
                step={50000}
                value={targetBudget}
                onChange={(e) => setTargetBudget(Number(e.target.value))}
                className="w-full accent-[#0F4C5C]"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold mb-1.5" style={{ color: 'var(--sg-ink-secondary)' }}>
                Minat wisata
              </label>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((opt) => {
                  const active = selectedInterests.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleInterest(opt.id)}
                      className="min-h-[38px] px-3.5 rounded-xl text-[12.5px] font-semibold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--sg-primary)' : 'var(--sg-surface-muted)',
                        color: active ? '#FFFFFF' : 'var(--sg-ink-secondary)',
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold mb-1.5" style={{ color: 'var(--sg-ink-secondary)' }}>
                Moda transportasi utama
              </label>
              <div className="grid grid-cols-3 gap-2">
                {TRANSPORT_MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setTransportMode(m)}
                    className="min-h-[42px] px-2 rounded-xl text-[11.5px] font-semibold leading-tight"
                    style={{
                      backgroundColor: transportMode === m ? 'var(--sg-primary)' : 'var(--sg-surface-muted)',
                      color: transportMode === m ? '#FFFFFF' : 'var(--sg-ink-secondary)',
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[50px] rounded-2xl text-[14px] font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--sg-primary)',
              color: '#FFFFFF',
            }}
          >
            <Sparkles className="w-4 h-4" />
            Buat Itinerary dengan AI
          </button>
        </form>
      ) : (
        <div className="flex-1 sg-scroll px-5 pb-6 space-y-4">
          {/* Plan Summary Card */}
          <div
            className="rounded-3xl p-4 bg-white border"
            style={{ borderColor: 'var(--sg-border)', boxShadow: 'var(--sg-shadow-card)' }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-[16px] font-extrabold truncate" style={{ color: 'var(--sg-ink)' }}>
                  {itinerary.title}
                </h2>
                <p className="text-[12px] mt-0.5 flex items-center gap-1.5" style={{ color: 'var(--sg-ink-muted)' }}>
                  <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {itinerary.durationDays} hari · {itinerary.transportMode}
                  </span>
                </p>
              </div>
              <span className="font-display text-[13px] font-extrabold tabular-nums shrink-0" style={{ color: 'var(--sg-primary)' }}>
                {formatRupiahShort(itinerary.targetBudget)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3">
              <button
                type="button"
                onClick={() => onSaveItinerary(itinerary)}
                className="min-h-[42px] rounded-xl text-[12.5px] font-bold flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: 'var(--sg-primary)',
                  color: '#FFFFFF',
                }}
              >
                <BookmarkCheck className="w-4 h-4" />
                Simpan
              </button>
              <button
                type="button"
                onClick={() => onShareItinerary(itinerary)}
                className="min-h-[42px] rounded-xl border text-[12.5px] font-bold flex items-center justify-center gap-1.5"
                style={{
                  borderColor: 'var(--sg-border-strong)',
                  color: 'var(--sg-ink)',
                }}
              >
                <Share2 className="w-4 h-4" />
                Bagikan
              </button>
            </div>
          </div>

          {/* Day Tabs */}
          <div className="flex gap-2 sg-scroll-x -mx-5 px-5">
            {itinerary.days.map((day, idx) => {
              const active = idx === activeDayIdx;
              return (
                <button
                  key={day.dayNumber}
                  type="button"
                  onClick={() => setActiveDayIdx(idx)}
                  className="min-h-[44px] px-4 rounded-2xl shrink-0 text-left transition-colors border"
                  style={{
                    backgroundColor: active ? 'var(--sg-primary)' : '#FFFFFF',
                    borderColor: active ? 'var(--sg-primary)' : 'var(--sg-border)',
                    color: active ? '#FFFFFF' : 'var(--sg-ink)',
                  }}
                >
                  <p className="text-[12px] font-bold leading-none">
                    Hari {day.dayNumber}
                  </p>
                  <p className={`text-[10.5px] mt-1 leading-none ${active ? 'text-white/80' : 'text-slate-500'}`}>
                    {day.dateLabel}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Day Theme & Totals */}
          {currentDay ? (
            <>
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-bold truncate pr-2" style={{ color: 'var(--sg-ink)' }}>
                  {currentDay.theme}
                </span>
                <span className="tabular-nums shrink-0 font-semibold" style={{ color: 'var(--sg-ink-muted)' }}>
                  {formatRupiahShort(dayTotalCost)} · {dayTotalDist.toFixed(1)} km
                </span>
              </div>

              {currentDay.items.length === 0 ? (
                <div className="rounded-2xl p-6 bg-white border text-center" style={{ borderColor: 'var(--sg-border)' }}>
                  <Compass className="w-7 h-7 mx-auto mb-2" style={{ color: 'var(--sg-ink-muted)' }} />
                  <p className="text-[13.5px] font-bold" style={{ color: 'var(--sg-ink)' }}>
                    Belum ada jadwal di hari ini
                  </p>
                  <button
                    type="button"
                    onClick={() => setViewMode('form')}
                    className="mt-3 min-h-[40px] px-4 rounded-xl text-[12.5px] font-bold"
                    style={{
                      backgroundColor: 'var(--sg-primary-soft)',
                      color: 'var(--sg-primary)',
                    }}
                  >
                    Susun Ulang dengan AI
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {currentDay.items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="rounded-2xl p-3.5 bg-white border flex gap-3"
                      style={{ borderColor: 'var(--sg-border)' }}
                    >
                      <div className="flex flex-col items-center shrink-0 w-12 pt-0.5">
                        <span className="font-display text-[13px] font-extrabold tabular-nums" style={{ color: 'var(--sg-primary)' }}>
                          {item.time}
                        </span>
                        <span className="w-px flex-1 mt-1.5" style={{ backgroundColor: 'var(--sg-border-strong)' }} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => item.destinationId && onOpenDestinationById(item.destinationId)}
                          className="text-left w-full"
                          disabled={!item.destinationId}
                        >
                          <h3 className="font-display text-[14px] font-bold truncate" style={{ color: 'var(--sg-ink)' }}>
                            {item.title}
                          </h3>
                          <p className="text-[11.5px] mt-0.5 tabular-nums" style={{ color: 'var(--sg-ink-muted)' }}>
                            {item.area} · {formatRupiah(item.estimatedCost)} · {item.distanceKm} km
                          </p>
                        </button>
                        {item.notes ? (
                          <p className="text-[12px] mt-1.5 leading-snug" style={{ color: 'var(--sg-ink-secondary)' }}>
                            {item.notes}
                          </p>
                        ) : null}

                        {/* Item Actions */}
                        <div className="mt-2.5 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleMoveItem(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Geser naik"
                            className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-30"
                            style={{ backgroundColor: 'var(--sg-surface-muted)' }}
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveItem(idx, 1)}
                            disabled={idx === currentDay.items.length - 1}
                            aria-label="Geser turun"
                            className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-30"
                            style={{ backgroundColor: 'var(--sg-surface-muted)' }}
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            aria-label="Edit item"
                            className="w-8 h-8 rounded-lg flex items-center justify-center ml-auto"
                            style={{ backgroundColor: 'var(--sg-primary-soft)', color: 'var(--sg-primary)' }}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item.id)}
                            aria-label="Hapus item"
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: 'var(--sg-danger-soft)', color: 'var(--sg-danger)' }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : null}
        </div>
      )}

      {/* Edit Item Sheet */}
      {editingItem ? (
        <div
          className="absolute inset-0 z-50 flex items-end bg-black/45 backdrop-blur-[1px]"
          onClick={() => setEditingItem(null)}
        >
          <form
            onSubmit={saveEdit}
            className="sg-sheet-enter w-full rounded-t-[28px] bg-white p-5 pb-6 pb-safe shadow-2xl space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[16px] font-extrabold" style={{ color: 'var(--sg-ink)' }}>
                Edit Jadwal
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                aria-label="Tutup edit"
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--sg-surface-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--sg-ink-secondary)' }}>
                  Jam
                </label>
                <input
                  type="time"
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  className="w-full min-h-[44px] px-2.5 rounded-xl border text-[13px] tabular-nums"
                  style={{ borderColor: 'var(--sg-border-strong)' }}
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--sg-ink-secondary)' }}>
                  Estimasi biaya (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={editCost}
                  onChange={(e) => setEditCost(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border text-[13px] tabular-nums"
                  style={{ borderColor: 'var(--sg-border-strong)' }}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--sg-ink-secondary)' }}>
                Nama aktivitas / tempat
              </label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border text-[13px]"
                style={{ borderColor: 'var(--sg-border-strong)' }}
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--sg-ink-secondary)' }}>
                Catatan
              </label>
              <textarea
                rows={2}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full p-3 rounded-xl border text-[13px] resize-none"
                style={{ borderColor: 'var(--sg-border-strong)' }}
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl text-[14px] font-bold"
              style={{ backgroundColor: 'var(--sg-primary)', color: '#FFFFFF' }}
            >
              Simpan Perubahan
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
};
