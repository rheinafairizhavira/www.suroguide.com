import React from 'react';
import {
  CalendarCheck2,
  Home,
  Shirt,
  UserRound,
  WalletCards,
} from 'lucide-react';
import type { MainTabId } from '../types';

interface BottomNavProps {
  activeTab: MainTabId;
  onSelect: (tab: MainTabId) => void;
}

const TABS: { id: MainTabId; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { id: 'home', label: 'Beranda', icon: Home },
  { id: 'itinerary', label: 'Itinerary', icon: CalendarCheck2 },
  { id: 'budget', label: 'Budget', icon: WalletCards },
  { id: 'wardrobe', label: 'Wardrobe', icon: Shirt },
  { id: 'profile', label: 'Profil', icon: UserRound },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelect }) => {
  return (
    <nav
      aria-label="Navigasi utama"
      className="shrink-0 grid grid-cols-5 items-center border-t bg-white/95 backdrop-blur-md pb-safe"
      style={{
        borderColor: 'var(--sg-border)',
        height: '64px',
      }}
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelect(tab.id)}
            aria-current={isActive ? 'page' : undefined}
            className="flex flex-col items-center justify-center min-h-[48px] gap-1 transition-colors"
            style={{
              color: isActive ? 'var(--sg-primary)' : 'var(--sg-ink-muted)',
            }}
          >
            <span
              className="flex items-center justify-center w-10 h-6 rounded-full transition-colors"
              style={{
                backgroundColor: isActive ? 'var(--sg-primary-soft)' : 'transparent',
              }}
            >
              <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.3 : 1.9} />
            </span>
            <span
              className={`text-[10.5px] leading-none whitespace-nowrap ${
                isActive ? 'font-bold' : 'font-medium'
              }`}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
