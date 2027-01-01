'use client';

import React from 'react';
import {
  Sliders,
  Sparkles,
  Flame,
  Volume2,
  Wind,
  Mic,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { NOISE_PRESETS, NoisePresetId, NoiseRemovalSettings } from './types';

interface NoiseControlsPanelProps {
  settings: NoiseRemovalSettings;
  isProcessing: boolean;
  hasPendingChanges: boolean;
  onChange: (next: NoiseRemovalSettings) => void;
  onApply: () => void;
}

interface SliderRowProps {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  accent?: string;
  onChange: (val: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  hint,
  value,
  min,
  max,
  unit = '%',
  accent = 'accent-emerald-400',
  onChange,
}) => (
  <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-surface/70 border border-white/[0.06] hover:border-white/15 transition-colors">
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs font-semibold text-white">{label}</span>
      <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
        {value}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={`w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer ${accent}`}
    />
    <p className="text-[11px] text-text-muted leading-snug">{hint}</p>
  </div>
);

export const NoiseControlsPanel: React.FC<NoiseControlsPanelProps> = ({
  settings,
  isProcessing,
  hasPendingChanges,
  onChange,
  onApply,
}) => {
  const selectPreset = (id: Exclude<NoisePresetId, 'custom'>) => {
    const preset = NOISE_PRESETS[id];
    onChange({
      preset: id,
      ...preset.settings,
    });
  };

  const updateField = <K extends keyof Omit<NoiseRemovalSettings, 'preset'>>(
    key: K,
    val: NoiseRemovalSettings[K]
  ) => {
    onChange({
      ...settings,
      preset: 'custom',
      [key]: val,
    });
  };

  const presetIcons: Record<Exclude<NoisePresetId, 'custom'>, React.ReactNode> = {
    conversation: <Volume2 className="w-4 h-4 text-emerald-400" />,
    extreme: <Flame className="w-4 h-4 text-amber-400" />,
    'fan-hum': <Wind className="w-4 h-4 text-sky-400" />,
    podcast: <Mic className="w-4 h-4 text-violet-400" />,
  };

  return (
    <div className="flex flex-col gap-5 w-full rounded-2xl bg-[#111111]/90 border border-white/10 p-4 sm:p-5 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-emerald-500/15 text-emerald-300">
            <Sliders className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-white">AI Cleaning & Pro Customizer</h3>
            <p className="text-[11px] text-text-muted">
              Choose a smart preset or fine-tune every frequency layer
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-text-secondary">
          {settings.preset === 'custom' ? 'Custom Profile' : NOISE_PRESETS[settings.preset].badge}
        </span>
      </div>

      {/* 1. Smart 1-Click Presets */}
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
          1-Click Smart Presets
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(Object.keys(NOISE_PRESETS) as Array<Exclude<NoisePresetId, 'custom'>>).map((id) => {
            const p = NOISE_PRESETS[id];
            const active = settings.preset === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectPreset(id)}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1 ${
                  active
                    ? 'bg-emerald-500/15 border-emerald-400/60 shadow-[0_0_20px_rgba(16,185,129,0.15)]'
                    : 'bg-surface/60 border-white/[0.06] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                    {presetIcons[id]}
                    <span>{p.name}</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-text-secondary font-mono">
                    {p.badge}
                  </span>
                </div>
                <p className="text-[11px] text-text-muted line-clamp-2">{p.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Pro Sliders Grid */}
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
          Pro Audio Isolation Controls
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <SliderRow
            label="AI Voice Isolation"
            hint="Subtracts steady background noise, street ambience & chatter"
            value={settings.voiceIsolation}
            min={0}
            max={100}
            accent="accent-emerald-400"
            onChange={(v) => updateField('voiceIsolation', v)}
          />

          <SliderRow
            label="Bell & Scream Suppressor"
            hint="Targets & clamps piercing bells, alarms, horns & sudden screams"
            value={settings.transientSuppressor}
            min={0}
            max={100}
            accent="accent-amber-400"
            onChange={(v) => updateField('transientSuppressor', v)}
          />

          <SliderRow
            label="De-Reverb / Echo Removal"
            hint="Tightens hollow room echo for crisp close-mic sound"
            value={settings.deReverb}
            min={0}
            max={100}
            accent="accent-violet-400"
            onChange={(v) => updateField('deReverb', v)}
          />

          <SliderRow
            label="Low-Cut Rumble Filter"
            hint="Cuts AC hum, wind, traffic bass & mic handling thumps"
            value={settings.lowCutHz}
            min={20}
            max={240}
            unit=" Hz"
            accent="accent-sky-400"
            onChange={(v) => updateField('lowCutHz', v)}
          />

          <SliderRow
            label="Smart Noise Gate"
            hint="Ducks background noise during pauses without cutting words"
            value={settings.gateThresholdDb}
            min={-65}
            max={-22}
            unit=" dB"
            accent="accent-rose-400"
            onChange={(v) => updateField('gateThresholdDb', v)}
          />

          <SliderRow
            label="Voice Clarity & Warmth"
            hint="Boosts speech presence (3.2kHz) & natural warmth (210Hz)"
            value={settings.voiceClarity}
            min={0}
            max={100}
            accent="accent-emerald-400"
            onChange={(v) => updateField('voiceClarity', v)}
          />

          <SliderRow
            label="Conversation Auto-Leveler"
            hint="Balances quiet & loud speakers automatically (-14 LUFS)"
            value={settings.autoLeveler}
            min={0}
            max={100}
            accent="accent-indigo-400"
            onChange={(v) => updateField('autoLeveler', v)}
          />

          <SliderRow
            label="Clean / Original Mix"
            hint="Blend 5–8% original room air for ultra-natural realism"
            value={settings.wetMix}
            min={20}
            max={100}
            accent="accent-white"
            onChange={(v) => updateField('wetMix', v)}
          />
        </div>
      </div>

      {/* Apply Button */}
      <button
        type="button"
        onClick={onApply}
        disabled={isProcessing}
        className={`w-full py-3.5 px-5 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg disabled:opacity-50 ${
          hasPendingChanges
            ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-black hover:from-emerald-400 hover:to-teal-300 shadow-[0_0_25px_rgba(16,185,129,0.35)]'
            : 'bg-white text-black hover:bg-neutral-200'
        }`}
      >
        {isProcessing ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Cleaning Audio Locally...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>
              {hasPendingChanges ? 'Apply Custom Settings & Re-Clean Audio' : 'Re-Run Studio Cleaning'}
            </span>
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-text-muted">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span>100% In-Browser Processing • Zero Server Uploads • Free Forever</span>
      </div>
    </div>
  );
};

