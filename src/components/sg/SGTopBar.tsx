import React from 'react';
import { Search, Smartphone, Ticket } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { SGPageId } from '../../data/figmaData';
import { SGLogo } from './SGLogo';

interface SGTopBarProps {
  activePage: SGPageId;
  onNavigate: (page: SGPageId) => void;
  onOpenSearch: () => void;
  onOpenPremium: () => void;
  onOpenProfile: () => void;
  onOpenMyOrders?: () => void;
  onSwitchToMobile?: () => void;
}

const NAV_ITEMS: { id: SGPageId; label: string }[] = [
  { id: 'home', label: 'Beranda' },
  { id: 'travel', label: 'Smart Travel' },
  { id: 'itinerary', label: 'Smart Itinerary' },
  { id: 'budget', label: 'Smart Budget' },
  { id: 'ar-outfit', label: 'AR Outfit' },
];

export const SGTopBar: React.FC<SGTopBarProps> = ({
  activePage,
  onNavigate,
  onOpenSearch,
  onOpenPremium,
  onOpenProfile,
  onOpenMyOrders,
  onSwitchToMobile,
}) => {
  const { user, profile } = useAuth();
  const displayName = profile?.displayName || user?.displayName || '';
  const initials = displayName
    ? displayName
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'SG';

  return (
    <header className="w-full max-w-[1280px] mx-auto px-4 md:px-8 h-[68px] flex items-center justify-between gap-3 relative z-30">
      {/* Left: Brand + Search circle */}
      <div className="flex items-center gap-3 shrink-0">
        <SGLogo onClick={() => onNavigate('home')} />
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Cari destinasi Surabaya"
          className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm hover:scale-105 transition-transform shrink-0"
          style={{ color: 'var(--sg-primary)' }}
        >
          <Search className="w-4 h-4" strokeWidth={2.4} />
        </button>
      </div>

      {/* Center: 5 single-line navigation links */}
      <nav
        aria-label="Navigasi utama"
        className="hidden lg:flex items-center gap-5 xl:gap-7 text-[14px]"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`whitespace-nowrap shrink-0 transition-opacity py-1 ${
                isActive
                  ? 'font-bold text-white border-b-2 border-white'
                  : 'font-medium text-white/85 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Right: Orders + Mobile Link + Premium + Avatar */}
      <div className="flex items-center gap-2 shrink-0">
        {onOpenMyOrders ? (
          <button
            type="button"
            onClick={onOpenMyOrders}
            title="Pesanan & E-Ticket Saya"
            className="hidden md:inline-flex items-center gap-1 h-8 px-2.5 rounded-full bg-white/18 hover:bg-white/28 text-white text-[12px] font-semibold backdrop-blur-sm transition-colors whitespace-nowrap shrink-0"
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>Tiket</span>
          </button>
        ) : null}
        {onSwitchToMobile ? (
          <button
            type="button"
            onClick={onSwitchToMobile}
            title="Buka versi Mobile App (/mobile)"
            className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-white/18 hover:bg-white/28 text-white text-[12px] font-semibold backdrop-blur-sm transition-colors whitespace-nowrap shrink-0"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile App</span>
          </button>
        ) : null}
        <button
          type="button"
          onClick={onOpenPremium}
          className="h-8 px-3.5 rounded-full text-[12.5px] font-bold text-white shadow-sm hover:brightness-105 transition-all whitespace-nowrap shrink-0"
          style={{ backgroundColor: '#28A723' }}
        >
          Premium
        </button>
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="Profil pengguna"
          className="w-9 h-9 rounded-full overflow-hidden border-2 border-white bg-[#155C14] text-white font-display font-bold text-[12px] flex items-center justify-center shadow-sm shrink-0"
        >
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={displayName || 'Profil'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            initials
          )}
        </button>
      </div>
    </header>
  );
};

