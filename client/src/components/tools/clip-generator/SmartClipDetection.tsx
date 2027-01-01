'use client';

import React, { useState } from 'react';
import {
  Scissors,
  Sparkles,
  Flame,
  Zap,
  Clock,
  Layers,
  CheckCircle2,
  Sliders,
  ChevronRight,
  Play,
  Volume2,
  Activity,
  Share2,
} from 'lucide-react';
import { GeneratedClip, formatTimestamp } from './types';

interface SmartClipDetectionProps {
  totalDuration: number; // in seconds
  clips: GeneratedClip[];
  activeClipId: string;
  onSelectClip: (id: string) => void;
  onUpdateClipTiming: (id: string, start: number, end: number) => void;
  onGenerateClips: (count: number, duration: number) => void;
  isAnalyzing: boolean;
}

export const SmartClipDetection: React.FC<SmartClipDetectionProps> = ({
  totalDuration,
  clips,
  activeClipId,
  onSelectClip,
  onUpdateClipTiming,
  onGenerateClips,
  isAnalyzing,
}) => {
  const [clipCount, setClipCount] = useState<number>(3);
  const [targetDuration, setTargetDuration] = useState<number>(30); // 30s default

  const activeClip = clips.find((c) => c.id === activeClipId) || clips[0];

  return (
    <div className="flex flex-col gap-3 w-full bg-surface-elevated/40 border border-white/10 rounded-xl p-3 sm:p-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5">
              <span>Smart Clip & Hype Detection</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
                AI Engine
              </span>
            </h3>
            <p className="text-[11px] text-text-secondary">
              Finds loudest shouting, funny streamer moments & high-speed chases
            </p>
          </div>
        </div>
      </div>

      {/* Clip Settings: Count & Duration */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-surface rounded-lg border border-white/[0.06]">
        {/* Number of Clips */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-text-muted" />
            <span>Number of Clips to Extract:</span>
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[3, 5, 10].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setClipCount(num)}
                className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-all border ${
                  clipCount === num
                    ? 'bg-gradient-to-r from-amber-500/30 to-orange-500/30 text-amber-300 border-amber-400/50 shadow-sm'
                    : 'bg-white/[0.03] text-text-muted border-white/[0.06] hover:text-white'
                }`}
              >
                {num} Clips
              </button>
            ))}
          </div>
        </div>

        {/* Clip Duration */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-text-muted" />
            <span>Target Duration per Clip:</span>
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[15, 30, 60].map((dur) => (
              <button
                key={dur}
                type="button"
                onClick={() => setTargetDuration(dur)}
                className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-all border ${
                  targetDuration === dur
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                    : 'bg-white/[0.03] text-text-muted border-white/[0.06] hover:text-white'
                }`}
              >
                {dur}s {dur === 15 ? 'Bite' : dur === 30 ? 'Viral' : 'Full'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Generate Action Button */}
      <button
        type="button"
        disabled={isAnalyzing}
        onClick={() => onGenerateClips(clipCount, targetDuration)}
        className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-black font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all disabled:opacity-50"
      >
        {isAnalyzing ? (
          <>
            <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
            <span>Scanning Audio Decibel Spikes & Streamer Reactions...</span>
          </>
        ) : (
          <>
            <Flame className="w-4 h-4 text-black fill-current" />
            <span>Generate {clipCount} Viral Highlights ({targetDuration}s each)</span>
          </>
        )}
      </button>

      {/* Generated Clips List */}
      {clips.length > 0 && (
        <div className="flex flex-col gap-2 pt-2 border-t border-white/[0.08]">
          <div className="flex items-center justify-between text-xs text-text-secondary font-medium">
            <span className="flex items-center gap-1 text-white">
              <Scissors className="w-3.5 h-3.5 text-amber-400" />
              <span>Detected Viral Clips ({clips.length}):</span>
            </span>
            <span className="text-[11px] text-amber-300">
              💡 Also selectable on the right side next to 9:16 Short
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {clips.map((clip, index) => {
              const isSelected = clip.id === activeClipId;
              const waveformBars = clip.waveform || [35, 60, 85, 98, 90, 75, 80, 65, 45];
              return (
                <div
                  key={clip.id}
                  onClick={() => onSelectClip(clip.id)}
                  className={`relative p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-400/80 shadow-[0_0_20px_rgba(251,191,36,0.2)] ring-1 ring-amber-400/60'
                      : 'bg-surface border-white/[0.06] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-white font-bold">
                      CLIP #{index + 1}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-bold text-amber-300">
                      <Flame className="w-3 h-3 text-amber-400 fill-current" />
                      <span>{clip.score}% Hype</span>
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-white line-clamp-1">{clip.title}</h4>
                    <p className="text-[10px] text-text-secondary flex items-center gap-1 mt-0.5 font-mono">
                      <Clock className="w-3 h-3 text-text-muted" />
                      <span>{formatTimestamp(clip.startTime)} - {formatTimestamp(clip.endTime)}</span>
                      <span className="text-amber-400/80">({Math.round(clip.duration)}s)</span>
                    </p>
                  </div>

                  {/* Mini Audio Energy Waveform */}
                  <div className="flex items-end gap-1 h-5 w-full bg-black/40 rounded px-1.5 py-0.5">
                    {waveformBars.map((h, i) => (
                      <div
                        key={i}
                        className={`flex-1 rounded-sm transition-all ${
                          isSelected ? 'bg-amber-400' : 'bg-white/25'
                        }`}
                        style={{ height: `${Math.max(15, h)}%` }}
                      />
                    ))}
                  </div>

                  <div className="pt-1.5 border-t border-white/[0.06] flex items-center justify-between text-[10px]">
                    <span className="text-amber-400/90 font-medium truncate max-w-[130px]">
                      {clip.tag}
                    </span>
                    {isSelected ? (
                      <span className="text-emerald-400 flex items-center gap-0.5 font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Active in 9:16</span>
                      </span>
                    ) : (
                      <span className="text-text-muted hover:text-white flex items-center gap-0.5">
                        <span>Preview</span>
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Clip Timeline Scrubber Fine-Tuning */}
      {activeClip && (
        <div className="mt-2 p-3 rounded-lg bg-surface border border-white/[0.06] flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span>Fine-Tune Active Clip ({activeClip.title}):</span>
            </span>
            <span className="text-xs font-mono text-amber-300 font-bold">
              {formatTimestamp(activeClip.startTime)} — {formatTimestamp(activeClip.endTime)} ({Math.round(activeClip.duration)}s)
            </span>
          </div>

          {/* Quick nudge buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const newStart = Math.max(0, activeClip.startTime - 5);
                onUpdateClipTiming(activeClip.id, newStart, activeClip.endTime);
              }}
              className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] text-text-secondary hover:text-white border border-white/10"
            >
              Start -5s
            </button>
            <button
              type="button"
              onClick={() => {
                const newStart = Math.min(activeClip.endTime - 5, activeClip.startTime + 5);
                onUpdateClipTiming(activeClip.id, newStart, activeClip.endTime);
              }}
              className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] text-text-secondary hover:text-white border border-white/10"
            >
              Start +5s
            </button>
            <span className="text-[11px] text-text-muted ml-auto font-mono">
              Draggable Sliders Below:
            </span>
          </div>

          {/* Draggable Timing Slider */}
          <div className="flex items-center gap-3 text-xs text-text-muted">
            <span className="text-[11px] font-mono w-10">Start:</span>
            <input
              type="range"
              min={0}
              max={Math.max(0, activeClip.endTime - 5)}
              step={0.5}
              value={activeClip.startTime}
              onChange={(e) => {
                const newStart = parseFloat(e.target.value);
                onUpdateClipTiming(activeClip.id, newStart, activeClip.endTime);
              }}
              className="flex-1 accent-amber-400"
            />
            <span className="font-mono text-white text-[11px] w-12 text-right">
              {formatTimestamp(activeClip.startTime)}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-text-muted">
            <span className="text-[11px] font-mono w-10">End:</span>
            <input
              type="range"
              min={activeClip.startTime + 5}
              max={Math.max(totalDuration || 60, activeClip.endTime + 60)}
              step={0.5}
              value={activeClip.endTime}
              onChange={(e) => {
                const newEnd = parseFloat(e.target.value);
                onUpdateClipTiming(activeClip.id, activeClip.startTime, newEnd);
              }}
              className="flex-1 accent-amber-400"
            />
            <span className="font-mono text-white text-[11px] w-12 text-right">
              {formatTimestamp(activeClip.endTime)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
