import React from 'react';

interface BrandMarkProps {
  size?: number;
  inverted?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 40,
  inverted = false,
}) => {
  const bg = inverted ? '#FFFFFF' : 'var(--sg-primary)';
  const spire = inverted ? 'var(--sg-primary)' : '#FFFFFF';
  const accent = 'var(--sg-accent)';
  const wave = inverted ? 'var(--sg-teal)' : '#7AD1D0';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="64" height="64" rx="18" fill={bg} />
      <path d="M32 11L36 18L35 42H29L28 18L32 11Z" fill={spire} />
      <circle cx="43" cy="20" r="3.5" fill={accent} />
      <path
        d="M17 45C22 40 27 40 32 43C37 46 42 46 47 41"
        stroke={accent}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M21 51C25 48 28.5 48 32 50C35.5 52 39 52 43 49"
        stroke={wave}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
