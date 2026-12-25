import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, QrCode, RefreshCw, Ticket, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchUserOrders,
  formatFirestoreTimestamp,
  type OrderRecord,
  type OrderStatus,
} from '../../lib/firestoreService';

interface SGMyOrdersModalProps {
  open: boolean;
  onClose: () => void;
  onResumeOrViewOrder: (order: OrderRecord) => void;
}

const STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  pending: { label: 'Menunggu Bayar', cls: 'bg-[#FEF3C7] text-[#92400E]' },
  paid: { label: 'Lunas • Siap Pakai', cls: 'bg-[#DFF7E1] text-[#168020]' },
  used: { label: 'Sudah Check-In', cls: 'bg-[#E2E8F0] text-[#334155]' },
  cancelled: { label: 'Dibatalkan', cls: 'bg-[#FFE1E3] text-[#D91B24]' },
};

export const SGMyOrdersModal: React.FC<SGMyOrdersModalProps> = ({
  open,
  onClose,
  onResumeOrViewOrder,
}) => {
  const { user, signInWithGoogle } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const list = await fetchUserOrders(user.uid);
      setOrders(list);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (open && user) {
      loadOrders();
    }
  }, [open, user, loadOrders]);

  if (!open) return null;

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl max-h-[86dvh] flex flex-col overflow-hidden sg-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-black/8 shrink-0">
          <h3 className="font-display text-[17px] font-extrabold text-[#0F1F12] flex items-center gap-2">
            <Ticket className="w-5 h-5 text-[#1F8A1C]" />
            Pesanan & E-Ticket Saya
          </h3>
          <div className="flex items-center gap-1.5">
            {user ? (
              <button
                type="button"
                onClick={loadOrders}
                aria-label="Segarkan daftar"
                className="w-8 h-8 rounded-full bg-[#F0F2F0] flex items-center justify-center text-[#344A37]"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="w-8 h-8 rounded-full bg-[#F0F2F0] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!user ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-[13.5px] text-[#4C6250]">
              Masuk dengan akun Google untuk melihat seluruh pesanan, kode QRIS, dan E-Ticket Anda di cloud.
            </p>
            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="min-h-[44px] px-5 rounded-2xl bg-[#1F8A1C] text-white font-bold text-[13.5px]"
            >
              Masuk dengan Google
            </button>
          </div>
        ) : (
          <>
            <div className="flex gap-1.5 py-3 overflow-x-auto sg-scroll-x shrink-0">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'pending', label: 'Menunggu' },
                  { id: 'paid', label: 'Lunas' },
                  { id: 'used', label: 'Check-In' },
                  { id: 'cancelled', label: 'Batal' },
                ] as { id: 'all' | OrderStatus; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap shrink-0 ${
                    filter === tab.id
                      ? 'bg-[#1F8A1C] text-white'
                      : 'bg-[#F0F2F0] text-[#344A37]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="overflow-y-auto space-y-2.5 flex-1">
              {loading ? (
                <p className="text-center py-8 text-[13px] text-[#607563]">Memuat pesanan dari cloud...</p>
              ) : filtered.length === 0 ? (
                <div className="py-10 text-center space-y-1">
                  <p className="font-display font-bold text-[14px] text-[#0F1F12]">
                    Belum ada pesanan
                  </p>
                  <p className="text-[12px] text-[#607563]">
                    Pesan tiket wisata, hotel, kuliner, event, atau Premium untuk melihat E-Ticket di sini.
                  </p>
                </div>
              ) : (
                filtered.map((ord) => {
                  const badge = STATUS_BADGE[ord.status];
                  return (
                    <div
                      key={ord.id}
                      className="p-3.5 rounded-2xl border border-black/10 bg-[#FAFDF9] space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-mono text-[11px] font-bold text-[#607563]">
                            {ord.bookingCode}
                          </span>
                          <p className="font-display text-[14px] font-extrabold text-[#0F1F12] truncate">
                            {ord.itemTitle}
                          </p>
                        </div>
                        <span
                          className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[12px] text-[#4C6250]">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#1F8A1C]" />
                          {ord.visitDate} · {ord.qty}×
                        </span>
                        <span className="font-display font-extrabold text-[#1F8A1C] tabular-nums">
                          Rp {ord.totalAmount.toLocaleString('id-ID')}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-black/6">
                        <span className="text-[10.5px] text-[#607563]">
                          {formatFirestoreTimestamp(ord.createdAt)}
                        </span>
                        {ord.status !== 'cancelled' ? (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onResumeOrViewOrder(ord);
                            }}
                            className="px-3 py-1 rounded-lg bg-[#1F8A1C] text-white text-[11.5px] font-bold inline-flex items-center gap-1"
                          >
                            <QrCode className="w-3 h-3" />
                            {ord.status === 'pending' ? 'Bayar QRIS' : 'Lihat E-Ticket'}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
