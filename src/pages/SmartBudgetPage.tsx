import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Baby,
  Bus,
  Car,
  Check,
  Compass,
  Edit3,
  Eye,
  EyeOff,
  Gem,
  Home,
  Leaf,
  Palette,
  PartyPopper,
  PieChart,
  Scale,
  ShoppingBag,
  Star,
  Ticket,
  User,
  Users,
  UsersRound,
  Utensils,
  Wallet,
} from 'lucide-react';
import { SGLoadingOverlay } from '../components/sg/SGLoadingOverlay';
import {
  BUDGET_TESTIMONIALS,
  MONTHLY_BAR_DATA,
  SG_IMAGES,
  WEEKLY_BAR_DATA,
  buildInvoiceFromParams,
  type InvoiceBreakdown,
  type SuroPayTx,
} from '../data/figmaData';
import { formatRupiah } from '../utils/format';

interface SmartBudgetPageProps {
  suroPayBalance: number;
  transactions: SuroPayTx[];
  activeInvoice: InvoiceBreakdown | null;
  onSaveInvoice: (inv: InvoiceBreakdown) => void;
  onOpenTopUp: () => void;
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

const FOOD_TIERS = [
  { id: 'Street Food', range: '10K - 75K' },
  { id: 'Fast Casual', range: '75K - 150K' },
  { id: 'Specialty', range: '150K+' },
];

const SPEND_LEVELS: {
  id: 'Hemat' | 'Seimbang' | 'Nyaman';
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
}[] = [
  { id: 'Hemat', icon: PieChart, desc: 'Maksimalkan Suroboyo Bus & kuliner lokal' },
  { id: 'Seimbang', icon: Scale, desc: 'Nyaman untuk liburan akhir pekan 2 hari' },
  { id: 'Nyaman', icon: Star, desc: 'Hotel bintang 4–5 & restoran pilihan' },
];

const TRAVEL_STYLES = [
  { id: 'Sendiri', label: 'Sendiri', icon: User, bg: '#E8F4E5', color: '#1F6D1C' },
  { id: 'Pasangan', label: 'Pasangan', icon: Users, bg: '#FEF3C7', color: '#B45309' },
  { id: 'Group', label: 'Group', icon: UsersRound, bg: '#E0F2FE', color: '#0369A1' },
  { id: 'Keluarga', label: 'Keluarga', icon: Home, bg: '#FCE7F3', color: '#BE185D' },
];

const txIcon = (type: SuroPayTx['type']) => {
  switch (type) {
    case 'kuliner':
      return Utensils;
    case 'transportasi':
      return Bus;
    case 'topup':
      return Wallet;
    case 'event':
      return Ticket;
    default:
      return Compass;
  }
};

export const SmartBudgetPage: React.FC<SmartBudgetPageProps> = ({
  suroPayBalance,
  transactions,
  activeInvoice,
  onSaveInvoice,
  onOpenTopUp,
  onBackHome,
  onToast,
}) => {
  const [step, setStep] = useState<'dashboard' | 'form' | 'loading' | 'result'>('dashboard');
  const [showBalance, setShowBalance] = useState(false);
  const [chartRange, setChartRange] = useState<'mingguan' | 'bulanan'>('mingguan');

  // Form states
  const [selectedDates, setSelectedDates] = useState<number[]>([14, 15, 16, 17]);
  const [amount, setAmount] = useState<number>(900000);
  const [editingAmount, setEditingAmount] = useState(false);
  const [amountDraft, setAmountDraft] = useState('900000');
  const [interests, setInterests] = useState<string[]>(['Destinasi', 'Belanja']);
  const [foodTier, setFoodTier] = useState<string>('Street Food');
  const [transport, setTransport] = useState<string>('Suroboyo Bus');
  const [travelStyle, setTravelStyle] = useState<string>('Sendiri');
  const [spendLevel, setSpendLevel] = useState<'Hemat' | 'Seimbang' | 'Nyaman'>('Hemat');

  const [invoice, setInvoice] = useState<InvoiceBreakdown>(
    () => activeInvoice ?? buildInvoiceFromParams(900000, 'Hemat', 4)
  );

  useEffect(() => {
    if (step !== 'loading') return;
    const timer = window.setTimeout(() => {
      const next = buildInvoiceFromParams(amount, spendLevel, selectedDates.length);
      setInvoice(next);
      onSaveInvoice(next);
      setStep('result');
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [step, amount, spendLevel, selectedDates.length, onSaveInvoice]);

  const barData = chartRange === 'mingguan' ? WEEKLY_BAR_DATA : MONTHLY_BAR_DATA;
  const maxBar = Math.max(...barData.map((d) => d.value), 1000000);
  const sliderPercent = ((amount - 100000) / (900000 - 100000)) * 100;

  const toggleDate = (date: number) => {
    setSelectedDates((prev) =>
      prev.includes(date)
        ? prev.length > 1
          ? prev.filter((d) => d !== date)
          : prev
        : [...prev, date].sort((a, b) => a - b)
    );
  };

  // Compute SVG Donut Chart arcs
  const pieArcs = useMemo(() => {
    const total = invoice.pieSlices.reduce((sum, s) => sum + s.amount, 0) || 1;
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    return invoice.pieSlices.map((slice) => {
      const fraction = slice.amount / total;
      const strokeLength = fraction * circumference;
      const arc = {
        ...slice,
        percent: Math.round(fraction * 100),
        dasharray: `${strokeLength} ${circumference - strokeLength}`,
        dashoffset: -offset,
      };
      offset += strokeLength;
      return arc;
    });
  }, [invoice]);

  const usedPercent = Math.min(
    100,
    Math.round((invoice.totalBill / Math.max(invoice.totalBudget, 1)) * 100)
  );
  const leftPercent = Math.max(0, 100 - usedPercent);

  return (
    <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 md:px-8 pb-12 sg-fade-up">
      {step === 'loading' ? (
        <SGLoadingOverlay label="Menghitung rincian anggaran perjalananmu..." />
      ) : null}

      {/* Back Arrow Toolbar */}
      <div className="flex items-center justify-between gap-3 pt-1 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (step === 'result') setStep('form');
              else if (step === 'form') setStep('dashboard');
              else onBackHome();
            }}
            aria-label="Kembali"
            className="w-10 h-10 rounded-xl bg-white shadow-md flex items-center justify-center text-[#1F8A1C] hover:scale-105 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={2.6} />
          </button>
          <div>
            <h1 className="font-display text-[20px] md:text-[24px] font-extrabold text-white drop-shadow-sm leading-tight">
              {step === 'dashboard'
                ? 'Smart Budget'
                : step === 'form'
                ? 'Kalkulator Anggaran Wisata'
                : 'Invoice Perjalanan Surabaya'}
            </h1>
            <p className="text-[12.5px] text-white/90">
              {step === 'dashboard'
                ? 'Pantau saldo SuroPay, pemasukan, dan grafik pengeluaranmu'
                : step === 'form'
                ? 'Sesuaikan level pengeluaran agar liburan tetap ramah dompet'
                : `Rincian biaya mode ${spendLevel} untuk ${selectedDates.length} hari`}
            </p>
          </div>
        </div>
      </div>

      {/* ---------------- DASHBOARD (Figma Screenshot 9) ---------------- */}
      {step === 'dashboard' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* LEFT COLUMN: SuroPay + Pemasukan/Pengeluaran + History */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {/* Green gradient SuroPay card */}
            <div
              className="rounded-3xl p-5 sm:p-6 text-white shadow-[0_12px_30px_rgba(12,72,14,0.3)] relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #135312 0%, #1F8A1C 62%, #39A92C 100%)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13px] font-semibold text-white/90">Total Saldo</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="font-display text-[28px] sm:text-[34px] font-extrabold tracking-wide tabular-nums">
                      {showBalance ? formatRupiah(suroPayBalance) : 'Rp *********'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowBalance((prev) => !prev)}
                      aria-label={showBalance ? 'Sembunyikan saldo' : 'Tampilkan saldo'}
                      className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
                    >
                      {showBalance ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 font-display font-extrabold text-[18px] sm:text-[20px]">
                  <Wallet className="w-6 h-6 text-[#D8F9C5]" />
                  <span>SuroPay</span>
                </div>
              </div>

              <div className="flex justify-end mt-4">
                <button
                  type="button"
                  onClick={onOpenTopUp}
                  className="px-5 py-2 rounded-full bg-[#76D418] hover:brightness-105 text-[#0F1F12] font-display text-[13px] font-extrabold shadow-md transition-all"
                >
                  Isi saldo
                </button>
              </div>
            </div>

            {/* Pemasukan & Pengeluaran */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="rounded-3xl p-4 sm:p-5 bg-[#C8F7C4] shadow-[0_6px_18px_rgba(15,48,18,0.08)]">
                <p className="text-[12.5px] font-bold text-[#14532D]">Pemasukan</p>
                <p className="font-display text-[22px] font-extrabold text-[#168020] tabular-nums mt-0.5">
                  Rp 533.000
                </p>
                <p className="text-[10.5px] text-[#285E2B] font-semibold mt-2">
                  Bertambah 47% dari saldo sebelumnya
                </p>
                <div className="mt-1.5 h-3 rounded-full bg-white overflow-hidden">
                  <div className="h-full w-[47%] rounded-full bg-[#76D418]" />
                </div>
              </div>

              <div className="rounded-3xl p-4 sm:p-5 bg-[#FBD3D8] shadow-[0_6px_18px_rgba(15,48,18,0.08)]">
                <p className="text-[12.5px] font-bold text-[#7F1D1D]">Pengeluaran</p>
                <p className="font-display text-[22px] font-extrabold text-[#D91B24] tabular-nums mt-0.5">
                  Rp 863.500
                </p>
                <p className="text-[10.5px] text-[#7F1D1D] font-semibold mt-2">
                  Kurang 63% dari saldo sebelumnya
                </p>
                <div className="mt-1.5 h-3 rounded-full bg-white overflow-hidden">
                  <div className="h-full w-[63%] rounded-full bg-[#A50F16]" />
                </div>
              </div>
            </div>

            {/* History Transaksi */}
            <div className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(15,48,18,0.12)] flex-1">
              <h2 className="font-display text-[16px] font-extrabold text-[#0F1F12] mb-3.5">
                History Transaksi
              </h2>
              <div className="divide-y divide-black/8">
                {transactions.map((tx) => {
                  const Icon = txIcon(tx.type);
                  const isIncome = tx.amount > 0;
                  return (
                    <div
                      key={tx.id}
                      className="py-3 flex items-center justify-between gap-3 first:pt-1 last:pb-1"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl border-2 border-[#1F8A1C]/40 bg-[#F4FBF3] flex items-center justify-center text-[#1F8A1C] shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display text-[13.5px] font-bold text-[#0F1F12] truncate">
                            {tx.title}
                          </p>
                          <p className="text-[11.5px] text-[#607563]">{tx.date}</p>
                        </div>
                      </div>
                      <span
                        className={`font-display text-[13.5px] font-extrabold tabular-nums shrink-0 ${
                          isIncome ? 'text-[#1F8A1C]' : 'text-[#D91B24]'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatRupiah(Math.abs(tx.amount))}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Bar Chart + Kata mereka + CTA */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {/* Bar Chart Card */}
            <div className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(15,48,18,0.12)]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12]">
                  Grafik Pengeluaran
                </h2>
                <select
                  value={chartRange}
                  onChange={(e) =>
                    setChartRange(e.target.value as 'mingguan' | 'bulanan')
                  }
                  aria-label="Pilih rentang grafik"
                  className="h-8 px-3 rounded-lg bg-[#D8DADA] text-[#0F1F12] text-[12px] font-bold border-0 outline-none"
                >
                  <option value="mingguan">Mingguan</option>
                  <option value="bulanan">Bulanan</option>
                </select>
              </div>

              <div className="flex gap-2.5 items-end h-[190px] pt-2">
                {/* Y axis labels */}
                <div className="h-full flex flex-col justify-between text-[10px] font-semibold text-[#607563] pr-1 pb-9 tabular-nums shrink-0">
                  <span>1jt</span>
                  <span>800k</span>
                  <span>600k</span>
                  <span>400k</span>
                  <span>200k</span>
                  <span>100k</span>
                </div>

                {/* Bars */}
                <div className="flex-1 grid gap-2 h-full" style={{ gridTemplateColumns: `repeat(${barData.length}, minmax(0, 1fr))` }}>
                  {barData.map((d) => {
                    const heightPct = Math.max(12, Math.round((d.value / maxBar) * 100));
                    return (
                      <div key={d.day} className="flex flex-col items-center justify-end h-full gap-2 group">
                        <div className="flex-1 w-full flex items-end justify-center relative">
                          <div
                            title={formatRupiah(d.value)}
                            className="w-4 sm:w-5 rounded-full bg-[#76D418] group-hover:bg-[#1F8A1C] transition-all duration-300"
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="w-full py-1.5 rounded-xl bg-[#76D418] text-[#0F1F12] font-display text-[11.5px] font-bold text-center">
                          {d.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Kata mereka testimonials */}
            <div className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(15,48,18,0.12)] space-y-2.5">
              <h2 className="font-display text-[16px] font-extrabold text-[#0F1F12]">
                Kata mereka
              </h2>
              {BUDGET_TESTIMONIALS.map((t) => (
                <div
                  key={t.name}
                  className="rounded-2xl bg-[#E7E9E7] p-3 flex items-start gap-3"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-display font-extrabold text-[13px] text-[#0F1F12] shrink-0"
                    style={{ backgroundColor: t.bg }}
                  >
                    {t.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-[13px] font-extrabold text-[#0F1F12]">
                        {t.name}
                      </span>
                      <span className="text-[10.5px] text-[#607563] shrink-0">
                        {t.date}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#344A37] leading-snug mt-0.5">
                      {t.comment}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5 text-[10.5px] font-bold text-[#344A37] tabular-nums">
                      <span>{t.counts[0]}</span>
                      <span>{t.counts[1]}</span>
                      <span>{t.counts[2]}</span>
                      <span>{t.counts[3]}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA matching Figma */}
            <button
              type="button"
              onClick={() => setStep('form')}
              className="w-full h-14 rounded-2xl bg-[#1F8A1C] hover:bg-[#176D15] text-white font-display text-[18px] font-extrabold shadow-[0_10px_28px_rgba(15,72,18,0.3)] border border-white/60 transition-all"
            >
              Lanjut menghitung
            </button>
          </div>
        </div>
      ) : null}

      {/* ---------------- FORM (Figma Screenshot 10) ---------------- */}
      {step === 'form' || step === 'loading' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(15,48,18,0.12)] space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12]">
                      Date
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        onToast('Tanggal anggaran tersimpan', `${selectedDates.length} hari`)
                      }
                      className="px-3.5 py-1 rounded-lg bg-[#E5E7E6] text-[12px] font-bold"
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
                          <span className="text-[11px] font-bold text-[#344A37]">{day}</span>
                          <span
                            className={`w-full aspect-[4/5] max-w-[46px] rounded-2xl flex flex-col items-center justify-center font-display text-[14px] font-extrabold transition-all ${
                              active
                                ? 'bg-[#76D418] text-[#0F1F12] shadow-sm'
                                : 'bg-[#D8DADA] text-[#222B23]'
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

                <div>
                  <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12] mb-2.5">
                    Amount
                  </h2>
                  <div className="flex items-center gap-2 rounded-2xl border border-black/15 px-3.5 h-12">
                    {editingAmount ? (
                      <input
                        type="number"
                        min={100000}
                        max={2000000}
                        autoFocus
                        value={amountDraft}
                        onChange={(e) => setAmountDraft(e.target.value)}
                        onBlur={() => {
                          const p = Number.parseInt(amountDraft, 10);
                          if (!Number.isNaN(p)) setAmount(Math.min(900000, Math.max(100000, p)));
                          setEditingAmount(false);
                        }}
                        className="flex-1 bg-transparent font-display text-[16px] font-bold outline-none tabular-nums"
                      />
                    ) : (
                      <span className="flex-1 font-display text-[16px] font-extrabold tabular-nums">
                        {formatRupiah(amount)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setAmountDraft(String(amount));
                        setEditingAmount(true);
                      }}
                      className="w-8 h-8 rounded-lg bg-[#1F8A1C] text-white flex items-center justify-center"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="pt-8 pb-1 relative">
                    <div
                      className="absolute top-1.5 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#1F8A1C] text-white text-[10.5px] font-bold whitespace-nowrap tabular-nums pointer-events-none"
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
                      className="w-full h-2.5 rounded-full appearance-none cursor-pointer accent-[#1F8A1C]"
                      style={{
                        background: `linear-gradient(to right, #76D418 0%, #76D418 ${sliderPercent}%, #D8DADA ${sliderPercent}%, #D8DADA 100%)`,
                      }}
                    />
                    <div className="flex justify-between text-[11px] font-semibold text-[#607563] mt-1.5 tabular-nums">
                      <span>Rp.100.000</span>
                      <span>Rp.900.000</span>
                    </div>
                  </div>
                </div>
              </div>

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
                        className="flex flex-col items-center gap-1.5"
                      >
                        <div
                          className={`w-full aspect-square rounded-2xl flex items-center justify-center border-2 transition-all ${
                            active ? 'border-[#1F8A1C]' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: item.bg }}
                        >
                          <div
                            className="w-11 h-11 rounded-full bg-white/85 flex items-center justify-center"
                            style={{ color: item.color }}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                        </div>
                        <span className="text-[11.5px] font-bold">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4">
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
                        onClick={() =>
                          setInterests((prev) =>
                            prev.includes(opt.id)
                              ? prev.filter((x) => x !== opt.id)
                              : [...prev, opt.id]
                          )
                        }
                        className="flex flex-col items-center gap-1.5 shrink-0 w-[76px]"
                      >
                        <div
                          className={`w-[68px] h-[68px] rounded-2xl flex items-center justify-center border-2 transition-all ${
                            active
                              ? 'bg-[#E2F6DF] border-[#1F8A1C] text-[#155C14]'
                              : 'bg-[#CFD1D0] border-transparent text-white'
                          }`}
                        >
                          <Icon className="w-7 h-7" />
                        </div>
                        <span className="text-[11px] font-bold text-center leading-tight">
                          {opt.id}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(15,48,18,0.12)]">
                  <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12] mb-3">
                    Tingkatan harga Kuliner
                  </h2>
                  <div className="grid grid-cols-3 gap-2">
                    {FOOD_TIERS.map((tier) => {
                      const active = foodTier === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setFoodTier(tier.id)}
                          className="flex flex-col items-center gap-1.5"
                        >
                          <div
                            className={`w-full aspect-square rounded-2xl p-2 flex flex-col items-center justify-center border-2 transition-all ${
                              active
                                ? 'bg-[#E2F6DF] border-[#1F8A1C] text-[#155C14]'
                                : 'bg-[#CFD1D0] border-transparent text-white'
                            }`}
                          >
                            <Utensils className="w-6 h-6" />
                            <span className="text-[9.5px] font-extrabold mt-1">
                              {tier.range}
                            </span>
                          </div>
                          <span className="text-[10.5px] font-bold text-center leading-tight">
                            {tier.id}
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
                  <div className="grid grid-cols-3 gap-2">
                    {(['Suroboyo Bus', 'Wira Wiri', 'Lainnya'] as const).map((t) => {
                      const active = transport === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTransport(t)}
                          className="flex flex-col items-center gap-1.5"
                        >
                          <div
                            className={`w-full aspect-square rounded-2xl overflow-hidden flex items-center justify-center border-2 ${
                              active ? 'border-[#1F8A1C]' : 'border-transparent'
                            } ${t === 'Suroboyo Bus' ? 'bg-[#196C15]' : t === 'Wira Wiri' ? 'bg-[#EBF4FA]' : 'bg-[#CFD1D0]'}`}
                          >
                            {t === 'Suroboyo Bus' ? (
                              <img
                                src={SG_IMAGES.suroboyoBus}
                                alt="Suroboyo Bus"
                                className="w-full h-full object-cover"
                              />
                            ) : t === 'Wira Wiri' ? (
                              <Car className="w-7 h-7 text-[#0369A1]" />
                            ) : (
                              <Bus className="w-7 h-7 text-white" />
                            )}
                          </div>
                          <span className="text-[11px] font-bold text-center leading-tight">
                            {t}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(15,48,18,0.12)]">
                <h2 className="font-display text-[15px] font-extrabold text-[#0F1F12] mb-3">
                  Pilih level pengeluaran
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SPEND_LEVELS.map((lvl) => {
                    const Icon = lvl.icon;
                    const active = spendLevel === lvl.id;
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setSpendLevel(lvl.id)}
                        className={`rounded-2xl p-3.5 text-left transition-all border-2 ${
                          active
                            ? 'bg-[#E2F6DF] border-[#1F8A1C]'
                            : 'bg-[#E5E7E6] border-transparent hover:bg-[#DAE5D9]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Icon className="w-5 h-5 text-[#1F8A1C]" />
                            <span className="font-display text-[14px] font-extrabold text-[#0F1F12]">
                              {lvl.id}
                            </span>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                              active
                                ? 'bg-[#1F8A1C] border-[#1F8A1C] text-white'
                                : 'bg-white border-black/20'
                            }`}
                          >
                            {active ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : null}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#344A37] mt-1.5 leading-snug">
                          {lvl.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep('loading')}
            className="w-full h-14 rounded-2xl bg-[#1F8A1C] hover:bg-[#176D15] text-white font-display text-[18px] font-extrabold shadow-[0_10px_28px_rgba(15,72,18,0.3)] border border-white/60 transition-all"
          >
            Generate Budget
          </button>
        </div>
      ) : null}

      {/* ---------------- RESULT / INVOICE ---------------- */}
      {step === 'result' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Pie/Donut Chart + Ringkasan Saldo */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 shadow-[0_10px_30px_rgba(15,48,18,0.14)] flex flex-col justify-between gap-6">
            <div>
              <h2 className="font-display text-[17px] font-extrabold text-[#0F1F12]">
                Distribusi Anggaran ({spendLevel})
              </h2>
              <p className="text-[12.5px] text-[#607563] mt-0.5">
                Alokasi otomatis untuk {selectedDates.length} hari · {foodTier} · {transport}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6 justify-center">
              <div className="relative w-48 h-48 shrink-0">
                <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
                  {pieArcs.map((arc) => (
                    <circle
                      key={arc.label}
                      cx="90"
                      cy="90"
                      r="64"
                      fill="transparent"
                      stroke={arc.color}
                      strokeWidth="34"
                      strokeDasharray={arc.dasharray}
                      strokeDashoffset={arc.dashoffset}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10.5px] font-bold text-[#607563]">Total Bill</span>
                  <span className="font-display text-[15px] font-extrabold text-[#155C14] tabular-nums">
                    {formatRupiah(invoice.totalBill)}
                  </span>
                </div>
              </div>

              <div className="space-y-2 w-full">
                {pieArcs.map((arc) => (
                  <div key={arc.label} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: arc.color }}
                      />
                      <span className="text-[12.5px] font-semibold text-[#0F1F12] truncate">
                        {arc.label}
                      </span>
                    </div>
                    <span className="text-[12px] font-extrabold text-[#155C14] tabular-nums shrink-0">
                      {formatRupiah(arc.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ringkasan Saldo */}
            <div className="rounded-2xl bg-[#EBF9E8] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[13px] font-bold text-[#0F1F12]">
                <span>Ringkasan saldo</span>
                <span className="text-[#1F8A1C] tabular-nums">
                  Sisa {leftPercent}%
                </span>
              </div>
              <div className="h-3.5 rounded-full bg-white overflow-hidden flex">
                <div
                  className="h-full bg-[#1F8A1C] transition-all"
                  style={{ width: `${usedPercent}%` }}
                />
                <div
                  className="h-full bg-[#A3E635] transition-all"
                  style={{ width: `${leftPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[11.5px] font-semibold text-[#344A37] tabular-nums">
                <span>Terpakai: {usedPercent}% ({formatRupiah(invoice.totalBill)})</span>
                <span>Sisa anggaran: {formatRupiah(invoice.remaining)}</span>
              </div>
            </div>
          </div>

          {/* Right: Invoice Perjalanan Receipt */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 shadow-[0_10px_30px_rgba(15,48,18,0.14)] flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between pb-3 border-b-2 border-dashed border-black/15">
                <div>
                  <p className="text-[11px] font-bold text-[#1F8A1C] uppercase tracking-wider">
                    Invoice Perjalanan
                  </p>
                  <h2 className="font-display text-[20px] font-extrabold text-[#0F1F12]">
                    SuroGuide Surabaya
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#EBF9E8] text-[#155C14] font-display text-[12px] font-extrabold">
                  Mode {spendLevel}
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {invoice.rows.map((row) => (
                  <div
                    key={row.no}
                    className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-[#F6FAF5] text-[13.5px]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-[#E2F6DF] text-[#155C14] font-mono text-[11.5px] font-bold flex items-center justify-center">
                        {row.no}
                      </span>
                      <span className="font-semibold text-[#0F1F12]">{row.label}</span>
                    </div>
                    <span className="font-display font-extrabold text-[#0F1F12] tabular-nums">
                      {formatRupiah(row.amount)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-2xl p-4 bg-[#155C14] text-white space-y-2">
                <div className="flex items-center justify-between text-[13px] text-white/85">
                  <span>Total anggaran</span>
                  <span className="tabular-nums">{formatRupiah(invoice.totalBudget)}</span>
                </div>
                <div className="flex items-center justify-between font-display text-[18px] font-extrabold">
                  <span>Total tagihan</span>
                  <span className="text-[#A3E635] tabular-nums">
                    {formatRupiah(invoice.totalBill)}
                  </span>
                </div>
                <div className="pt-2 border-t border-white/20 flex items-center justify-between text-[13.5px] font-bold">
                  <span>Sisa anggaran</span>
                  <span className="tabular-nums">{formatRupiah(invoice.remaining)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onSaveInvoice(invoice);
                onToast('Budget & Invoice tersimpan!', `Sisa saldo rencana ${formatRupiah(invoice.remaining)}`);
                onBackHome();
              }}
              className="w-full h-14 rounded-2xl bg-[#1F8A1C] hover:bg-[#176D15] text-white font-display text-[17px] font-extrabold shadow-lg transition-all"
            >
              Simpan & Kembali ke Beranda
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
