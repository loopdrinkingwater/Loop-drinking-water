import React from 'react';
import { useLoop } from '../context/LoopContext';

interface BrandMarkProps {
  inverted?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ inverted = false }) => {
  const { siteSettings } = useLoop();

  if (siteSettings.logo_url) {
    return (
      <img
        src={siteSettings.logo_url}
        alt={siteSettings.brand_name}
        referrerPolicy="no-referrer"
        className="h-8 w-auto object-contain"
      />
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-2 font-display text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 ${
        inverted ? 'text-white' : 'text-[#073B73]'
      }`}
    >
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="10.5"
          cy="14"
          r="6.25"
          stroke={inverted ? '#DFF7FC' : '#073B73'}
          strokeWidth="2.5"
        />
        <circle
          cx="17.5"
          cy="14"
          r="6.25"
          stroke="#16A6D8"
          strokeWidth="2.5"
        />
      </svg>
      <span>LOOP</span>
    </span>
  );
};
