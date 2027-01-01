'use client';

import React from 'react';
import {
  Layout,
  Type,
  Palette,
  Sparkles,
  ShieldCheck,
  Check,
  Sliders,
  Radio,
  Tv,
} from 'lucide-react';
import {
  FacecamLayout,
  FacecamConfig,
  ViralOverlayConfig,
  CaptionPreset,
  ColorGradePreset,
} from './types';

interface ViralCustomizerProps {
  layout: FacecamLayout;
  onSelectLayout: (l: FacecamLayout) => void;
  facecam: FacecamConfig;
  onUpdateFacecam: (cfg: Partial<FacecamConfig>) => void;
  overlays: ViralOverlayConfig;
  onUpdateOverlays: (cfg: Partial<ViralOverlayConfig>) => void;
}

export const ViralCustomizer: React.FC<ViralCustomizerProps> = ({
  layout,
  onSelectLayout,
  facecam,
  onUpdateFacecam,
  overlays,
  onUpdateOverlays,
}) => {
  return (
    <div className="flex flex-col gap-4 w-full bg-surface-elevated/40 border border-white/10 rounded-xl p-3 sm:p-4">
      {/* 1. LAYOUT PRESET SELECTOR */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-white flex items-center gap-1.5">
          <Layout className="w-3.5 h-3.5 text-violet-400" />
          <span>Streamer & Gameplay Layout Preset</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            {
              id: 'split-classic',
              title: 'Split Classic',
              desc: 'Facecam Top, Game Bottom',
            },
            {
              id: 'pip-floating',
              title: 'Floating PiP',
              desc: 'Game with Corner Cam',
            },
            {
              id: 'cinematic-crop',
              title: 'Cinematic 9:16',
              desc: 'Full Width Action Crop',
            },
            {
              id: 'ambient-blur',
              title: 'Ambient Blur',
              desc: '16:9 with Blurred Padding',
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectLayout(item.id as FacecamLayout)}
              className={`p-2.5 rounded-lg border text-left transition-all flex flex-col justify-between ${
                layout === item.id
                  ? 'bg-violet-600/20 border-violet-500/60 shadow-[0_0_15px_rgba(139,92,246,0.2)] text-white'
                  : 'bg-surface border-white/[0.06] text-text-secondary hover:text-white hover:border-white/20'
              }`}
            >
              <span className="text-xs font-bold">{item.title}</span>
              <span className="text-[10px] text-text-muted mt-0.5">{item.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. FACECAM SHAPE & GLOW BORDER */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/[0.08]">
        {/* Facecam Shape */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-text-secondary">Facecam Cutout Shape:</label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'rounded', label: 'Rounded' },
              { id: 'circle', label: 'Circle' },
              { id: 'square', label: 'Square' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onUpdateFacecam({ shape: s.id as any })}
                className={`py-1.5 px-2 rounded-md text-xs font-medium border text-center transition-all ${
                  facecam.shape === s.id
                    ? 'bg-white/15 text-white border-white/30 font-semibold'
                    : 'bg-surface border-white/[0.06] text-text-muted hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Facecam Glow Border */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-text-secondary">Facecam Neon Border:</label>
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: 'cyan', color: '#06b6d4' },
              { id: 'pink', color: '#ec4899' },
              { id: 'emerald', color: '#10b981' },
              { id: 'amber', color: '#f59e0b' },
              { id: 'violet', color: '#8b5cf6' },
              { id: 'none', color: '#334155' },
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onUpdateFacecam({ borderGlow: c.id as any })}
                style={{ backgroundColor: c.color }}
                className={`w-6 h-6 rounded-full border-2 transition-transform ${
                  facecam.borderGlow === c.id
                    ? 'scale-110 border-white ring-2 ring-white/40'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
                title={c.id}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 3. DYNAMIC VIRAL CAPTIONS */}
      <div className="flex flex-col gap-2 pt-2 border-t border-white/[0.08]">
        <label className="text-xs font-semibold text-white flex items-center gap-1.5">
          <Type className="w-3.5 h-3.5 text-amber-400" />
          <span>Dynamic Viral Captions (Hormozi / MrBeast Style)</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'hormozi', label: 'Hormozi Bold', desc: 'Yellow pop font' },
            { id: 'mrbeast', label: 'MrBeast Cyan', desc: 'High-energy stroke' },
            { id: 'cyberpunk', label: 'Neon Cyber', desc: 'Glowing terminal' },
            { id: 'none', label: 'No Captions', desc: 'Clean video' },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onUpdateOverlays({ captionPreset: c.id as CaptionPreset })}
              className={`p-2 rounded-lg border text-left transition-all ${
                overlays.captionPreset === c.id
                  ? 'bg-amber-500/20 border-amber-500/50 text-white shadow-sm'
                  : 'bg-surface border-white/[0.06] text-text-secondary hover:text-white'
              }`}
            >
              <div className="text-xs font-bold">{c.label}</div>
              <div className="text-[10px] text-text-muted">{c.desc}</div>
            </button>
          ))}
        </div>

        {overlays.captionPreset !== 'none' && (
          <div className="flex flex-col gap-1 mt-1">
            <span className="text-[11px] text-text-muted">Viral Hook Subtitle Text:</span>
            <input
              type="text"
              value={overlays.captionText}
              onChange={(e) => onUpdateOverlays({ captionText: e.target.value })}
              placeholder="BRO HE ACTUALLY ESCAPED THE 5-STAR COPS IN GTA 6?! 💀🔥"
              className="w-full bg-surface text-white text-xs px-3 py-2 rounded-lg border border-white/10 placeholder:text-text-muted focus:border-amber-400/60 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* 4. STREAMER BRANDING & BADGES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/[0.08]">
        {/* Streamer Tag */}
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-text-secondary">Streamer Handle / Tag:</span>
          <input
            type="text"
            value={overlays.streamerTag}
            onChange={(e) => onUpdateOverlays({ streamerTag: e.target.value })}
            placeholder="@WaizMarco"
            className="w-full bg-surface text-white text-xs px-3 py-1.5 rounded-lg border border-white/10 placeholder:text-text-muted focus:border-white/30 focus:outline-none"
          />
        </div>

        {/* Game Title */}
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-text-secondary">Game Title:</span>
          <input
            type="text"
            value={overlays.gameTitle}
            onChange={(e) => onUpdateOverlays({ gameTitle: e.target.value })}
            placeholder="GTA VI — Vice City"
            className="w-full bg-surface text-white text-xs px-3 py-1.5 rounded-lg border border-white/10 placeholder:text-text-muted focus:border-white/30 focus:outline-none"
          />
        </div>
      </div>

      {/* Toggles: Live Badge & Retention Progress Bar */}
      <div className="flex items-center justify-between gap-4 pt-1 text-xs text-text-muted">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={overlays.showLiveBadge}
            onChange={(e) => onUpdateOverlays({ showLiveBadge: e.target.checked })}
            className="rounded bg-surface border-border text-red-500 focus:ring-0"
          />
          <span className="text-text-secondary hover:text-white">Show "● LIVE" Badge</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={overlays.showProgressBar}
            onChange={(e) => onUpdateOverlays({ showProgressBar: e.target.checked })}
            className="rounded bg-surface border-border text-amber-500 focus:ring-0"
          />
          <span className="text-text-secondary hover:text-white">Retention Hook Progress Line</span>
        </label>
      </div>
    </div>
  );
};

