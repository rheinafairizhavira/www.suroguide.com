import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const palette =
    toast.tone === 'success'
      ? { bg: '#0F3D2E', icon: CheckCircle2, iconColor: '#86EFAC' }
      : toast.tone === 'warning'
      ? { bg: '#4A2C0A', icon: AlertTriangle, iconColor: '#FCD34D' }
      : toast.tone === 'danger'
      ? { bg: '#5B1414', icon: AlertTriangle, iconColor: '#FCA5A5' }
      : { bg: '#0F2E38', icon: Info, iconColor: '#7DD3FC' };

  const Icon = palette.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className="sg-toast-enter absolute top-3 left-1/2 z-50 w-[calc(100%-24px)] max-w-[360px] rounded-2xl px-3.5 py-2.5 text-white shadow-lg flex items-start gap-2.5"
      style={{ backgroundColor: palette.bg }}
    >
      <Icon
        className="w-4 h-4 shrink-0 mt-0.5"
        style={{ color: palette.iconColor }}
      />
      <div className="min-w-0 flex-1">
        <p className="text-[12.5px] font-semibold leading-snug">{toast.title}</p>
        {toast.description ? (
          <p className="text-[11.5px] text-white/80 leading-snug mt-0.5">
            {toast.description}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="p-1 -mr-1 rounded-lg text-white/70 hover:text-white transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
