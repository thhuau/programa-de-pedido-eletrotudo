import React from 'react';

interface BrandLogoProps {
  variant?: 'full' | 'compact';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'full', className = '' }) => {
  const isCompact = variant === 'compact';

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <div
        className={`relative bg-white rounded-[999px] border-2 border-[#0B1B36] shadow-sm flex flex-col items-center justify-center ${
          isCompact ? 'px-3.5 py-1' : 'px-6 py-2'
        }`}
      >
        <div
          className={`font-extrabold tracking-tight leading-none flex items-baseline ${
            isCompact ? 'text-base' : 'text-2xl sm:text-3xl'
          }`}
        >
          <span className="text-[#0B1B36]">Eletro</span>
          <span className="text-[#0095F6]">Tudo</span>
        </div>
        <div
          className={`bg-[#0B1B36] text-white font-semibold tracking-wide leading-none rounded-sm ${
            isCompact ? 'text-[8px] px-2 py-0.5 mt-0.5' : 'text-[11px] px-3 py-1 mt-1'
          }`}
        >
          Materiais Elétricos
        </div>
      </div>
    </div>
  );
};

interface DeliveryLockupProps {
  light?: boolean;
  compact?: boolean;
}

export const DeliveryLockup: React.FC<DeliveryLockupProps> = ({
  light = false,
  compact = false,
}) => {
  const truckColor = light ? '#FFFFFF' : '#0A1E3D';
  const textColor = light ? 'text-white' : 'text-[#0A1E3D]';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 36 : 54}
        height={compact ? 22 : 32}
        viewBox="0 0 64 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <line x1="2" y1="10" x2="14" y2="10" stroke="#0095F6" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="5" y1="16" x2="14" y2="16" stroke="#0095F6" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="1" y1="22" x2="14" y2="22" stroke="#0095F6" strokeWidth="2.8" strokeLinecap="round" />
        <rect x="17" y="6" width="27" height="19" rx="2.5" fill={truckColor} />
        <path
          d="M46 11H54.5C55.6 11 56.6 11.6 57.1 12.6L60.6 19.2C60.9 19.7 61 20.2 61 20.8V25H46V11Z"
          fill={truckColor}
        />
        <path d="M49 13.5H54.4L57.2 19H49V13.5Z" fill={light ? '#09449C' : '#EBF4FF'} />
        <circle cx="25" cy="27.5" r="4" fill={truckColor} stroke={light ? '#09449C' : '#F4F7FB'} strokeWidth="1.5" />
        <circle cx="53" cy="27.5" r="4" fill={truckColor} stroke={light ? '#09449C' : '#F4F7FB'} strokeWidth="1.5" />
      </svg>
      <div className="h-6 w-0.5 bg-[#0095F6] rounded-full shrink-0" aria-hidden="true" />
      <span
        className={`font-extrabold italic tracking-tight leading-none ${
          compact ? 'text-lg' : 'text-2xl sm:text-3xl'
        } ${textColor}`}
      >
        ENTREGAS
      </span>
    </div>
  );
};
