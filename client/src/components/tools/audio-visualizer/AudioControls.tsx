'use client';

import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Upload,
  Image as ImageIcon,
  Sparkles,
  Music,
} from 'lucide-react';
import { Button } from '../../common/Button';

interface AudioControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  audioName: string;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onAudioUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCoverUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onLoadDemoTrack: () => void;
}

export const AudioControls: React.FC<AudioControlsProps> = ({
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  audioName,
  onTogglePlay,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onAudioUpload,
  onCoverUpload,
  onLoadDemoTrack,
}) => {
  const audioInputRef = React.useRef<HTMLInputElement>(null);
  const coverInputRef = React.useRef<HTMLInputElement>(null);

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="w-full bg-surface-elevated/80 border border-border/90 rounded-2xl p-4 sm:p-5 backdrop-blur-xl shadow-xl flex flex-col gap-4">
      {/* Top track status bar & file action buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Track Title Info */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
            <Music className="w-4 h-4 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate max-w-[200px] sm:max-w-xs md:max-w-md">
              {audioName || 'No track loaded'}
            </div>
            <div className="text-[10px] text-text-muted font-mono">
              {audioName ? 'Ready for rendering & playback' : 'Upload an MP3/WAV or load demo'}
            </div>
          </div>
        </div>

        {/* Action Upload CTAs */}
        <div className="flex items-center gap-2">
          {/* Hidden inputs */}
          <input
            type="file"
            ref={audioInputRef}
            onChange={onAudioUpload}
            accept="audio/*,.mp3,.wav,.ogg,.aac,.flac,.m4a"
            className="hidden"
          />
          <input
            type="file"
            ref={coverInputRef}
            onChange={onCoverUpload}
            accept="image/*,.png,.jpg,.jpeg,.webp"
            className="hidden"
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => audioInputRef.current?.click()}
            leftIcon={<Upload className="w-3.5 h-3.5" />}
          >
            Audio
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => coverInputRef.current?.click()}
            leftIcon={<ImageIcon className="w-3.5 h-3.5" />}
          >
            Cover Art
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onLoadDemoTrack}
            leftIcon={<Sparkles className="w-3.5 h-3.5 text-amber-400" />}
            className="border border-amber-500/20 text-amber-300 hover:bg-amber-500/10"
          >
            Demo Beat
          </Button>
        </div>
      </div>

      {/* Scrubbable Progress Timeline */}
      <div className="flex flex-col gap-1.5">
        <div className="relative group w-full h-2.5 bg-surface border border-border rounded-full cursor-pointer flex items-center">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full relative"
            style={{ width: `${progressPercent}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-md scale-0 group-hover:scale-100 transition-transform" />
          </div>
        </div>

        <div className="flex justify-between items-center text-[11px] font-mono text-text-muted px-0.5">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Playback Controls & Volume */}
      <div className="flex items-center justify-between gap-4 pt-1 border-t border-border/40">
        <div className="flex items-center gap-2">
          {/* Main Play / Pause Button */}
          <button
            type="button"
            onClick={onTogglePlay}
            className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 shadow-md shadow-white/10 transition-all focus:outline-none"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-black" /> : <Play className="w-4 h-4 fill-black ml-0.5" />}
          </button>

          {/* Reset button */}
          <button
            type="button"
            onClick={() => onSeek(0)}
            className="p-2 rounded-lg text-text-muted hover:text-white hover:bg-surface transition-colors focus:outline-none"
            title="Restart track"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Volume controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            className="p-1.5 rounded-lg text-text-muted hover:text-white transition-colors focus:outline-none"
          >
            {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={isMuted ? 0 : volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-20 sm:w-24 h-1.5 bg-surface border border-border rounded-lg accent-violet-400 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};

