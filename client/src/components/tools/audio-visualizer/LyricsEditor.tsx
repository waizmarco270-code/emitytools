'use client';

import React from 'react';
import { Mic2, Sparkles, FileText } from 'lucide-react';
import { parseLrcLyrics } from './lyricsParser';
import { LyricLine } from './types';
import { Button } from '../../common/Button';

interface LyricsEditorProps {
  showLyrics: boolean;
  lyricsRawText: string;
  duration: number;
  onUpdateLyrics: (raw: string, parsed: LyricLine[], show: boolean) => void;
}

export const LyricsEditor: React.FC<LyricsEditorProps> = ({
  showLyrics,
  lyricsRawText,
  duration,
  onUpdateLyrics,
}) => {
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const raw = e.target.value;
    const parsed = parseLrcLyrics(raw, duration || 180);
    onUpdateLyrics(raw, parsed, showLyrics);
  };

  const handleToggleLyrics = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    const parsed = parseLrcLyrics(lyricsRawText, duration || 180);
    onUpdateLyrics(lyricsRawText, parsed, checked);
  };

  const handleLoadSampleLyrics = () => {
    const sample = `[00:00.00] ♪ Instrumental Intro ♪
[00:04.00] Neon lights across the boulevard
[00:08.50] Bass is pulsing through the city stars
[00:13.00] Midnight resonance, feel the wave
[00:17.50] This is EmityTools, we elevate
[00:22.00] Turn sound to cinema right away!`;

    const parsed = parseLrcLyrics(sample, duration || 180);
    onUpdateLyrics(sample, parsed, true);
  };

  return (
    <div className="p-4 rounded-xl bg-surface border border-border flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mic2 className="w-4 h-4 text-violet-400" />
          <span className="text-xs font-semibold text-white">Live Synced Lyrics</span>
        </div>

        <label className="flex items-center gap-2 cursor-pointer text-xs text-text-muted">
          <input
            type="checkbox"
            checked={showLyrics}
            onChange={handleToggleLyrics}
            className="rounded border-border accent-violet-500"
          />
          Display Lyrics on Video
        </label>
      </div>

      {showLyrics && (
        <div className="flex flex-col gap-2.5 pt-1">
          <div className="flex items-center justify-between text-[11px] text-text-muted font-mono">
            <span>Paste standard .LRC or plain text:</span>
            <button
              type="button"
              onClick={handleLoadSampleLyrics}
              className="text-amber-300 hover:text-amber-200 flex items-center gap-1 transition-colors"
            >
              <Sparkles className="w-3 h-3" />
              Load Sample
            </button>
          </div>

          <textarea
            value={lyricsRawText}
            onChange={handleTextChange}
            rows={5}
            placeholder={`[00:04.00] First lyric line\n[00:08.50] Second lyric line\n[00:13.00] Chorus drop starts here`}
            className="w-full bg-surface-elevated border border-border rounded-xl p-2.5 text-xs font-mono text-white placeholder:text-text-muted outline-none focus:border-white/40"
          />

          <div className="text-[10px] text-text-muted leading-relaxed">
            💡 Timed lines format: <code className="text-violet-300">[MM:SS.ms] Lyric text</code>. If plain text lines are pasted without timestamps, EmityWave automatically spreads them across your track duration!
          </div>
        </div>
      )}
    </div>
  );
};
