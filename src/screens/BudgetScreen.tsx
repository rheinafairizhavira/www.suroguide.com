import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../data/surabayaData';
import type { BudgetTransaction, ExpenseCategory } from '../types';
import { formatRupiah, formatRupiahShort, formatShortDate, getTodayISO } from '../utils/format';

interface BudgetScreenProps {
  totalBudget: number;
  transactions: BudgetTransaction[];
  onAddTransaction: (tx: Omit<BudgetTransaction, 'id'>) => void;
  onDeleteTransaction: (id: string) => void;
  onUpdateTotalBudget: (nextTotal: number) => void;
}

export const BudgetScreen: React.FC<BudgetScreenProps> = ({
  totalBudget,
  transactions,
  onAddTransaction,
  onDeleteTransaction,
  onUpdateTotalBudget,
}) => {
  const [filterCat, setFilterCat] = useState<ExpenseCategory | 'semua'>('semua');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);

  // Add Expense Form
  const [txTitle, setTxTitle] = useState('');
  const [txCategory, setTxCategory] = useState<ExpenseCategory>('makan');
  const [txAmount, setTxAmount] = useState('');
  const [txNotes, setTxNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Edit Total Budget Form
  const [budgetDraft, setBudgetDraft] = useState(String(totalBudget));

  const totalSpent = useMemo(
    () => transactions.reduce((sum, tx) => sum + tx.amount, 0),
    [transactions]
  );
  const remaining = totalBudget - totalSpent;
  const pct = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;
  const rawPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
  const isOver = totalSpent > totalBudget;
  const isNear = !isOver && rawPct >= 85;

  const breakdown = useMemo(() => {
    return EXPENSE_CATEGORIES.map((cat) => {
      const sum = transactions
        .filter((tx) => tx.category === cat.id)
        .reduce((acc, tx) => acc + tx.amount, 0);
      const share = totalSpent > 0 ? Math.round((sum / totalSpent) * 100) : 0;
      return { ...cat, total: sum, share };
    }).sort((a, b) => b.total - a.total);
  }, [transactions, totalSpent]);

  const filteredTx = useMemo(() => {
    if (filterCat === 'semua') return transactions;
    return transactions.filter((tx) => tx.category === filterCat);
  }, [transactions, filterCat]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const amountNum = Number(txAmount);
    if (!txTitle.trim()) {
      setFormError('Masukkan nama pengeluaran.');
      return;
    }
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setFormError('Masukkan nominal lebih dari Rp 0.');
      return;
    }
    onAddTransaction({
      title: txTitle.trim(),
      category: txCategory,
      amount: Math.round(amountNum),
      date: getTodayISO(),
      notes: txNotes.trim() || undefined,
    });
    setTxTitle('');
    setTxAmount('');
    setTxNotes('');
    setShowAddModal(false);
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Math.max(50000, Number(budgetDraft) || totalBudget);
    onUpdateTotalBudget(Math.round(val));
    setShowBudgetModal(false);
  };

  // Donut arc calculation
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  return (
    <div className="h-full flex flex-col relative sg-screen-enter">
      {/* Header */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between gap-2 shrink-0">
        <div>
          <h1 className="font-display text-[20px] font-extrabold tracking-tight" style={{ color: 'var(--sg-ink)' }}>
            Smart Travel Budget
          </h1>
          <p className="text-[12px]" style={{ color: 'var(--sg-ink-muted)' }}>
            Pantau pengeluaran perjalananmu
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setBudgetDraft(String(totalBudget));
            setShowBudgetModal(true);
          }}
          className="min-h-[40px] px-3 rounded-xl border bg-white text-[12px] font-semibold inline-flex items-center gap-1.5"
          style={{ borderColor: 'var(--sg-border-strong)', color: 'var(--sg-ink)' }}
        >
          <Pencil className="w-3.5 h-3.5" />
          Atur
        </button>
      </header>

      <div className="flex-1 sg-scroll px-5 pb-24 space-y-4">
        {/* Budget Overview Card */}
        <section
          className="rounded-3xl p-4 text-white"
          style={{
            background: isOver
              ? 'linear-gradient(135deg, #8B1D1D 0%, #B91C1C 100%)'
              : 'linear-gradient(135deg, #0F4C5C 0%, #1C727F 100%)',
            boxShadow: 'var(--sg-shadow-card)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11.5px] text-white/80">
                {isOver ? 'Budget terlampaui' : 'Sisa budget perjalanan'}
              </p>
              <p className="font-display text-[26px] font-extrabold tabular-nums leading-tight mt-0.5">
                {isOver ? `- ${formatRupiah(Math.abs(remaining))}` : formatRupiah(remaining)}
              </p>
            </div>
            <span className="text-[12px] font-bold tabular-nums px-2.5 py-1 rounded-xl bg-white/18">
              {rawPct}%
            </span>
          </div>

          <div className="mt-4 h-2.5 w-full rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${pct}%`,
                backgroundColor: isOver
                  ? '#FCA5A5'
                  : isNear
                  ? '#FCD34D'
                  : '#7AD1D0',
              }}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11.5px] text-white/85 tabular-nums">
            <span>Terpakai {formatRupiahShort(totalSpent)}</span>
            <span>Total {formatRupiahShort(totalBudget)}</span>
          </div>
        </section>

        {/* Budget Warning Banner */}
        {isOver || isNear ? (
          <div
            role="alert"
            className="rounded-2xl p-3.5 flex items-start gap-2.5 border"
            style={{
              backgroundColor: isOver ? 'var(--sg-danger-soft)' : 'var(--sg-warning-soft)',
              borderColor: isOver ? 'rgba(185,28,28,0.2)' : 'rgba(180,83,9,0.2)',
              color: isOver ? 'var(--sg-danger)' : 'var(--sg-warning)',
            }}
          >
            <AlertTriangle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
            <div className="text-[12.5px] leading-snug">
              <p className="font-bold">
                {isOver
                  ? 'Peringatan: Pengeluaran melewati batas budget!'
                  : 'Perhatian: Budget sudah terpakai lebih dari 85%'}
              </p>
              <p className="mt-0.5 opacity-90">
                {isOver
                  ? 'Manfaatkan voucher UMKM lokal atau naikkan batas anggaran agar catatan tetap akurat.'
                  : 'Pertimbangkan transportasi Suroboyo Bus untuk menghemat sisa perjalanan.'}
              </p>
            </div>
          </div>
        ) : null}

        {/* Category Chart */}
        <section
          className="rounded-3xl p-4 bg-white border"
          style={{ borderColor: 'var(--sg-border)' }}
        >
          <h2 className="font-display text-[15px] font-bold mb-3" style={{ color: 'var(--sg-ink)' }}>
            Pengeluaran per kategori
          </h2>

          <div className="flex items-center gap-4">
            {/* SVG Donut Chart */}
            <div className="relative w-[92px] h-[92px] shrink-0">
              <svg viewBox="0 0 92 92" className="w-full h-full -rotate-90">
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke="var(--sg-surface-muted)"
                  strokeWidth="12"
                />
                {totalSpent > 0
                  ? breakdown.map((cat) => {
                      if (cat.total === 0) return null;
                      const segLen = (cat.total / totalSpent) * circumference;
                      const offset = runningOffset;
                      runningOffset += segLen;
                      return (
                        <circle
                          key={cat.id}
                          cx="46"
                          cy="46"
                          r={radius}
                          fill="none"
                          stroke={cat.color}
                          strokeWidth="12"
                          strokeDasharray={`${segLen} ${circumference - segLen}`}
                          strokeDashoffset={-offset}
                        />
                      );
                    })
                  : null}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-medium" style={{ color: 'var(--sg-ink-muted)' }}>
                  Item
                </span>
                <span className="font-display text-[16px] font-extrabold tabular-nums leading-none" style={{ color: 'var(--sg-ink)' }}>
                  {transactions.length}
                </span>
              </div>
            </div>

            {/* Horizontal Bars */}
            <div className="flex-1 min-w-0 space-y-2">
              {breakdown.map((cat) => (
                <div key={cat.id} className="space-y-1">
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="font-semibold truncate flex items-center gap-1.5" style={{ color: 'var(--sg-ink-secondary)' }}>
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      {cat.label}
                    </span>
                    <span className="tabular-nums font-bold shrink-0 ml-2" style={{ color: 'var(--sg-ink)' }}>
                      {cat.share}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--sg-surface-muted)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${cat.share}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Transaction List */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display text-[15px] font-bold" style={{ color: 'var(--sg-ink)' }}>
              Daftar transaksi
            </h2>
          </div>

          <div className="flex gap-1.5 sg-scroll-x -mx-5 px-5 mb-3">
            <button
              type="button"
              onClick={() => setFilterCat('semua')}
              className="min-h-[34px] px-3 rounded-xl text-[12px] font-semibold shrink-0"
              style={{
                backgroundColor: filterCat === 'semua' ? 'var(--sg-primary)' : 'var(--sg-surface)',
                color: filterCat === 'semua' ? '#FFFFFF' : 'var(--sg-ink-secondary)',
                border: filterCat === 'semua' ? 'none' : '1px solid var(--sg-border)',
              }}
            >
              Semua
            </button>
            {EXPENSE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilterCat(cat.id)}
                className="min-h-[34px] px-3 rounded-xl text-[12px] font-semibold shrink-0"
                style={{
                  backgroundColor: filterCat === cat.id ? 'var(--sg-primary)' : 'var(--sg-surface)',
                  color: filterCat === cat.id ? '#FFFFFF' : 'var(--sg-ink-secondary)',
                  border: filterCat === cat.id ? 'none' : '1px solid var(--sg-border)',
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {filteredTx.length === 0 ? (
            <div className="rounded-2xl p-5 bg-white border text-center" style={{ borderColor: 'var(--sg-border)' }}>
              <p className="text-[13px] font-semibold" style={{ color: 'var(--sg-ink-secondary)' }}>
                Belum ada pengeluaran di kategori ini.
              </p>
            </div>
          ) : (
            <div className="rounded-3xl bg-white border divide-y overflow-hidden" style={{ borderColor: 'var(--sg-border)' }}>
              {filteredTx.map((tx) => {
                const catMeta = EXPENSE_CATEGORIES.find((c) => c.id === tx.category);
                return (
                  <div
                    key={tx.id}
                    className="px-4 py-3 flex items-center gap-3"
                    style={{ borderColor: 'var(--sg-border)' }}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: catMeta?.color || 'var(--sg-primary)' }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-bold truncate" style={{ color: 'var(--sg-ink)' }}>
                        {tx.title}
                      </p>
                      <p className="text-[11.5px] truncate" style={{ color: 'var(--sg-ink-muted)' }}>
                        {catMeta?.label} · {formatShortDate(tx.date)}
                      </p>
                    </div>
                    <span className="font-display text-[13.5px] font-extrabold tabular-nums shrink-0" style={{ color: 'var(--sg-ink)' }}>
                      {formatRupiahShort(tx.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteTransaction(tx.id)}
                      aria-label={`Hapus ${tx.title}`}
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ color: 'var(--sg-ink-muted)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Add Expense CTA Button */}
      <div
        className="absolute bottom-0 left-0 right-0 px-5 pt-3 pb-3 bg-gradient-to-t from-[#F4F7F8] via-[#F4F7F8] to-transparent pointer-events-none"
      >
        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setShowAddModal(true);
          }}
          className="pointer-events-auto w-full min-h-[48px] rounded-2xl text-[14px] font-bold flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--sg-primary)',
            color: '#FFFFFF',
          }}
        >
          <Plus className="w-4.5 h-4.5" />
          Tambah Pengeluaran
        </button>
      </div>

      {/* Add Transaction Modal */}
      {showAddModal ? (
        <div
          className="absolute inset-0 z-50 flex items-end bg-black/45 backdrop-blur-[1px]"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddSubmit}
            className="sg-sheet-enter w-full rounded-t-[28px] bg-white p-5 pb-6 pb-safe shadow-2xl space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-slate-200 mx-auto -mt-1 mb-1" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[17px] font-extrabold" style={{ color: 'var(--sg-ink)' }}>
                Tambah Pengeluaran
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Tutup form"
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--sg-surface-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label htmlFor="tx-title" className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--sg-ink-secondary)' }}>
                Nama pengeluaran
              </label>
              <input
                id="tx-title"
                type="text"
                value={txTitle}
                onChange={(e) => setTxTitle(e.target.value)}
                placeholder="Contoh: Lontong Balap Kranggan"
                className="w-full min-h-[46px] px-3.5 rounded-xl border text-[13.5px]"
                style={{ borderColor: 'var(--sg-border-strong)' }}
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1.5" style={{ color: 'var(--sg-ink-secondary)' }}>
                Kategori
              </label>
              <div className="flex flex-wrap gap-1.5">
                {EXPENSE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setTxCategory(cat.id)}
                    className="min-h-[36px] px-3 rounded-xl text-[12px] font-semibold"
                    style={{
                      backgroundColor: txCategory === cat.id ? cat.color : 'var(--sg-surface-muted)',
                      color: txCategory === cat.id ? '#FFFFFF' : 'var(--sg-ink-secondary)',
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="tx-amount" className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--sg-ink-secondary)' }}>
                Nominal (Rupiah)
              </label>
              <input
                id="tx-amount"
                type="number"
                min={1000}
                step={1000}
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                placeholder="Contoh: 35000"
                className="w-full min-h-[46px] px-3.5 rounded-xl border text-[14px] tabular-nums"
                style={{ borderColor: 'var(--sg-border-strong)' }}
              />
            </div>

            <div>
              <label htmlFor="tx-notes" className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--sg-ink-secondary)' }}>
                Catatan (opsional)
              </label>
              <input
                id="tx-notes"
                type="text"
                value={txNotes}
                onChange={(e) => setTxNotes(e.target.value)}
                placeholder="Misal: patungan 2 orang"
                className="w-full min-h-[44px] px-3.5 rounded-xl border text-[13px]"
                style={{ borderColor: 'var(--sg-border-strong)' }}
              />
            </div>

            {formError ? (
              <p className="text-[12px] font-semibold px-3 py-2 rounded-xl" style={{ backgroundColor: 'var(--sg-danger-soft)', color: 'var(--sg-danger)' }}>
                {formError}
              </p>
            ) : null}

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl text-[14px] font-bold"
              style={{ backgroundColor: 'var(--sg-primary)', color: '#FFFFFF' }}
            >
              Simpan Pengeluaran
            </button>
          </form>
        </div>
      ) : null}

      {/* Edit Total Budget Modal */}
      {showBudgetModal ? (
        <div
          className="absolute inset-0 z-50 flex items-end bg-black/45 backdrop-blur-[1px]"
          onClick={() => setShowBudgetModal(false)}
        >
          <form
            onSubmit={handleSaveBudget}
            className="sg-sheet-enter w-full rounded-t-[28px] bg-white p-5 pb-6 pb-safe shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[17px] font-extrabold" style={{ color: 'var(--sg-ink)' }}>
                Atur Total Budget
              </h3>
              <button
                type="button"
                onClick={() => setShowBudgetModal(false)}
                aria-label="Tutup"
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--sg-surface-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="number"
              min={50000}
              step={25000}
              value={budgetDraft}
              onChange={(e) => setBudgetDraft(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-2xl border text-[16px] font-bold tabular-nums"
              style={{ borderColor: 'var(--sg-border-strong)' }}
            />
            <div className="grid grid-cols-3 gap-2">
              {[350000, 500000, 1000000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setBudgetDraft(String(v))}
                  className="min-h-[38px] rounded-xl text-[12px] font-semibold tabular-nums"
                  style={{ backgroundColor: 'var(--sg-surface-muted)', color: 'var(--sg-ink)' }}
                >
                  {formatRupiahShort(v)}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl text-[14px] font-bold"
              style={{ backgroundColor: 'var(--sg-primary)', color: '#FFFFFF' }}
            >
              Simpan Budget
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
};
