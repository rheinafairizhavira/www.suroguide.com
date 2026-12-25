import React from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  MapPin,
  Star,
  TicketPercent,
} from 'lucide-react';
import { MediaCardImage } from '../components/MediaCardImage';
import type { LocalPartner, PartnerVoucher } from '../types';

interface UMKMDetailScreenProps {
  partner: LocalPartner;
  claimedVoucherIds: string[];
  onBack: () => void;
  onClaimVoucher: (voucher: PartnerVoucher, partnerName: string) => void;
  onCopyCode: (code: string) => void;
}

export const UMKMDetailScreen: React.FC<UMKMDetailScreenProps> = ({
  partner,
  claimedVoucherIds,
  onBack,
  onClaimVoucher,
  onCopyCode,
}) => {
  return (
    <div className="h-full flex flex-col bg-white sg-screen-enter">
      <div className="flex-1 sg-scroll pb-8">
        {/* Hero */}
        <div className="relative h-[220px] w-full">
          <MediaCardImage
            src={partner.imageUrl}
            alt={partner.name}
            title={partner.name}
            category={partner.category}
            palette={partner.palette}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(15,33,40,0.45) 0%, rgba(15,33,40,0) 45%, rgba(15,33,40,0.72) 100%)',
            }}
          />
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="absolute top-4 left-4 w-11 h-11 rounded-2xl bg-white/92 backdrop-blur-md flex items-center justify-center shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" style={{ color: 'var(--sg-ink)' }} />
          </button>
          <div className="absolute bottom-4 left-5 right-5 text-white">
            <p className="text-[12px] font-semibold text-white/90">
              {partner.categoryLabel} · {partner.area}
            </p>
            <h1 className="font-display text-[21px] font-extrabold leading-tight mt-0.5">
              {partner.name}
            </h1>
          </div>
        </div>

        <div className="px-5 pt-5 space-y-5">
          {/* Meta */}
          <div className="flex flex-wrap items-center gap-3 text-[12.5px] tabular-nums" style={{ color: 'var(--sg-ink-secondary)' }}>
            <span className="inline-flex items-center gap-1 font-bold" style={{ color: 'var(--sg-ink)' }}>
              <Star className="w-4 h-4 fill-[#E07A3D] text-[#E07A3D]" />
              {partner.rating.toFixed(1)} ({partner.reviewCount})
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold" style={{ color: 'var(--sg-primary)' }}>
              {partner.priceRange}
            </span>
          </div>

          <div className="space-y-2 text-[13px]" style={{ color: 'var(--sg-ink-secondary)' }}>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--sg-primary)' }} />
              <span>{partner.openHours}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--sg-primary)' }} />
              <span>{partner.address}</span>
            </div>
          </div>

          <p className="text-[13.5px] leading-relaxed" style={{ color: 'var(--sg-ink-secondary)' }}>
            {partner.description}
          </p>

          {/* Featured Menu / Products */}
          <section>
            <h2 className="font-display text-[15px] font-bold mb-2" style={{ color: 'var(--sg-ink)' }}>
              Menu / layanan unggulan
            </h2>
            <ul className="space-y-2">
              {partner.featuredItems.map((item) => (
                <li
                  key={item}
                  className="px-3.5 py-2.5 rounded-2xl border text-[13px] font-medium"
                  style={{
                    backgroundColor: 'var(--sg-bg)',
                    borderColor: 'var(--sg-border)',
                    color: 'var(--sg-ink)',
                  }}
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {/* Claimable Vouchers */}
          <section>
            <h2 className="font-display text-[15px] font-bold mb-2.5 flex items-center gap-1.5" style={{ color: 'var(--sg-ink)' }}>
              <TicketPercent className="w-4.5 h-4.5" style={{ color: 'var(--sg-accent)' }} />
              Voucher & promo
            </h2>
            <div className="space-y-3">
              {partner.vouchers.map((voucher) => {
                const claimed = claimedVoucherIds.includes(voucher.id);
                return (
                  <div
                    key={voucher.id}
                    className="rounded-3xl p-4 border space-y-2.5"
                    style={{
                      backgroundColor: claimed ? 'var(--sg-success-soft)' : 'var(--sg-accent-soft)',
                      borderColor: claimed
                        ? 'rgba(21,128,61,0.22)'
                        : 'rgba(224,122,61,0.24)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p
                          className="text-[11px] font-bold"
                          style={{ color: claimed ? 'var(--sg-success)' : 'var(--sg-accent)' }}
                        >
                          {voucher.discountLabel} · Berlaku s/d {voucher.validUntil}
                        </p>
                        <h3 className="font-display text-[15px] font-extrabold mt-0.5" style={{ color: 'var(--sg-ink)' }}>
                          {voucher.title}
                        </h3>
                      </div>
                    </div>
                    <p className="text-[12px] leading-snug" style={{ color: 'var(--sg-ink-secondary)' }}>
                      {voucher.minSpend}. {voucher.terms}
                    </p>

                    {claimed ? (
                      <div className="flex items-center gap-2 pt-1">
                        <div className="flex-1 min-h-[42px] px-3 rounded-xl bg-white border flex items-center justify-between" style={{ borderColor: 'rgba(21,128,61,0.25)' }}>
                          <span className="font-mono text-[12.5px] font-bold tracking-wide" style={{ color: 'var(--sg-ink)' }}>
                            {voucher.code}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold" style={{ color: 'var(--sg-success)' }}>
                            <Check className="w-3.5 h-3.5" />
                            Terklaim
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onCopyCode(voucher.code)}
                          className="min-h-[42px] px-3.5 rounded-xl text-[12.5px] font-bold inline-flex items-center gap-1.5"
                          style={{ backgroundColor: 'var(--sg-success)', color: '#FFFFFF' }}
                        >
                          <Copy className="w-3.5 h-3.5" />
                          Salin
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onClaimVoucher(voucher, partner.name)}
                        className="w-full min-h-[44px] rounded-xl text-[13px] font-bold"
                        style={{ backgroundColor: 'var(--sg-primary)', color: '#FFFFFF' }}
                      >
                        Klaim Voucher
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
