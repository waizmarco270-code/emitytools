'use client';

import React, { useState } from 'react';
import {
  Sliders,
  Palette,
  Layout,
  Type,
  Video,
  Disc,
  Sparkles,
  Waves,
  BarChart2,
  CircleDot,
  Grid,
  Zap,
  Film,
  Camera,
  Sun,
  Tv,
  Box,
  Layers,
  Repeat,
  Radio,
  Eye,
} from 'lucide-react';
import {
  VisualizerConfig,
  TrackMeta,
  VisualizerPreset,
  AspectRatio,
  CoverMode,
  ColorThemePreset,
  BackgroundStyle,
} from './types';
import { PRESET_OPTIONS, ASPECT_RATIOS, BACKGROUND_STYLES, COVER_MODES } from './themePresets';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { LyricsEditor } from './LyricsEditor';
import { cn } from '../../../utils/cn';

interface VisualizerSettingsProps {
  config: VisualizerConfig;
  trackMeta: TrackMeta;
  duration: number;
  onUpdateConfig: (updates: Partial<VisualizerConfig>) => void;
  onUpdateTrackMeta: (updates: Partial<TrackMeta>) => void;
  onOpenExportModal: () => void;
  isAudioLoaded: boolean;
}

export const VisualizerSettings: React.FC<VisualizerSettingsProps> = ({
  config,
  trackMeta,
  duration,
  onUpdateConfig,
  onUpdateTrackMeta,
  onOpenExportModal,
  isAudioLoaded,
}) => {
  const [activeTab, setActiveTab] = useState<'visualizer' | 'style' | 'vfx' | 'track' | 'export'>('visualizer');

  const presetIcons: Record<VisualizerPreset, React.ReactNode> = {
    'radial-halo': <CircleDot className="w-4 h-4" />,
    'linear-bars': <BarChart2 className="w-4 h-4" />,
    'neon-oscilloscope': <Waves className="w-4 h-4" />,
    'cosmic-particles': <Sparkles className="w-4 h-4" />,
    'vinyl-turntable': <Disc className="w-4 h-4" />,
    'matrix-dots': <Grid className="w-4 h-4" />,
    'infinity-mirror': <Repeat className="w-4 h-4" />,
    'cyber-tunnel': <Box className="w-4 h-4" />,
    'audio-aura': <Radio className="w-4 h-4" />,
    'fluid-blob': <Zap className="w-4 h-4" />,
  };

  const colorThemes: { id: ColorThemePreset; label: string; primary: string; secondary: string }[] = [
    { id: 'monochrome', label: 'Monochrome', primary: '#FFFFFF', secondary: '#71717A' },
    { id: 'violet', label: 'Emity Violet', primary: '#C084FC', secondary: '#818CF8' },
    { id: 'cyberpunk', label: 'Cyberpunk', primary: '#22D3EE', secondary: '#F472B6' },
    { id: 'sunset', label: 'Sunset Gold', primary: '#FBBF24', secondary: '#F87171' },
    { id: 'emerald', label: 'Emerald Mint', primary: '#34D399', secondary: '#2DD4BF' },
    { id: 'custom', label: 'Custom Accent', primary: config.customPrimary, secondary: config.customSecondary },
  ];

  return (
    <div className="w-full bg-surface-elevated/70 border border-border/90 rounded-2xl p-5 backdrop-blur-xl shadow-xl flex flex-col gap-5">
      {/* Tab Navigation */}
      <div className="flex border-b border-border/80 pb-2 gap-1 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('visualizer')}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
            activeTab === 'visualizer'
              ? 'bg-white text-black font-semibold'
              : 'text-text-secondary hover:text-white hover:bg-surface'
          )}
        >
          <Sliders className="w-3.5 h-3.5" />
          Engine
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('style')}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
            activeTab === 'style'
              ? 'bg-white text-black font-semibold'
              : 'text-text-secondary hover:text-white hover:bg-surface'
          )}
        >
          <Palette className="w-3.5 h-3.5" />
          Style & Scene
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('vfx')}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
            activeTab === 'vfx'
              ? 'bg-white text-black font-semibold'
              : 'text-text-secondary hover:text-white hover:bg-surface'
          )}
        >
          <Film className="w-3.5 h-3.5" />
          Cinematic VFX
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('track')}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
            activeTab === 'track'
              ? 'bg-white text-black font-semibold'
              : 'text-text-secondary hover:text-white hover:bg-surface'
          )}
        >
          <Type className="w-3.5 h-3.5" />
          Track & Lyrics
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('export')}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
            activeTab === 'export'
              ? 'bg-violet-500 text-white font-semibold'
              : 'text-violet-300 hover:text-white hover:bg-violet-500/10'
          )}
        >
          <Video className="w-3.5 h-3.5" />
          Export
        </button>
      </div>

      {/* TAB 1: VISUALIZER ENGINE & PRESETS */}
      {activeTab === 'visualizer' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-text-primary uppercase tracking-wider font-mono">
                Visualizer Engine ({PRESET_OPTIONS.length} Available)
              </label>
              <span className="text-[10px] text-violet-400 font-mono">Real-time FFT</span>
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
              {PRESET_OPTIONS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onUpdateConfig({ preset: preset.id })}
                  className={cn(
                    'flex flex-col items-start p-2.5 rounded-xl border text-left transition-all',
                    config.preset === preset.id
                      ? 'bg-surface border-white/50 shadow-sm'
                      : 'bg-surface/50 border-border/60 hover:border-border hover:bg-surface'
                  )}
                >
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className={cn(config.preset === preset.id ? 'text-white' : 'text-text-muted')}>
                      {presetIcons[preset.id]}
                    </span>
                    <span className="text-xs font-medium text-white truncate">{preset.label}</span>
                  </div>
                  <span className="text-[10px] text-text-muted leading-tight truncate w-full">{preset.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sensitivity & Reactivity Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/40">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-text-secondary">Frequency Sensitivity</span>
                <span className="font-mono text-text-muted">{config.sensitivity.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.5}
                step={0.1}
                value={config.sensitivity}
                onChange={(e) => onUpdateConfig({ sensitivity: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-surface border border-border rounded-lg accent-white cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-text-secondary">Bass Pulse Intensity</span>
                <span className="font-mono text-text-muted">{config.pulseIntensity.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0}
                max={2.0}
                step={0.1}
                value={config.pulseIntensity}
                onChange={(e) => onUpdateConfig({ pulseIntensity: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-surface border border-border rounded-lg accent-white cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-text-secondary">Spectrum Bar Count</span>
                <span className="font-mono text-text-muted">{config.barCount} bars</span>
              </div>
              <input
                type="range"
                min={32}
                max={128}
                step={8}
                value={config.barCount}
                onChange={(e) => onUpdateConfig({ barCount: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-surface border border-border rounded-lg accent-white cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-text-secondary">Disc / Spin Speed</span>
                <span className="font-mono text-text-muted">{config.spinSpeed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0}
                max={2.0}
                step={0.1}
                value={config.spinSpeed}
                onChange={(e) => onUpdateConfig({ spinSpeed: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-surface border border-border rounded-lg accent-white cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STYLE, SCENE & ANIMATED BACKGROUNDS */}
      {activeTab === 'style' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          {/* Animated Background Style */}
          <div>
            <label className="text-xs font-semibold text-text-primary uppercase tracking-wider font-mono mb-2 block">
              Animated Background Theme
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {BACKGROUND_STYLES.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => onUpdateConfig({ backgroundStyle: bg.id })}
                  className={cn(
                    'p-2.5 rounded-xl border text-left transition-all',
                    config.backgroundStyle === bg.id
                      ? 'bg-surface border-white/50 text-white shadow-sm'
                      : 'bg-surface/50 border-border/60 text-text-muted hover:text-white'
                  )}
                >
                  <div className="text-xs font-semibold">{bg.label}</div>
                  <div className="text-[10px] text-text-muted truncate">{bg.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Cover Art Presentation Mode */}
          <div>
            <label className="text-xs font-semibold text-text-primary uppercase tracking-wider font-mono mb-2 block">
              Artwork Presentation Mode
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {COVER_MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onUpdateConfig({ coverMode: mode.id })}
                  className={cn(
                    'p-2 rounded-xl border text-center transition-all',
                    config.coverMode === mode.id
                      ? 'bg-surface border-white/50 text-white'
                      : 'bg-surface/50 border-border/60 text-text-muted hover:text-white'
                  )}
                >
                  <div className="text-xs font-medium">{mode.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Social Media Aspect Ratio */}
          <div>
            <label className="text-xs font-semibold text-text-primary uppercase tracking-wider font-mono mb-2 block">
              Social Media Aspect Ratio
            </label>
            <div className="grid grid-cols-3 gap-2">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio.id}
                  type="button"
                  onClick={() => onUpdateConfig({ aspectRatio: ratio.id as AspectRatio })}
                  className={cn(
                    'p-2.5 rounded-xl border text-left transition-all',
                    config.aspectRatio === ratio.id
                      ? 'bg-surface border-white/50 text-white shadow-sm'
                      : 'bg-surface/50 border-border/60 text-text-muted hover:text-white'
                  )}
                >
                  <div className="text-xs font-semibold">{ratio.id}</div>
                  <div className="text-[10px] text-text-muted truncate">{ratio.desc.split('(')[0]}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Color Palettes */}
          <div>
            <label className="text-xs font-semibold text-text-primary uppercase tracking-wider font-mono mb-2 block">
              Color Palette
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {colorThemes.map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => onUpdateConfig({ themePreset: th.id })}
                  className={cn(
                    'flex items-center gap-2 p-2 rounded-xl border text-left transition-all',
                    config.themePreset === th.id
                      ? 'bg-surface border-white/40 shadow-sm'
                      : 'bg-surface/50 border-border/60 hover:bg-surface'
                  )}
                >
                  <div className="flex -space-x-1">
                    <div className="w-3.5 h-3.5 rounded-full border border-black" style={{ backgroundColor: th.primary }} />
                    <div className="w-3.5 h-3.5 rounded-full border border-black" style={{ backgroundColor: th.secondary }} />
                  </div>
                  <span className="text-xs font-medium text-white">{th.label}</span>
                </button>
              ))}
            </div>

            {config.themePreset === 'custom' && (
              <div className="flex gap-4 mt-2 p-2.5 bg-surface rounded-xl border border-border">
                <div className="flex items-center gap-2">
                  <label className="text-xs text-text-muted">Primary:</label>
                  <input
                    type="color"
                    value={config.customPrimary}
                    onChange={(e) => onUpdateConfig({ customPrimary: e.target.value })}
                    className="w-6 h-6 rounded border-none cursor-pointer bg-transparent"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs text-text-muted">Secondary:</label>
                  <input
                    type="color"
                    value={config.customSecondary}
                    onChange={(e) => onUpdateConfig({ customSecondary: e.target.value })}
                    className="w-6 h-6 rounded border-none cursor-pointer bg-transparent"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CINEMATIC VFX */}
      {activeTab === 'vfx' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          <div className="p-3.5 rounded-xl bg-violet-500/10 border border-violet-500/30 text-xs text-violet-300">
            Cinematic VFX render in real-time on your canvas, reacting to live frequency transients and bass hits!
          </div>

          <div className="flex flex-col gap-3">
            <label className="flex items-start gap-3 p-3 rounded-xl bg-surface border border-border cursor-pointer hover:border-border-hover transition-colors">
              <input
                type="checkbox"
                checked={config.bassShake}
                onChange={(e) => onUpdateConfig({ bassShake: e.target.checked })}
                className="mt-1 rounded border-border accent-violet-500"
              />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-violet-400" />
                  Bass Punch / Camera Shake
                </span>
                <span className="text-[11px] text-text-muted">
                  Triggers an elastic dynamic camera zoom punch on heavy 808 sub-bass drops and kick transients.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-surface border border-border cursor-pointer hover:border-border-hover transition-colors">
              <input
                type="checkbox"
                checked={config.lensFlares}
                onChange={(e) => onUpdateConfig({ lensFlares: e.target.checked })}
                className="mt-1 rounded border-border accent-violet-500"
              />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  Anamorphic Lens Flares
                </span>
                <span className="text-[11px] text-text-muted">
                  Generates horizontal cinematic glowing light streaks that sweep across the frame on vocal peaks.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-surface border border-border cursor-pointer hover:border-border-hover transition-colors">
              <input
                type="checkbox"
                checked={config.crtScanlines}
                onChange={(e) => onUpdateConfig({ crtScanlines: e.target.checked })}
                className="mt-1 rounded border-border accent-violet-500"
              />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Tv className="w-3.5 h-3.5 text-cyan-400" />
                  Retro CRT Scanlines
                </span>
                <span className="text-[11px] text-text-muted">
                  Applies an authentic retro analog television / synthwave scanline raster overlay.
                </span>
              </div>
            </label>
          </div>
        </div>
      )}

      {/* TAB 4: TRACK METADATA & LIVE LYRICS */}
      {activeTab === 'track' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          <Input
            label="Song Title"
            value={trackMeta.title}
            onChange={(e) => onUpdateTrackMeta({ title: e.target.value })}
            placeholder="e.g. Midnight City"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Artist Name"
              value={trackMeta.artist}
              onChange={(e) => onUpdateTrackMeta({ artist: e.target.value })}
              placeholder="e.g. WaizMarco"
            />
            <Input
              label="Album / Tagline"
              value={trackMeta.album}
              onChange={(e) => onUpdateTrackMeta({ album: e.target.value })}
              placeholder="e.g. EmityGate Records"
            />
          </div>

          {/* Live Lyrics Editor */}
          <LyricsEditor
            showLyrics={config.showLyrics}
            lyricsRawText={config.lyricsRawText}
            duration={duration}
            trackTitle={trackMeta.title}
            trackArtist={trackMeta.artist}
            onUpdateLyrics={(raw, parsed, show) =>
              onUpdateConfig({ lyricsRawText: raw, lyrics: parsed, showLyrics: show })
            }
          />

          {/* Typography & Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border/40">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-text-secondary">
              <input
                type="checkbox"
                checked={trackMeta.showProgressBar}
                onChange={(e) => onUpdateTrackMeta({ showProgressBar: e.target.checked })}
                className="rounded border-border accent-violet-500"
              />
              Show Audio Progress Bar
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-text-secondary">
              <input
                type="checkbox"
                checked={trackMeta.showTimestamp}
                onChange={(e) => onUpdateTrackMeta({ showTimestamp: e.target.checked })}
                className="rounded border-border accent-violet-500"
              />
              Show Duration Timestamp
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-text-secondary">
              <input
                type="checkbox"
                checked={trackMeta.showWatermark}
                onChange={(e) => onUpdateTrackMeta({ showWatermark: e.target.checked })}
                className="rounded border-border accent-violet-500"
              />
              Show EmityWave Watermark
            </label>
          </div>
        </div>
      )}

      {/* TAB 5: VIDEO EXPORT */}
      {activeTab === 'export' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/30">
            <h4 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
              <Video className="w-4 h-4 text-violet-400" />
              100% Client-Side Video Rendering
            </h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Your audio, cover art, and visualizer are rendered directly inside your browser using hardware-accelerated Canvas & MediaRecorder. No data is ever sent to external cloud servers.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-xs text-text-muted font-mono">
              <span>Target Aspect Ratio:</span>
              <span className="text-white font-semibold">{config.aspectRatio}</span>
            </div>
            <div className="flex justify-between text-xs text-text-muted font-mono">
              <span>Active Engine:</span>
              <span className="text-white font-semibold">{config.preset}</span>
            </div>
            <div className="flex justify-between text-xs text-text-muted font-mono">
              <span>Background Style:</span>
              <span className="text-white font-semibold">{config.backgroundStyle}</span>
            </div>
            <div className="flex justify-between text-xs text-text-muted font-mono">
              <span>VFX Active:</span>
              <span className="text-white font-semibold">
                {[
                  config.bassShake ? 'Bass Shake' : null,
                  config.lensFlares ? 'Lens Flares' : null,
                  config.crtScanlines ? 'Scanlines' : null,
                ]
                  .filter(Boolean)
                  .join(', ') || 'Clean'}
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={onOpenExportModal}
            disabled={!isAudioLoaded}
            leftIcon={<Video className="w-4 h-4" />}
            className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-500/20"
          >
            {isAudioLoaded ? 'Record & Export Video' : 'Load Audio Track First'}
          </Button>
        </div>
      )}
    </div>
  );
};
