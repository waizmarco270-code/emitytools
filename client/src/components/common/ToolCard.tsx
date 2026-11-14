import React from 'react';
import Link from 'next/link';
import {
  Layers,
  Minimize2,
  Sliders,
  RefreshCw,
  QrCode,
  FileCheck,
  Percent,
  CreditCard,
  Calculator,
  Type,
  Scan,
  Lock,
  Music,
  Disc,
  ArrowUpRight,
  Bookmark,
  LucideIcon,
} from 'lucide-react';
import { ToolMetadata } from '../../types';
import { cn } from '../../utils/cn';

const iconMap: Record<string, LucideIcon> = {
  Layers,
  Minimize2,
  Sliders,
  RefreshCw,
  QrCode,
  FileCheck,
  Percent,
  CreditCard,
  Calculator,
  Type,
  Scan,
  Lock,
  Music,
  Disc,
};

interface ToolCardProps {
  tool: ToolMetadata;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string, e: React.MouseEvent) => void;
  className?: string;
}

export const ToolCard: React.FC<ToolCardProps> = ({
  tool,
  isFavorite = false,
  onToggleFavorite,
  className,
}) => {
  const IconComponent = iconMap[tool.iconName] || Layers;
  const colorTheme = tool.colorTheme;

  return (
    <div
      className={cn(
        'group relative flex flex-col justify-between rounded-2xl bg-surface/80 backdrop-blur-md p-5 sm:p-6 transition-all duration-300 overflow-hidden',
        'border border-border/80 hover:bg-surface-elevated/90 hover:shadow-2xl',
        colorTheme?.borderHoverClass || 'hover:border-border-hover',
        className
      )}
    >
      {/* Ambient background glow matching tool signature color */}
      {colorTheme?.glowGradient && (
        <div
          className={cn(
            'absolute -top-14 -right-14 w-36 h-36 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-gradient-to-br',
            colorTheme.glowGradient
          )}
        />
      )}

      {/* Top accent line on hover */}
      <div
        className="absolute top-0 inset-x-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: colorTheme?.primary
            ? `linear-gradient(90deg, transparent 0%, ${colorTheme.primary} 50%, transparent 100%)`
            : 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)',
        }}
      />

      <div className="relative z-10">
        {/* Top bar: Category + Favorite button */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            {colorTheme?.primary && (
              <span
                className="w-1.5 h-1.5 rounded-full transition-transform group-hover:scale-125 shadow-sm"
                style={{
                  backgroundColor: colorTheme.primary,
                  boxShadow: `0 0 8px ${colorTheme.primary}80`,
                }}
              />
            )}
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted group-hover:text-text-secondary transition-colors">
              {tool.category}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {tool.badge && (
              <span
                className={cn(
                  'text-[10px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-full border',
                  colorTheme?.badgeClass || 'bg-white/[0.05] text-zinc-300 border-white/10'
                )}
              >
                {tool.badge}
              </span>
            )}
            {onToggleFavorite && (
              <button
                type="button"
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                onClick={(e) => onToggleFavorite(tool.id, e)}
                className="p-1.5 rounded-lg text-text-muted hover:text-white hover:bg-white/[0.06] transition-colors focus:outline-none relative z-20"
              >
                <Bookmark
                  className={cn(
                    'w-4 h-4 transition-transform active:scale-75',
                    isFavorite && 'fill-white text-white'
                  )}
                />
              </button>
            )}
          </div>
        </div>

        {/* Icon & Title */}
        <div className="flex items-center gap-3.5 mb-2.5">
          <div
            className={cn(
              'w-11 h-11 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center transition-all duration-300 shrink-0 group-hover:scale-105 group-hover:border-white/20',
              colorTheme?.iconClass || 'text-white'
            )}
            style={{
              boxShadow: colorTheme?.primary
                ? `0 0 20px ${colorTheme.primary}15`
                : undefined,
            }}
          >
            <IconComponent className="w-5 h-5 transition-transform group-hover:scale-110" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary tracking-tight group-hover:text-white transition-colors">
              {tool.name}
            </h3>
            {colorTheme?.primary && (
              <div
                className="h-[1px] w-0 group-hover:w-full transition-all duration-300 opacity-60 mt-0.5"
                style={{ backgroundColor: colorTheme.primary }}
              />
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed line-clamp-2 mt-2">
          {tool.description}
        </p>
      </div>

      {/* Action / Link footer */}
      <div className="relative z-10 mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-medium text-text-secondary group-hover:text-text-primary transition-colors">
        <span className="group-hover:translate-x-0.5 transition-transform flex items-center gap-1.5">
          <span>Launch Tool</span>
        </span>
        <ArrowUpRight
          className="w-4 h-4 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          style={{
            color: colorTheme?.primary || undefined,
          }}
        />
      </div>

      {/* Invisible link overlay covering entire card for clean accessible navigation */}
      <Link
        href={`/tools/${tool.slug}`}
        aria-label={`Open ${tool.name}`}
        className="absolute inset-0 z-10 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
      />
    </div>
  );
};

