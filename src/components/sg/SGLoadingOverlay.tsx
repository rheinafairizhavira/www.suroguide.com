import React from 'react';
import { SG_IMAGES } from '../../data/figmaData';

interface SGLoadingOverlayProps {
  label: string;
}

export const SGLoadingOverlay: React.FC<SGLoadingOverlayProps> = ({ label }) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex flex-col items-center justify-center p-6"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center max-w-sm w-full">
        <div className="w-36 h-36 rounded-full bg-white/95 shadow-2xl p-2 flex items-center justify-center sg-mascot-bounce overflow-hidden">
          <img
            src={SG_IMAGES.crocMascot}
            alt="Maskot SuroGuide"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>

        <div className="mt-5 w-full max-w-[260px] h-3.5 rounded-full bg-white/85 overflow-hidden shadow-lg p-0.5">
          <div
            className="h-full rounded-full sg-progress-run"
            style={{ backgroundColor: '#76D418' }}
          />
        </div>

        <p className="mt-3 text-white font-display font-bold text-[15px] text-center drop-shadow">
          {label}
        </p>
      </div>
    </div>
  );
};
