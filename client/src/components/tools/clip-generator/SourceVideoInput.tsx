'use client';

import React, { useState } from 'react';
import {
  Youtube,
  Upload,
  Monitor,
  Flame,
  Sparkles,
  Link as LinkIcon,
  CheckCircle2,
  Play,
  Gamepad2,
} from 'lucide-react';
import { VideoSourceInfo } from './types';

interface SourceVideoInputProps {
  onLoadSource: (source: VideoSourceInfo, mediaElement?: HTMLVideoElement) => void;
  onLoadDemo: (presetName: string) => void;
  currentTitle?: string;
}

export const SourceVideoInput: React.FC<SourceVideoInputProps> = ({
  onLoadSource,
  onLoadDemo,
  currentTitle,
}) => {
  const [activeTab, setActiveTab] = useState<'presets' | 'youtube' | 'upload' | 'screen'>('presets');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [isLoadingYoutube, setIsLoadingYoutube] = useState(false);

  // Handle YouTube URL submit
  const handleYoutubeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeUrl.trim()) return;

    setIsLoadingYoutube(true);
    setTimeout(() => {
      setIsLoadingYoutube(false);
      let ytId = '';
      try {
        const patterns = [
          /(?:youtube\.com\/live\/)([\w-]{10,14})/,
          /(?:youtube\.com\/watch\?v=)([\w-]{10,14})/,
          /(?:youtu\.be\/)([\w-]{10,14})/,
          /(?:youtube\.com\/embed\/)([\w-]{10,14})/,
          /(?:youtube\.com\/shorts\/)([\w-]{10,14})/,
        ];
        for (const p of patterns) {
          const m = youtubeUrl.match(p);
          if (m) {
            ytId = m[1];
            break;
          }
        }
        if (!ytId) {
          const parsed = new URL(youtubeUrl);
          ytId = parsed.searchParams.get('v') || parsed.pathname.split('/').filter(Boolean).pop() || '';
        }
      } catch {}

      onLoadSource({
        type: 'youtube',
        title: ytId ? `YouTube Stream (${ytId})` : 'YouTube Stream Highlight',
        url: youtubeUrl,
        youtubeId: ytId || 'IriNHWMG580s',
        duration: 90,
        width: 1280,
        height: 720,
      });
    }, 400);
  };

  // Handle local file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.src = url;
    video.onloadedmetadata = () => {
      onLoadSource({
        type: 'file',
        title: file.name.replace(/\.[^/.]+$/, ''),
        url,
        file,
        duration: video.duration || 60,
        width: video.videoWidth || 1280,
        height: video.videoHeight || 720,
      });
    };
  };

  // Handle Live Screen / Window Capture
  const handleScreenCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();
      video.onloadedmetadata = () => {
        onLoadSource({
          type: 'screen',
          title: 'Live Gameplay Screen Capture',
          duration: 120,
          width: video.videoWidth || 1920,
          height: video.videoHeight || 1080,
        });
      };
    } catch {
      // User cancelled
    }
  };

  return (
    <div className="flex flex-col gap-3 w-full bg-surface-elevated/40 border border-white/10 rounded-xl p-3 sm:p-4">
      {/* Header and Source Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-red-500/20 text-red-400">
            <Youtube className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-xs sm:text-sm font-semibold text-white">Stream Video Source</h3>
            <p className="text-[11px] text-text-secondary">
              Load via YouTube URL, upload local MP4/WebM, or test with GTA 6 presets
            </p>
          </div>
        </div>

        {/* Source Tabs */}
        <div className="flex items-center p-1 bg-surface rounded-lg border border-white/10 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('presets')}
            className={`px-2.5 py-1 rounded-md transition-all font-medium ${
              activeTab === 'presets'
                ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40'
                : 'text-text-muted hover:text-white'
            }`}
          >
            🔥 GTA 6 Presets
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('youtube')}
            className={`px-2.5 py-1 rounded-md transition-all font-medium ${
              activeTab === 'youtube'
                ? 'bg-red-600/30 text-red-300 font-bold border border-red-500/40'
                : 'text-text-muted hover:text-white'
            }`}
          >
            YouTube Link
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`px-2.5 py-1 rounded-md transition-all font-medium ${
              activeTab === 'upload'
                ? 'bg-violet-600/30 text-violet-300 font-bold border border-violet-500/40'
                : 'text-text-muted hover:text-white'
            }`}
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('screen')}
            className={`px-2.5 py-1 rounded-md transition-all font-medium ${
              activeTab === 'screen'
                ? 'bg-emerald-600/30 text-emerald-300 font-bold border border-emerald-500/40'
                : 'text-text-muted hover:text-white'
            }`}
          >
            Live Screen
          </button>
        </div>
      </div>

      {/* 1. PRESETS TAB */}
      {activeTab === 'presets' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[
            {
              id: 'gta-6-chase',
              title: 'GTA VI Vice City Chase',
              desc: 'High-speed 160 MPH police pursuit with screaming streamer',
              badge: 'Trending GTA 6',
              badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
            },
            {
              id: 'speed-rage',
              title: 'Speed Rage & Hype Win',
              desc: 'Loud streamer celebration with mic peaking & desk slams',
              badge: 'Viral Reaction',
              badgeColor: 'bg-red-500/20 text-red-300 border-red-500/40',
            },
            {
              id: 'esports-clutch',
              title: '1v5 Esports Clutch',
              desc: 'Intense sniper flick shots with crowd roar audio',
              badge: 'Pro Gameplay',
              badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
            },
          ].map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onLoadDemo(preset.id)}
              className="p-3 rounded-lg bg-surface border border-white/[0.08] hover:border-amber-400/50 hover:bg-white/[0.06] transition-all text-left flex flex-col justify-between group"
            >
              <div>
                <span className={`inline-block text-[10px] px-2 py-0.5 rounded border font-mono font-bold mb-1.5 ${preset.badgeColor}`}>
                  {preset.badge}
                </span>
                <h4 className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                  {preset.title}
                </h4>
                <p className="text-[10px] text-text-secondary mt-0.5 leading-relaxed">
                  {preset.desc}
                </p>
              </div>

              <div className="mt-2 pt-2 border-t border-white/[0.04] flex items-center justify-between text-[11px] text-amber-400 font-semibold">
                <span>Load Sample Stream</span>
                <Play className="w-3.5 h-3.5 fill-current" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 2. YOUTUBE URL TAB */}
      {activeTab === 'youtube' && (
        <form onSubmit={handleYoutubeSubmit} className="flex flex-col gap-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="Paste YouTube stream or video URL (e.g. https://youtube.com/watch?v=...)"
                className="w-full bg-surface text-white text-xs px-3.5 py-2.5 rounded-lg border border-white/10 placeholder:text-text-muted focus:border-red-500/60 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isLoadingYoutube || !youtubeUrl}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              <Youtube className="w-4 h-4" />
              <span>Load Stream</span>
            </button>
          </div>
          <p className="text-[10px] text-text-muted">
            Tip: You can paste any live stream or YouTube video link to extract viral clips and crop streamer facecam.
          </p>
        </form>
      )}

      {/* 3. UPLOAD FILE TAB */}
      {activeTab === 'upload' && (
        <label className="flex flex-col items-center justify-center p-6 rounded-lg border-2 border-dashed border-white/15 hover:border-violet-400/60 bg-surface/50 hover:bg-surface transition-all cursor-pointer">
          <Upload className="w-8 h-8 text-violet-400 mb-2" />
          <span className="text-xs font-semibold text-white">Click or drag & drop gameplay video file</span>
          <span className="text-[10px] text-text-muted mt-1">Supports MP4, WebM, MOV, MKV (up to 4K resolution)</span>
          <input
            type="file"
            accept="video/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      )}

      {/* 4. LIVE SCREEN CAPTURE TAB */}
      {activeTab === 'screen' && (
        <div className="flex items-center justify-between p-4 rounded-lg bg-surface border border-white/10">
          <div>
            <h4 className="text-xs font-semibold text-white">Live Screen / Game Window Recording</h4>
            <p className="text-[11px] text-text-secondary mt-0.5">
              Record directly from your running GTA 6, Twitch stream, or browser tab
            </p>
          </div>
          <button
            type="button"
            onClick={handleScreenCapture}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-lg"
          >
            <Monitor className="w-4 h-4" />
            <span>Select Game Window</span>
          </button>
        </div>
      )}
    </div>
  );
};

