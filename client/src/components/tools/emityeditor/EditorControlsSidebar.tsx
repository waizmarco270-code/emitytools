'use client';

import React, { useState } from 'react';
import {
  LayoutGrid,
  Palette,
  Type,
  Scissors,
  Check,
  Zap,
  Upload,
  Download,
  Plus,
  Trash2,
  FlipHorizontal,
  User,
} from 'lucide-react';
import {
  AspectRatio,
  COLOR_PRESETS,
  CardThemeMode,
  ColorGradeSettings,
  EditorSettings,
  SubtitleCue,
  SubtitlePosition,
  SubtitleStyle,
  VIDEO_TEMPLATES,
  VideoTemplate,
} from './types';
import {
  exportCuesToSrt,
  exportCuesToVtt,
  parseSubtitlesText,
} from './subtitleUtils';

interface EditorControlsSidebarProps {
  activeTemplate: VideoTemplate;
  settings: EditorSettings;
  colorGrade: ColorGradeSettings;
  duration: number;
  currentTime: number;
  totalTemplatesCount: number;
  onOpenTemplatePicker: () => void;
  onSaveAsCustomTemplate: () => void;
  onUpdateSettings: (patch: Partial<EditorSettings>) => void;
  onUpdateColor: (next: ColorGradeSettings) => void;
}

export const EditorControlsSidebar: React.FC<EditorControlsSidebarProps> = ({
  activeTemplate,
  settings,
  colorGrade,
  duration,
  currentTime,
  totalTemplatesCount,
  onOpenTemplatePicker,
  onSaveAsCustomTemplate,
  onUpdateSettings,
  onUpdateColor,
}) => {
  const [tab, setTab] = useState<'template' | 'color' | 'text' | 'trim'>('template');

  const tabs = [
    { id: 'template' as const, label: 'Template', icon: LayoutGrid },
    { id: 'color' as const, label: 'Enhance', icon: Palette },
    { id: 'text' as const, label: 'Subtitles', icon: Type },
    { id: 'trim' as const, label: 'Trim', icon: Scissors },
  ];

  const updateColorField = <K extends keyof Omit<ColorGradeSettings, 'preset'>>(
    key: K,
    val: number
  ) => {
    onUpdateColor({ ...colorGrade, preset: 'custom', [key]: val });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateSettings({ avatarDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(f);
  };

  const handleSubtitleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const text = await f.text();
    const parsed = parseSubtitlesText(text);
    if (parsed.length > 0) {
      onUpdateSettings({ subtitleCues: parsed });
    }
  };

  const handleDownloadSubtitles = (fmt: 'srt' | 'vtt') => {
    const cuesToExport: SubtitleCue[] =
      settings.subtitleCues.length > 0
        ? settings.subtitleCues
        : [
            {
              id: 'default-1',
              startSec: settings.trimStart || 0,
              endSec: Math.max((settings.trimStart || 0) + 3, settings.trimEnd || 5),
              text: settings.subtitleText || settings.hookText || 'EmityEditor Subtitle',
            },
          ];

    const content = fmt === 'srt' ? exportCuesToSrt(cuesToExport) : exportCuesToVtt(cuesToExport);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `emityeditor_subtitles.${fmt}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addCueAtCurrentTime = () => {
    const start = Number(currentTime.toFixed(1));
    const end = Number((start + 2.5).toFixed(1));
    const newCue: SubtitleCue = {
      id: `cue-${Date.now()}`,
      startSec: start,
      endSec: end,
      text: 'New viral caption...',
    };
    onUpdateSettings({ subtitleCues: [...settings.subtitleCues, newCue] });
  };

  return (
    <div className="w-full rounded-3xl bg-[#111214] border border-white/10 p-4 sm:p-5 shadow-2xl flex flex-col gap-4">
      {/* 4-Tab Switcher */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#18191d] border border-white/[0.06]">
        {tabs.map((t) => {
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

      {/* TAB 1: TEMPLATES, DP AVATAR & CUSTOMIZATION */}
      {tab === 'template' && (
        <div className="flex flex-col gap-3.5">
          <div className="p-3 rounded-2xl bg-[#17191c] border border-lime-400/30 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-lime-300 font-bold">
                Active Template
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white">
                {activeTemplate.platformBadge}
              </span>
            </div>
            <h4 className="text-sm font-extrabold text-white">{activeTemplate.name}</h4>
            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={onOpenTemplatePicker}
                className="w-full py-2 px-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Choose Video Template ({totalTemplatesCount} Styles)</span>
              </button>
              <button
                type="button"
                onClick={onSaveAsCustomTemplate}
                className="w-full py-1.5 px-3 rounded-xl bg-surface hover:bg-white/10 text-white border border-white/10 font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-lime-400" />
                <span>Save Current Look as My Template</span>
              </button>
            </div>
          </div>

          {/* Profile DP / Avatar Upload */}
          <div className="p-3 rounded-2xl bg-surface/60 border border-white/[0.06] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {settings.avatarDataUrl ? (
                <img
                  src={settings.avatarDataUrl}
                  alt="Creator DP"
                  className="w-10 h-10 rounded-full object-cover border border-white/20 flex-shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300 flex-shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">Profile Avatar / DP</p>
                <p className="text-[10px] text-text-muted">Shown on Twitter/X, LinkedIn &amp; Cards</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              <label className="px-2.5 py-1.5 rounded-lg bg-white text-black font-bold text-[11px] cursor-pointer hover:bg-neutral-200 transition-colors">
                <span>{settings.avatarDataUrl ? 'Change' : 'Upload DP'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </label>
              {settings.avatarDataUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ avatarDataUrl: undefined })}
                  className="p-1.5 rounded-lg bg-surface text-text-muted hover:text-rose-400 border border-white/10"
                  title="Remove DP"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Aspect Ratio */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white">Aspect Ratio</label>
            <div className="grid grid-cols-4 gap-2">
              {(['9:16', '16:9', '1:1', '4:5'] as AspectRatio[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => onUpdateSettings({ aspectRatio: ratio })}
                  className={`py-1.5 rounded-xl text-xs font-mono font-bold border transition-all ${
                    settings.aspectRatio === ratio
                      ? 'bg-white text-black border-white'
                      : 'bg-surface text-text-secondary hover:text-white border-white/10'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          {/* Card Theme & Accent Color */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] text-text-secondary">Card Theme</label>
              <select
                value={settings.cardTheme}
                onChange={(e) => onUpdateSettings({ cardTheme: e.target.value as CardThemeMode })}
                className="px-2.5 py-1.5 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none"
              >
                <option value="auto">Template Auto</option>
                <option value="oled">OLED Black</option>
                <option value="light">Clean White</option>
                <option value="glass">Frosted Glass</option>
                <option value="neon">Neon Gradient</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] text-text-secondary">Accent Color</label>
              <div className="flex items-center gap-1.5 pt-0.5">
                {['#a3e635', '#38bdf8', '#ec4899', '#f59e0b', '#ef4444'].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => onUpdateSettings({ accentColor: col })}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      settings.accentColor === col ? 'border-white scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: col }}
                    aria-label={`Accent ${col}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Corner Radius & Engagement Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 flex flex-col gap-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-text-secondary">Frame Radius</span>
                <span className="font-mono text-white">{settings.cornerRadius}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={32}
                value={settings.cornerRadius}
                onChange={(e) => onUpdateSettings({ cornerRadius: Number(e.target.value) })}
                className="w-full accent-lime-400"
              />
            </div>

            <label className="flex items-center gap-1.5 text-[11px] text-white cursor-pointer pt-3">
              <input
                type="checkbox"
                checked={settings.showEngagementBar}
                onChange={(e) => onUpdateSettings({ showEngagementBar: e.target.checked })}
                className="accent-lime-400"
              />
              <span>Social Likes</span>
            </label>
          </div>
        </div>
      )}

      {/* TAB 2: COLOR GRADING, QUALITY & LIVE ZOOM/FLIP */}
      {tab === 'color' && (
        <div className="flex flex-col gap-3.5">
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(COLOR_PRESETS).map(([key, p]) => {
              const active = colorGrade.preset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdateColor({ preset: key, ...p.settings })}
                  className={`p-2 rounded-xl border text-left transition-all flex items-center justify-between ${
                    active
                      ? 'bg-lime-400/15 border-lime-400 text-white'
                      : 'bg-surface/60 border-white/[0.06] text-text-secondary hover:text-white'
                  }`}
                >
                  <span className="text-xs font-bold truncate">{p.name}</span>
                  {active && <Check className="w-3.5 h-3.5 text-lime-400 flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2">
            {[
              { key: 'sharpness' as const, label: '4K Clarity / Sharpness', min: 0, max: 100, unit: '%' },
              { key: 'brightness' as const, label: 'Exposure / Brightness', min: 70, max: 140, unit: '%' },
              { key: 'contrast' as const, label: 'Contrast Punch', min: 70, max: 160, unit: '%' },
              { key: 'saturation' as const, label: 'Color Vibrance', min: 50, max: 180, unit: '%' },
              { key: 'warmth' as const, label: 'Warmth / Temp', min: -40, max: 40, unit: '' },
              { key: 'vignette' as const, label: 'Vignette', min: 0, max: 80, unit: '%' },
            ].map((s) => (
              <div key={s.key} className="flex flex-col gap-0.5">
                <div className="flex justify-between text-[11px]">
                  <span className="text-text-secondary">{s.label}</span>
                  <span className="font-mono font-bold text-lime-300">
                    {colorGrade[s.key]}
                    {s.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  value={colorGrade[s.key]}
                  onChange={(e) => updateColorField(s.key, Number(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-lime-400"
                />
              </div>
            ))}
          </div>

          {/* Live Video Zoom & Mirror Flip */}
          <div className="pt-2 border-t border-white/[0.06] flex items-center gap-3">
            <div className="flex-1 flex flex-col gap-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-text-secondary">Video Zoom</span>
                <span className="font-mono text-white">{settings.videoZoom}%</span>
              </div>
              <input
                type="range"
                min={100}
                max={150}
                value={settings.videoZoom}
                onChange={(e) => onUpdateSettings({ videoZoom: Number(e.target.value) })}
                className="w-full accent-lime-400"
              />
            </div>

            <button
              type="button"
              onClick={() => onUpdateSettings({ flipHorizontal: !settings.flipHorizontal })}
              className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
                settings.flipHorizontal
                  ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                  : 'bg-surface border-white/10 text-text-secondary'
              }`}
            >
              <FlipHorizontal className="w-3.5 h-3.5" />
              <span>Flip</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: TEXT, TIMED SUBTITLES (.SRT / .VTT UPLOAD & DOWNLOAD) */}
      {tab === 'text' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] text-text-secondary">Handle / Name</label>
              <input
                type="text"
                value={settings.handle}
                onChange={(e) => onUpdateSettings({ handle: e.target.value })}
                className="px-2.5 py-1.5 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none focus:border-lime-400"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[11px] text-text-secondary">Bio / Tag (Below Name)</label>
              <input
                type="text"
                placeholder="e.g. RDR2 Creator"
                value={settings.authorTitle}
                onChange={(e) => onUpdateSettings({ authorTitle: e.target.value })}
                className="px-2.5 py-1.5 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none focus:border-lime-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] text-text-secondary">Badge Tag</label>
              <input
                type="text"
                placeholder="e.g. WAIT FOR IT"
                value={settings.badgeText}
                onChange={(e) => onUpdateSettings({ badgeText: e.target.value })}
                className="px-2.5 py-1.5 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none focus:border-lime-400"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[11px] text-text-secondary">Bottom Footer Tag</label>
              <input
                type="text"
                placeholder="e.g. Follow @Emity"
                value={settings.footerTag}
                onChange={(e) => onUpdateSettings({ footerTag: e.target.value })}
                className="px-2.5 py-1.5 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none focus:border-lime-400"
              />
            </div>
          </div>

          {settings.showEngagementBar && (
            <div className="flex flex-col gap-1">
              <label className="text-[11px] text-text-secondary">Social Likes / Stats Bar</label>
              <input
                type="text"
                value={settings.engagementText}
                onChange={(e) => onUpdateSettings({ engagementText: e.target.value })}
                className="px-2.5 py-1.5 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none focus:border-lime-400"
              />
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-text-secondary">Hook Headline</label>
            <textarea
              rows={2}
              value={settings.hookText}
              onChange={(e) => onUpdateSettings({ hookText: e.target.value })}
              className="px-2.5 py-1.5 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none focus:border-lime-400 resize-none"
            />
          </div>

          {/* Subtitle Style, Position & Size */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] text-text-secondary">Subtitle Style</label>
            <div className="grid grid-cols-5 gap-1">
              {(['hormozi', 'mrbeast', 'cyberpunk', 'clean', 'none'] as SubtitleStyle[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onUpdateSettings({ subtitleStyle: st })}
                  className={`py-1 rounded-lg text-[10px] font-bold capitalize border ${
                    settings.subtitleStyle === st
                      ? 'bg-lime-400 text-black border-lime-300'
                      : 'bg-surface text-text-muted border-white/10'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] text-text-secondary">Position</label>
              <select
                value={settings.subtitlePosition}
                onChange={(e) =>
                  onUpdateSettings({ subtitlePosition: e.target.value as SubtitlePosition })
                }
                className="px-2.5 py-1.5 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white"
              >
                <option value="bottom">Bottom</option>
                <option value="center">Center</option>
                <option value="top">Top</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[11px] text-text-secondary">
                <span>Size</span>
                <span className="font-mono text-white">{settings.subtitleScale}%</span>
              </div>
              <input
                type="range"
                min={75}
                max={140}
                value={settings.subtitleScale}
                onChange={(e) => onUpdateSettings({ subtitleScale: Number(e.target.value) })}
                className="w-full accent-lime-400 mt-1"
              />
            </div>
          </div>

          {/* Upload / Download .SRT / .VTT Subtitles */}
          <div className="p-3 rounded-2xl bg-surface/60 border border-white/[0.06] flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">
                Timed Subtitles ({settings.subtitleCues.length} cues)
              </span>
              <div className="flex items-center gap-1.5">
                <label className="px-2 py-1 rounded-lg bg-white text-black font-bold text-[10px] cursor-pointer flex items-center gap-1">
                  <Upload className="w-3 h-3" />
                  <span>Import .SRT/.VTT</span>
                  <input
                    type="file"
                    accept=".srt,.vtt,.txt"
                    className="hidden"
                    onChange={handleSubtitleFileUpload}
                  />
                </label>
                <button
                  type="button"
                  onClick={addCueAtCurrentTime}
                  className="px-2 py-1 rounded-lg bg-lime-400/20 text-lime-300 border border-lime-400/30 font-bold text-[10px] flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Cue</span>
                </button>
              </div>
            </div>

            {settings.subtitleCues.length === 0 ? (
              <input
                type="text"
                placeholder="Quick kinetic caption text..."
                value={settings.subtitleText}
                onChange={(e) => onUpdateSettings({ subtitleText: e.target.value })}
                className="px-2.5 py-1.5 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white"
              />
            ) : (
              <div className="flex flex-col gap-1.5 max-h-32 overflow-y-auto pr-1">
                {settings.subtitleCues.map((cue, idx) => (
                  <div
                    key={cue.id}
                    className="flex items-center gap-1.5 bg-[#18191d] p-1.5 rounded-lg border border-white/[0.06]"
                  >
                    <span className="text-[9px] font-mono text-lime-300 flex-shrink-0">
                      {cue.startSec.toFixed(1)}s–{cue.endSec.toFixed(1)}s
                    </span>
                    <input
                      type="text"
                      value={cue.text}
                      onChange={(e) => {
                        const next = [...settings.subtitleCues];
                        next[idx] = { ...cue, text: e.target.value };
                        onUpdateSettings({ subtitleCues: next });
                      }}
                      className="flex-1 bg-transparent text-[11px] text-white outline-none min-w-0"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          subtitleCues: settings.subtitleCues.filter((c) => c.id !== cue.id),
                        })
                      }
                      className="text-text-muted hover:text-rose-400 p-0.5"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleDownloadSubtitles('srt')}
                className="flex-1 py-1.5 rounded-lg bg-[#1c1e22] hover:bg-white/10 text-white border border-white/10 text-[10px] font-bold flex items-center justify-center gap-1"
              >
                <Download className="w-3 h-3" />
                <span>Download .SRT</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadSubtitles('vtt')}
                className="flex-1 py-1.5 rounded-lg bg-[#1c1e22] hover:bg-white/10 text-white border border-white/10 text-[10px] font-bold flex items-center justify-center gap-1"
              >
                <Download className="w-3 h-3" />
                <span>Download .VTT</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: TRIM, SPEED & HYPE ZOOM */}
      {tab === 'trim' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-text-secondary">Trim Start</span>
              <span className="font-mono text-white">{settings.trimStart.toFixed(1)}s</span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(0.5, (duration || 10) - 1)}
              step={0.5}
              value={settings.trimStart}
              onChange={(e) => onUpdateSettings({ trimStart: Number(e.target.value) })}
              className="w-full accent-lime-400"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-text-secondary">Trim End</span>
              <span className="font-mono text-white">
                {(settings.trimEnd || duration || 10).toFixed(1)}s
              </span>
            </div>
            <input
              type="range"
              min={Math.min(duration || 10, settings.trimStart + 1)}
              max={Math.max(2, duration || 10)}
              step={0.5}
              value={settings.trimEnd || duration || 10}
              onChange={(e) => onUpdateSettings({ trimEnd: Number(e.target.value) })}
              className="w-full accent-lime-400"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-text-secondary">Playback Speed</label>
            <div className="grid grid-cols-4 gap-1.5">
              {[0.5, 1, 1.25, 1.5].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => onUpdateSettings({ speed: sp })}
                  className={`py-1.5 rounded-lg text-xs font-mono font-bold border ${
                    settings.speed === sp
                      ? 'bg-white text-black border-white'
                      : 'bg-surface text-text-muted border-white/10'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-text-secondary">Volume</span>
              <span className="font-mono text-white">{settings.volumeBoost}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.volumeBoost}
              onChange={(e) => onUpdateSettings({ volumeBoost: Number(e.target.value) })}
              className="w-full accent-lime-400"
            />
          </div>

          <button
            type="button"
            onClick={() => onUpdateSettings({ zoomPunch: !settings.zoomPunch })}
            className={`w-full py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              settings.zoomPunch
                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                : 'bg-surface border-white/10 text-text-secondary'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>{settings.zoomPunch ? 'Dynamic Hype Zoom: ON' : 'Enable Dynamic Hype Zoom'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
