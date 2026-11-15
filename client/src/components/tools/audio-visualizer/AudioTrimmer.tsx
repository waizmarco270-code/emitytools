'use client';

import React from 'react';
import { Scissors, Play, RotateCcw } from 'lucide-react';

interface AudioTrimmerProps {
  duration: number;
  trimStart: number;
  trimEnd: number;
  isTrimEnabled: boolean;
  onUpdateTrim: (start: number, end: number, enabled: boolean) => void;
  onSeek: (time: number) => void;
}

export const AudioTrimmer: React.FC<AudioTrimmerProps> = ({
  duration,
  trimStart,
  trimEnd,
  isTrimEnabled,
  onUpdateTrim,
  onSeek,
}) => {
  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSetQuickSnippet = (length: number) => {
    const end = Math.min(duration, trimStart + length);
    onUpdateTrim(trimStart, end, true);
    onSeek(trimStart);
  };

  const trimmedLength = Math.max(0, trimEnd - trimStart);

  return (
    <div className="p-4 rounded-xl bg-surface border border-border flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Scissors className="w-4 h-4 text-violet-400" />
          <span className="text-xs font-semibold text-white">Audio Waveform Trimmer</span>
        </div>

        <label className="flex items-center gap-2 cursor-pointer text-xs text-text-muted">
          <input
            type="checkbox"
            checked={isTrimEnabled}
            onChange={(e) => onUpdateTrim(trimStart, trimEnd, e.target.checked)}
            className="rounded border-border accent-violet-500"
          />
          Enable Trim Range
        </label>
      </div>

      {isTrimEnabled && (
        <div className="flex flex-col gap-3 pt-1">
          {/* Dual Sliders representation */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between text-[11px] font-mono text-text-muted mb-1">
                <span>Start: {formatTime(trimStart)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, trimEnd - 2)}
                step={0.5}
                value={trimStart}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  onUpdateTrim(val, trimEnd, true);
                  onSeek(val);
                }}
                className="w-full h-1.5 bg-surface-elevated border border-border rounded-lg accent-violet-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] font-mono text-text-muted mb-1">
                <span>End: {formatTime(trimEnd)}</span>
              </div>
              <input
                type="range"
                min={trimStart + 2}
                max={duration || 100}
                step={0.5}
                value={trimEnd}
                onChange={(e) => onUpdateTrim(trimStart, parseFloat(e.target.value), true)}
                className="w-full h-1.5 bg-surface-elevated border border-border rounded-lg accent-indigo-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Quick Snippet Chips */}
          <div className="flex items-center justify-between flex-wrap gap-2 pt-1 border-t border-border/40 text-[11px]">
            <span className="text-text-muted font-mono">
              Clip: <span className="text-emerald-400 font-bold">{Math.round(trimmedLength)}s</span>
            </span>

            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => handleSetQuickSnippet(15)}
                className="px-2 py-1 rounded-md bg-surface-elevated hover:bg-white/10 text-text-secondary hover:text-white border border-border transition-colors font-mono"
              >
                15s Reel
              </button>
              <button
                type="button"
                onClick={() => handleSetQuickSnippet(30)}
                className="px-2 py-1 rounded-md bg-surface-elevated hover:bg-white/10 text-text-secondary hover:text-white border border-border transition-colors font-mono"
              >
                30s TikTok
              </button>
              <button
                type="button"
                onClick={() => onUpdateTrim(0, duration, false)}
                className="px-2 py-1 rounded-md bg-surface-elevated hover:bg-white/10 text-text-muted hover:text-white border border-border transition-colors font-mono"
              >
                Full Track
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

