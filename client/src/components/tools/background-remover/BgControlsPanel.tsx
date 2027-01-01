'use client';

import React, { useState } from 'react';
import {
  Wand2,
  Palette,
  Sparkles,
  Download,
  Copy,
  Eraser,
  Brush,
  Undo2,
  Upload,
  Trash2,
  Loader2,
  Pipette,
} from 'lucide-react';
import {
  BgBackdropMode,
  BgBackdropSettings,
  BgExportFormat,
  BgExportSettings,
  BgSubjectFx,
  BrushTool,
  ChromaSettings,
  GRADIENT_PRESETS,
} from './types';

interface BgControlsPanelProps {
  hasCutout: boolean;
  isProcessing: boolean;
  backdrop: BgBackdropSettings;
  fx: BgSubjectFx;
  chroma: ChromaSettings;
  brushTool: BrushTool;
  brushSize: number;
  canUndoBrush: boolean;
  exportSettings: BgExportSettings;
  onRunAIRemoval: () => void;
  onRunChromaKey: () => void;
  onChromaChange: (patch: Partial<ChromaSettings>) => void;
  onBackdropChange: (patch: Partial<BgBackdropSettings>) => void;
  onFxChange: (patch: Partial<BgSubjectFx>) => void;
  onBrushToolChange: (tool: BrushTool) => void;
  onBrushSizeChange: (size: number) => void;
  onUndoBrush: () => void;
  onExportSettingsChange: (patch: Partial<BgExportSettings>) => void;
  onExport: () => void;
  onCopyToClipboard: () => void;
}

export const BgControlsPanel: React.FC<BgControlsPanelProps> = ({
  hasCutout,
  isProcessing,
  backdrop,
  fx,
  chroma,
  brushTool,
  brushSize,
  canUndoBrush,
  exportSettings,
  onRunAIRemoval,
  onRunChromaKey,
  onChromaChange,
  onBackdropChange,
  onFxChange,
  onBrushToolChange,
  onBrushSizeChange,
  onUndoBrush,
  onExportSettingsChange,
  onExport,
  onCopyToClipboard,
}) => {
  const [tab, setTab] = useState<'remove' | 'backdrop' | 'fx'>('remove');

  const handleCustomBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onBackdropChange({ mode: 'image', customBgDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(f);
  };

  return (
    <div className="w-full rounded-3xl bg-[#111214] border border-white/10 p-4 sm:p-5 shadow-2xl flex flex-col gap-4">
      {/* 3-Tab Switcher */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#18191d] border border-white/[0.06]">
        {[
          { id: 'remove' as const, label: 'Remove', icon: Wand2 },
          { id: 'backdrop' as const, label: 'Backdrop', icon: Palette },
          { id: 'fx' as const, label: 'FX & Brush', icon: Sparkles },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-2 px-1 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                active ? 'bg-white text-black shadow' : 'text-text-muted hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: AI & CHROMA REMOVAL */}
      {tab === 'remove' && (
        <div className="flex flex-col gap-4">
          {/* 1-Click On-Device AI */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-fuchsia-500/15 to-violet-500/10 border border-fuchsia-400/35 flex flex-col gap-2.5">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-fuchsia-300 font-bold">
                Best Quality • Portraits, Products &amp; Hair
              </span>
              <h4 className="text-sm font-extrabold text-white mt-0.5">
                On-Device AI Auto Cutout
              </h4>
              <p className="text-[11px] text-text-muted mt-0.5">
                Runs locally in browser via ONNX/WASM. First run caches the model (~40 MB).
              </p>
            </div>
            <button
              type="button"
              onClick={onRunAIRemoval}
              disabled={isProcessing}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-500 hover:from-fuchsia-400 hover:to-violet-400 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 transition-all"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Removing Background...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>{hasCutout ? 'Re-Run AI Cutout' : 'Remove Background (AI)'}</span>
                </>
              )}
            </button>
          </div>

          {/* Instant 5ms Chroma / Solid Color Key */}
          <div className="p-3.5 rounded-2xl bg-surface/60 border border-white/[0.08] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Pipette className="w-3.5 h-3.5 text-emerald-400" />
                <span>Instant Color / Green Screen Key</span>
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                5ms Instant
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {[
                { hex: '#00b140', label: 'Green' },
                { hex: '#00ff00', label: 'Chroma' },
                { hex: '#ffffff', label: 'White' },
                { hex: '#000000', label: 'Black' },
                { hex: '#0047ab', label: 'Blue' },
              ].map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => onChromaChange({ keyColor: c.hex })}
                  className={`px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1.5 ${
                    chroma.keyColor.toLowerCase() === c.hex
                      ? 'border-emerald-400 bg-emerald-500/15 text-white'
                      : 'border-white/10 bg-[#18191d] text-text-muted'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/30"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.label}</span>
                </button>
              ))}
              <input
                type="color"
                value={chroma.keyColor}
                onChange={(e) => onChromaChange({ keyColor: e.target.value })}
                className="w-7 h-6 rounded cursor-pointer bg-transparent border-0"
                title="Pick custom color"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-[11px]">
              <label className="flex flex-col gap-1 text-text-muted">
                <span>Tolerance ({chroma.tolerance})</span>
                <input
                  type="range"
                  min={10}
                  max={140}
                  value={chroma.tolerance}
                  onChange={(e) => onChromaChange({ tolerance: Number(e.target.value) })}
                  className="accent-emerald-400"
                />
              </label>
              <label className="flex flex-col gap-1 text-text-muted">
                <span>Edge Soft ({chroma.softness})</span>
                <input
                  type="range"
                  min={0}
                  max={50}
                  value={chroma.softness}
                  onChange={(e) => onChromaChange({ softness: Number(e.target.value) })}
                  className="accent-emerald-400"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={onRunChromaKey}
              disabled={isProcessing}
              className="w-full py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-bold text-xs transition-colors"
            >
              ⚡ Apply Instant Color Key
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: BACKDROP REPLACER */}
      {tab === 'backdrop' && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-5 gap-1.5">
            {(
              [
                { id: 'transparent', label: 'None' },
                { id: 'solid', label: 'Solid' },
                { id: 'gradient', label: 'Grad' },
                { id: 'blur', label: 'Blur' },
                { id: 'image', label: 'Image' },
              ] as { id: BgBackdropMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onBackdropChange({ mode: m.id })}
                className={`py-2 rounded-xl text-[11px] font-bold border transition-all ${
                  backdrop.mode === m.id
                    ? 'bg-fuchsia-500 text-white border-fuchsia-300'
                    : 'bg-surface text-text-secondary hover:text-white border-white/10'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {backdrop.mode === 'solid' && (
            <div className="flex flex-col gap-2">
              <span className="text-[11px] text-text-secondary">Pick Background Color</span>
              <div className="flex items-center gap-2 flex-wrap">
                {['#ffffff', '#080808', '#ef4444', '#0ea5e9', '#eab308', '#10b981', '#8b5cf6'].map(
                  (col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => onBackdropChange({ solidColor: col })}
                      className={`w-7 h-7 rounded-full border-2 ${
                        backdrop.solidColor === col ? 'border-fuchsia-400 scale-110' : 'border-white/20'
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  )
                )}
                <input
                  type="color"
                  value={backdrop.solidColor}
                  onChange={(e) => onBackdropChange({ solidColor: e.target.value })}
                  className="w-8 h-7 rounded cursor-pointer bg-transparent"
                />
              </div>
            </div>
          )}

          {backdrop.mode === 'gradient' && (
            <div className="grid grid-cols-2 gap-2">
              {GRADIENT_PRESETS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onBackdropChange({ gradientId: g.id })}
                  className={`h-12 rounded-xl border-2 text-[11px] font-bold text-white drop-shadow transition-all ${
                    backdrop.gradientId === g.id ? 'border-white scale-[1.02]' : 'border-transparent'
                  }`}
                  style={{
                    background: `linear-gradient(${g.angleDeg}deg, ${g.stops[0]}, ${g.stops[1]})`,
                  }}
                >
                  {g.name}
                </button>
              ))}
            </div>
          )}

          {backdrop.mode === 'blur' && (
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-text-secondary">DSLR Background Blur</span>
                <span className="font-mono text-fuchsia-300">{fx.blurAmount}px</span>
              </div>
              <input
                type="range"
                min={4}
                max={36}
                value={fx.blurAmount}
                onChange={(e) => onFxChange({ blurAmount: Number(e.target.value) })}
                className="accent-fuchsia-400"
              />
            </div>
          )}

          {backdrop.mode === 'image' && (
            <div className="flex items-center gap-2">
              <label className="flex-1 py-3 rounded-xl bg-surface hover:bg-white/10 border border-dashed border-white/20 text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4 text-fuchsia-400" />
                <span>{backdrop.customBgDataUrl ? 'Change Background Image' : 'Upload Background Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCustomBgUpload}
                />
              </label>
              {backdrop.customBgDataUrl && (
                <button
                  type="button"
                  onClick={() => onBackdropChange({ customBgDataUrl: undefined, mode: 'transparent' })}
                  className="p-3 rounded-xl bg-surface text-rose-400 border border-white/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: THUMBNAIL FX & TOUCH-UP BRUSH */}
      {tab === 'fx' && (
        <div className="flex flex-col gap-4">
          {/* Manual Touch-Up Brush */}
          <div className="p-3 rounded-2xl bg-surface/60 border border-white/[0.08] flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Manual Touch-Up Brush</span>
              <button
                type="button"
                disabled={!canUndoBrush}
                onClick={onUndoBrush}
                className="px-2 py-1 rounded bg-[#18191d] border border-white/10 text-[10px] text-white disabled:opacity-30 flex items-center gap-1"
              >
                <Undo2 className="w-3 h-3" />
                <span>Undo</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => onBrushToolChange('none')}
                className={`py-1.5 rounded-lg text-[11px] font-bold border ${
                  brushTool === 'none'
                    ? 'bg-white text-black border-white'
                    : 'bg-[#18191d] text-text-muted border-white/10'
                }`}
              >
                Off
              </button>
              <button
                type="button"
                disabled={!hasCutout}
                onClick={() => onBrushToolChange('erase')}
                className={`py-1.5 rounded-lg text-[11px] font-bold border flex items-center justify-center gap-1 disabled:opacity-35 ${
                  brushTool === 'erase'
                    ? 'bg-rose-500 text-white border-rose-300'
                    : 'bg-[#18191d] text-text-secondary border-white/10'
                }`}
              >
                <Eraser className="w-3 h-3" />
                <span>Erase</span>
              </button>
              <button
                type="button"
                disabled={!hasCutout}
                onClick={() => onBrushToolChange('restore')}
                className={`py-1.5 rounded-lg text-[11px] font-bold border flex items-center justify-center gap-1 disabled:opacity-35 ${
                  brushTool === 'restore'
                    ? 'bg-emerald-500 text-black border-emerald-300'
                    : 'bg-[#18191d] text-text-secondary border-white/10'
                }`}
              >
                <Brush className="w-3 h-3" />
                <span>Restore</span>
              </button>
            </div>

            {brushTool !== 'none' && (
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-text-secondary">Brush Size</span>
                  <span className="font-mono text-white">{brushSize}px</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={90}
                  value={brushSize}
                  onChange={(e) => onBrushSizeChange(Number(e.target.value))}
                  className="accent-fuchsia-400"
                />
              </div>
            )}
          </div>

          {/* Thumbnail Outline / Stroke */}
          <div className="p-3 rounded-2xl bg-surface/60 border border-white/[0.08] flex flex-col gap-2">
            <label className="flex items-center justify-between text-xs font-bold text-white cursor-pointer">
              <span>Thumbnail Outline / Stroke</span>
              <input
                type="checkbox"
                checked={fx.outlineEnabled}
                onChange={(e) => onFxChange({ outlineEnabled: e.target.checked })}
                className="accent-fuchsia-400"
              />
            </label>
            {fx.outlineEnabled && (
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={fx.outlineColor}
                  onChange={(e) => onFxChange({ outlineColor: e.target.value })}
                  className="w-7 h-6 rounded cursor-pointer bg-transparent"
                />
                <input
                  type="range"
                  min={2}
                  max={24}
                  value={fx.outlineWidth}
                  onChange={(e) => onFxChange({ outlineWidth: Number(e.target.value) })}
                  className="flex-1 accent-fuchsia-400"
                />
                <span className="text-[11px] font-mono text-white w-8 text-right">
                  {fx.outlineWidth}px
                </span>
              </div>
            )}
          </div>

          {/* Drop Shadow */}
          <div className="p-3 rounded-2xl bg-surface/60 border border-white/[0.08] flex flex-col gap-2">
            <label className="flex items-center justify-between text-xs font-bold text-white cursor-pointer">
              <span>Soft Studio Drop Shadow</span>
              <input
                type="checkbox"
                checked={fx.shadowEnabled}
                onChange={(e) => onFxChange({ shadowEnabled: e.target.checked })}
                className="accent-fuchsia-400"
              />
            </label>
            {fx.shadowEnabled && (
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <label className="flex flex-col gap-1 text-text-muted">
                  <span>Blur ({fx.shadowBlur}px)</span>
                  <input
                    type="range"
                    min={0}
                    max={45}
                    value={fx.shadowBlur}
                    onChange={(e) => onFxChange({ shadowBlur: Number(e.target.value) })}
                    className="accent-fuchsia-400"
                  />
                </label>
                <label className="flex flex-col gap-1 text-text-muted">
                  <span>Opacity ({fx.shadowOpacity}%)</span>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={fx.shadowOpacity}
                    onChange={(e) => onFxChange({ shadowOpacity: Number(e.target.value) })}
                    className="accent-fuchsia-400"
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Always-Visible Export Footer */}
      <div className="pt-3 border-t border-white/[0.08] flex flex-col gap-2.5">
        <div className="grid grid-cols-3 gap-1.5">
          {(['png', 'webp', 'jpeg'] as BgExportFormat[]).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => onExportSettingsChange({ format: fmt })}
              className={`py-1.5 rounded-lg text-[11px] font-mono font-bold uppercase border ${
                exportSettings.format === fmt
                  ? 'bg-white text-black border-white'
                  : 'bg-surface text-text-muted border-white/10'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onExport}
          disabled={isProcessing}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-500 hover:from-fuchsia-400 hover:to-violet-400 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Download {exportSettings.format.toUpperCase()} (Free HD)</span>
        </button>

        <button
          type="button"
          onClick={onCopyToClipboard}
          disabled={isProcessing}
          className="w-full py-2 rounded-xl bg-surface hover:bg-white/10 text-white border border-white/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40"
        >
          <Copy className="w-3.5 h-3.5 text-fuchsia-400" />
          <span>Copy Cutout to Clipboard</span>
        </button>
      </div>
    </div>
  );
};
