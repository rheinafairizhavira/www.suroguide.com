import React from 'react';

interface SGLogoProps {
  size?: 'sm' | 'md';
  onClick?: () => void;
}

export const SGLogo: React.FC<SGLogoProps> = ({ size = 'md', onClick }) => {
  const iconSize = size === 'sm' ? 24 : 28;
  const content = (
    <span className="inline-flex items-center gap-2 select-none whitespace-nowrap shrink-0">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill="#FFFFFF" />
        <path
          d="M23.5 10.5H15.5C12.8 10.5 11 12.1 11 14.3C11 16.5 12.7 17.6 16.2 18.3L20.5 19.1C22.4 19.5 23.2 20.3 23.2 21.6C23.2 23.1 21.8 24.1 19.7 24.1H12"
          stroke="#1F8A1C"
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="25.5" cy="11.5" r="2" fill="#76D418" />
      </svg>
      <span
        className={`font-display font-extrabold tracking-tight text-white ${
          size === 'sm' ? 'text-[16px]' : 'text-[18px]'
        }`}
      >
        SUROGUIDE
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="inline-flex items-center whitespace-nowrap shrink-0">
        {content}
      </button>
    );
  }
  return content;
};
