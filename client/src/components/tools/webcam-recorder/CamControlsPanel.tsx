'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Smile,
  Mic,
  FileText,
  Upload,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AVATAR_EXPRESSIONS,
  AudioStudioSettings,
  AvatarExpression,
  CAM_GRADIENTS,
  FACE_MASK_LIST,
  FaceMaskTemplate,
  LIVE_AVATAR_LIST,
  LightingFilter,
  QUICK_EMOJI_MASKS,
  TeleprompterSettings,
  VirtualBgMode,
} from './types';

interface CamControlsPanelProps {
  bgMode: VirtualBgMode;
  bgBlur: number;
  bgSolidColor: string;
  bgGradientId: string;
  customBgUrl?: string;
  chromaKeyColor: string;
  chromaTolerance: number;
  faceMask: FaceMaskTemplate;
  maskScale: number;
  customEmoji: string;
  customMaskUrl?: string;
  avatarExpression: AvatarExpression;
  pngIdleUrl?: string;
  pngTalkUrl?: string;
  pngBlinkUrl?: string;
  lighting: LightingFilter;
  audio: AudioStudioSettings;
  audioLevelPct: number;
  teleprompter: TeleprompterSettings;
  aiLoading: boolean;
  onBgModeChange: (m: VirtualBgMode) => void;
  onBgBlurChange: (v: number) => void;
  onBgSolidChange: (hex: string) => void;
  onBgGradientChange: (id: string) => void;
  onCustomBgChange: (url?: string) => void;
  onChromaChange: (hex: string, tol: number) => void;
  onFaceMaskChange: (m: FaceMaskTemplate) => void;
  onMaskScaleChange: (s: number) => void;
  onCustomEmojiChange: (emoji: string) => void;
  onCustomMaskUrlChange: (url?: string) => void;
  onAvatarExpressionChange: (expr: AvatarExpression) => void;
  onPngSlotChange: (slot: 'idle' | 'talk' | 'blink', url?: string) => void;
  onLightingChange: (patch: Partial<LightingFilter>) => void;
  onAudioChange: (patch: Partial<AudioStudioSettings>) => void;
  onTeleprompterChange: (patch: Partial<TeleprompterSettings>) => void;
}

export const CamControlsPanel: React.FC<CamControlsPanelProps> = ({
  bgMode,
  bgBlur,
  bgSolidColor,
  bgGradientId,
  customBgUrl,
  chromaKeyColor,
  chromaTolerance,
  faceMask,
  maskScale,
  customEmoji,
  customMaskUrl,
  avatarExpression,
  pngIdleUrl,
  pngTalkUrl,
  pngBlinkUrl,
  lighting,
  audio,
  audioLevelPct,
  teleprompter,
  aiLoading,
  onBgModeChange,
  onBgBlurChange,
  onBgSolidChange,
  onBgGradientChange,
  onCustomBgChange,
  onChromaChange,
  onFaceMaskChange,
  onMaskScaleChange,
  onCustomEmojiChange,
  onCustomMaskUrlChange,
  onAvatarExpressionChange,
  onPngSlotChange,
  onLightingChange,
  onAudioChange,
  onTeleprompterChange,
}) => {
  const [tab, setTab] = useState<'bg' | 'mask' | 'audio' | 'script'>('bg');
  const [maskSection, setMaskSection] = useState<'live' | 'classic' | 'custom'>('live');

  const handlePngUpload = (slot: 'idle' | 'talk' | 'blink') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onPngSlotChange(slot, reader.result);
        onFaceMaskChange('pngtuber-custom');
      }
    };
    reader.readAsDataURL(f);
  };

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onCustomBgChange(reader.result);
        onBgModeChange('image');
      }
    };
    reader.readAsDataURL(f);
  };

  const handleCustomMaskUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onCustomMaskUrlChange(reader.result);
        onFaceMaskChange('custom-image');
      }
    };
    reader.readAsDataURL(f);
  };

  return (
    <div className="w-full rounded-3xl bg-[#111214] border border-white/10 p-4 sm:p-5 shadow-2xl flex flex-col gap-4">
      {/* 4-Tab Switcher */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#18191d] border border-white/[0.06]">
        {[
          { id: 'bg' as const, label: 'Backdrop', icon: Sparkles },
          { id: 'mask' as const, label: 'Masks', icon: Smile },
          { id: 'audio' as const, label: 'Audio', icon: Mic },
          { id: 'script' as const, label: 'Script', icon: FileText },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-2 px-1 rounded-lg text-[11px] font-bold flex flex-col sm:flex-row items-center justify-center gap-1 transition-all ${
                active ? 'bg-white text-black shadow' : 'text-text-muted hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: VIRTUAL BACKGROUND & CHROMA KEY */}
      {tab === 'bg' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
              Virtual Background Mode
            </span>
            {aiLoading && (
              <span className="text-[10px] font-mono text-rose-300 animate-pulse">
                Loading AI Model...
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'none', label: 'Original' },
                { id: 'blur', label: 'DSLR Blur' },
                { id: 'gradient', label: 'Gradient' },
                { id: 'solid', label: 'Solid Color' },
                { id: 'image', label: 'Custom Img' },
                { id: 'chroma', label: 'Green Key' },
              ] as { id: VirtualBgMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onBgModeChange(m.id)}
                className={`py-2 rounded-xl text-[11px] font-bold border transition-all ${
                  bgMode === m.id
                    ? 'bg-rose-500 text-white border-rose-300'
                    : 'bg-surface text-text-secondary hover:text-white border-white/10'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {bgMode === 'blur' && (
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-text-secondary">Blur Strength</span>
                <span className="font-mono text-rose-300">{bgBlur}px</span>
              </div>
              <input
                type="range"
                min={4}
                max={30}
                value={bgBlur}
                onChange={(e) => onBgBlurChange(Number(e.target.value))}
                className="accent-rose-400"
              />
            </div>
          )}

          {bgMode === 'gradient' && (
            <div className="grid grid-cols-2 gap-2">
              {CAM_GRADIENTS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onBgGradientChange(g.id)}
                  className={`h-11 rounded-xl border-2 text-[11px] font-bold text-white drop-shadow ${
                    bgGradientId === g.id ? 'border-white scale-[1.02]' : 'border-transparent'
                  }`}
                  style={{ background: `linear-gradient(135deg, ${g.stops[0]}, ${g.stops[1]})` }}
                >
                  {g.name}
                </button>
              ))}
            </div>
          )}

          {bgMode === 'solid' && (
            <div className="flex items-center gap-2 flex-wrap">
              {['#00b140', '#09090b', '#ffffff', '#0ea5e9', '#7c3aed', '#ef4444'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onBgSolidChange(c)}
                  className={`w-7 h-7 rounded-full border-2 ${
                    bgSolidColor === c ? 'border-rose-400 scale-110' : 'border-white/25'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <input
                type="color"
                value={bgSolidColor}
                onChange={(e) => onBgSolidChange(e.target.value)}
                className="w-8 h-7 rounded bg-transparent cursor-pointer"
              />
            </div>
          )}

          {bgMode === 'image' && (
            <div className="flex items-center gap-2">
              <label className="flex-1 py-2.5 rounded-xl bg-surface hover:bg-white/10 border border-dashed border-white/20 text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4 text-rose-400" />
                <span>{customBgUrl ? 'Change Backdrop Image' : 'Upload Backdrop Image'}</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleBgImageUpload} />
              </label>
              {customBgUrl && (
                <button
                  type="button"
                  onClick={() => {
                    onCustomBgChange(undefined);
                    onBgModeChange('none');
                  }}
                  className="p-2.5 rounded-xl bg-surface text-rose-400 border border-white/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {bgMode === 'chroma' && (
            <div className="p-3 rounded-2xl bg-surface/60 border border-emerald-500/30 flex flex-col gap-2.5">
              <span className="text-xs font-bold text-emerald-300">Physical Green-Screen Key</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={chromaKeyColor}
                  onChange={(e) => onChromaChange(e.target.value, chromaTolerance)}
                  className="w-8 h-7 rounded bg-transparent cursor-pointer"
                />
                <input
                  type="range"
                  min={15}
                  max={110}
                  value={chromaTolerance}
                  onChange={(e) => onChromaChange(chromaKeyColor, Number(e.target.value))}
                  className="flex-1 accent-emerald-400"
                />
                <span className="text-xs font-mono text-white w-8 text-right">{chromaTolerance}</span>
              </div>
              <p className="text-[10px] text-text-muted">Replaces physical green/blue screen with clean studio dark backdrop.</p>
            </div>
          )}

          {/* Studio Lighting Filters */}
          <div className="pt-2 border-t border-white/[0.06] flex flex-col gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
              Studio Lighting &amp; Look
            </span>
            {[
              { key: 'brightness' as const, label: 'Brightness', min: 70, max: 140, unit: '%' },
              { key: 'contrast' as const, label: 'Contrast', min: 80, max: 140, unit: '%' },
              { key: 'saturation' as const, label: 'Vibrance', min: 60, max: 150, unit: '%' },
              { key: 'warmth' as const, label: 'Warmth', min: -30, max: 30, unit: '' },
            ].map((s) => (
              <div key={s.key} className="flex flex-col gap-0.5">
                <div className="flex justify-between text-[11px]">
                  <span className="text-text-secondary">{s.label}</span>
                  <span className="font-mono text-white">
                    {lighting[s.key]}
                    {s.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  value={lighting[s.key]}
                  onChange={(e) => onLightingChange({ [s.key]: Number(e.target.value) })}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-rose-400"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ORGANIZED COMPACT MASKS & AVATARS PANEL (ZERO CLUTTER / SUB-TABS) */}
      {tab === 'mask' && (
        <div className="flex flex-col gap-3">
          {/* Header + Quick Off */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">Masks &amp; Talking Avatars</span>
            <div className="flex items-center gap-2">
              {aiLoading && (
                <span className="text-[10px] font-mono text-rose-300 animate-pulse">
                  Loading AI...
                </span>
              )}
              {faceMask !== 'none' && (
                <button
                  type="button"
                  onClick={() => onFaceMaskChange('none')}
                  className="px-2 py-0.5 rounded-md bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-[10px] font-bold text-rose-300 transition-colors"
                >
                  Turn Off
                </button>
              )}
            </div>
          </div>

          {/* 3 Compact Sub-Tabs: Live AI | Classic | Custom */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#18191d] border border-white/[0.06]">
            {(
              [
                { id: 'live' as const, label: 'Live AI' },
                { id: 'classic' as const, label: 'Classic' },
                { id: 'custom' as const, label: 'Custom' },
              ]
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setMaskSection(s.id)}
                className={`py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                  maskSection === s.id
                    ? 'bg-emerald-500 text-black shadow'
                    : 'text-text-muted hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* SUB-TAB 1: LIVE 2.5D LIP-SYNC AVATARS & PNGTUBER */}
          {maskSection === 'live' && (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-3 gap-1.5">
                {LIVE_AVATAR_LIST.map((m) => {
                  const active = faceMask === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onFaceMaskChange(m.id)}
                      className={`p-2 rounded-xl border text-center flex flex-col items-center gap-1 transition-all ${
                        active
                          ? 'bg-emerald-500/20 border-emerald-400 text-white shadow'
                          : 'bg-surface/60 border-white/[0.08] text-text-secondary hover:text-white'
                      }`}
                    >
                      <span className="text-xl leading-none">{m.emoji}</span>
                      <span className="text-[10px] font-bold leading-tight truncate w-full">
                        {m.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Expression Override Hotkeys */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-text-muted uppercase">
                  <span>Expression (Keys 0–3)</span>
                  <span className={audioLevelPct > 12 ? 'text-emerald-300' : ''}>
                    Mic: {audioLevelPct}%
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {AVATAR_EXPRESSIONS.map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => onAvatarExpressionChange(ex.id)}
                      className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all ${
                        avatarExpression === ex.id
                          ? 'bg-white text-black border-white'
                          : 'bg-surface text-text-muted border-white/10 hover:text-white'
                      }`}
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Compact Custom Talking Avatar (PNGTuber) */}
              <div className="p-2.5 rounded-2xl bg-[#16181f] border border-emerald-500/20 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-white">
                    PNGTuber Slots
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onPngSlotChange('idle', '/avatars/handsome-anime/idle.svg');
                      onPngSlotChange('talk', '/avatars/handsome-anime/talk.svg');
                      onPngSlotChange('blink', '/avatars/handsome-anime/blink.svg');
                      onFaceMaskChange('pngtuber-custom');
                    }}
                    className="px-2 py-0.5 rounded-md bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-[10px] font-bold text-emerald-300 transition-colors"
                  >
                    Demo Anime
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { slot: 'idle' as const, label: 'Closed', url: pngIdleUrl },
                      { slot: 'talk' as const, label: 'Talking', url: pngTalkUrl },
                      { slot: 'blink' as const, label: 'Blink', url: pngBlinkUrl },
                    ]
                  ).map((s) => (
                    <div key={s.slot} className="relative">
                      <label
                        className={`h-14 rounded-xl border border-dashed flex flex-col items-center justify-center gap-0.5 cursor-pointer overflow-hidden text-[9px] font-semibold transition-all ${
                          s.url
                            ? 'border-emerald-400/60 bg-black/40 text-white'
                            : 'border-white/20 bg-surface/60 text-text-muted hover:text-white'
                        }`}
                      >
                        {s.url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={s.url} alt={s.label} className="w-full h-full object-contain p-0.5" />
                        ) : (
                          <>
                            <Upload className="w-3 h-3 text-emerald-400" />
                            <span>{s.label}</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handlePngUpload(s.slot)}
                        />
                      </label>
                      {s.url && (
                        <button
                          type="button"
                          onClick={() => onPngSlotChange(s.slot, undefined)}
                          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center shadow"
                          title={`Remove ${s.label}`}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 2: CLASSIC PRIVACY MASKS */}
          {maskSection === 'classic' && (
            <div className="grid grid-cols-2 gap-1.5">
              {FACE_MASK_LIST.map((m) => {
                const active = faceMask === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onFaceMaskChange(m.id)}
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                      active
                        ? 'bg-rose-500/20 border-rose-400 text-white shadow'
                        : 'bg-surface/60 border-white/[0.08] text-text-secondary hover:text-white'
                    }`}
                  >
                    <span className="text-lg">{m.emoji}</span>
                    <span className="text-[11px] font-bold truncate">{m.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* SUB-TAB 3: CUSTOM EMOJI & ANIME / PNG FACE */}
          {maskSection === 'custom' && (
            <div className="flex flex-col gap-3">
              {/* Quick Emoji Picker + Custom Emoji */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-semibold">
                  Quick Emoji Mask
                </span>
                <div className="grid grid-cols-8 gap-1">
                  {QUICK_EMOJI_MASKS.map((em) => {
                    const active = faceMask === 'custom-emoji' && customEmoji === em;
                    return (
                      <button
                        key={em}
                        type="button"
                        onClick={() => {
                          onCustomEmojiChange(em);
                          onFaceMaskChange('custom-emoji');
                        }}
                        className={`h-8 rounded-lg text-base flex items-center justify-center border transition-all ${
                          active
                            ? 'bg-rose-500/25 border-rose-400 scale-105'
                            : 'bg-surface/60 border-white/[0.06] hover:bg-white/10'
                        }`}
                      >
                        {em}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Type or paste any emoji..."
                    value={customEmoji}
                    maxLength={8}
                    onChange={(e) => {
                      const val = e.target.value;
                      onCustomEmojiChange(val);
                      if (val.trim()) onFaceMaskChange('custom-emoji');
                    }}
                    className="flex-1 px-3 py-1.5 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white placeholder:text-text-muted focus:outline-none focus:border-rose-400"
                  />
                  <button
                    type="button"
                    onClick={() => onFaceMaskChange('custom-emoji')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      faceMask === 'custom-emoji'
                        ? 'bg-rose-500 text-white border-rose-300'
                        : 'bg-surface text-white border-white/10 hover:bg-white/10'
                    }`}
                  >
                    Use
                  </button>
                </div>
              </div>

              {/* Custom Face Image Upload (Anime / Avatar / PNG) */}
              <div className="pt-2 border-t border-white/[0.06] flex flex-col gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-semibold">
                  Static Custom Face (Anime / PNG)
                </span>
                <div className="flex items-center gap-2">
                  <label className="flex-1 py-2 px-3 rounded-xl bg-surface hover:bg-white/10 border border-dashed border-white/20 text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-rose-400" />
                    <span>{customMaskUrl ? 'Change Face Image' : 'Upload Anime / Face PNG'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleCustomMaskUpload}
                    />
                  </label>
                  {customMaskUrl && (
                    <>
                      <button
                        type="button"
                        onClick={() => onFaceMaskChange('custom-image')}
                        className={`w-9 h-9 rounded-xl overflow-hidden border-2 shrink-0 ${
                          faceMask === 'custom-image' ? 'border-rose-400' : 'border-white/20'
                        }`}
                        title="Use uploaded custom face"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={customMaskUrl}
                          alt="Custom face"
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onCustomMaskUrlChange(undefined);
                          if (faceMask === 'custom-image') onFaceMaskChange('none');
                        }}
                        className="p-2 rounded-xl bg-surface text-rose-400 border border-white/10"
                        title="Remove custom face"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Shared Compact Mask Coverage Scale */}
          {faceMask !== 'none' && (
            <div className="flex flex-col gap-1 pt-2 border-t border-white/[0.06]">
              <div className="flex justify-between text-[11px]">
                <span className="text-text-secondary">Mask Size Scale</span>
                <span className="font-mono text-rose-300">{Math.round(maskScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.9}
                max={1.65}
                step={0.05}
                value={maskScale}
                onChange={(e) => onMaskScaleChange(Number(e.target.value))}
                className="accent-rose-400"
              />
            </div>
          )}
        </div>
      )}

      {/* TAB 3: STUDIO AUDIO */}
      {tab === 'audio' && (
        <div className="flex flex-col gap-4">
          {/* Live Mic Meter */}
          <div className="p-3.5 rounded-2xl bg-[#0b0c10] border border-white/[0.08] flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-1.5">
                {audio.muted ? (
                  <VolumeX className="w-4 h-4 text-rose-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                )}
                <span>Live Mic Level</span>
              </span>
              <button
                type="button"
                onClick={() => onAudioChange({ muted: !audio.muted })}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                  audio.muted
                    ? 'bg-rose-500/20 text-rose-300 border-rose-400/40'
                    : 'bg-surface text-white border-white/10'
                }`}
              >
                {audio.muted ? 'Unmute Mic' : 'Mute Mic'}
              </button>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full transition-all duration-75 ${
                  audioLevelPct > 85
                    ? 'bg-rose-500'
                    : audioLevelPct > 55
                    ? 'bg-amber-400'
                    : 'bg-emerald-400'
                }`}
                style={{ width: `${audio.muted ? 0 : audioLevelPct}%` }}
              />
            </div>
          </div>

          {/* Gain Boost */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-text-secondary">Mic Gain Boost</span>
              <span className="font-mono text-emerald-300">{audio.gainPercent}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={200}
              value={audio.gainPercent}
              onChange={(e) => onAudioChange({ gainPercent: Number(e.target.value) })}
              className="accent-emerald-400"
            />
          </div>

          {/* Hardware DSP Toggles */}
          <div className="flex flex-col gap-2">
            {[
              { key: 'noiseSuppression' as const, label: 'AI Noise Suppression' },
              { key: 'echoCancellation' as const, label: 'Echo Cancellation' },
              { key: 'autoGainControl' as const, label: 'Auto Volume Leveling' },
            ].map((item) => (
              <label
                key={item.key}
                className="p-3 rounded-xl bg-surface/60 border border-white/[0.06] flex items-center justify-between text-xs font-semibold text-white cursor-pointer"
              >
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={audio[item.key]}
                  onChange={(e) => onAudioChange({ [item.key]: e.target.checked })}
                  className="accent-emerald-400"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: TELEPROMPTER SCRIPT */}
      {tab === 'script' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">Camera-Eye Teleprompter</span>
            <label className="flex items-center gap-1.5 text-xs text-rose-300 cursor-pointer font-semibold">
              <input
                type="checkbox"
                checked={teleprompter.enabled}
                onChange={(e) => onTeleprompterChange({ enabled: e.target.checked })}
                className="accent-rose-400"
              />
              <span>Show on Preview</span>
            </label>
          </div>

          <textarea
            rows={6}
            placeholder="Paste your script here — it scrolls gently near your lens so you maintain natural eye contact while recording..."
            value={teleprompter.text}
            onChange={(e) => onTeleprompterChange({ text: e.target.value })}
            className="w-full p-3 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white placeholder:text-text-muted focus:outline-none focus:border-rose-400 resize-none"
          />

          <div className="grid grid-cols-2 gap-2.5 text-[11px]">
            <label className="flex flex-col gap-1 text-text-muted">
              <span>Scroll Speed ({teleprompter.speed})</span>
              <input
                type="range"
                min={1}
                max={10}
                value={teleprompter.speed}
                onChange={(e) => onTeleprompterChange({ speed: Number(e.target.value) })}
                className="accent-rose-400"
              />
            </label>
            <label className="flex flex-col gap-1 text-text-muted">
              <span>Font Size ({teleprompter.fontSize}px)</span>
              <input
                type="range"
                min={16}
                max={34}
                value={teleprompter.fontSize}
                onChange={(e) => onTeleprompterChange({ fontSize: Number(e.target.value) })}
                className="accent-rose-400"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => onTeleprompterChange({ enabled: true, scrolling: !teleprompter.scrolling })}
            className={`w-full py-2.5 rounded-xl font-bold text-xs border transition-all ${
              teleprompter.scrolling
                ? 'bg-rose-500 text-white border-rose-300'
                : 'bg-surface hover:bg-white/10 text-white border-white/10'
            }`}
          >
            {teleprompter.scrolling ? 'Pause Auto-Scroll' : 'Start Teleprompter Scroll'}
          </button>
        </div>
      )}
    </div>
  );
};
