import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'subtle';
  fullWidth?: boolean;
  label?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'primary',
  fullWidth = false,
  label = 'Pasang Aplikasi (PWA)',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
          fullWidth ? 'w-full' : ''
        }`}
        style={
          variant === 'primary'
            ? {
                backgroundColor: 'var(--sg-primary)',
                color: 'var(--sg-primary-ink)',
              }
            : {
                backgroundColor: 'var(--sg-surface)',
                color: 'var(--sg-primary)',
                border: '1px solid var(--sg-border-strong)',
              }
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{isIOS ? 'Pasang di iPhone' : label}</span>
      </button>

      {showGuide ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="sg-sheet-enter w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                id="pwa-guide-title"
                className="font-display text-base font-bold"
                style={{ color: 'var(--sg-ink)' }}
              >
                Pasang SuroGuide di HP
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan"
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--sg-surface-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol
                className="mt-3 space-y-2.5 text-[13px] leading-relaxed"
                style={{ color: 'var(--sg-ink-secondary)' }}
              >
                <li className="flex items-start gap-2">
                  <span className="font-bold" style={{ color: 'var(--sg-primary)' }}>
                    1.
                  </span>
                  <span>
                    Ketuk ikon <strong className="inline-flex items-center gap-1">Share <Share className="w-3.5 h-3.5" /></strong> di bilah bawah Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold" style={{ color: 'var(--sg-primary)' }}>
                    2.
                  </span>
                  <span>
                    Gulir lalu pilih <strong>Add to Home Screen</strong> (Tambah ke Layar Utama).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold" style={{ color: 'var(--sg-primary)' }}>
                    3.
                  </span>
                  <span>
                    Ketuk <strong>Add</strong> agar SuroGuide tampil seperti aplikasi native.
                  </span>
                </li>
              </ol>
            ) : (
              <ol
                className="mt-3 space-y-2.5 text-[13px] leading-relaxed"
                style={{ color: 'var(--sg-ink-secondary)' }}
              >
                <li className="flex items-start gap-2">
                  <span className="font-bold" style={{ color: 'var(--sg-primary)' }}>
                    1.
                  </span>
                  <span>
                    Buka menu browser (ikon titik tiga di kanan atas Chrome/Edge).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold" style={{ color: 'var(--sg-primary)' }}>
                    2.
                  </span>
                  <span>
                    Pilih <strong>Install App</strong> atau <strong>Tambahkan ke Layar Utama</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold" style={{ color: 'var(--sg-primary)' }}>
                    3.
                  </span>
                  <span>
                    Setelah terpasang, SuroGuide bisa dibuka langsung layar penuh dan tetap bisa diakses saat sinyal lemah.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl text-[13px] font-semibold"
              style={{
                backgroundColor: 'var(--sg-primary)',
                color: 'var(--sg-primary-ink)',
              }}
            >
              Mengerti
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
};
