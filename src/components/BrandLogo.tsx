import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', showWordmark = true }) => {
  const iconDim = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        viewBox="0 0 36 36"
        className={`${iconDim} shrink-0`}
        fill="none"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="32" height="32" rx="8" fill="#0F3D6E" />
        <rect x="8" y="9" width="12" height="4" rx="2" fill="#FFFFFF" />
        <rect x="8" y="16" width="20" height="4" rx="2" fill="#D99B06" />
        <rect x="8" y="23" width="14" height="4" rx="2" fill="#15803D" />
        <circle cx="25" cy="11" r="2.5" fill="#C82333" />
        <rect x="24" y="23" width="4" height="4" rx="1.5" fill="#FFFFFF" fillOpacity="0.9" />
      </svg>
      {showWordmark && (
        <span className={`font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 ${textSize}`}>
          RaiDesign-AI
        </span>
      )}
    </span>
  );
};
