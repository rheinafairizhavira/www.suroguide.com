import React from 'react';

interface SGQRCodeProps {
  onClick?: () => void;
  size?: number;
}

export const SGQRCode: React.FC<SGQRCodeProps> = ({ onClick, size = 128 }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Buka SuroGuide versi Mobile App"
      className="bg-white p-2.5 rounded-2xl shadow-lg hover:scale-[1.03] transition-transform shrink-0 inline-block"
    >
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <rect width="120" height="120" fill="#FFFFFF" />
        {/* Corner finders */}
        <rect x="6" y="6" width="30" height="30" rx="4" stroke="#0F1F12" strokeWidth="6" />
        <rect x="15" y="15" width="12" height="12" fill="#0F1F12" />
        <rect x="84" y="6" width="30" height="30" rx="4" stroke="#0F1F12" strokeWidth="6" />
        <rect x="93" y="15" width="12" height="12" fill="#0F1F12" />
        <rect x="6" y="84" width="30" height="30" rx="4" stroke="#0F1F12" strokeWidth="6" />
        <rect x="15" y="93" width="12" height="12" fill="#0F1F12" />
        {/* Pattern blocks */}
        {[
          [44, 8], [56, 8], [68, 8], [48, 20], [64, 20], [44, 32], [72, 32],
          [8, 46], [20, 46], [32, 46], [88, 46], [100, 46], [108, 56],
          [8, 58], [24, 62], [86, 62], [98, 62], [10, 72], [28, 72],
          [46, 84], [58, 84], [70, 84], [84, 84], [104, 84],
          [46, 96], [62, 96], [76, 96], [92, 96], [106, 106],
          [48, 108], [68, 108], [86, 108],
        ].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="7" height="7" rx="1" fill="#0F1F12" />
        ))}
        {/* Center SuroGuide emblem */}
        <rect x="44" y="44" width="32" height="32" rx="8" fill="#FFFFFF" stroke="#1F8A1C" strokeWidth="2.5" />
        <path
          d="M65 51H56.5C54 51 52.5 52.5 52.5 54.4C52.5 56.3 54 57.3 57 58L62 59C64 59.4 65 60.2 65 61.7C65 63.2 63.6 64.2 61.2 64.2H53"
          stroke="#1F8A1C"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
};
