'use client';

import React, { useState } from 'react';
import {
  Mic2,
  Sparkles,
  Search,
  Wand2,
  Clock,
  Loader2,
  Check,
  AlertCircle,
  Music,
} from 'lucide-react';
import { parseLrcLyrics } from './lyricsParser';
import { fetchOnlineLyrics } from './lrclibService';
import { generateGenreLyrics, MusicGenre, LyricMood } from './lyricGenerator';
import { LyricLine } from './types';
import { Button } from '../../common/Button';

interface LyricsEditorProps {
  showLyrics: boolean;
  lyricsRawText: string;
  duration: number;
  trackTitle: string;
  trackArtist: string;
  onUpdateLyrics: (raw: string, parsed: LyricLine[], show: boolean) => void;
}

export const LyricsEditor: React.FC<LyricsEditorProps> = ({
  showLyrics,
  lyricsRawText,
  duration,
  trackTitle,
  trackArtist,
  onUpdateLyrics,
}) => {
  const [isSearchingOnline, setIsSearchingOnline] = useState<boolean>(false);
  const [searchStatus, setSearchStatus] = useState<string | null>(null);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState<boolean>(false);
  const [selectedGenre, setSelectedGenre] = useState<MusicGenre>('cyberpunk');
  const [selectedMood, setSelectedMood] = useState<LyricMood>('night');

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

  // 1. 1000% Free Online Synced Lyrics Fetcher (LRCLIB)
  const handleFetchOnline = async () => {
    if (!trackTitle || !trackTitle.trim()) {
      setSearchStatus('Please enter a Track Title first.');
      return;
    }

    setIsSearchingOnline(true);
    setSearchStatus('Searching free global lyrics database...');

    try {
      const result = await fetchOnlineLyrics(trackTitle, trackArtist);
      if (result && (result.syncedLyrics || result.plainLyrics)) {
        const lyricsText = result.syncedLyrics || result.plainLyrics || '';
        const parsed = parseLrcLyrics(lyricsText, duration || 180);
        onUpdateLyrics(lyricsText, parsed, true);
        setSearchStatus(
          `Found synced lyrics for "${result.trackName}" by ${result.artistName}!`
        );
      } else {
        setSearchStatus(
          `No online lyrics found for "${trackTitle}". Try typing or use the AI Generator below!`
        );
      }
    } catch (err: any) {
      setSearchStatus('Search failed. Check your internet connection.');
    } finally {
      setIsSearchingOnline(false);
    }
  };

  // 2. 1000% Free Client-Side AI Genre Lyric Generator
  const handleGenerateGenre = () => {
    const generated = generateGenreLyrics(selectedGenre, selectedMood, duration || 30);
    const parsed = parseLrcLyrics(generated.lrcText, duration || 30);
    onUpdateLyrics(generated.lrcText, parsed, true);
    setIsGeneratorOpen(false);
    setSearchStatus(`Generated ${selectedGenre.toUpperCase()} (${selectedMood}) lyrics!`);
  };

  // 3. Auto-Sync Timestamps for plain text
  const handleAutoSyncPlain = () => {
    if (!lyricsRawText.trim()) return;
    const lines = lyricsRawText
      .split('\n')
      .map((l) => l.replace(/\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]/g, '').trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) return;

    const interval = (duration || 30) / lines.length;
    const timedLrc = lines
      .map((line, idx) => {
        const time = idx * interval;
        const m = Math.floor(time / 60);
        const s = Math.floor(time % 60);
        const ms = Math.floor((time % 1) * 100);
        return `[${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms
          .toString()
          .padStart(2, '0')}] ${line}`;
      })
      .join('\n');

    const parsed = parseLrcLyrics(timedLrc, duration || 30);
    onUpdateLyrics(timedLrc, parsed, true);
    setSearchStatus('Timestamps auto-calculated across song duration!');
  };

  return (
    <div className="p-4 rounded-xl bg-surface border border-border flex flex-col gap-3">
      {/* Top Header & Enable Checkbox */}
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
        <div className="flex flex-col gap-3 pt-1 animate-fade-in">
          {/* Action Toolbar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {/* 1. Free Online Lyrics Search */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleFetchOnline}
              disabled={isSearchingOnline}
              leftIcon={
                isSearchingOnline ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Search className="w-3.5 h-3.5 text-cyan-400" />
                )
              }
              className="text-xs"
            >
              {isSearchingOnline ? 'Searching...' : 'Auto-Fetch Online'}
            </Button>

            {/* 2. Free AI Generator by Genre */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsGeneratorOpen(!isGeneratorOpen)}
              leftIcon={<Wand2 className="w-3.5 h-3.5 text-amber-400" />}
              className="text-xs"
            >
              AI Lyric Generator
            </Button>

            {/* 3. Auto Sync Timestamps */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAutoSyncPlain}
              leftIcon={<Clock className="w-3.5 h-3.5 text-emerald-400" />}
              className="text-xs"
            >
              Auto-Sync Time
            </Button>
          </div>

          {/* AI Generator Panel */}
          {isGeneratorOpen && (
            <div className="p-3.5 rounded-xl bg-surface-elevated border border-amber-500/30 flex flex-col gap-3 animate-fade-in">
              <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Free AI Rhyme Generator (by Genre & Mood)
                </span>
                <span className="text-[10px] text-text-muted font-mono">100% Free Client-Side</span>
              </div>

              {/* Genre Selector */}
              <div>
                <label className="text-[10px] font-mono uppercase text-text-muted block mb-1">
                  Select Genre:
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {(
                    [
                      { id: 'cyberpunk', label: 'Cyberpunk' },
                      { id: 'lofi', label: 'Lo-Fi Chill' },
                      { id: 'trap', label: 'Trap' },
                      { id: 'drill', label: 'Drill' },
                      { id: 'pop', label: 'Pop / Dance' },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setSelectedGenre(g.id)}
                      className={`p-1.5 rounded-lg text-[11px] font-medium border text-center transition-all ${
                        selectedGenre === g.id
                          ? 'bg-amber-500/20 text-amber-200 border-amber-500/50'
                          : 'bg-surface border-border text-text-muted hover:text-white'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mood Selector */}
              <div>
                <label className="text-[10px] font-mono uppercase text-text-muted block mb-1">
                  Select Mood:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'night', label: 'Late Night' },
                      { id: 'hustle', label: 'Hustle & Focus' },
                      { id: 'melancholy', label: 'Melancholy' },
                      { id: 'energy', label: 'High Energy' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMood(m.id)}
                      className={`p-1.5 rounded-lg text-[11px] font-medium border text-center transition-all ${
                        selectedMood === m.id
                          ? 'bg-amber-500/20 text-amber-200 border-amber-500/50'
                          : 'bg-surface border-border text-text-muted hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleGenerateGenre}
                className="bg-amber-500 hover:bg-amber-400 text-black font-bold"
              >
                Generate Rhyming Verses ({Math.round(duration || 30)}s Track)
              </Button>
            </div>
          )}

          {/* Status feedback */}
          {searchStatus && (
            <div className="text-[11px] font-mono text-cyan-300 p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
              {searchStatus}
            </div>
          )}

          {/* Raw Lyrics Textarea */}
          <textarea
            value={lyricsRawText}
            onChange={handleTextChange}
            rows={6}
            placeholder={`[00:04.00] First lyric line\n[00:08.50] Second lyric line\n[00:13.00] Chorus drop starts here\n\nOr paste plain lyrics and click "Auto-Sync Time"!`}
            className="w-full bg-surface-elevated border border-border rounded-xl p-3 text-xs font-mono text-white placeholder:text-text-muted outline-none focus:border-white/40 leading-relaxed"
          />

          <div className="text-[10px] text-text-muted leading-relaxed flex items-center justify-between">
            <span>
              💡 Free LRCLIB database searches millions of synced songs. For original beats, click <strong>AI Lyric Generator</strong>.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
