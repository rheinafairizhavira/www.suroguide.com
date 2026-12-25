import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Search,
  Star,
  TicketPercent,
  X,
} from 'lucide-react';
import { MediaCardImage } from '../components/MediaCardImage';
import { LOCAL_PARTNERS, PARTNER_CATEGORIES } from '../data/surabayaData';
import type { LocalPartner, PartnerCategory } from '../types';

interface UMKMScreenProps {
  claimedVoucherIds: string[];
  onBack: () => void;
  onSelectPartner: (partner: LocalPartner) => void;
}

export const UMKMScreen: React.FC<UMKMScreenProps> = ({
  claimedVoucherIds,
  onBack,
  onSelectPartner,
}) => {
  const [category, setCategory] = useState<PartnerCategory>('semua');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LOCAL_PARTNERS.filter((p) => {
      const catMatch = category === 'semua' || p.category === category;
      const queryMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.area.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.featuredItems.some((item) => item.toLowerCase().includes(q));
      return catMatch && queryMatch;
    });
  }, [category, query]);

  return (
    <div className="h-full flex flex-col sg-screen-enter">
      {/* Header */}
      <header className="px-5 pt-4 pb-3 flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="w-11 h-11 rounded-2xl border bg-white flex items-center justify-center shrink-0"
          style={{ borderColor: 'var(--sg-border)' }}
        >
          <ArrowLeft className="w-5 h-5" style={{ color: 'var(--sg-ink)' }} />
        </button>
        <div className="min-w-0">
          <h1 className="font-display text-[19px] font-extrabold truncate" style={{ color: 'var(--sg-ink)' }}>
            Mitra & UMKM Lokal
          </h1>
          <p className="text-[12px] truncate" style={{ color: 'var(--sg-ink-muted)' }}>
            Dukung usaha Surabaya & klaim promo hemat
          </p>
        </div>
      </header>

      <div className="px-5 pb-3 space-y-3 shrink-0">
        {/* Search */}
        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--sg-ink-muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari rawon, spikoe, sewa motor..."
            className="w-full min-h-[44px] pl-10 pr-9 rounded-2xl border bg-white text-[13.5px]"
            style={{ borderColor: 'var(--sg-border-strong)' }}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center"
              style={{ color: 'var(--sg-ink-muted)' }}
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>

        {/* Category Filters */}
        <div className="flex gap-1.5 sg-scroll-x -mx-5 px-5">
          {PARTNER_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className="min-h-[36px] px-3.5 rounded-xl text-[12px] font-semibold shrink-0 transition-colors"
                style={{
                  backgroundColor: active ? 'var(--sg-primary)' : '#FFFFFF',
                  color: active ? '#FFFFFF' : 'var(--sg-ink-secondary)',
                  border: active ? 'none' : '1px solid var(--sg-border)',
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Partner List */}
      <div className="flex-1 sg-scroll px-5 pb-6 space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-3xl p-6 bg-white border text-center" style={{ borderColor: 'var(--sg-border)' }}>
            <p className="text-[13.5px] font-bold" style={{ color: 'var(--sg-ink)' }}>
              Mitra tidak ditemukan
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('semua');
                setQuery('');
              }}
              className="mt-3 min-h-[40px] px-4 rounded-xl text-[12.5px] font-semibold"
              style={{ backgroundColor: 'var(--sg-primary-soft)', color: 'var(--sg-primary)' }}
            >
              Reset Filter
            </button>
          </div>
        ) : (
          filtered.map((partner) => {
            const claimedCount = partner.vouchers.filter((v) =>
              claimedVoucherIds.includes(v.id)
            ).length;
            return (
              <button
                key={partner.id}
                type="button"
                onClick={() => onSelectPartner(partner)}
                className="w-full rounded-3xl p-3.5 bg-white border text-left flex gap-3.5 items-center transition-transform active:scale-[0.98]"
                style={{ borderColor: 'var(--sg-border)', boxShadow: 'var(--sg-shadow-card)' }}
              >
                <div className="w-[78px] h-[78px] rounded-2xl overflow-hidden shrink-0">
                  <MediaCardImage
                    src={partner.imageUrl}
                    alt={partner.name}
                    title={partner.name}
                    category={partner.category}
                    palette={partner.palette}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold" style={{ color: 'var(--sg-ink-muted)' }}>
                    {partner.categoryLabel} · {partner.area}
                  </p>
                  <h2 className="font-display text-[14.5px] font-bold leading-snug truncate mt-0.5" style={{ color: 'var(--sg-ink)' }}>
                    {partner.name}
                  </h2>
                  <div className="mt-1 flex items-center gap-2 text-[12px] tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold" style={{ color: 'var(--sg-ink)' }}>
                      <Star className="w-3.5 h-3.5 fill-[#E07A3D] text-[#E07A3D]" />
                      {partner.rating.toFixed(1)}
                    </span>
                    <span aria-hidden="true" style={{ color: 'var(--sg-ink-muted)' }}>·</span>
                    <span className="truncate" style={{ color: 'var(--sg-ink-muted)' }}>
                      {partner.priceRange}
                    </span>
                  </div>
                  <p
                    className="mt-1.5 text-[11.5px] font-semibold flex items-center gap-1"
                    style={{
                      color:
                        claimedCount > 0 ? 'var(--sg-success)' : 'var(--sg-accent)',
                    }}
                  >
                    <TicketPercent className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {claimedCount > 0
                        ? `${claimedCount} voucher terklaim`
                        : `${partner.vouchers.length} promo siap diklaim`}
                    </span>
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--sg-ink-muted)' }} />
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
