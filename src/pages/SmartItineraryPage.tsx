import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Baby,
  BedDouble,
  Building2,
  Bus,
  Car,
  Check,
  Compass,
  Edit3,
  Fish,
  Flame,
  Gem,
  Home,
  Leaf,
  MapPin,
  MoreHorizontal,
  Palette,
  PartyPopper,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  User,
  Users,
  UsersRound,
  Utensils,
  X,
} from 'lucide-react';
import { SGLoadingOverlay } from '../components/sg/SGLoadingOverlay';
import {
  SG_IMAGES,
  TRAVEL_PLACES,
  type TimelineStop,
} from '../data/figmaData';
import { formatRupiah } from '../utils/format';

interface SmartItineraryPageProps {
  timeline: TimelineStop[];
  onUpdateTimeline: (next: TimelineStop[]) => void;
  onSaveAndHome: () => void;
  onOpenMaps: () => void;
  onBackHome: () => void;
  onToast: (title: string, desc?: string) => void;
}

const WEEK_DAYS = [
  { day: 'Sen', date: 14 },
  { day: 'Sel', date: 15 },
  { day: 'Rab', date: 16 },
  { day: 'Kam', date: 17 },
  { day: 'Jum', date: 18 },
  { day: 'Sab', date: 19 },
  { day: 'Min', date: 20 },
];

const INTEREST_OPTIONS = [
  { id: 'Destinasi', icon: Compass },
  { id: 'Belanja', icon: ShoppingBag },
  { id: 'Event', icon: PartyPopper },
  { id: 'Kesenian', icon: Palette },
  { id: 'Hidden Gems', icon: Gem },
  { id: 'Ramah Anak', icon: Baby },
  { id: 'Bersantai', icon: Leaf },
];

const STAY_OPTIONS = [
  { id: 'Hotel', icon: Building2 },
  { id: 'Homestay', icon: Home },
  { id: 'Lainnya', icon: MoreHorizontal },
];

const TRANSPORT_OPTIONS = [
  { id: 'Suroboyo Bus', type: 'bus' as const },
  { id: 'Wira Wiri', type: 'feeder' as const },
  { id: 'Lainnya', type: 'other' as const },
];

const TRAVEL_STYLES = [
  { id: 'Sendiri', label: 'Sendiri', icon: User, bg: '#E8F4E5', color: '#1F6D1C' },
  { id: 'Pasangan', label: 'Pasangan', icon: Users, bg: '#FEF3C7', color: '#B45309' },
  { id: 'Group', label: 'Group', icon: UsersRound, bg: '#E0F2FE', color: '#0369A1' },
  { id: 'Keluarga', label: 'Keluarga', icon: Home, bg: '#FCE7F3', color: '#BE185D' },
];

const CULINARY_OPTIONS = [
  { id: 'Kaki Lima', icon: Utensils },
  { id: 'Seafood', icon: Fish },
  { id: 'Khas Surabaya', icon: Sparkles },
  { id: 'Halal', icon: ShieldCheck },
  { id: 'Pedas', icon: Flame },
  { id: 'Vegan', icon: Leaf },
];

export const SmartItineraryPage: React.FC<SmartItineraryPageProps> = ({
  timeline,
  onUpdateTimeline,
  onSaveAndHome,
  onOpenMaps,
  onBackHome,
  onToast,
}) => {
  const [step, setStep] = useState<'form' | 'loading' | 'result'>('form');
  const [selectedDates, setSelectedDates] = useState<number[]>([14, 15]);
  const [amount, setAmount] = useState<number>(500000);
  const [editingAmount, setEditingAmount] = useState(false);
  const [amountDraft, setAmountDraft] = useState('500000');

  const [interests, setInterests] = useState<string[]>(['Destinasi', 'Kesenian']);
  const [stay, setStay] = useState<string>('Hotel');
  const [transport, setTransport] = useState<string>('Suroboyo Bus');
  const [travelStyle, setTravelStyle] = useState<string>('Sendiri');
  const [culinary, setCulinary] = useState<string[]>(['Khas Surabaya', 'Halal']);

  // Edit stop modal inside Result screen
  const [editingStopId, setEditingStopId] = useState<string | null>(null);
  const [stopDraftTitle, setStopDraftTitle] = useState('');
  const [stopDraftTime, setStopDraftTime] = useState('');
  const [stopDraftCost, setStopDraftCost] = useState('0');
  const [stopDraftNotes, setStopDraftNotes] = useState('');
  const [showAddStop, setShowAddStop] = useState(false);

  useEffect(() => {
    if (step !== 'loading') return;
    const timer = window.setTimeout(() => {
      setStep('result');
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [step]);

  const toggleDate = (date: number) => {
    setSelectedDates((prev) => {
      if (prev.includes(date)) {
        return prev.length > 1 ? prev.filter((d) => d !== date) : prev;
      }
      return [...prev, date].sort((a, b) => a - b);
    });
  };

  const toggleMulti = (
    current: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const handleGenerate = () => {
    if (selectedDates.length === 0) {
      onToast('Pilih minimal 1 tanggal kunjungan');
      return;
    }
    setStep('loading');
  };

  const moveStop = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= timeline.length) return;
    const next = [...timeline];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onUpdateTimeline(next);
  };

  const removeStop = (id: string) => {
    if (timeline.length <= 1) {
      onToast('Minimal sisakan 1 destinasi di itinerary');
      return;
    }
    onUpdateTimeline(timeline.filter((s) => s.id !== id));
    onToast('Destinasi dihapus dari itinerary');
  };

  const openEditStop = (stop: TimelineStop) => {
    setEditingStopId(stop.id);
    setStopDraftTitle(stop.title);
    setStopDraftTime(stop.timeRange);
    setStopDraftCost(String(stop.cost));
    setStopDraftNotes(stop.notes);
  };

  const saveEditStop = () => {
    if (!editingStopId || !stopDraftTitle.trim()) return;
    const parsedCost = Math.max(0, Number.parseInt(stopDraftCost.replace(/\D/g, ''), 10) || 0);
    onUpdateTimeline(
      timeline.map((s) =>
        s.id === editingStopId
          ? {
              ...s,
              title: stopDraftTitle.trim(),
              timeRange: stopDraftTime.trim() || s.timeRange,
              cost: parsedCost,
              costLabel: parsedCost === 0 ? 'Rp. 0' : formatRupiah(parsedCost).replace('Rp ', 'Rp. '),
              notes: stopDraftNotes.trim(),
            }
          : s
      )
    );
    setEditingStopId(null);
    onToast('Jadwal itinerary diperbarui');
  };

  const addStopFromPlace = (placeId: string) => {
    const place = TRAVEL_PLACES.find((p) => p.id === placeId);
    if (!place) return;
    const newStop: TimelineStop = {
      id: `tl-${Date.now()}`,
      title: place.name,
      cost: place.price,
      costLabel: place.price === 0 ? 'Rp. 0' : formatRupiah(place.price).replace('Rp ', 'Rp. '),
      timeRange: '15.00 - 16.30 WIB',
      category: place.category,
      image: place.image,
      palette: place.palette,
      notes: place.description.slice(0, 72) + '...',
    };
    onUpdateTimeline([...timeline, newStop]);
    setShowAddStop(false);
    onToast(`${place.name} ditambahkan`, 'Rute itinerary diperbarui');
  };

  const totalCost = timeline.reduce((acc, s) => acc + s.cost, 0);
  const sliderPercent = ((amount - 100000) / (900000 - 100000)) * 100;

  return (
    <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 md:px-8 pb-12 sg-fade-up">
      {step === 'loading' ? (
        <SGLoadingOverlay label="AI sedang menyusun perjalananmu..." />
      ) : null}

      {/* Back toolbar matching Figma */}
      <div className="flex items-center justify-between gap-3 pt-1 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => (step === 'result' ? setStep('form') : onBackHome())}
            aria-label="Kembali"
            className="w-10 h-10 rounded-xl bg-white shadow-md flex items-center justify-center text-[#1F8A1C] hover:scale-105 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={2.6} />
          </button>
          <div>
            <h1 className="font-display text-[20px] md:text-[24px] font-extrabold text-white drop-shadow-sm leading-tight">
              {step === 'result' ? 'Hasil AI Smart Itinerary' : 'Smart Itinerary'}
            </h1>
            <p className="text-[12.5px] text-white/90">
              {step === 'result'
                ? `${selectedDates.length} hari · ${travelStyle} · ${transport} · Estimasi ${formatRupiah(totalCost)}`
                : 'Atur tanggal, anggaran, dan gaya liburanmu di Surabaya'}
            </p>
          </div>
        </div>

        {step === 'form' ? (
          <button
            type="button"
            onClick={() => setStep('result')}
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-white/90 hover:bg-white text-[#155C14] text-[12.5px] font-bold shadow-sm"
          >
            <span>Lihat Jadwal Aktif ({timeline.length})</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowAddStop(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white text-[#155C14] text-[12.5px] font-bold shadow-sm hover:bg-[#EBF9E8]"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Stop</span>
          </button>
        )}
      </div>

      {/* ---------------- FORM VIEW (Figma Screenshot 6) ---------------- */}
      {step !== 'result' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* LEFT COLUMN: Date + Amount + Travel Style */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {/* Date & Amount Card */}
              <div className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(15,48,18,0.12)] space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12]">
                      Date
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        onToast(
                          'Tanggal tersimpan',
                          `${selectedDates.length} hari dipilih (${selectedDates.join(', ')} Des)`
                        )
                      }
                      className="px-3.5 py-1 rounded-lg bg-[#E5E7E6] hover:bg-[#D5DFD5] text-[#0F1F12] text-[12px] font-bold transition-colors"
                    >
                      Save
                    </button>
                  </div>

                  <div className="grid grid-cols-7 gap-1.5">
                    {WEEK_DAYS.map(({ day, date }) => {
                      const active = selectedDates.includes(date);
                      return (
                        <button
                          key={date}
                          type="button"
                          onClick={() => toggleDate(date)}
                          className="flex flex-col items-center gap-1.5"
                        >
                          <span className="text-[11px] font-bold text-[#344A37]">
                            {day}
                          </span>
                          <span
                            className={`w-full aspect-[4/5] max-w-[46px] rounded-2xl flex flex-col items-center justify-center font-display text-[14px] font-extrabold transition-all ${
                              active
                                ? 'bg-[#76D418] text-[#0F1F12] shadow-sm scale-[1.03]'
                                : 'bg-[#D8DADA] text-[#222B23] hover:bg-[#C6D4C5]'
                            }`}
                          >
                            {date}
                            {active ? (
                              <span className="w-2.5 h-0.5 rounded-full bg-[#155C14] mt-0.5" />
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Amount */}
                <div>
                  <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12] mb-2.5">
                    Amount
                  </h2>
                  <div className="flex items-center gap-2 rounded-2xl border border-black/15 px-3.5 h-12 bg-white">
                    {editingAmount ? (
                      <input
                        type="number"
                        min={100000}
                        max={2000000}
                        step={50000}
                        autoFocus
                        value={amountDraft}
                        onChange={(e) => setAmountDraft(e.target.value)}
                        onBlur={() => {
                          const parsed = Number.parseInt(amountDraft, 10);
                          if (!Number.isNaN(parsed)) {
                            setAmount(Math.min(900000, Math.max(100000, parsed)));
                          }
                          setEditingAmount(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const parsed = Number.parseInt(amountDraft, 10);
                            if (!Number.isNaN(parsed)) {
                              setAmount(Math.min(900000, Math.max(100000, parsed)));
                            }
                            setEditingAmount(false);
                          }
                        }}
                        className="flex-1 bg-transparent font-display text-[16px] font-bold text-[#0F1F12] outline-none tabular-nums"
                      />
                    ) : (
                      <span className="flex-1 font-display text-[16px] font-extrabold text-[#0F1F12] tabular-nums">
                        {formatRupiah(amount)}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label="Ubah nominal anggaran"
                      onClick={() => {
                        setAmountDraft(String(amount));
                        setEditingAmount(true);
                      }}
                      className="w-8 h-8 rounded-lg bg-[#1F8A1C] text-white flex items-center justify-center hover:brightness-110 shrink-0"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Range Slider with floating green pill */}
                  <div className="pt-8 pb-1 relative">
                    <div
                      className="absolute top-1.5 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#1F8A1C] text-white text-[10.5px] font-bold whitespace-nowrap shadow-sm tabular-nums pointer-events-none"
                      style={{ left: `clamp(38px, ${sliderPercent}%, calc(100% - 38px))` }}
                    >
                      {formatRupiah(amount)}
                    </div>
                    <input
                      type="range"
                      min={100000}
                      max={900000}
                      step={50000}
                      value={amount}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      aria-label="Geser anggaran perjalanan"
                      className="w-full h-2.5 rounded-full appearance-none cursor-pointer accent-[#1F8A1C]"
                      style={{
                        background: `linear-gradient(to right, #76D418 0%, #76D418 ${sliderPercent}%, #D8DADA ${sliderPercent}%, #D8DADA 100%)`,
                      }}
                    />
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#607563] mt-1.5 tabular-nums">
                      <span>Rp.100.000</span>
                      <span>Rp.900.000</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Travel Style Card */}
              <div className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(15,48,18,0.12)]">
                <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12] mb-3">
                  Travel Style
                </h2>
                <div className="grid grid-cols-4 gap-2.5">
                  {TRAVEL_STYLES.map((item) => {
                    const Icon = item.icon;
                    const active = travelStyle === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTravelStyle(item.id)}
                        className="flex flex-col items-center gap-1.5 group"
                      >
                        <div
                          className={`w-full aspect-square rounded-2xl flex items-center justify-center transition-all border-2 ${
                            active
                              ? 'border-[#1F8A1C] shadow-sm scale-[1.03]'
                              : 'border-transparent hover:border-[#1F8A1C]/35'
                          }`}
                          style={{ backgroundColor: item.bg }}
                        >
                          <div
                            className="w-11 h-11 rounded-full bg-white/85 flex items-center justify-center shadow-xs"
                            style={{ color: item.color }}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                        </div>
                        <span
                          className={`text-[11.5px] font-bold ${
                            active ? 'text-[#1F8A1C]' : 'text-[#0F1F12]'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Minat + Penginapan + Transportasi + Kuliner */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {/* Sesuaikan Minat */}
              <div className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(15,48,18,0.12)]">
                <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12] mb-3">
                  Sesuaikan Minat
                </h2>
                <div className="flex gap-2.5 sg-scroll-x pb-1">
                  {INTEREST_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = interests.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleMulti(interests, setInterests, opt.id)}
                        className="flex flex-col items-center gap-1.5 shrink-0 w-[76px]"
                      >
                        <div
                          className={`w-[68px] h-[68px] rounded-2xl flex items-center justify-center transition-all border-2 ${
                            active
                              ? 'bg-[#E2F6DF] border-[#1F8A1C] text-[#155C14] shadow-sm'
                              : 'bg-[#CFD1D0] border-transparent text-white hover:bg-[#BFC6BF]'
                          }`}
                        >
                          <Icon className="w-7 h-7" strokeWidth={1.9} />
                        </div>
                        <span className="text-[11px] font-bold text-[#0F1F12] text-center leading-tight">
                          {opt.id}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Penginapan & Transportasi row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(15,48,18,0.12)]">
                  <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12] mb-3">
                    Penginapan
                  </h2>
                  <div className="grid grid-cols-3 gap-2.5">
                    {STAY_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const active = stay === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setStay(opt.id)}
                          className="flex flex-col items-center gap-1.5"
                        >
                          <div
                            className={`w-full aspect-square rounded-2xl flex items-center justify-center border-2 transition-all ${
                              active
                                ? 'bg-[#E2F6DF] border-[#1F8A1C] text-[#155C14]'
                                : 'bg-[#CFD1D0] border-transparent text-white hover:bg-[#BFC6BF]'
                            }`}
                          >
                            <Icon className="w-7 h-7" />
                          </div>
                          <span className="text-[11.5px] font-bold text-[#0F1F12]">
                            {opt.id}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(15,48,18,0.12)]">
                  <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12] mb-3">
                    Transportasi
                  </h2>
                  <div className="grid grid-cols-3 gap-2.5">
                    {TRANSPORT_OPTIONS.map((opt) => {
                      const active = transport === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setTransport(opt.id)}
                          className="flex flex-col items-center gap-1.5"
                        >
                          <div
                            className={`w-full aspect-square rounded-2xl flex items-center justify-center overflow-hidden border-2 transition-all ${
                              active
                                ? 'border-[#1F8A1C] shadow-sm'
                                : 'border-transparent hover:border-[#1F8A1C]/40'
                            } ${opt.type === 'bus' ? 'bg-[#196C15]' : opt.type === 'feeder' ? 'bg-[#EBF4FA]' : 'bg-[#CFD1D0]'}`}
                          >
                            {opt.type === 'bus' ? (
                              <img
                                src={SG_IMAGES.suroboyoBus}
                                alt="Suroboyo Bus"
                                className="w-full h-full object-cover"
                              />
                            ) : opt.type === 'feeder' ? (
                              <div className="flex flex-col items-center text-[#0369A1]">
                                <Car className="w-7 h-7" />
                                <span className="text-[9px] font-extrabold tracking-tight mt-0.5">
                                  FEEDER
                                </span>
                              </div>
                            ) : (
                              <Bus className="w-7 h-7 text-white" />
                            )}
                          </div>
                          <span className="text-[11px] font-bold text-[#0F1F12] text-center leading-tight">
                            {opt.id}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Kuliner */}
              <div className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(15,48,18,0.12)]">
                <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12] mb-3">
                  Kuliner
                </h2>
                <div className="flex gap-2.5 sg-scroll-x pb-1">
                  {CULINARY_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = culinary.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleMulti(culinary, setCulinary, opt.id)}
                        className="flex flex-col items-center gap-1.5 shrink-0 w-[82px]"
                      >
                        <div
                          className={`w-[68px] h-[68px] rounded-2xl flex items-center justify-center border-2 transition-all ${
                            active
                              ? 'bg-[#E2F6DF] border-[#1F8A1C] text-[#155C14] shadow-sm'
                              : 'bg-[#CFD1D0] border-transparent text-white hover:bg-[#BFC6BF]'
                          }`}
                        >
                          <Icon className="w-7 h-7" />
                        </div>
                        <span className="text-[11px] font-bold text-[#0F1F12] text-center leading-tight">
                          {opt.id}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Full-width green CTA matching Figma */}
          <button
            type="button"
            onClick={handleGenerate}
            className="w-full h-14 rounded-2xl bg-[#1F8A1C] hover:bg-[#176D15] active:scale-[0.99] text-white font-display text-[18px] font-extrabold shadow-[0_10px_28px_rgba(15,72,18,0.3)] border border-white/60 transition-all"
          >
            Generate Itinerary
          </button>
        </div>
      ) : (
        /* ---------------- RESULT VIEW (Figma Screenshot 8) ---------------- */
        <div className="relative pt-2">
          {/* Suroboyo Bus Hero overlapping top of white sheet */}
          <div className="flex justify-center relative z-10 -mb-10 sm:-mb-12 px-2">
            <div className="relative w-full max-w-[520px] aspect-[16/7] rounded-3xl overflow-hidden shadow-2xl border-4 border-white/80 bg-[#196C15]">
              <img
                src={SG_IMAGES.suroboyoBus}
                alt="Suroboyo Bus"
                className="w-full h-full object-cover"
              />
              {/* Clean Suroboyo Bus sign overlay covering any stray destination text */}
              <div className="absolute top-[18%] right-[11%] bg-[#121912] border border-white/40 px-2.5 py-0.5 rounded-md shadow-md">
                <span className="font-display text-[9px] sm:text-[10.5px] font-extrabold tracking-wider text-[#A3E635]">
                  SUROBOYO BUS
                </span>
              </div>
              <div className="absolute bottom-3 left-3 bg-[#155C14]/92 backdrop-blur-xs text-white px-3 py-1 rounded-full flex items-center gap-1.5 shadow-md">
                <Bus className="w-3.5 h-3.5 text-[#A3E635]" />
                <span className="font-display text-[11.5px] font-bold">
                  Koridor Kota Lama · {transport}
                </span>
              </div>
            </div>
          </div>

          {/* White rounded sheet */}
          <div className="bg-white rounded-[32px] pt-14 sm:pt-16 pb-6 px-4 sm:px-8 shadow-[0_12px_36px_rgba(15,48,18,0.16)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Connected Vertical Green Timeline */}
              <div className="lg:col-span-6 space-y-2.5 relative">
                {/* vertical connector line */}
                <div
                  aria-hidden="true"
                  className="absolute left-[11px] top-6 bottom-6 w-[3px] rounded-full bg-[#1F8A1C]"
                />
                {timeline.map((stop, idx) => (
                  <div key={stop.id} className="relative pl-8 flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="w-[18px] h-[18px] rounded-full bg-[#1F8A1C] border-[3px] border-white shadow-xs absolute left-[3px] top-1/2 -translate-y-1/2"
                    />
                    <div className="flex-1 bg-[#EAECEA] hover:bg-[#E1F3DF] transition-colors rounded-2xl p-2.5 pr-3 flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-xs bg-[#1F8A1C] flex items-center justify-center">
                          {stop.image ? (
                            <img
                              src={stop.image}
                              alt={stop.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <MapPin className="w-5 h-5 text-white" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-display text-[13.5px] font-extrabold text-[#0F1F12] truncate">
                            {stop.title}
                          </p>
                          <p className="text-[12px] font-bold text-[#1F8A1C] tabular-nums">
                            {stop.costLabel}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="hidden sm:inline-block px-2.5 py-1 rounded-xl bg-[#1F8A1C] text-white text-[11px] font-bold tabular-nums whitespace-nowrap">
                          {stop.timeRange}
                        </span>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => moveStop(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Geser naik"
                            className="w-6 h-6 rounded-lg bg-white/80 hover:bg-white disabled:opacity-30 flex items-center justify-center text-[#155C14]"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveStop(idx, 1)}
                            disabled={idx === timeline.length - 1}
                            aria-label="Geser turun"
                            className="w-6 h-6 rounded-lg bg-white/80 hover:bg-white disabled:opacity-30 flex items-center justify-center text-[#155C14]"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditStop(stop)}
                            aria-label="Edit destinasi"
                            className="w-6 h-6 rounded-lg bg-white/80 hover:bg-white flex items-center justify-center text-[#155C14]"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeStop(stop.id)}
                            aria-label="Hapus destinasi"
                            className="w-6 h-6 rounded-lg bg-white/80 hover:bg-[#FFE1E3] flex items-center justify-center text-[#D91B24]"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right: Surabaya Map Preview + CTA */}
              <div className="lg:col-span-6 flex flex-col gap-4">
                <div className="relative rounded-3xl overflow-hidden border border-black/10 h-[280px] sm:h-[340px] bg-[#E8F0E5] shadow-inner">
                  {/* Clean stylized Surabaya map SVG */}
                  <svg
                    viewBox="0 0 600 380"
                    className="w-full h-full object-cover"
                    aria-hidden="true"
                  >
                    <rect width="600" height="380" fill="#E6ECE3" />
                    <path d="M0 90 Q180 75 340 120 T600 100" stroke="#FFFFFF" strokeWidth="14" fill="none" />
                    <path d="M90 0 Q140 180 180 380" stroke="#FFFFFF" strokeWidth="12" fill="none" />
                    <path d="M360 0 Q330 160 390 380" stroke="#CBE3FA" strokeWidth="18" fill="none" />
                    <path d="M0 240 L600 220" stroke="#FFFFFF" strokeWidth="11" fill="none" />
                    <path d="M240 0 L280 380" stroke="#F8E3B4" strokeWidth="9" fill="none" />
                    <rect x="415" y="135" width="90" height="58" rx="14" fill="#CBE7C0" />
                    <rect x="65" y="265" width="110" height="65" rx="16" fill="#CBE7C0" />
                    {/* Route Line */}
                    <path
                      d="M170 80 Q245 140 275 185 T255 295"
                      stroke="#1F8A1C"
                      strokeWidth="6"
                      strokeDasharray="10 8"
                      strokeLinecap="round"
                      fill="none"
                    />
                    {/* Pins */}
                    <circle cx="170" cy="80" r="10" fill="#1F8A1C" stroke="#FFFFFF" strokeWidth="3" />
                    <circle cx="275" cy="185" r="10" fill="#76D418" stroke="#FFFFFF" strokeWidth="3" />
                    <circle cx="255" cy="295" r="10" fill="#D91B24" stroke="#FFFFFF" strokeWidth="3" />
                    <text x="190" y="76" fontSize="13" fontWeight="700" fill="#155C14">Kota Lama</text>
                    <text x="292" y="189" fontSize="13" fontWeight="700" fill="#155C14">Monkasel</text>
                    <text x="275" y="300" fontSize="13" fontWeight="700" fill="#155C14">Taman Bungkul</text>
                    <text x="410" y="88" fontSize="22" fontWeight="800" fill="#344A37" opacity="0.55">Surabaya</text>
                  </svg>

                  <div className="absolute inset-0 bg-black/15 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={onOpenMaps}
                      className="px-7 py-3 rounded-2xl bg-white hover:bg-[#EBF9E8] text-[#155C14] font-display text-[15px] font-extrabold shadow-xl transition-transform hover:scale-105"
                    >
                      Lihat Maps
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#EBF9E8] p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12px] font-semibold text-[#344A37]">
                      Total estimasi biaya ({timeline.length} titik)
                    </p>
                    <p className="font-display text-[20px] font-extrabold text-[#1F8A1C] tabular-nums">
                      {formatRupiah(totalCost)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11.5px] font-semibold text-[#344A37]">
                      Target anggaran
                    </p>
                    <p className="font-display text-[14px] font-bold text-[#0F1F12] tabular-nums">
                      {formatRupiah(amount)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onSaveAndHome}
                  className="w-full h-14 rounded-2xl bg-[#1F8A1C] hover:bg-[#176D15] text-white font-display text-[17px] font-extrabold shadow-lg transition-all"
                >
                  Simpan & Lanjut ke Beranda
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Stop Modal */}
      {editingStopId ? (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setEditingStopId(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl space-y-3 sg-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[16px] font-extrabold text-[#0F1F12]">
                Edit Jadwal Stop
              </h3>
              <button
                type="button"
                onClick={() => setEditingStopId(null)}
                className="w-8 h-8 rounded-full bg-[#F0F2F0] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="block space-y-1">
              <span className="text-[12px] font-bold text-[#344A37]">Nama Destinasi</span>
              <input
                type="text"
                value={stopDraftTitle}
                onChange={(e) => setStopDraftTitle(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-black/15 text-[13.5px]"
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block space-y-1">
                <span className="text-[12px] font-bold text-[#344A37]">Waktu</span>
                <input
                  type="text"
                  value={stopDraftTime}
                  onChange={(e) => setStopDraftTime(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-black/15 text-[13px]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[12px] font-bold text-[#344A37]">Estimasi Biaya (Rp)</span>
                <input
                  type="number"
                  min={0}
                  value={stopDraftCost}
                  onChange={(e) => setStopDraftCost(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-black/15 text-[13px] tabular-nums"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-[12px] font-bold text-[#344A37]">Catatan</span>
              <textarea
                rows={2}
                value={stopDraftNotes}
                onChange={(e) => setStopDraftNotes(e.target.value)}
                className="w-full p-3 rounded-xl border border-black/15 text-[13px]"
              />
            </label>
            <button
              type="button"
              onClick={saveEditStop}
              className="w-full h-11 rounded-xl bg-[#1F8A1C] text-white font-bold text-[14px] inline-flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Simpan Perubahan
            </button>
          </div>
        </div>
      ) : null}

      {/* Add Stop Picker Modal */}
      {showAddStop ? (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowAddStop(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl space-y-3 max-h-[80dvh] flex flex-col sg-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[16px] font-extrabold text-[#0F1F12]">
                Tambah Destinasi Surabaya
              </h3>
              <button
                type="button"
                onClick={() => setShowAddStop(false)}
                className="w-8 h-8 rounded-full bg-[#F0F2F0] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto space-y-2 pr-1">
              {TRAVEL_PLACES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addStopFromPlace(p.id)}
                  className="w-full p-3 rounded-2xl bg-[#F4FBF3] hover:bg-[#E2F6DF] flex items-center justify-between gap-2 text-left transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-display text-[13.5px] font-bold text-[#0F1F12] truncate">
                      {p.name}
                    </p>
                    <p className="text-[11.5px] text-[#607563] truncate">
                      {p.categoryLabel} · {p.address}
                    </p>
                  </div>
                  <Plus className="w-4 h-4 text-[#1F8A1C] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
