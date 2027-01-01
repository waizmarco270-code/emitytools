'use client';

import React from 'react';
import { History, RotateCcw, Trash2, ShieldCheck } from 'lucide-react';

interface ResumeSessionBannerProps {
  summary: string;
  fileName?: string | null;
  updatedAt: number;
  onResume: () => void;
  onDiscard: () => void;
}

function formatTimeAgo(ts: number): string {
  const diffSec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export const ResumeSessionBanner: React.FC<ResumeSessionBannerProps> = ({
  summary,
  fileName,
  updatedAt,
  onResume,
  onDiscard,
}) => {
  return (
    <div className="w-full p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-sky-500/15 via-emerald-500/10 to-transparent border border-sky-400/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg animate-fade-in">
      <div className="flex items-start sm:items-center gap-3">
        <span className="p-2 rounded-xl bg-sky-500/20 text-sky-300 border border-sky-400/30 flex-shrink-0">
          <History className="w-4 h-4" />
        </span>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-extrabold text-white">
              Previous Local Session Found
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-sky-200">
              {formatTimeAgo(updatedAt)}
            </span>
          </div>
          <p className="text-[11px] text-text-secondary mt-0.5">
            {fileName ? <strong className="text-white">{fileName}</strong> : null}
            {fileName ? ' • ' : ''}
            {summary}
          </p>
          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 mt-0.5">
            <ShieldCheck className="w-3 h-3" />
            <span>Saved locally on your device (never uploaded)</span>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={onDiscard}
          className="px-3 py-2 rounded-xl bg-surface hover:bg-white/10 text-text-muted hover:text-rose-300 border border-white/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Discard</span>
        </button>
        <button
          type="button"
          onClick={onResume}
          className="px-4 py-2 rounded-xl bg-white text-black hover:bg-neutral-200 font-extrabold text-xs flex items-center gap-1.5 shadow-md transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Resume Work</span>
        </button>
      </div>
    </div>
  );
};

