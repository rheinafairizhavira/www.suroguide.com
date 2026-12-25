import React from 'react';
import type { WardrobeGarment } from '../../data/figmaData';

interface SGGarmentArtProps {
  garment: WardrobeGarment;
  className?: string;
}

export const SGGarmentArt: React.FC<SGGarmentArtProps> = ({
  garment,
  className = 'w-24 h-24',
}) => {
  if (garment.imageDataUrl) {
    return (
      <img
        src={garment.imageDataUrl}
        alt={garment.name}
        className={`${className} object-contain rounded-lg`}
      />
    );
  }

  switch (garment.style) {
    case 'denim-dress':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path d="M44 18H76L94 34L86 48L76 42L75 62L88 106H32L45 62L44 42L34 48L26 34L44 18Z" fill={garment.color} />
          <path d="M52 18L60 28L68 18" fill={garment.secondaryColor} />
          <line x1="60" y1="28" x2="60" y2="104" stroke="#E5EBF2" strokeWidth="1.8" strokeDasharray="3 3" />
          <rect x="43" y="57" width="34" height="5" rx="2" fill="#3D5A7B" />
          <path d="M60 59L51 70M60 59L69 70" stroke="#3D5A7B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'stripe-polo':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path d="M40 22H80L104 44L90 62L78 52V96H42V52L30 62L16 44L40 22Z" fill={garment.secondaryColor} stroke="#D1D5DB" strokeWidth="1.2" />
          <path d="M42 40H78V54H42V40Z" fill={garment.color} />
          <path d="M23 38L42 40L32 58L19 46L23 38Z" fill={garment.color} />
          <path d="M97 38L78 40L88 58L101 46L97 38Z" fill={garment.color} />
          <path d="M42 68H78V82H42V68Z" fill={garment.color} />
          <path d="M46 22L60 36L74 22" fill="#FFFFFF" stroke={garment.color} strokeWidth="2" />
        </svg>
      );
    case 'blue-jeans':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path d="M36 14H84L92 108H64L60 44L56 108H28L36 14Z" fill={garment.color} />
          <rect x="35" y="14" width="50" height="8" rx="2" fill={garment.secondaryColor} />
          <circle cx="60" cy="18" r="2" fill="#E5C07B" />
          <path d="M36 28C43 28 45 24 45 22M84 28C77 28 75 24 75 22" stroke="#D1E0F0" strokeWidth="1.5" />
          <line x1="60" y1="22" x2="60" y2="42" stroke="#D1E0F0" strokeWidth="1.4" />
        </svg>
      );
    case 'red-skirt':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path d="M36 26H84L96 92C72 98 48 98 24 92L36 26Z" fill={garment.color} />
          <path d="M36 26H84L86 38H34L36 26Z" fill="#A94650" />
          <path d="M44 42L38 90M60 40V92M76 42L82 90" stroke={garment.secondaryColor} strokeWidth="2" strokeOpacity="0.6" />
        </svg>
      );
    case 'flower-earring':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          {[36, 84].map((cx) => (
            <g key={cx}>
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx={cx}
                  cy={48}
                  rx="8"
                  ry="12"
                  fill={garment.secondaryColor}
                  stroke={garment.color}
                  strokeWidth="2.2"
                  transform={`rotate(${deg} ${cx} 60)`}
                />
              ))}
              <circle cx={cx} cy="60" r="6" fill={garment.color} />
            </g>
          ))}
        </svg>
      );
    case 'ringer-tee':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path d="M40 20H80L102 42L88 58L78 50V100H42V50L32 58L18 42L40 20Z" fill={garment.color} stroke="#E2D9C8" strokeWidth="1.5" />
          <path d="M46 20C50 32 70 32 74 20" stroke={garment.secondaryColor} strokeWidth="4.5" fill="none" />
          <line x1="20" y1="43" x2="32" y2="57" stroke={garment.secondaryColor} strokeWidth="4.5" />
          <line x1="100" y1="43" x2="88" y2="57" stroke={garment.secondaryColor} strokeWidth="4.5" />
        </svg>
      );
    case 'blue-heels':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path d="M18 76L44 48L58 68L82 70C92 71 98 76 98 84H68L50 66L38 84H28V98H18V76Z" fill={garment.color} />
          <path d="M44 48C50 40 62 40 68 50" stroke={garment.secondaryColor} strokeWidth="3" strokeLinecap="round" />
          <rect x="18" y="84" width="12" height="14" rx="2" fill={garment.secondaryColor} />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
          <path d="M42 20H78L102 44L90 64L78 54V100H42V54L30 64L18 44L42 20Z" fill={garment.color} />
          <line x1="60" y1="22" x2="60" y2="100" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.45" />
        </svg>
      );
  }
};
