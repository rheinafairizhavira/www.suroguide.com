import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="px-3 py-1.5 text-[11.5px] font-semibold flex items-center justify-center gap-1.5 shrink-0 bg-[#FEF3C7] text-[#92400E]"
    >
      <WifiOff className="w-3.5 h-3.5" />
      <span>Mode offline aktif — memakai data tersimpan.</span>
    </div>
  );
};
