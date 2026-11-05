import React from 'react';
import { Link } from 'react-router-dom';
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
  ArrowUpRight,
  Bookmark,
  LucideIcon,
} from 'lucide-react';
import { ToolMetadata } from '../../types';
import { Badge } from './Badge';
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

  return (
    <div
      className={cn(
        'group relative flex flex-col justify-between rounded-2xl bg-surface p-5 sm:p-6 transition-all duration-300',
        'border border-border hover:border-border-hover hover:bg-surface-elevated hover:shadow-luxury',
        className
      )}
    >
      <div>
        {/* Top bar: Category + Favorite button */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted">
            {tool.category}
          </span>
          <div className="flex items-center gap-1.5">
            {tool.badge && (
              <Badge variant="subtle" size="sm">
                {tool.badge}
              </Badge>
            )}
            {onToggleFavorite && (
              <button
                type="button"
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                onClick={(e) => onToggleFavorite(tool.id, e)}
                className="p-1.5 rounded-lg text-text-muted hover:text-white hover:bg-white/[0.06] transition-colors focus:outline-none"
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
          <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-white group-hover:bg-white group-hover:text-black group-hover:scale-105 transition-all duration-300 shrink-0">
            <IconComponent className="w-5 h-5 transition-colors" />
          </div>
          <h3 className="text-base font-semibold text-text-primary tracking-tight group-hover:text-white transition-colors">
            {tool.name}
          </h3>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed line-clamp-2 mt-2">
          {tool.description}
        </p>
      </div>

      {/* Action / Link footer */}
      <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-medium text-text-secondary group-hover:text-text-primary">
        <span className="group-hover:translate-x-0.5 transition-transform">Launch Tool</span>
        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-text-muted group-hover:text-white" />
      </div>

      {/* Invisible link overlay covering entire card for clean accessible navigation */}
      <Link
        to={`/tools/${tool.slug}`}
        aria-label={`Open ${tool.name}`}
        className="absolute inset-0 z-10 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
      />
    </div>
  );
};

