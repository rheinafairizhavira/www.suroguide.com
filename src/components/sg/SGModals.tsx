import React, { useState } from 'react';
import {
  Coins,
  Copy,
  LogIn,
  LogOut,
  QrCode,
  RefreshCw,
  Search,
  Smartphone,
  Ticket,
  TicketPercent,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { CatalogPlace } from '../../data/catalogLoader';
import { PWAInstallButton } from '../PWAInstallButton';
import { COUPON_BANNERS, TRAVEL_PLACES, type SGPageId, type TravelPlace } from '../../data/figmaData';
import { SGPremiumModal } from './SGPremiumModal';

export type ActiveModalType =
  | null
  | 'search'
  | 'spoin'
  | 'voucher'
  | 'suropay'
  | 'scan'
  | 'premium'
  | 'profile';

interface SGModalsProps {
  modal: ActiveModalType;
  onClose: () => void;
  spoin: number;
  suroPayBalance: number;
  claimedCodes: string[];
  onClaimCode: (code: string, title: string) => void;
  onRedeemPoin: (cost: number, label: string) => void;
  onTopUp: (amount: number) => void;
  onOpenPlace: (place: TravelPlace) => void;
  onNavigate: (page: SGPageId) => void;
  onOpenMobile: () => void;
  onOpenMyOrders?: () => void;
  officialPlaces?: CatalogPlace[];
  onSelectOfficialPlace?: (place: CatalogPlace) => void;
  onToast: (title: string, desc?: string) => void;
  activePlanId?: 'free' | 'pass3' | 'pass7' | 'monthly';
  onSelectPlan?: (planId: 'free' | 'pass3' | 'pass7' | 'monthly', title: string, price: string) => void;
}

export const SGModals: React.FC<SGModalsProps> = ({
  modal,
  onClose,
  spoin,
  suroPayBalance,
  claimedCodes,
  onClaimCode,
  onRedeemPoin,
  onTopUp,
  onOpenPlace,
  onNavigate,
  onOpenMobile,
  onOpenMyOrders,
  officialPlaces = [],
  onSelectOfficialPlace,
  onToast,
  activePlanId = 'free',
  onSelectPlan,
}) => {
  const {
    user,
    profile,
    authBusy,
    authError,
    signInWithGoogle,
    switchGoogleAccount,
    signOutUser,
  } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [topUpAmount, setTopUpAmount] = useState(200000);

  if (!modal) return null;

  if (modal === 'premium') {
    return (
      <SGPremiumModal
        onClose={onClose}
        activePlanId={activePlanId}
        onSelectPlan={(planId, title, price) => {
          if (onSelectPlan) {
            onSelectPlan(planId, title, price);
          } else {
            onToast(`${title} dipilih (${price})`, 'Berlaku di mode simulasi SuroGuide.');
          }
        }}
      />
    );
  }

  const q = searchQuery.trim().toLowerCase();
  const matchedPlaces = TRAVEL_PLACES.filter((p) => {
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.categoryLabel.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q)
    );
  }).slice(0, 5);

  const matchedOfficial = q
    ? officialPlaces
        .filter(
          (p) =>
            p.active &&
            (p.name.toLowerCase().includes(q) ||
              p.addr.toLowerCase().includes(q) ||
              p.area.toLowerCase().includes(q) ||
              p.cat.toLowerCase().includes(q))
        )
        .slice(0, 8)
    : officialPlaces.filter((p) => p.active).slice(0, 4);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl sg-fade-up max-h-[84dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-black/8 shrink-0">
          <h3 className="font-display text-[17px] font-extrabold text-[#0F1F12] flex items-center gap-2">
            {modal === 'search' ? <><Search className="w-4.5 h-4.5 text-[#1F8A1C]" />Cari di Surabaya</> : null}
            {modal === 'spoin' ? <><Coins className="w-4.5 h-4.5 text-[#F59E0B]" />Tukarkan S-Poin</> : null}
            {modal === 'voucher' ? <><TicketPercent className="w-4.5 h-4.5 text-[#1F8A1C]" />Voucher Kamu</> : null}
            {modal === 'suropay' ? <><Wallet className="w-4.5 h-4.5 text-[#1F8A1C]" />Isi Saldo SuroPay</> : null}
            {modal === 'scan' ? <><QrCode className="w-4.5 h-4.5 text-[#1F8A1C]" />Scan QR SuroGuide</> : null}
            {modal === 'profile' ? <>Akun & Pengaturan</> : null}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-9 h-9 rounded-full bg-[#F0F2F0] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="pt-4 overflow-y-auto space-y-3">
          {modal === 'search' ? (
            <>
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Cari di ${officialPlaces.length > 0 ? officialPlaces.length.toLocaleString('id-ID') + '+' : ''} resto, kafe, bar & wisata Surabaya...`}
                className="w-full min-h-[44px] px-4 rounded-2xl border border-black/15 text-[13.5px]"
              />
              <div className="space-y-2">
                {matchedPlaces.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => {
                      onOpenPlace(place);
                      onClose();
                    }}
                    className="w-full p-3 rounded-2xl bg-[#F4FBF3] hover:bg-[#E2F6DF] text-left flex items-center justify-between gap-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-[13.5px] font-bold text-[#0F1F12] truncate">
                        {place.name}
                      </p>
                      <p className="text-[11.5px] text-[#607563] truncate">
                        {place.categoryLabel} · {place.address}
                      </p>
                    </div>
                    <span className="text-[12px] font-bold text-[#1F8A1C] tabular-nums shrink-0">
                      {place.price === 0 ? 'Gratis' : `Rp ${place.price.toLocaleString('id-ID')}`}
                    </span>
                  </button>
                ))}
                {matchedOfficial.length > 0 ? (
                  <div className="pt-2 border-t border-black/8 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#607563]">
                      Data Resmi Disbudpar Surabaya ({officialPlaces.length.toLocaleString('id-ID')})
                    </p>
                    {matchedOfficial.map((place) => (
                      <button
                        key={place.id}
                        type="button"
                        onClick={() => {
                          if (onSelectOfficialPlace) onSelectOfficialPlace(place);
                          onClose();
                        }}
                        className="w-full p-3 rounded-2xl bg-white border border-black/10 hover:bg-[#F4FBF3] text-left flex items-center justify-between gap-2 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-[13px] font-bold text-[#0F1F12] truncate">
                            {place.name}
                          </p>
                          <p className="text-[11px] text-[#607563] truncate">
                            {place.cat} · {place.area} · {place.addr}
                          </p>
                        </div>
                        <span className="text-[11.5px] font-bold text-[#1F8A1C] tabular-nums shrink-0">
                          Pesan
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </>
          ) : null}

          {modal === 'spoin' ? (
            <>
              <div className="rounded-2xl p-4 bg-[#EBF9E8] flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#344A37]">Saldo S-Poin aktif</span>
                <span className="font-display text-[22px] font-extrabold text-[#1F8A1C] tabular-nums">
                  {spoin.toLocaleString('id-ID')}
                </span>
              </div>
              {[
                { label: 'Voucher Suroboyo Bus 50%', cost: 300 },
                { label: 'Diskon Rawon Kalkulator Rp 15.000', cost: 450 },
                { label: 'Upgrade Slot Lemari Digital +10', cost: 600 },
              ].map((reward) => (
                <div
                  key={reward.label}
                  className="p-3 rounded-2xl border border-black/10 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-[13px] font-bold text-[#0F1F12]">{reward.label}</p>
                    <p className="text-[11.5px] text-[#607563] tabular-nums">{reward.cost} S-Poin</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRedeemPoin(reward.cost, reward.label)}
                    disabled={spoin < reward.cost}
                    className="px-3.5 py-2 rounded-xl bg-[#1F8A1C] disabled:opacity-40 text-white text-[12px] font-bold shrink-0"
                  >
                    Tukar
                  </button>
                </div>
              ))}
            </>
          ) : null}

          {modal === 'voucher' ? (
            <div className="space-y-2.5">
              {COUPON_BANNERS.map((cp) => {
                const claimed = claimedCodes.includes(cp.code);
                return (
                  <div
                    key={cp.id}
                    className="p-3.5 rounded-2xl border border-[#1F8A1C]/20 bg-[#F4FBF3] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold text-[#1F8A1C]">{cp.discount}</p>
                        <p className="font-display text-[14px] font-extrabold text-[#0F1F12]">
                          {cp.title}
                        </p>
                        <p className="text-[12px] text-[#607563]">{cp.subtitle}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[12px] font-bold bg-white px-2.5 py-1 rounded-lg border border-black/10">
                        {cp.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (claimed) {
                            navigator.clipboard?.writeText(cp.code).catch(() => {});
                            onToast('Kode voucher disalin', cp.code);
                          } else {
                            onClaimCode(cp.code, cp.title);
                          }
                        }}
                        className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold inline-flex items-center gap-1 ${
                          claimed
                            ? 'bg-[#DFF7E1] text-[#168020]'
                            : 'bg-[#1F8A1C] text-white'
                        }`}
                      >
                        {claimed ? <><Copy className="w-3.5 h-3.5" />Salin Kode</> : 'Klaim'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          {modal === 'suropay' ? (
            <>
              <div className="rounded-2xl p-4 text-white" style={{ background: 'linear-gradient(135deg, #196C15 0%, #2AA127 100%)' }}>
                <p className="text-[12px] text-white/80">Saldo SuroPay saat ini</p>
                <p className="font-display text-[26px] font-extrabold tabular-nums mt-0.5">
                  Rp {suroPayBalance.toLocaleString('id-ID')}
                </p>
              </div>
              <p className="text-[12.5px] font-semibold text-[#344A37]">Pilih nominal isi saldo</p>
              <div className="grid grid-cols-3 gap-2">
                {[100000, 200000, 500000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setTopUpAmount(v)}
                    className={`min-h-[42px] rounded-xl text-[12.5px] font-bold tabular-nums border ${
                      topUpAmount === v
                        ? 'bg-[#1F8A1C] text-white border-[#1F8A1C]'
                        : 'bg-[#F0F2F0] text-[#0F1F12] border-transparent'
                    }`}
                  >
                    Rp {v / 1000}rb
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  onTopUp(topUpAmount);
                  onClose();
                }}
                className="w-full min-h-[46px] rounded-2xl bg-[#1F8A1C] text-white font-bold text-[14px]"
              >
                Konfirmasi Isi Saldo Rp {topUpAmount.toLocaleString('id-ID')}
              </button>
            </>
          ) : null}

          {modal === 'scan' ? (
            <div className="text-center space-y-3 py-2">
              <div className="w-44 h-44 mx-auto rounded-3xl border-4 border-[#1F8A1C] bg-[#F4FBF3] flex flex-col items-center justify-center gap-2">
                <QrCode className="w-16 h-16 text-[#1F8A1C]" />
                <span className="text-[11.5px] font-semibold text-[#344A37]">
                  Arahkan ke QR Suroboyo Bus / UMKM
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onToast('Pembayaran QR simulasi berhasil!', 'Cashback 50 S-Poin ditambahkan.');
                  onClose();
                }}
                className="w-full min-h-[44px] rounded-2xl bg-[#1F8A1C] text-white font-bold text-[13.5px]"
              >
                Simulasi Scan Berhasil
              </button>
            </div>
          ) : null}

          {modal === 'profile' ? (
            <div className="space-y-3">
              {authError ? (
                <div className="p-2.5 rounded-xl bg-[#FFE1E3] text-[#D91B24] text-[12px] font-semibold">
                  {authError}
                </div>
              ) : null}

              {user ? (
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F4FBF3] border border-[#1F8A1C]/15">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-[#1F8A1C] text-white font-display font-extrabold text-[17px] flex items-center justify-center shrink-0">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={profile?.displayName || user.displayName || 'Profil'}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (profile?.displayName || user.displayName || 'SG').slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[15px] font-extrabold text-[#0F1F12] truncate">
                      {profile?.displayName || user.displayName || 'Traveler Surabaya'}
                    </p>
                    <p className="text-[11.5px] text-[#607563] truncate">{user.email}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#DCF9C2] text-[#155C14] uppercase">
                        Member Cloud
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#344A37] border border-black/10 uppercase">
                        Paket: {profile?.activePlanId || activePlanId}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#F4FBF3] border border-[#1F8A1C]/20 text-center space-y-2.5">
                  <p className="font-display text-[14.5px] font-extrabold text-[#0F1F12]">
                    Masuk ke Cloud SuroGuide
                  </p>
                  <p className="text-[12px] text-[#4C6250]">
                    Simpan pesanan QRIS, E-Ticket, S-Poin, dan saldo SuroPay secara aman. Bisa berganti akun Google kapan saja.
                  </p>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={async () => {
                      const ok = await signInWithGoogle();
                      if (ok) onToast('Login Google berhasil!', `Selamat datang, ${ok.displayName}.`);
                    }}
                    className="w-full min-h-[44px] rounded-xl bg-[#1F8A1C] text-white font-bold text-[13.5px] inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <LogIn className="w-4 h-4" />
                    {authBusy ? 'Menghubungkan...' : 'Masuk dengan Google'}
                  </button>
                </div>
              )}

              {onOpenMyOrders ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMyOrders();
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-[#1F8A1C] text-white text-[13px] font-bold inline-flex items-center justify-center gap-2"
                >
                  <Ticket className="w-4 h-4" />
                  Pesanan & E-Ticket Saya
                </button>
              ) : null}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('itinerary');
                    onClose();
                  }}
                  className="min-h-[42px] rounded-xl bg-[#EBF9E8] text-[#176D15] text-[12.5px] font-bold"
                >
                  Itinerary Saya
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('ar-outfit');
                    onClose();
                  }}
                  className="min-h-[42px] rounded-xl bg-[#EBF9E8] text-[#176D15] text-[12.5px] font-bold"
                >
                  Lemari Digital
                </button>
              </div>

              {user ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={async () => {
                      const ok = await switchGoogleAccount();
                      if (ok) onToast('Berhasil ganti akun', ok.email);
                    }}
                    className="min-h-[40px] rounded-xl border border-[#1F8A1C]/30 text-[#155C14] text-[12px] font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Ganti Akun
                  </button>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={async () => {
                      await signOutUser();
                      onToast('Anda telah keluar');
                      onClose();
                    }}
                    className="min-h-[40px] rounded-xl bg-[#FFE1E3] text-[#D91B24] text-[12px] font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Keluar
                  </button>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => {
                  onOpenMobile();
                  onClose();
                }}
                className="w-full min-h-[42px] rounded-xl border border-[#1F8A1C]/30 text-[#1F8A1C] text-[12.5px] font-bold inline-flex items-center justify-center gap-2"
              >
                <Smartphone className="w-4 h-4" />
                Buka Tampilan Mobile App (/mobile)
              </button>
              <PWAInstallButton fullWidth variant="primary" />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
