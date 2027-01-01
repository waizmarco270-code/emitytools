'use client';

import React from 'react';
import {
  Minimize2,
  RefreshCw,
  Music,
  VolumeX,
  Volume2,
  Sparkles,
  Loader2,
  Gauge,
  Scissors,
  Sliders,
} from 'lucide-react';
import {
  AUDIO_FORMATS,
  ConvertMode,
  ConvertSettings,
  FpsOption,
  ResolutionOption,
  TARGET_SIZE_PRESETS,
  VIDEO_FORMATS,
  isAudioFormat,
} from './types';
import { calculateTargetBitrate } from './convertEngine';

interface ConvertControlsPanelProps {
  fileSizeBytes: number;
  durationSec: number;
  inputIsVideo: boolean;
  settings: ConvertSettings;
  isProcessing: boolean;
  progressPct: number;
  statusMsg: string;
  onChange: (patch: Partial<ConvertSettings>) => void;
  onRun: () => void;
}

export const ConvertControlsPanel: React.FC<ConvertControlsPanelProps> = ({
  fileSizeBytes,
  durationSec,
  inputIsVideo,
  settings,
  isProcessing,
  progressPct,
  statusMsg,
  onChange,
  onRun,
}) => {
  const effectiveDuration =
    settings.trimEnd > settings.trimStart && settings.trimEnd > 0
      ? settings.trimEnd - settings.trimStart
      : Math.max(1, durationSec - settings.trimStart);

  const bitrateEst = calculateTargetBitrate(
    fileSizeBytes,
    settings.targetSizeMB,
    effectiveDuration,
    settings.audioBitrateKbps,
    settings.muteAudio
  );

  const switchMode = (nextMode: ConvertMode) => {
    if (nextMode === 'extract') {
      onChange({
        mode: nextMode,
        outputFormat: isAudioFormat(settings.outputFormat) ? settings.outputFormat : 'mp3',
        audioBitrateKbps: Math.max(192, settings.audioBitrateKbps),
      });
    } else if (nextMode === 'compress') {
      onChange({
        mode: nextMode,
        outputFormat: settings.outputFormat === 'webm' ? 'webm' : 'mp4',
      });
    } else {
      onChange({ mode: nextMode });
    }
  };

  return (
    <div className="w-full rounded-3xl bg-[#111214] border border-white/10 p-4 sm:p-5 shadow-2xl flex flex-col gap-5">
      {/* 3-Mode Switcher */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#18191d] border border-white/[0.06]">
        {[
          { id: 'compress' as const, label: 'Smart Compress', icon: Minimize2, show: inputIsVideo },
          { id: 'convert' as const, label: 'Convert', icon: RefreshCw, show: true },
          { id: 'extract' as const, label: 'Extract Audio', icon: Music, show: inputIsVideo },
        ]
          .filter((m) => m.show)
          .map((m) => {
            const Icon = m.icon;
            const active = settings.mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => switchMode(m.id)}
                className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  active
                    ? 'bg-orange-500 text-black shadow-md'
                    : 'text-text-muted hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{m.label}</span>
              </button>
            );
          })}
      </div>

      {/* MODE 1: SMART TARGET-SIZE COMPRESSOR */}
      {settings.mode === 'compress' && inputIsVideo && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-orange-300 font-bold">
                Target File Size Presets
              </span>
              <span className="text-[10px] font-mono text-text-muted">
                Exact Bitrate Solver
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {TARGET_SIZE_PRESETS.map((p) => {
                const active = settings.targetSizeMB === p.sizeMB;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onChange({ targetSizeMB: p.sizeMB })}
                    className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-0.5 ${
                      active
                        ? 'bg-orange-500/20 border-orange-400 text-white shadow-[0_0_20px_rgba(249,115,22,0.2)]'
                        : 'bg-surface/60 border-white/[0.08] text-text-secondary hover:text-white hover:border-white/20'
                    }`}
                  >
                    <span className="text-sm font-black font-mono">{p.label}</span>
                    <span className="text-[10px] text-orange-300/90 font-semibold">{p.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Target MB Slider */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-text-secondary font-medium">Custom Max Size</span>
              <span className="font-mono font-bold text-orange-300">
                {settings.targetSizeMB} MB
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={100}
              value={settings.targetSizeMB}
              onChange={(e) => onChange({ targetSizeMB: Number(e.target.value) })}
              className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-orange-400"
            />
          </div>

          {/* Live Bitrate & Quality Health Card */}
          <div className="p-3.5 rounded-2xl bg-[#0d0e12] border border-white/[0.08] flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-muted flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-orange-400" />
                <span>Predicted Quality:</span>
              </span>
              <span className={`font-extrabold ${bitrateEst.ratingColor}`}>
                {bitrateEst.qualityRating}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-1 border-t border-white/[0.06]">
              <div>
                <span className="text-text-muted block">Video Bitrate</span>
                <span className="text-white font-bold">{bitrateEst.videoBitrateKbps} kbps</span>
              </div>
              <div>
                <span className="text-text-muted block">Audio Bitrate</span>
                <span className="text-white font-bold">
                  {settings.muteAudio ? 'Muted (0k)' : `${bitrateEst.audioBitrateKbps} kbps`}
                </span>
              </div>
            </div>

            {bitrateEst.alreadyFits && (
              <p className="text-[10px] text-emerald-400 pt-1">
                Tip: Your original file is already under {settings.targetSizeMB} MB — you can pick a smaller target!
              </p>
            )}
          </div>
        </div>
      )}

      {/* MODE 2: UNIVERSAL FORMAT CONVERTER */}
      {settings.mode === 'convert' && (
        <div className="flex flex-col gap-4">
          {inputIsVideo && (
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
                Video Output Formats
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {VIDEO_FORMATS.map((fmt) => {
                  const active = settings.outputFormat === fmt.id;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => onChange({ outputFormat: fmt.id })}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        active
                          ? 'bg-orange-500 text-black border-orange-300 font-bold'
                          : 'bg-surface/60 border-white/[0.08] text-white hover:border-white/25'
                      }`}
                    >
                      <div className="text-xs font-mono font-black">{fmt.label}</div>
                      <div className={`text-[9px] mt-0.5 ${active ? 'text-black/80' : 'text-text-muted'}`}>
                        {fmt.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
              {inputIsVideo ? 'Or Extract Audio Directly' : 'Audio Output Formats'}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {AUDIO_FORMATS.map((fmt) => {
                const active = settings.outputFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => onChange({ outputFormat: fmt.id })}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      active
                        ? 'bg-amber-400 text-black border-amber-300 font-bold'
                        : 'bg-surface/60 border-white/[0.08] text-white hover:border-white/25'
                    }`}
                  >
                    <div className="text-xs font-mono font-black">{fmt.label}</div>
                    <div className={`text-[9px] mt-0.5 ${active ? 'text-black/80' : 'text-text-muted'}`}>
                      {fmt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {!isAudioFormat(settings.outputFormat) && settings.outputFormat !== 'gif' && (
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs">
                <span className="text-text-secondary">Visual Quality (Lower CRF = Crisper)</span>
                <span className="font-mono font-bold text-orange-300">
                  CRF {settings.videoQualityCrf}
                </span>
              </div>
              <input
                type="range"
                min={16}
                max={32}
                value={settings.videoQualityCrf}
                onChange={(e) => onChange({ videoQualityCrf: Number(e.target.value) })}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-orange-400"
              />
              <div className="flex justify-between text-[10px] text-text-muted">
                <span>Max Quality (Larger)</span>
                <span>Smallest Size</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: 1-CLICK AUDIO EXTRACTOR */}
      {settings.mode === 'extract' && (
        <div className="flex flex-col gap-4">
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex flex-col gap-1">
            <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
              <Music className="w-4 h-4" />
              <span>Lossless &amp; Studio Audio Extraction</span>
            </span>
            <p className="text-[11px] text-text-secondary">
              Pulls crystal-clear audio directly out of any MP4, MOV, WebM, or MKV video locally in seconds.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {AUDIO_FORMATS.map((fmt) => {
              const active = settings.outputFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => onChange({ outputFormat: fmt.id })}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    active
                      ? 'bg-amber-400 text-black border-amber-300 font-bold'
                      : 'bg-surface/60 border-white/[0.08] text-white hover:border-white/25'
                  }`}
                >
                  <div className="text-xs font-mono font-black">{fmt.label}</div>
                  <div className={`text-[9px] mt-0.5 ${active ? 'text-black/80' : 'text-text-muted'}`}>
                    {fmt.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ADVANCED TUNING (Shared) */}
      <div className="pt-3 border-t border-white/[0.08] flex flex-col gap-3">
        <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5" />
          <span>Fine-Tuning Options</span>
        </span>

        {/* Video Resolution & FPS */}
        {inputIsVideo && !isAudioFormat(settings.outputFormat) && (
          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] text-text-secondary">Resolution</label>
              <select
                value={settings.resolution}
                onChange={(e) => onChange({ resolution: e.target.value as ResolutionOption })}
                className="px-2.5 py-2 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none"
              >
                <option value="original">Original</option>
                <option value="1080">1080p Full HD</option>
                <option value="720">720p HD (Fast)</option>
                <option value="480">480p SD</option>
                <option value="360">360p Mini</option>
              </select>
            </div>

            {settings.outputFormat === 'gif' ? (
              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-text-secondary">GIF FPS ({settings.gifFps})</label>
                <input
                  type="range"
                  min={8}
                  max={20}
                  value={settings.gifFps}
                  onChange={(e) => onChange({ gifFps: Number(e.target.value) })}
                  className="accent-orange-400 mt-2"
                />
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-text-secondary">Frame Rate</label>
                <select
                  value={settings.fps}
                  onChange={(e) => onChange({ fps: e.target.value as FpsOption })}
                  className="px-2.5 py-2 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="original">Original FPS</option>
                  <option value="60">60 FPS</option>
                  <option value="30">30 FPS</option>
                  <option value="24">24 FPS</option>
                  <option value="15">15 FPS</option>
                </select>
              </div>
            )}
          </div>
        )}

        {/* Audio Bitrate / Mute / Volume */}
        {settings.outputFormat !== 'gif' && (
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {!settings.muteAudio && settings.outputFormat !== 'wav' && (
              <div className="flex items-center gap-2 text-[11px]">
                <span className="text-text-secondary">Audio:</span>
                <select
                  value={settings.audioBitrateKbps}
                  onChange={(e) => onChange({ audioBitrateKbps: Number(e.target.value) })}
                  className="px-2 py-1 rounded-lg bg-[#18191d] border border-white/10 text-xs font-mono text-white"
                >
                  <option value={96}>96 kbps</option>
                  <option value={128}>128 kbps</option>
                  <option value={192}>192 kbps</option>
                  <option value={256}>256 kbps</option>
                  <option value={320}>320 kbps</option>
                </select>
              </div>
            )}

            {inputIsVideo && !isAudioFormat(settings.outputFormat) && (
              <button
                type="button"
                onClick={() => onChange({ muteAudio: !settings.muteAudio })}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 ${
                  settings.muteAudio
                    ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                    : 'bg-surface border-white/10 text-text-secondary hover:text-white'
                }`}
              >
                {settings.muteAudio ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Audio Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Remove Audio</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* Volume Boost (for Audio Extraction / Conversion) */}
        {isAudioFormat(settings.outputFormat) && (
          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-text-secondary">Audio Volume Boost</span>
              <span className="font-mono text-amber-300">{settings.volumePercent}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={200}
              value={settings.volumePercent}
              onChange={(e) => onChange({ volumePercent: Number(e.target.value) })}
              className="w-full accent-amber-400"
            />
          </div>
        )}

        {/* Optional Trim */}
        {durationSec > 1 && (
          <div className="p-3 rounded-xl bg-surface/60 border border-white/[0.06] flex flex-col gap-2">
            <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
              <Scissors className="w-3 h-3 text-orange-400" />
              <span>Optional Trim ({effectiveDuration.toFixed(1)}s selected)</span>
            </span>
            <div className="grid grid-cols-2 gap-2.5 text-[10px] text-text-muted">
              <label className="flex flex-col gap-1">
                <span>Start ({settings.trimStart.toFixed(1)}s)</span>
                <input
                  type="range"
                  min={0}
                  max={Math.max(0.5, durationSec - 0.5)}
                  step={0.5}
                  value={settings.trimStart}
                  onChange={(e) => onChange({ trimStart: Number(e.target.value) })}
                  className="accent-orange-400"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span>End ({(settings.trimEnd || durationSec).toFixed(1)}s)</span>
                <input
                  type="range"
                  min={Math.min(durationSec, settings.trimStart + 0.5)}
                  max={durationSec}
                  step={0.5}
                  value={settings.trimEnd || durationSec}
                  onChange={(e) => onChange({ trimEnd: Number(e.target.value) })}
                  className="accent-orange-400"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {isProcessing && (
        <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-400/30 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-orange-300 font-semibold">
            <span className="flex items-center gap-1.5 truncate">
              <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
              <span className="truncate">{statusMsg || 'Processing locally...'}</span>
            </span>
            <span className="font-mono flex-shrink-0">{progressPct}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange-400 to-amber-300 transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Primary Action Button */}
      <button
        type="button"
        onClick={onRun}
        disabled={isProcessing}
        className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 hover:from-orange-400 hover:to-amber-300 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(249,115,22,0.3)] disabled:opacity-50 transition-all"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Processing ({progressPct}%)...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>
              {settings.mode === 'compress'
                ? `Smart Compress to ≤ ${settings.targetSizeMB} MB`
                : settings.mode === 'extract'
                ? `Extract ${settings.outputFormat.toUpperCase()} Audio Now`
                : `Convert to ${settings.outputFormat.toUpperCase()} (Free)`}
            </span>
          </>
        )}
      </button>
    </div>
  );
};
