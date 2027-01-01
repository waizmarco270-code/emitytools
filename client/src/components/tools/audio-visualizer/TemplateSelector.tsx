'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Zap,
  Disc,
  Tv,
  BarChart2,
  Repeat,
  Box,
  CircleDot,
  Bookmark,
  Trash2,
  Plus,
  Check,
} from 'lucide-react';
import {
  PRO_TEMPLATES,
  StudioTemplate,
  getCustomTemplates,
  saveCustomTemplate,
  deleteCustomTemplate,
} from './templatesData';
import { VisualizerConfig } from './types';
import { Button } from '../../common/Button';
import { cn } from '../../../utils/cn';

interface TemplateSelectorProps {
  currentConfig: VisualizerConfig;
  onApplyTemplate: (templateConfig: Partial<VisualizerConfig>) => void;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  currentConfig,
  onApplyTemplate,
}) => {
  const [activeTemplateId, setActiveTemplateId] = useState<string>('cyberpunk-drop');
  const [customTemplates, setCustomTemplates] = useState<StudioTemplate[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [customName, setCustomName] = useState<string>('');

  useEffect(() => {
    setCustomTemplates(getCustomTemplates());
  }, []);

  const handleApply = (template: StudioTemplate) => {
    setActiveTemplateId(template.id);
    onApplyTemplate(template.config);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const created = saveCustomTemplate(customName, currentConfig);
    setCustomTemplates(getCustomTemplates());
    setActiveTemplateId(created.id);
    setCustomName('');
    setIsSaving(false);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteCustomTemplate(id);
    setCustomTemplates(getCustomTemplates());
  };

  const iconMap: Record<string, React.ReactNode> = {
    Box: <Box className="w-4 h-4" />,
    Disc: <Disc className="w-4 h-4" />,
    Tv: <Tv className="w-4 h-4" />,
    Zap: <Zap className="w-4 h-4" />,
    CircleDot: <CircleDot className="w-4 h-4" />,
    BarChart2: <BarChart2 className="w-4 h-4" />,
    Repeat: <Repeat className="w-4 h-4" />,
    Sparkles: <Sparkles className="w-4 h-4" />,
  };

  return (
    <div className="w-full bg-surface-elevated/70 border border-border/80 rounded-2xl p-4 sm:p-5 backdrop-blur-xl shadow-xl flex flex-col gap-4">
      {/* Header & Save Action */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white">1-Click Pro Templates</h3>
            <p className="text-[10px] text-text-muted font-mono">Instant professional aesthetics</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsSaving(!isSaving)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-surface border border-border hover:border-border-hover text-text-secondary hover:text-white transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Save Current Look</span>
        </button>
      </div>

      {/* Save Template Form */}
      {isSaving && (
        <form onSubmit={handleSave} className="flex gap-2 p-3 bg-surface rounded-xl border border-white/20 animate-fade-in">
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Template name (e.g., My Trap Beats Style)..."
            className="flex-1 bg-surface-elevated border border-border rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-text-muted outline-none focus:border-white/40 font-mono"
            autoFocus
          />
          <Button type="submit" variant="primary" size="sm">
            Save
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setIsSaving(false)}>
            Cancel
          </Button>
        </form>
      )}

      {/* Templates Horizontal Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {/* Curated Pro Templates */}
        {PRO_TEMPLATES.map((tmpl) => {
          const isActive = activeTemplateId === tmpl.id;
          return (
            <button
              key={tmpl.id}
              type="button"
              onClick={() => handleApply(tmpl)}
              className={cn(
                'group relative flex flex-col items-start p-3 rounded-xl border text-left transition-all',
                isActive
                  ? 'bg-surface border-white/60 shadow-lg shadow-white/5 ring-1 ring-white/30'
                  : 'bg-surface/50 border-border/60 hover:border-border hover:bg-surface'
              )}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className={cn('p-1 rounded-md bg-white/5', isActive ? 'text-white' : 'text-text-muted')}>
                  {iconMap[tmpl.iconName] || <Sparkles className="w-4 h-4" />}
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-white/80">
                  {tmpl.badge}
                </span>
              </div>

              <div className="text-xs font-semibold text-white group-hover:text-violet-300 transition-colors">
                {tmpl.name}
              </div>
              <div className="text-[10px] text-text-muted leading-tight mt-0.5 line-clamp-2">
                {tmpl.description}
              </div>

              {isActive && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </button>
          );
        })}

        {/* User Saved Custom Templates */}
        {customTemplates.map((tmpl) => {
          const isActive = activeTemplateId === tmpl.id;
          return (
            <div
              key={tmpl.id}
              onClick={() => handleApply(tmpl)}
              className={cn(
                'group relative flex flex-col items-start p-3 rounded-xl border text-left cursor-pointer transition-all',
                isActive
                  ? 'bg-surface border-amber-400/60 shadow-lg shadow-amber-400/5 ring-1 ring-amber-400/30'
                  : 'bg-surface/50 border-border/60 hover:border-border hover:bg-surface'
              )}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className="p-1 rounded-md bg-amber-500/10 text-amber-400">
                  <Bookmark className="w-4 h-4" />
                </span>
                <button
                  type="button"
                  onClick={(e) => handleDelete(tmpl.id, e)}
                  className="p-1 text-text-muted hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete template"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>

              <div className="text-xs font-semibold text-amber-200 truncate w-full">
                {tmpl.name}
              </div>
              <div className="text-[10px] text-text-muted leading-tight mt-0.5 truncate w-full">
                {tmpl.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

