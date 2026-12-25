import React from 'react';

interface OutfitIllustrationProps {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  silhouette: 'casual' | 'streetwear' | 'heritage' | 'breezy';
  className?: string;
}

export const OutfitIllustration: React.FC<OutfitIllustrationProps> = ({
  primaryColor,
  secondaryColor,
  accentColor,
  silhouette,
  className = 'w-28 h-44',
}) => {
  return (
    <svg
      viewBox="0 0 120 190"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Head / Sunglasses / Hat */}
      {silhouette === 'breezy' ? (
        <>
          <path
            d="M36 27C36 16 46 10 60 10C74 10 84 16 84 27L92 31H28L36 27Z"
            fill={accentColor}
            stroke="#0F2128"
            strokeWidth="1.5"
          />
          <circle cx="60" cy="34" r="10" fill="#F1C9A5" />
        </>
      ) : (
        <circle cx="60" cy="26" r="11" fill="#F1C9A5" />
      )}

      {/* Torso / Top */}
      {silhouette === 'streetwear' ? (
        <>
          {/* Inner tee */}
          <path
            d="M46 42H74L79 98H41L46 42Z"
            fill={secondaryColor}
            stroke="#0F2128"
            strokeOpacity="0.15"
          />
          {/* Open overshirt left */}
          <path
            d="M46 42L24 54L18 92L31 94L37 64L38 102H53V42H46Z"
            fill={primaryColor}
          />
          {/* Open overshirt right */}
          <path
            d="M74 42L96 54L102 92L89 94L83 64L82 102H67V42H74Z"
            fill={primaryColor}
          />
          {/* Accent pocket */}
          <rect x="70" y="64" width="8" height="8" rx="1.5" fill={accentColor} />
        </>
      ) : silhouette === 'heritage' ? (
        <>
          <path
            d="M44 42H76L94 56L84 74L76 68L78 102H42L44 68L36 74L26 56L44 42Z"
            fill={primaryColor}
            stroke="#0F2128"
            strokeOpacity="0.18"
          />
          <line x1="60" y1="42" x2="60" y2="100" stroke="#0F2128" strokeOpacity="0.16" strokeWidth="1.5" />
          <path d="M51 42L60 52L69 42" stroke="#0F2128" strokeOpacity="0.22" strokeWidth="1.8" />
          {/* Crossbody tote strap */}
          <path d="M46 44L78 96" stroke={accentColor} strokeWidth="4" strokeLinecap="round" />
        </>
      ) : silhouette === 'breezy' ? (
        <>
          <path
            d="M42 44H78L96 58L85 74L77 69L78 96H42L43 69L35 74L24 58L42 44Z"
            fill={primaryColor}
          />
          <path d="M42 82H78" stroke={accentColor} strokeWidth="5" />
          <circle cx="60" cy="64" r="5" fill={secondaryColor} fillOpacity="0.8" />
        </>
      ) : (
        <>
          <path
            d="M44 42H76L94 56L87 88L76 88L74 68L76 100H44L46 68L44 88L33 88L26 56L44 42Z"
            fill={primaryColor}
          />
          {/* Minimal scarf/collar accent */}
          <path d="M50 42C53 50 67 50 70 42" stroke={accentColor} strokeWidth="4" strokeLinecap="round" />
        </>
      )}

      {/* Belt line */}
      <rect x="42" y="99" width="36" height="5" rx="2" fill="#1E293B" />
      <rect x="57" y="99" width="6" height="5" rx="1" fill={accentColor} />

      {/* Bottoms */}
      {silhouette === 'breezy' ? (
        <>
          <path
            d="M42 104H78L84 138H63L60 120L57 138H36L42 104Z"
            fill={secondaryColor}
            stroke="#0F2128"
            strokeOpacity="0.16"
          />
          {/* Legs */}
          <rect x="41" y="138" width="11" height="28" rx="4" fill="#F1C9A5" />
          <rect x="68" y="138" width="11" height="28" rx="4" fill="#F1C9A5" />
        </>
      ) : (
        <path
          d="M42 104H78L83 166H64L60 126L56 166H37L42 104Z"
          fill={secondaryColor}
          stroke="#0F2128"
          strokeOpacity="0.14"
        />
      )}

      {/* Shoes */}
      <path d="M36 166H56V173C56 176 53 178 49 178H34C32 178 32 172 36 166Z" fill="#1E293B" />
      <path d="M64 166H84C88 172 88 178 86 178H71C67 178 64 176 64 173V166Z" fill="#1E293B" />
      <line x1="34" y1="175" x2="55" y2="175" stroke="#FFFFFF" strokeWidth="2" />
      <line x1="65" y1="175" x2="86" y2="175" stroke="#FFFFFF" strokeWidth="2" />
    </svg>
  );
};
