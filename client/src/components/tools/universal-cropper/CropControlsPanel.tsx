'use client';

import React, { useState } from 'react';
import {
  Crop,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  Download,
  Copy,
  Camera,
  Loader2,
  Grid,
  Sliders,
  Sparkles,
  Check,
  Undo2,
  Redo2,
} from 'lucide-react';
import {
  ASPECT_PRESETS,
  AnimatedExportFormat,
  CropRectPct,
  CropShape,
  ExportSettings,
  GridOverlay,
  ImageExportFormat,
  MediaKind,
  TransformSettings,
} from './types';

interface CropControlsPanelProps {
  mediaKind: MediaKind;
  naturalWidth: number;
  naturalHeight: number;
  duration: number;
  crop: CropRectPct;
  selectedPresetId: string;
  aspectRatio: number | null;
  shape: CropShape;
  cornerRadius: number;
  grid: GridOverlay;
  transform: TransformSettings;
  exportSettings: ExportSettings;
  isExporting: boolean;
  exportProgress: number;
  exportStatus: string;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onResetAll: () => void;
  onSelectPreset: (id: string, ratio: number | null) => void;
  onCropChange: (next: CropRectPct) => void;
  onShapeChange: (s: CropShape) => void;
  onCornerRadiusChange: (r: number) => void;
  onGridChange: (g: GridOverlay) => void;
  onTransformChange: (patch: Partial<TransformSettings>) => void;
  onExportSettingsChange: (patch: Partial<ExportSettings>) => void;
  onExport: () => void;
  onCopyToClipboard: () => void;
  onSaveSnapshot: () => void;
}

export const CropControlsPanel: React.FC<CropControlsPanelProps> = ({
  mediaKind,
  naturalWidth,
  naturalHeight,
  duration,
  crop,
  selectedPresetId,
  shape,
  cornerRadius,
  grid,
  transform,
  exportSettings,
  isExporting,
  exportProgress,
  exportStatus,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onResetAll,
  onSelectPreset,
  onCropChange,
  onShapeChange,
  onCornerRadiusChange,
  onGridChange,
  onTransformChange,
  onExportSettingsChange,
  onExport,
  onCopyToClipboard,
  onSaveSnapshot,
}) => {
  const [tab, setTab] = useState<'crop' | 'transform' | 'export'>('crop');
  const [customW, setCustomW] = useState('16');
  const [customH, setCustomH] = useState('9');

  const pxX = Math.round((crop.x / 100) * naturalWidth);
  const pxY = Math.round((crop.y / 100) * naturalHeight);
  const pxW = Math.round((crop.width / 100) * naturalWidth);
  const pxH = Math.round((crop.height / 100) * naturalHeight);

  const setPx = (field: 'x' | 'y' | 'w' | 'h', val: number) => {
    if (naturalWidth <= 0 || naturalHeight <= 0) return;
    if (field === 'x') {
      const pct = Math.max(0, Math.min(100 - crop.width, (val / naturalWidth) * 100));
      onCropChange({ ...crop, x: pct });
    } else if (field === 'y') {
      const pct = Math.max(0, Math.min(100 - crop.height, (val / naturalHeight) * 100));
      onCropChange({ ...crop, y: pct });
    } else if (field === 'w') {
      const pct = Math.max(5, Math.min(100 - crop.x, (val / naturalWidth) * 100));
      onCropChange({ ...crop, width: pct });
    } else {
      const pct = Math.max(5, Math.min(100 - crop.y, (val / naturalHeight) * 100));
      onCropChange({ ...crop, height: pct });
    }
  };

  const applyCustomRatio = () => {
    const rw = Number(customW);
    const rh = Number(customH);
    if (rw > 0 && rh > 0) {
      onSelectPreset('custom', rw / rh);
    }
  };

  return (
    <div className="w-full rounded-3xl bg-[#111214] border border-white/10 p-4 sm:p-5 shadow-2xl flex flex-col gap-4">
      {/* Top Action Row: Undo / Redo / Reset */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className="p-2 rounded-lg bg-surface hover:bg-white/10 text-white border border-white/10 disabled:opacity-30 transition-colors"
            title="Undo"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            className="p-2 rounded-lg bg-surface hover:bg-white/10 text-white border border-white/10 disabled:opacity-30 transition-colors"
            title="Redo"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="px-3 py-1.5 rounded-lg bg-surface hover:bg-white/10 text-xs font-semibold text-text-secondary hover:text-white border border-white/10 transition-colors"
        >
          Reset Crop
        </button>
      </div>

      {/* 3-Tab Switcher */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#18191d] border border-white/[0.06]">
        {[
          { id: 'crop' as const, label: 'Crop & Shape', icon: Crop },
          { id: 'transform' as const, label: 'Transform', icon: Sliders },
          { id: 'export' as const, label: 'Export', icon: Download },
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

      {/* TAB 1: CROP & SHAPE */}
      {tab === 'crop' && (
        <div className="flex flex-col gap-4">
          {/* Aspect Ratio Presets */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
              Aspect Ratio Presets
            </span>
            <div className="grid grid-cols-5 gap-1.5">
              {ASPECT_PRESETS.map((p) => {
                const active = selectedPresetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectPreset(p.id, p.ratio)}
                    title={p.category}
                    className={`py-1.5 rounded-lg text-[11px] font-mono font-bold border transition-all ${
                      active
                        ? 'bg-cyan-400 text-black border-cyan-300 shadow-sm'
                        : 'bg-surface text-text-secondary hover:text-white border-white/10'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            {/* Custom Ratio */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[11px] text-text-muted">Custom:</span>
              <input
                type="number"
                min={1}
                value={customW}
                onChange={(e) => setCustomW(e.target.value)}
                className="w-14 px-2 py-1 rounded-lg bg-[#18191d] border border-white/10 text-xs font-mono text-white text-center"
              />
              <span className="text-text-muted">:</span>
              <input
                type="number"
                min={1}
                value={customH}
                onChange={(e) => setCustomH(e.target.value)}
                className="w-14 px-2 py-1 rounded-lg bg-[#18191d] border border-white/10 text-xs font-mono text-white text-center"
              />
              <button
                type="button"
                onClick={applyCustomRatio}
                className="px-3 py-1 rounded-lg bg-surface hover:bg-white/10 text-white border border-white/10 text-[11px] font-bold"
              >
                Apply
              </button>
            </div>
          </div>

          {/* Crop Shape Masks */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
                Crop Shape Mask
              </span>
              {mediaKind !== 'image' && (
                <span className="text-[10px] text-amber-300">Applies to PNG snapshot</span>
              )}
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {(
                [
                  { id: 'rectangle', label: 'Rect' },
                  { id: 'rounded', label: 'Round' },
                  { id: 'circle', label: 'Circle' },
                  { id: 'ellipse', label: 'Oval' },
                  { id: 'squircle', label: 'Squirc' },
                ] as { id: CropShape; label: string }[]
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onShapeChange(s.id)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold border transition-all ${
                    shape === s.id
                      ? 'bg-cyan-400 text-black border-cyan-300'
                      : 'bg-surface text-text-secondary hover:text-white border-white/10'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {shape === 'rounded' && (
              <div className="flex flex-col gap-1 pt-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-text-secondary">Corner Radius</span>
                  <span className="font-mono text-cyan-300">{cornerRadius}%</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={95}
                  value={cornerRadius}
                  onChange={(e) => onCornerRadiusChange(Number(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>
            )}
          </div>

          {/* Grid Guide Overlay */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold flex items-center gap-1">
              <Grid className="w-3 h-3" />
              <span>Composition Grid</span>
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'thirds', label: 'Thirds' },
                  { id: 'golden', label: 'Golden' },
                  { id: 'crosshair', label: 'Center' },
                  { id: 'none', label: 'None' },
                ] as { id: GridOverlay; label: string }[]
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onGridChange(g.id)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold border transition-all ${
                    grid === g.id
                      ? 'bg-white text-black border-white'
                      : 'bg-surface text-text-muted hover:text-white border-white/10'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Exact Pixel Coordinates */}
          <div className="flex flex-col gap-1.5 pt-1 border-t border-white/[0.06]">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
              Exact Pixel Coordinates
            </span>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'X', field: 'x' as const, val: pxX },
                { label: 'Y', field: 'y' as const, val: pxY },
                { label: 'W', field: 'w' as const, val: pxW },
                { label: 'H', field: 'h' as const, val: pxH },
              ].map((item) => (
                <label key={item.field} className="flex flex-col gap-1">
                  <span className="text-[10px] font-mono text-text-muted">{item.label} (px)</span>
                  <input
                    type="number"
                    value={item.val}
                    onChange={(e) => setPx(item.field, Number(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#18191d] border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TRANSFORM */}
      {tab === 'transform' && (
        <div className="flex flex-col gap-4">
          {/* Quick 90° Rotate & Flip Buttons */}
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => onTransformChange({ rotation: ((transform.rotation - 90 + 180) % 360) - 180 })}
              className="py-2.5 rounded-xl bg-surface hover:bg-white/10 border border-white/10 text-white text-[11px] font-bold flex flex-col items-center gap-1"
            >
              <RotateCcw className="w-4 h-4 text-cyan-400" />
              <span>-90°</span>
            </button>
            <button
              type="button"
              onClick={() => onTransformChange({ rotation: ((transform.rotation + 90 + 180) % 360) - 180 })}
              className="py-2.5 rounded-xl bg-surface hover:bg-white/10 border border-white/10 text-white text-[11px] font-bold flex flex-col items-center gap-1"
            >
              <RotateCw className="w-4 h-4 text-cyan-400" />
              <span>+90°</span>
            </button>
            <button
              type="button"
              onClick={() => onTransformChange({ flipH: !transform.flipH })}
              className={`py-2.5 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                transform.flipH
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'bg-surface hover:bg-white/10 border-white/10 text-white'
              }`}
            >
              <FlipHorizontal className="w-4 h-4" />
              <span>Flip H</span>
            </button>
            <button
              type="button"
              onClick={() => onTransformChange({ flipV: !transform.flipV })}
              className={`py-2.5 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                transform.flipV
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'bg-surface hover:bg-white/10 border-white/10 text-white'
              }`}
            >
              <FlipVertical className="w-4 h-4" />
              <span>Flip V</span>
            </button>
          </div>

          {/* Fine Straighten Angle */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-text-secondary font-medium">Straighten / Fine Angle</span>
              <span className="font-mono font-bold text-cyan-300">{transform.rotation}°</span>
            </div>
            <input
              type="range"
              min={-180}
              max={180}
              value={transform.rotation}
              onChange={(e) => onTransformChange({ rotation: Number(e.target.value) })}
              className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] font-mono text-text-muted">
              <span>-180°</span>
              <button
                type="button"
                onClick={() => onTransformChange({ rotation: 0 })}
                className="text-cyan-400 hover:underline"
              >
                Zero (0°)
              </button>
              <span>+180°</span>
            </div>
          </div>

          {/* Background Color for Masked Exports */}
          <div className="flex flex-col gap-2 pt-2 border-t border-white/[0.06]">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
              Backdrop Fill (Shape Masks / JPEG)
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { val: 'transparent', label: 'Transparent' },
                { val: '#000000', label: 'Black' },
                { val: '#ffffff', label: 'White' },
                { val: '#18181b', label: 'Charcoal' },
              ].map((bg) => (
                <button
                  key={bg.val}
                  type="button"
                  onClick={() => onExportSettingsChange({ backgroundColor: bg.val })}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 ${
                    exportSettings.backgroundColor === bg.val
                      ? 'bg-white/15 border-cyan-400 text-white'
                      : 'bg-surface border-white/10 text-text-muted hover:text-white'
                  }`}
                >
                  {bg.val !== 'transparent' && (
                    <span
                      className="w-3 h-3 rounded-full border border-white/30"
                      style={{ backgroundColor: bg.val }}
                    />
                  )}
                  <span>{bg.label}</span>
                  {exportSettings.backgroundColor === bg.val && (
                    <Check className="w-3 h-3 text-cyan-400" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EXPORT */}
      {tab === 'export' && (
        <div className="flex flex-col gap-4">
          {/* Format Picker */}
          {mediaKind === 'image' ? (
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
                Output Image Format
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['png', 'webp', 'jpeg'] as ImageExportFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => onExportSettingsChange({ imageFormat: fmt })}
                    className={`py-2 rounded-xl text-xs font-mono font-bold uppercase border transition-all ${
                      exportSettings.imageFormat === fmt
                        ? 'bg-cyan-400 text-black border-cyan-300'
                        : 'bg-surface text-text-secondary hover:text-white border-white/10'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
                Output Animated Format
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['mp4', 'gif', 'webm'] as AnimatedExportFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => onExportSettingsChange({ animatedFormat: fmt })}
                    className={`py-2 rounded-xl text-xs font-mono font-bold uppercase border transition-all ${
                      exportSettings.animatedFormat === fmt
                        ? 'bg-cyan-400 text-black border-cyan-300'
                        : 'bg-surface text-text-secondary hover:text-white border-white/10'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quality Slider */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-xs">
              <span className="text-text-secondary">Export Quality</span>
              <span className="font-mono font-bold text-cyan-300">{exportSettings.quality}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              value={exportSettings.quality}
              onChange={(e) => onExportSettingsChange({ quality: Number(e.target.value) })}
              className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>

          {/* Output Scale Multiplier */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-text-secondary">Output Resolution Scale</span>
              <span className="font-mono text-white">
                {Math.round(pxW * exportSettings.scale)} × {Math.round(pxH * exportSettings.scale)} px
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[0.5, 1, 1.5, 2].map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => onExportSettingsChange({ scale: sc })}
                  className={`py-1.5 rounded-lg text-xs font-mono font-bold border ${
                    exportSettings.scale === sc
                      ? 'bg-white text-black border-white'
                      : 'bg-surface text-text-muted hover:text-white border-white/10'
                  }`}
                >
                  {sc}x
                </button>
              ))}
            </div>
          </div>

          {/* GIF FPS Control */}
          {mediaKind !== 'image' && exportSettings.animatedFormat === 'gif' && (
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs">
                <span className="text-text-secondary">GIF Frame Rate</span>
                <span className="font-mono text-cyan-300">{exportSettings.gifFps} FPS</span>
              </div>
              <input
                type="range"
                min={8}
                max={20}
                value={exportSettings.gifFps}
                onChange={(e) => onExportSettingsChange({ gifFps: Number(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
          )}

          {/* Video Trim Controls */}
          {mediaKind === 'video' && duration > 0 && (
            <div className="p-3 rounded-2xl bg-surface/60 border border-white/[0.06] flex flex-col gap-2">
              <span className="text-[11px] font-bold text-white">Optional Video Trim</span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <label className="flex flex-col gap-1 text-text-muted">
                  <span>Start ({exportSettings.trimStart.toFixed(1)}s)</span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0.5, duration - 0.5)}
                    step={0.1}
                    value={exportSettings.trimStart}
                    onChange={(e) =>
                      onExportSettingsChange({ trimStart: Number(e.target.value) })
                    }
                    className="accent-cyan-400"
                  />
                </label>
                <label className="flex flex-col gap-1 text-text-muted">
                  <span>End ({(exportSettings.trimEnd || duration).toFixed(1)}s)</span>
                  <input
                    type="range"
                    min={Math.min(duration, exportSettings.trimStart + 0.5)}
                    max={duration}
                    step={0.1}
                    value={exportSettings.trimEnd || duration}
                    onChange={(e) =>
                      onExportSettingsChange({ trimEnd: Number(e.target.value) })
                    }
                    className="accent-cyan-400"
                  />
                </label>
              </div>
            </div>
          )}

          {/* FFmpeg Progress Bar */}
          {isExporting && (
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-cyan-300 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{exportStatus || 'Processing...'}</span>
                </span>
                <span className="font-mono">{exportProgress}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-cyan-400 transition-all duration-150"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Primary Always-Visible Export Footer */}
      <div className="pt-3 border-t border-white/[0.08] flex flex-col gap-2">
        <button
          type="button"
          onClick={onExport}
          disabled={isExporting}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(34,211,238,0.28)] disabled:opacity-50 transition-all"
        >
          {isExporting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Exporting ({exportProgress}%)...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>
                Export Cropped{' '}
                {mediaKind === 'image'
                  ? exportSettings.imageFormat.toUpperCase()
                  : exportSettings.animatedFormat.toUpperCase()}{' '}
                (Free)
              </span>
            </>
          )}
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCopyToClipboard}
            disabled={isExporting}
            className="py-2 rounded-xl bg-surface hover:bg-white/10 text-white border border-white/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40"
          >
            <Copy className="w-3.5 h-3.5 text-cyan-400" />
            <span>Copy Image</span>
          </button>
          <button
            type="button"
            onClick={onSaveSnapshot}
            disabled={isExporting}
            className="py-2 rounded-xl bg-surface hover:bg-white/10 text-white border border-white/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40"
          >
            <Camera className="w-3.5 h-3.5 text-emerald-400" />
            <span>PNG Frame</span>
          </button>
        </div>
      </div>
    </div>
  );
};
