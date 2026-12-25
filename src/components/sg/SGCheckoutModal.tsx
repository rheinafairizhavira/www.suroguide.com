import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  MapPin,
  Minus,
  Phone,
  Plus,
  Printer,
  QrCode,
  ShieldCheck,
  Tag,
  Ticket,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth, mapUiPlanToCloud } from '../../context/AuthContext';
import {
  generateBookingCode,
  generateDocId,
  type OrderItemType,
} from '../../data/catalogLoader';
import {
  cancelOrderByOwner,
  confirmOrderPayment,
  createOrder,
  recordUsageLog,
  updateUserWalletAfterCheckout,
  type OrderRecord,
  type PaymentMethod,
  type PlanId,
  type VoucherRecord,
} from '../../lib/firestoreService';
import { SGQRCode } from './SGQRCode';

export interface CheckoutItem {
  id: string;
  title: string;
  subtitle?: string;
  type: OrderItemType;
  address?: string;
  phone?: string;
  unitPrice: number;
  planId?: 'free' | 'pass3' | 'pass7' | 'monthly';
  defaultQty?: number;
  resumeOrder?: OrderRecord;
}

interface SGCheckoutModalProps {
  item: CheckoutItem | null;
  vouchers: VoucherRecord[];
  localSuroPayBalance: number;
  localSpoin: number;
  onClose: () => void;
  onOrderSuccess: (order: OrderRecord, opts: { earnedPoints: number; suroPayDeducted: number; activatedPlan?: 'free' | 'pass3' | 'pass7' | 'monthly' }) => void;
  onOpenMyOrders: () => void;
  onToast: (title: string, desc?: string) => void;
}

const DEFAULT_PROMO_VOUCHERS: VoucherRecord[] = [
  {
    code: 'SURO-DEST50',
    title: 'Promo 3 Destinasi Unggulan',
    desc: 'Diskon 50% maks. Rp 50.000',
    discountType: 'percent',
    discountValue: 50,
    minSpend: 20000,
    active: true,
  },
  {
    code: 'BUS-SURO50',
    title: 'Promo Suroboyo Bus',
    desc: 'Potongan Rp 10.000',
    discountType: 'flat',
    discountValue: 10000,
    minSpend: 15000,
    active: true,
  },
  {
    code: 'KULINER-SBY',
    title: 'Paket Kuliner Surabaya',
    desc: 'Potongan Rp 15.000',
    discountType: 'flat',
    discountValue: 15000,
    minSpend: 35000,
    active: true,
  },
];

function computeDiscount(subtotal: number, v: VoucherRecord | null): number {
  if (!v || !v.active || subtotal < v.minSpend) return 0;
  if (v.discountType === 'percent') {
    return Math.min(50000, Math.round((subtotal * v.discountValue) / 100));
  }
  return Math.min(subtotal, Math.round(v.discountValue));
}

function getTodayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const SGCheckoutModal: React.FC<SGCheckoutModalProps> = ({
  item,
  vouchers,
  localSuroPayBalance,
  localSpoin,
  onClose,
  onOrderSuccess,
  onOpenMyOrders,
  onToast,
}) => {
  const { user, profile, signInWithGoogle, setLocalProfilePatch } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [visitDate, setVisitDate] = useState(getTodayIso());
  const [qty, setQty] = useState(item?.defaultQty || 1);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<VoucherRecord | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');
  const [activeOrder, setActiveOrder] = useState<OrderRecord | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const availableVouchers = useMemo(() => {
    const active = vouchers.filter((v) => v.active);
    return active.length > 0 ? active : DEFAULT_PROMO_VOUCHERS;
  }, [vouchers]);

  useEffect(() => {
    if (!item) return;
    setErrorMsg(null);
    if (item.resumeOrder) {
      setActiveOrder(item.resumeOrder);
      setPaymentMethod(item.resumeOrder.paymentMethod);
      setCustomerName(item.resumeOrder.customerName);
      setCustomerPhone(item.resumeOrder.customerPhone);
      setVisitDate(item.resumeOrder.visitDate);
      setQty(item.resumeOrder.qty);
      setStep(item.resumeOrder.status === 'paid' || item.resumeOrder.status === 'used' ? 4 : 3);
      setSecondsLeft(15 * 60);
      return;
    }
    setStep(1);
    setActiveOrder(null);
    setQty(item.defaultQty || 1);
    setVisitDate(getTodayIso());
    setAppliedVoucher(null);
    setVoucherInput('');
    setNotes('');
    setPaymentMethod('qris');
    setCustomerName(profile?.displayName || user?.displayName || '');
    setCustomerPhone(profile?.phone || '');
    setSecondsLeft(15 * 60);
  }, [item, profile?.displayName, profile?.phone, user?.displayName]);

  useEffect(() => {
    if (step !== 3) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [step]);

  if (!item) return null;

  const subtotal = item.unitPrice * qty;
  const discount = computeDiscount(subtotal, appliedVoucher);
  const totalAmount = Math.max(0, subtotal - discount);
  const walletBalance = profile?.saldo ?? localSuroPayBalance;
  const earnedPoints = Math.max(25, Math.round(totalAmount / 1000));

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleApplyVoucher = (codeRaw: string) => {
    const code = codeRaw.trim().toUpperCase();
    if (!code) {
      setAppliedVoucher(null);
      return;
    }
    const found = availableVouchers.find((v) => v.code.toUpperCase() === code && v.active);
    if (!found) {
      setErrorMsg(`Kode voucher "${code}" tidak ditemukan atau tidak aktif.`);
      return;
    }
    if (subtotal < found.minSpend) {
      setErrorMsg(`Minimal transaksi Rp ${found.minSpend.toLocaleString('id-ID')} untuk kode ${found.code}.`);
      return;
    }
    setErrorMsg(null);
    setAppliedVoucher(found);
    setVoucherInput(found.code);
    onToast('Voucher diterapkan!', found.title);
  };

  const handleProceedToPayment = () => {
    setErrorMsg(null);
    if (!customerName.trim()) {
      setErrorMsg('Mohon isi nama lengkap pemesan.');
      return;
    }
    if (!customerPhone.trim()) {
      setErrorMsg('Mohon isi nomor WhatsApp / telepon untuk E-Ticket.');
      return;
    }
    setStep(2);
  };

  const handleCreatePendingOrder = async () => {
    setErrorMsg(null);
    if (!user) {
      const signed = await signInWithGoogle();
      if (!signed) {
        setErrorMsg('Silakan masuk dengan Google terlebih dahulu agar E-Ticket tersimpan di cloud.');
        return;
      }
    }
    const activeUser = user;
    if (!activeUser) return;

    if (paymentMethod === 'suropay' && walletBalance < totalAmount) {
      setErrorMsg(`Saldo SuroPay (Rp ${walletBalance.toLocaleString('id-ID')}) tidak cukup. Pilih QRIS atau isi saldo.`);
      return;
    }

    setBusy(true);
    try {
      const orderId = generateDocId('ord');
      const bookingCode = generateBookingCode();
      const orderPayload: Omit<OrderRecord, 'createdAt' | 'updatedAt'> = {
        id: orderId,
        bookingCode,
        ownerId: activeUser.uid,
        userEmail: activeUser.email || '',
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        itemType: item.type,
        itemId: item.id,
        itemTitle: item.title,
        itemAddress: item.address || 'Kota Surabaya, Jawa Timur',
        itemPhone: item.phone || '',
        visitDate,
        qty,
        unitPrice: item.unitPrice,
        discount,
        voucherCode: appliedVoucher?.code || '',
        totalAmount,
        paymentMethod,
        status: 'pending',
        notes: notes.trim(),
      };
      await createOrder(orderPayload);
      await recordUsageLog(
        { uid: activeUser.uid, email: activeUser.email },
        'CHECKOUT_CREATE',
        `${bookingCode} • ${item.title} (Rp ${totalAmount.toLocaleString('id-ID')})`,
        window.location.pathname
      );
      setActiveOrder(orderPayload as OrderRecord);
      setSecondsLeft(15 * 60);
      setStep(3);
    } catch {
      setErrorMsg('Gagal membuat pesanan di cloud. Coba periksa koneksi lalu ulangi.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!activeOrder || !user) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      await confirmOrderPayment(activeOrder.id, paymentMethod);
      const suroPayDeducted = paymentMethod === 'suropay' ? activeOrder.totalAmount : 0;
      const nextSaldo = Math.max(0, (profile?.saldo ?? localSuroPayBalance) - suroPayDeducted);
      const nextPoin = (profile?.poin ?? localSpoin) + earnedPoints;
      const nextTotalOrders = (profile?.totalOrders ?? 0) + 1;
      const nextPlanId: PlanId = item.planId ? mapUiPlanToCloud(item.planId) : (profile?.activePlanId || 'free');

      await updateUserWalletAfterCheckout(user.uid, {
        poin: nextPoin,
        saldo: nextSaldo,
        activePlanId: nextPlanId,
        totalOrders: nextTotalOrders,
      });

      setLocalProfilePatch({
        poin: nextPoin,
        saldo: nextSaldo,
        activePlanId: nextPlanId,
        totalOrders: nextTotalOrders,
      });

      await recordUsageLog(
        { uid: user.uid, email: user.email },
        'PAYMENT_PAID',
        `Lunas ${activeOrder.bookingCode} via ${paymentMethod.toUpperCase()} • ${activeOrder.itemTitle}`,
        window.location.pathname
      );

      const paidOrder: OrderRecord = { ...activeOrder, status: 'paid', paymentMethod };
      setActiveOrder(paidOrder);
      onOrderSuccess(paidOrder, {
        earnedPoints,
        suroPayDeducted,
        activatedPlan: item.planId,
      });
      setStep(4);
      onToast('Pembayaran Berhasil!', `E-Ticket ${activeOrder.bookingCode} siap digunakan.`);
    } catch {
      setErrorMsg('Gagal mengonfirmasi pembayaran ke cloud. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!activeOrder || !user) return;
    setBusy(true);
    try {
      await cancelOrderByOwner(activeOrder.id);
      await recordUsageLog(
        { uid: user.uid, email: user.email },
        'ORDER_CANCELLED',
        `Batal ${activeOrder.bookingCode} • ${activeOrder.itemTitle}`,
        window.location.pathname
      );
      onToast('Pesanan dibatalkan', activeOrder.bookingCode);
      onClose();
    } catch {
      setErrorMsg('Gagal membatalkan pesanan.');
    } finally {
      setBusy(false);
    }
  };

  const stepLabels = ['Isi Data', 'Metode', 'Bayar QRIS', 'E-Ticket'];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[560px] rounded-3xl bg-white shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col sg-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Green Header & Stepper */}
        <div
          className="px-5 pt-4 pb-3.5 text-white shrink-0 no-print"
          style={{ background: 'linear-gradient(135deg, #155C14 0%, #1F8A1C 100%)' }}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
                Checkout Resmi SuroGuide
              </p>
              <h3 className="font-display text-[17px] font-extrabold truncate">
                {step === 4 ? 'E-Ticket & Bukti Lunas' : item.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup checkout"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            {stepLabels.map((lbl, idx) => {
              const sNum = (idx + 1) as 1 | 2 | 3 | 4;
              const active = step >= sNum;
              return (
                <div key={lbl} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className={`h-1.5 w-full rounded-full transition-all ${
                      active ? 'bg-[#76D418]' : 'bg-white/25'
                    }`}
                  />
                  <span
                    className={`text-[10.5px] font-bold ${
                      step === sNum ? 'text-white' : active ? 'text-[#DCF9C2]' : 'text-white/55'
                    }`}
                  >
                    {sNum}. {lbl}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {errorMsg ? (
            <div className="p-3 rounded-2xl bg-[#FFE1E3] text-[#D91B24] text-[12.5px] font-semibold">
              {errorMsg}
            </div>
          ) : null}

          {/* STEP 1: ISI DATA */}
          {step === 1 ? (
            <>
              <div className="p-3.5 rounded-2xl bg-[#F4FBF3] border border-[#1F8A1C]/15 space-y-1.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[#1F8A1C]">
                      {item.type}
                    </span>
                    <p className="font-display text-[15px] font-extrabold text-[#0F1F12]">
                      {item.title}
                    </p>
                  </div>
                  <p className="font-display text-[15px] font-extrabold text-[#1F8A1C] tabular-nums shrink-0">
                    Rp {item.unitPrice.toLocaleString('id-ID')}
                  </p>
                </div>
                {item.address ? (
                  <p className="text-[12px] text-[#4C6250] flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#1F8A1C]" />
                    <span>{item.address}</span>
                  </p>
                ) : null}
                {item.phone ? (
                  <p className="text-[12px] text-[#4C6250] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 shrink-0 text-[#1F8A1C]" />
                    <span>{item.phone}</span>
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[12px] font-bold text-[#344A37] flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#1F8A1C]" />
                    {item.type === 'premium' ? 'Tanggal Aktif' : 'Tanggal Kunjungan'}
                  </span>
                  <input
                    type="date"
                    value={visitDate}
                    min={getTodayIso()}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-black/15 text-[13px]"
                  />
                </label>

                <div className="space-y-1">
                  <span className="text-[12px] font-bold text-[#344A37] block">
                    Jumlah {item.type === 'hotel' ? 'Kamar' : item.type === 'premium' ? 'Paket' : 'Tiket / Tamu'}
                  </span>
                  <div className="min-h-[42px] px-2 rounded-xl border border-black/15 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      disabled={item.type === 'premium'}
                      className="w-8 h-8 rounded-lg bg-[#EBF9E8] text-[#155C14] flex items-center justify-center disabled:opacity-40"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-display font-extrabold text-[15px] tabular-nums">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(20, q + 1))}
                      disabled={item.type === 'premium'}
                      className="w-8 h-8 rounded-lg bg-[#EBF9E8] text-[#155C14] flex items-center justify-center disabled:opacity-40"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-[12.5px] font-extrabold text-[#0F1F12]">Data Pemesan (E-Ticket)</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama Lengkap"
                    className="w-full min-h-[42px] px-3.5 rounded-xl border border-black/15 text-[13px]"
                  />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="No. WhatsApp (cth: 0812...)"
                    className="w-full min-h-[42px] px-3.5 rounded-xl border border-black/15 text-[13px]"
                  />
                </div>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan tambahan (opsional, cth: meja dekat jendela / jam check-in)"
                  className="w-full min-h-[40px] px-3.5 rounded-xl border border-black/15 text-[12.5px]"
                />
              </div>

              {/* Voucher Selector */}
              <div className="space-y-2">
                <span className="text-[12px] font-bold text-[#344A37] flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-[#1F8A1C]" />
                  Kode Voucher Promo
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                    placeholder="Masukkan kode (cth: SURO-DEST50)"
                    className="flex-1 min-h-[40px] px-3.5 rounded-xl border border-black/15 font-mono text-[12.5px]"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyVoucher(voucherInput)}
                    className="px-4 min-h-[40px] rounded-xl bg-[#1F8A1C] text-white text-[12.5px] font-bold"
                  >
                    Pakai
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {availableVouchers.slice(0, 3).map((v) => (
                    <button
                      key={v.code}
                      type="button"
                      onClick={() => handleApplyVoucher(v.code)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        appliedVoucher?.code === v.code
                          ? 'bg-[#1F8A1C] text-white border-[#1F8A1C]'
                          : 'bg-[#F4FBF3] text-[#155C14] border-[#1F8A1C]/20 hover:bg-[#E2F6DF]'
                      }`}
                    >
                      {v.code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Summary */}
              <div className="p-3.5 rounded-2xl bg-[#F8FAF8] border border-black/8 space-y-1.5 text-[13px]">
                <div className="flex justify-between text-[#4C6250]">
                  <span>Subtotal ({qty}×)</span>
                  <span className="tabular-nums font-semibold">Rp {subtotal.toLocaleString('id-ID')}</span>
                </div>
                {discount > 0 ? (
                  <div className="flex justify-between text-[#168020]">
                    <span>Diskon Voucher ({appliedVoucher?.code})</span>
                    <span className="tabular-nums font-bold">-Rp {discount.toLocaleString('id-ID')}</span>
                  </div>
                ) : null}
                <div className="pt-2 border-t border-black/10 flex justify-between items-center">
                  <span className="font-display font-extrabold text-[#0F1F12]">Total Bayar</span>
                  <span className="font-display text-[19px] font-extrabold text-[#1F8A1C] tabular-nums">
                    Rp {totalAmount.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleProceedToPayment}
                className="w-full min-h-[46px] rounded-2xl bg-[#1F8A1C] hover:bg-[#176D15] text-white font-display font-extrabold text-[14.5px] transition-colors"
              >
                Lanjut ke Pembayaran
              </button>
            </>
          ) : null}

          {/* STEP 2: PILIH METODE PEMBAYARAN */}
          {step === 2 ? (
            <>
              <div className="p-3.5 rounded-2xl bg-[#EBF9E8] flex items-center justify-between">
                <div>
                  <p className="text-[11.5px] font-semibold text-[#344A37]">Total Tagihan</p>
                  <p className="font-display text-[21px] font-extrabold text-[#155C14] tabular-nums">
                    Rp {totalAmount.toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="text-right text-[11px] font-bold text-[#1F8A1C]">
                  Bonus +{earnedPoints} S-Poin
                </div>
              </div>

              {!user ? (
                <div className="p-3.5 rounded-2xl border border-[#1F8A1C]/25 bg-[#F4FBF3] flex items-center justify-between gap-3">
                  <p className="text-[12px] text-[#344A37]">
                    Masuk Google agar pesanan & E-Ticket tersimpan di akun cloud Anda.
                  </p>
                  <button
                    type="button"
                    onClick={() => signInWithGoogle()}
                    className="px-3.5 py-2 rounded-xl bg-[#1F8A1C] text-white text-[12px] font-bold shrink-0"
                  >
                    Masuk Google
                  </button>
                </div>
              ) : null}

              <div className="space-y-2.5">
                {[
                  {
                    id: 'qris' as PaymentMethod,
                    title: 'QRIS Instan (Semua Bank & E-Wallet)',
                    desc: 'Scan dari BCA, Mandiri, BRI, GoPay, OVO, DANA, ShopeePay',
                    badge: 'Direkomendasikan',
                    icon: QrCode,
                  },
                  {
                    id: 'suropay' as PaymentMethod,
                    title: 'SuroPay Wallet',
                    desc: `Saldo tersedia: Rp ${walletBalance.toLocaleString('id-ID')}`,
                    badge: 'Cashback Poin',
                    icon: Wallet,
                  },
                  {
                    id: 'va_bca' as PaymentMethod,
                    title: 'Virtual Account Bank',
                    desc: 'BCA / Mandiri / BRI — verifikasi instan',
                    badge: 'Otomatis',
                    icon: CreditCard,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const selected = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`w-full p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 transition-all ${
                        selected
                          ? 'border-[#1F8A1C] bg-[#F4FBF3]'
                          : 'border-black/10 hover:border-[#1F8A1C]/40'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          selected ? 'bg-[#1F8A1C] text-white' : 'bg-[#F0F2F0] text-[#344A37]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display text-[13.5px] font-bold text-[#0F1F12]">
                            {opt.title}
                          </span>
                          <span className="text-[10px] font-bold text-[#155C14] bg-[#DCF9C2] px-2 py-0.5 rounded-full">
                            {opt.badge}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#607563] mt-0.5">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[46px] px-4 rounded-2xl bg-[#F0F2F0] text-[#344A37] font-bold text-[13.5px]"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCreatePendingOrder}
                  className="flex-1 min-h-[46px] rounded-2xl bg-[#1F8A1C] hover:bg-[#176D15] disabled:opacity-60 text-white font-display font-extrabold text-[14.5px]"
                >
                  {busy ? 'Membuat Pesanan...' : `Buat Tagihan ${paymentMethod === 'qris' ? 'QRIS' : paymentMethod === 'suropay' ? 'SuroPay' : 'VA'}`}
                </button>
              </div>
            </>
          ) : null}

          {/* STEP 3: INSTRUKSI & KODE QRIS */}
          {step === 3 && activeOrder ? (
            <>
              <div className="rounded-2xl p-3 bg-[#FEF3C7] text-[#92400E] flex items-center justify-between gap-2 text-[12.5px] font-bold">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 shrink-0" />
                  Selesaikan pembayaran sebelum
                </span>
                <span className="font-mono text-[14px] tabular-nums">{formatTimer(secondsLeft)}</span>
              </div>

              <div className="rounded-3xl border-2 border-[#1F8A1C]/25 bg-white p-4 text-center space-y-3 shadow-sm">
                <div className="flex items-center justify-between text-[11.5px] pb-2 border-b border-black/8">
                  <span className="font-display font-extrabold text-[#155C14] tracking-wide">
                    {paymentMethod === 'qris'
                      ? 'QRIS • NASIONAL'
                      : paymentMethod === 'suropay'
                      ? 'SUROPAY WALLET'
                      : 'VIRTUAL ACCOUNT BCA'}
                  </span>
                  <span className="font-mono font-bold text-[#344A37]">
                    {activeOrder.bookingCode}
                  </span>
                </div>

                {paymentMethod === 'qris' ? (
                  <>
                    <p className="text-[12px] font-bold text-[#0F1F12]">
                      Merchant: SuroGuide Official Surabaya
                    </p>
                    <div className="flex justify-center">
                      <SGQRCode size={172} />
                    </div>
                    <p className="text-[11px] text-[#607563]">
                      Scan kode QRIS dengan aplikasi bank / e-wallet Anda (simulasi pembayaran terverifikasi).
                    </p>
                  </>
                ) : paymentMethod === 'va_bca' ? (
                  <div className="p-4 rounded-2xl bg-[#F4FBF3] space-y-1.5">
                    <p className="text-[12px] text-[#607563]">Nomor Virtual Account</p>
                    <div className="flex items-center justify-center gap-2">
                      <span className="font-mono text-[20px] font-extrabold text-[#155C14] tracking-wider">
                        8807 0819 9887 2361
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText('8807081998872361').catch(() => {});
                          onToast('Nomor VA disalin');
                        }}
                        className="p-1.5 rounded-lg bg-white border border-black/10"
                      >
                        <Copy className="w-3.5 h-3.5 text-[#1F8A1C]" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#F4FBF3] space-y-1">
                    <p className="text-[12px] text-[#607563]">Debit Otomatis SuroPay</p>
                    <p className="font-display text-[15px] font-extrabold text-[#155C14]">
                      Saldo Anda cukup untuk pembayaran instan
                    </p>
                  </div>
                )}

                <div className="pt-2 border-t border-black/8 flex items-center justify-between">
                  <span className="text-[12.5px] font-semibold text-[#4C6250]">Nominal Tepat</span>
                  <span className="font-display text-[20px] font-extrabold text-[#1F8A1C] tabular-nums">
                    Rp {activeOrder.totalAmount.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11.5px] text-[#4C6250] bg-[#F4FBF3] p-2.5 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-[#1F8A1C] shrink-0" />
                <span>
                  Mode simulasi siap pakai: tekan konfirmasi di bawah untuk menerbitkan E-Ticket & menyimpan ke riwayat akun Anda.
                </span>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleConfirmPayment}
                  className="w-full min-h-[48px] rounded-2xl bg-[#1F8A1C] hover:bg-[#176D15] disabled:opacity-60 text-white font-display font-extrabold text-[14.5px]"
                >
                  {busy ? 'Memverifikasi Pembayaran...' : 'Saya Sudah Membayar (Terbitkan E-Ticket)'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCancelOrder}
                  className="w-full min-h-[40px] rounded-xl text-[#D91B24] hover:bg-[#FFE1E3]/60 text-[12.5px] font-bold"
                >
                  Batalkan Pesanan
                </button>
              </div>
            </>
          ) : null}

          {/* STEP 4: E-TICKET RESMI (ALA TRAVELOKA) */}
          {step === 4 && activeOrder ? (
            <div className="sg-eticket-print space-y-4">
              <div className="text-center space-y-1.5">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#DFF7E1] text-[#168020] flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="font-display text-[20px] font-extrabold text-[#0F1F12]">
                  {activeOrder.status === 'used' ? 'Tiket Telah Digunakan' : 'Pembayaran Berhasil!'}
                </h4>
                <p className="text-[12.5px] text-[#4C6250]">
                  E-Ticket resmi tersimpan di Cloud & dikirim ke{' '}
                  <span className="font-bold text-[#0F1F12]">{activeOrder.userEmail}</span>
                </p>
              </div>

              {/* Ticket Card */}
              <div className="rounded-3xl border-2 border-[#1F8A1C]/25 bg-[#F9FDF8] overflow-hidden shadow-sm">
                <div
                  className="px-4 py-3 text-white flex items-center justify-between"
                  style={{ background: 'linear-gradient(135deg, #155C14 0%, #1F8A1C 100%)' }}
                >
                  <div className="flex items-center gap-2">
                    <Ticket className="w-4.5 h-4.5 text-[#A3E635]" />
                    <span className="font-display text-[13.5px] font-extrabold">E-TICKET SUROGUIDE</span>
                  </div>
                  <span className="text-[10.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#76D418] text-[#0F1F12]">
                    {activeOrder.status === 'used' ? 'CHECKED-IN' : 'LUNAS'}
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-dashed border-black/15">
                    <div>
                      <p className="text-[11px] text-[#607563] uppercase font-bold">Kode Booking</p>
                      <div className="flex items-center gap-1.5">
                        <p className="font-mono text-[17px] font-extrabold text-[#155C14]">
                          {activeOrder.bookingCode}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(activeOrder.bookingCode).catch(() => {});
                            onToast('Kode booking disalin', activeOrder.bookingCode);
                          }}
                          className="p-1 rounded-md hover:bg-[#E2F6DF] no-print"
                        >
                          <Copy className="w-3.5 h-3.5 text-[#1F8A1C]" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-[#607563] uppercase font-bold">Total Lunas</p>
                      <p className="font-display text-[16px] font-extrabold text-[#1F8A1C] tabular-nums">
                        Rp {activeOrder.totalAmount.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-[12.5px]">
                    <div>
                      <p className="text-[11px] text-[#607563]">Item / Destinasi</p>
                      <p className="font-bold text-[#0F1F12]">{activeOrder.itemTitle}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#607563]">Tanggal & Jumlah</p>
                      <p className="font-bold text-[#0F1F12]">
                        {activeOrder.visitDate} · {activeOrder.qty}×
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#607563]">Nama Pemesan</p>
                      <p className="font-bold text-[#0F1F12]">{activeOrder.customerName}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#607563]">Metode Bayar</p>
                      <p className="font-bold text-[#0F1F12] uppercase">{activeOrder.paymentMethod}</p>
                    </div>
                  </div>

                  {activeOrder.itemAddress ? (
                    <p className="text-[11.5px] text-[#4C6250] flex items-start gap-1.5 pt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#1F8A1C] mt-0.5 shrink-0" />
                      <span>{activeOrder.itemAddress}</span>
                    </p>
                  ) : null}

                  <div className="pt-3 border-t border-dashed border-black/15 flex flex-col items-center gap-1.5">
                    <SGQRCode size={120} />
                    <p className="text-[11px] font-semibold text-[#4C6250]">
                      Tunjukkan QR ini kepada petugas di lokasi untuk check-in
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[44px] rounded-xl border border-[#1F8A1C]/35 text-[#155C14] font-bold text-[13px] inline-flex items-center justify-center gap-1.5 hover:bg-[#F4FBF3]"
                >
                  <Printer className="w-4 h-4" />
                  Cetak / PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMyOrders();
                  }}
                  className="min-h-[44px] rounded-xl bg-[#EBF9E8] text-[#155C14] font-bold text-[13px] hover:bg-[#DCF9C2]"
                >
                  Tiket Saya
                </button>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[44px] rounded-2xl bg-[#1F8A1C] text-white font-display font-extrabold text-[14px] no-print"
              >
                Selesai
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
