import React from 'react';
import { useBrandStore } from '../stores/useBrandStore';

interface BrandLogoProps {
  className?: string;
}

/**
 * Dynamic Netflix-inspired concave-arch SVG wordmark.
 * Renders `brand.brandName` (default: 14FLIX) with a subtle upward concave curve
 * along the bottom edge while keeping brand name and color 100% runtime-configurable.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'h-7 sm:h-8' }) => {
  const { brand } = useBrandStore();

  if (brand.logoUrl) {
    return <img src={brand.logoUrl} alt={brand.brandName} className={`${className} object-contain`} />;
  }

  const text = brand.brandName.toUpperCase();
  const width = Math.max(118, text.length * 22);

  return (
    <svg
      viewBox={`0 0 ${width} 44`}
      className={`${className} w-auto select-none`}
      aria-label={brand.brandName}
      role="img"
    >
      <defs>
        {/* Subtle concave arch along the bottom edge (NETFLIX-style) */}
        <clipPath id="brand-concave-arch">
          <path d={`M 0 0 L ${width} 0 L ${width} 42 Q ${width / 2} 33 0 42 Z`} />
        </clipPath>
        <filter id="brand-glow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#000000" floodOpacity="0.65" />
        </filter>
      </defs>

      <g clipPath="url(#brand-concave-arch)" filter="url(#brand-glow)">
        <text
          x={width / 2}
          y="37"
          textAnchor="middle"
          fill="var(--brand-primary)"
          fontFamily="'Impact', 'Arial Black', 'Pretendard', sans-serif"
          fontWeight="900"
          fontSize="37"
          letterSpacing="1.2"
          transform={`translate(0, 1) scale(0.96, 1.08)`}
          style={{ transformOrigin: `${width / 2}px 22px` }}
        >
          {text}
        </text>
      </g>
    </svg>
  );
};
