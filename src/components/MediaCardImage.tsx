import React, { useState } from 'react';
import {
  BedDouble,
  Bike,
  Compass,
  Landmark,
  ShoppingBag,
  Trees,
  Utensils,
} from 'lucide-react';

interface MediaCardImageProps {
  src?: string;
  alt: string;
  title: string;
  category?: string;
  palette: [string, string];
  className?: string;
}

function getCategoryIcon(category?: string) {
  switch (category) {
    case 'kuliner':
      return Utensils;
    case 'sejarah':
    case 'budaya':
      return Landmark;
    case 'alam':
      return Trees;
    case 'belanja':
    case 'oleh-oleh':
      return ShoppingBag;
    case 'transportasi':
      return Bike;
    case 'penginapan':
      return BedDouble;
    default:
      return Compass;
  }
}

export const MediaCardImage: React.FC<MediaCardImageProps> = ({
  src,
  alt,
  title,
  category,
  palette,
  className = 'w-full h-full',
}) => {
  const [hasError, setHasError] = useState(false);
  const Icon = getCategoryIcon(category);

  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`${className} object-cover block`}
      />
    );
  }

  return (
    <div
      className={`${className} relative overflow-hidden flex flex-col justify-end p-3 text-white`}
      style={{
        background: `linear-gradient(135deg, ${palette[0]} 0%, ${palette[1]} 100%)`,
      }}
      role="img"
      aria-label={alt}
    >
      <div
        className="absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-20"
        style={{ backgroundColor: '#FFFFFF' }}
      />
      <div
        className="absolute right-4 bottom-8 w-12 h-12 rounded-2xl opacity-15 rotate-12"
        style={{ backgroundColor: '#FFFFFF' }}
      />
      <div className="relative z-10 flex items-center gap-2">
        <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-white" />
        </span>
        <span className="text-xs font-semibold leading-tight line-clamp-2">
          {title}
        </span>
      </div>
    </div>
  );
};
