'use client';

import React from 'react';
import Image from 'next/image';
import { cn } from '../../utils/cn';

export interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  showParentBrand?: boolean;
  className?: string;
}

const sizeConfig = {
  sm: {
    iconSize: 28,
    iconClass: 'w-7 h-7 rounded-lg',
    titleClass: 'text-sm font-bold tracking-tight',
    sublineClass: 'text-[9px] font-mono',
    gap: 'gap-2',
  },
  md: {
    iconSize: 36,
    iconClass: 'w-9 h-9 rounded-xl',
    titleClass: 'text-base font-bold tracking-tight',
    sublineClass: 'text-[10px] font-mono',
    gap: 'gap-2.5',
  },
  lg: {
    iconSize: 44,
    iconClass: 'w-11 h-11 rounded-xl',
    titleClass: 'text-lg font-bold tracking-tight',
    sublineClass: 'text-[11px] font-mono',
    gap: 'gap-3',
  },
  xl: {
    iconSize: 64,
    iconClass: 'w-16 h-16 rounded-2xl',
    titleClass: 'text-2xl font-bold tracking-tight',
    sublineClass: 'text-xs font-mono',
    gap: 'gap-3.5',
  },
};

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showWordmark = true,
  showParentBrand = true,
  className,
}) => {
  const config = sizeConfig[size];

  return (
    <div className={cn('inline-flex items-center', config.gap, className)}>
      {/* Official 3D Glass Ribbon Logo Emblem */}
      <div
        className={cn(
          'relative flex-shrink-0 overflow-hidden bg-black/60 border border-white/15 shadow-sm group-hover:border-white/30 group-hover:shadow-white/10 group-hover:scale-105 transition-all duration-200',
          config.iconClass
        )}
      >
        <Image
          src="/logo.png"
          alt="EmityTools Logo"
          width={config.iconSize}
          height={config.iconSize}
          className="w-full h-full object-cover select-none"
          priority
        />
      </div>

      {/* Brand Wordmark & Parent Attribution */}
      {showWordmark && (
        <div className="flex flex-col">
          <span className={cn('text-white leading-tight font-sans', config.titleClass)}>
            Emity<span className="text-neutral-400 font-semibold">Tools</span>
          </span>
          {showParentBrand && (
            <span className={cn('text-text-muted leading-tight mt-0.5 tracking-wider', config.sublineClass)}>
              by EmityGate
            </span>
          )}
        </div>
      )}
    </div>
  );
};

