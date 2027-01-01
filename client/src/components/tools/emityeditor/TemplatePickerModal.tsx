'use client';

import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  LayoutGrid,
  Play,
  CheckCircle2,
  Plus,
  Trash2,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import {
  AspectRatio,
  CardThemeMode,
  EditorSettings,
  SubtitleStyle,
  TemplateCardStyle,
  TemplateCategory,
  VIDEO_TEMPLATES,
  VideoTemplate,
} from './types';

interface TemplatePickerModalProps {
  isOpen: boolean;
  activeTemplateId: string;
  customTemplates: VideoTemplate[];
  currentSettings: EditorSettings;
  onSelectTemplate: (tpl: VideoTemplate) => void;
  onSaveCustomTemplate: (tpl: VideoTemplate) => void;
  onDeleteCustomTemplate: (id: string) => void;
  onClose: () => void;
}

const CATEGORIES: TemplateCategory[] = [
  'All',
  'My Templates',
  'Gaming & Viral',
  'Social Posts',
  'Viral Hooks',
  'Podcasts',
  'Broadcast',
  'Aesthetic & Tech',
];

export const TemplatePickerModal: React.FC<TemplatePickerModalProps> = ({
  isOpen,
  activeTemplateId,
  customTemplates,
  currentSettings,
  onSelectTemplate,
  onSaveCustomTemplate,
  onDeleteCustomTemplate,
  onClose,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory>('All');
  const [query, setQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Custom Template Builder Form State
  const [customName, setCustomName] = useState('My Custom Template');
  const [customLayout, setCustomLayout] = useState<TemplateCardStyle>('twitter-dark');
  const [customRatio, setCustomRatio] = useState<AspectRatio>(currentSettings.aspectRatio);
  const [customTheme, setCustomTheme] = useState<CardThemeMode>(currentSettings.cardTheme);
  const [customAccent, setCustomAccent] = useState(currentSettings.accentColor);
  const [customHandle, setCustomHandle] = useState(currentSettings.handle);
  const [customBio, setCustomBio] = useState(currentSettings.authorTitle);
  const [customBadge, setCustomBadge] = useState(currentSettings.badgeText);
  const [customHook, setCustomHook] = useState(currentSettings.hookText);
  const [customSubStyle, setCustomSubStyle] = useState<SubtitleStyle>(
    currentSettings.subtitleStyle
  );

  const allTemplates = useMemo(
    () => [...customTemplates, ...VIDEO_TEMPLATES],
    [customTemplates]
  );

  const filteredTemplates = useMemo(() => {
    return allTemplates.filter((t) => {
      const catOk =
        selectedCategory === 'All'
          ? true
          : selectedCategory === 'My Templates'
          ? Boolean(t.isCustom)
          : t.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const searchOk =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.platformBadge.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [allTemplates, selectedCategory, query]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTpl: VideoTemplate = {
      id: `custom-${Date.now()}`,
      name: customName.trim() || 'My Custom Template',
      category: 'Gaming & Viral',
      platformBadge: 'Custom',
      description: `${customRatio} • ${customLayout} custom layout`,
      aspectRatio: customRatio,
      cardStyle: customLayout,
      defaultHook: customHook,
      defaultHandle: customHandle,
      defaultAuthorTitle: customBio,
      badgeText: customBadge.trim() || undefined,
      badgeColor: customAccent,
      subtitleStyle: customSubStyle,
      isCustom: true,
      cardTheme: customTheme,
      accentColor: customAccent,
    };
    onSaveCustomTemplate(newTpl);
    onSelectTemplate(newTpl);
    setIsCreating(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[88vh] rounded-2xl bg-[#111214] border border-white/15 shadow-[0_0_80px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Modal Header */}
        <div className="px-4 py-3.5 sm:px-5 sm:py-4 border-b border-white/[0.08] flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-lime-400/15 text-lime-300 border border-lime-400/30">
                <LayoutGrid className="w-4 h-4" />
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-extrabold text-white">
                  {isCreating ? 'Create Your Own Template' : 'Choose a Video Template'}
                </h2>
                {!isCreating && (
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-lime-400/15 text-lime-300 border border-lime-400/30">
                    {allTemplates.length} Styles
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isCreating ? (
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 rounded-lg bg-surface hover:bg-white/10 text-xs font-semibold text-white border border-white/10 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Gallery</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCreating(true)}
                  className="px-3 py-1.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-xs flex items-center gap-1.5 shadow transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Your Own Template</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-surface hover:bg-white/10 text-text-muted hover:text-white border border-white/10 transition-colors"
                aria-label="Close template picker"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isCreating && (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                        active
                          ? 'bg-lime-400 text-black font-bold'
                          : 'bg-[#1a1b1e] text-text-secondary hover:text-white border border-white/[0.06]'
                      }`}
                    >
                      {cat}
                      {cat === 'My Templates' && customTemplates.length > 0
                        ? ` (${customTemplates.length})`
                        : ''}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-56 flex-shrink-0">
                <Search className="w-3.5 h-3.5 text-text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search templates..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1 rounded-lg bg-[#18191c] border border-white/10 text-xs text-white placeholder:text-text-muted focus:outline-none focus:border-lime-400"
                />
              </div>
            </div>
          )}
        </div>

        {/* Body: Either Custom Template Builder OR 4-Col Template Grid */}
        {isCreating ? (
          <form onSubmit={handleCreateSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6">
            <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 flex items-center justify-between p-3 rounded-xl bg-lime-400/10 border border-lime-400/30 text-xs text-lime-200">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-lime-400" />
                  <span>Design your own reusable template — saved locally to your workspace!</span>
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-text-secondary font-medium">Template Name</label>
                <input
                  type="text"
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none focus:border-lime-400"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-text-secondary font-medium">Base Layout Structure</label>
                <select
                  value={customLayout}
                  onChange={(e) => setCustomLayout(e.target.value as TemplateCardStyle)}
                  className="px-3 py-2 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="twitter-dark">Social Post (Dark Card)</option>
                  <option value="twitter-light">Social Post (Light Card)</option>
                  <option value="linkedin-pro">Executive Pro Card</option>
                  <option value="split-cam">Gaming Split-Cam (Facecam + Game)</option>
                  <option value="viral-hook">Viral Hook Top Banner</option>
                  <option value="ambient-blur">Ambient Blurred Backdrop</option>
                  <option value="broadcast">Live Broadcast Ticker</option>
                  <option value="cinematic">Cinematic Letterbox</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-text-secondary font-medium">Aspect Ratio</label>
                <select
                  value={customRatio}
                  onChange={(e) => setCustomRatio(e.target.value as AspectRatio)}
                  className="px-3 py-2 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="9:16">9:16 (Shorts / Reels / TikTok)</option>
                  <option value="4:5">4:5 (Instagram / LinkedIn)</option>
                  <option value="1:1">1:1 (Square Feed)</option>
                  <option value="16:9">16:9 (YouTube Landscape)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-text-secondary font-medium">Card Theme</label>
                <select
                  value={customTheme}
                  onChange={(e) => setCustomTheme(e.target.value as CardThemeMode)}
                  className="px-3 py-2 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="oled">OLED Black</option>
                  <option value="light">Clean White</option>
                  <option value="glass">Frosted Glass</option>
                  <option value="neon">Neon Gradient</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-text-secondary font-medium">Default Handle / Name</label>
                <input
                  type="text"
                  value={customHandle}
                  onChange={(e) => setCustomHandle(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-text-secondary font-medium">Subtitle / Bio Tag (Below Handle)</label>
                <input
                  type="text"
                  value={customBio}
                  onChange={(e) => setCustomBio(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-text-secondary font-medium">Badge Tag (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. RDR2 CLIP"
                  value={customBadge}
                  onChange={(e) => setCustomBadge(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-text-secondary font-medium">Subtitle Style</label>
                <select
                  value={customSubStyle}
                  onChange={(e) => setCustomSubStyle(e.target.value as SubtitleStyle)}
                  className="px-3 py-2 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="hormozi">Hormozi Bold</option>
                  <option value="mrbeast">MrBeast Pop</option>
                  <option value="cyberpunk">Cyberpunk Neon</option>
                  <option value="clean">Clean Minimal</option>
                  <option value="none">None</option>
                </select>
              </div>

              <div className="sm:col-span-2 flex flex-col gap-1">
                <label className="text-xs text-text-secondary font-medium">Default Hook Headline</label>
                <input
                  type="text"
                  value={customHook}
                  onChange={(e) => setCustomHook(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#18191d] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 flex items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text-secondary">Accent:</span>
                  {['#a3e635', '#38bdf8', '#ec4899', '#f59e0b', '#ef4444'].map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setCustomAccent(col)}
                      className={`w-6 h-6 rounded-full border-2 ${
                        customAccent === col ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-xs sm:text-sm shadow-lg"
                >
                  Save &amp; Apply Template
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            {filteredTemplates.length === 0 ? (
              <div className="py-12 text-center flex flex-col items-center gap-3">
                <p className="text-sm font-bold text-white">No templates in this view yet</p>
                <button
                  type="button"
                  onClick={() => setIsCreating(true)}
                  className="px-4 py-2 rounded-xl bg-lime-400 text-black font-bold text-xs flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Your First Custom Template</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredTemplates.map((tpl) => {
                  const isActive = tpl.id === activeTemplateId;
                  const isLight =
                    tpl.cardTheme === 'light' ||
                    (!tpl.cardTheme &&
                      (tpl.cardStyle === 'twitter-light' || tpl.cardStyle === 'linkedin-pro'));

                  return (
                    <div
                      key={tpl.id}
                      onClick={() => {
                        onSelectTemplate(tpl);
                        onClose();
                      }}
                      className={`group relative rounded-xl p-2.5 border transition-all cursor-pointer flex flex-col gap-2 ${
                        isActive
                          ? 'bg-[#171a14] border-lime-400 shadow-[0_0_20px_rgba(163,230,53,0.18)]'
                          : 'bg-[#16171a] border-white/[0.08] hover:border-white/25'
                      }`}
                    >
                      <div
                        className={`relative w-full h-32 rounded-lg p-2 flex flex-col justify-between overflow-hidden border ${
                          isLight
                            ? 'bg-[#f4f5f7] border-black/10 text-black'
                            : 'bg-[#090a0d] border-white/10 text-white'
                        }`}
                      >
                        {isActive && (
                          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-lime-400 text-black text-[8px] font-black uppercase z-10">
                            ACTIVE
                          </span>
                        )}

                        {tpl.isCustom && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteCustomTemplate(tpl.id);
                            }}
                            className="absolute bottom-1.5 right-1.5 p-1 rounded bg-rose-500/80 hover:bg-rose-500 text-white z-10"
                            title="Delete custom template"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}

                        <div className="flex items-center justify-between gap-1">
                          {tpl.badgeText ? (
                            <span
                              className="px-1.5 py-0.5 rounded text-[7px] font-black uppercase text-white truncate max-w-[75%]"
                              style={{ backgroundColor: tpl.badgeColor || '#ef4444' }}
                            >
                              {tpl.badgeText}
                            </span>
                          ) : (
                            <div className="flex items-center gap-1">
                              <span className="w-3.5 h-3.5 rounded-full bg-sky-500 flex-shrink-0" />
                              <div
                                className={`h-1.5 w-12 rounded-full ${
                                  isLight ? 'bg-slate-700' : 'bg-white/70'
                                }`}
                              />
                            </div>
                          )}
                          <span
                            className={`text-[7px] font-mono px-1 rounded ${
                              isLight ? 'bg-black/10 text-black/70' : 'bg-white/10 text-white/70'
                            }`}
                          >
                            {tpl.aspectRatio}
                          </span>
                        </div>

                        {tpl.cardStyle === 'split-cam' ? (
                          <div className="flex flex-col gap-1 my-auto">
                            <div className="w-full h-6 rounded bg-[#161b26] border border-violet-400/50 flex items-center justify-center text-[6px] font-mono text-violet-300">
                              CAM
                            </div>
                            <div className="w-full h-11 rounded bg-[#0f1722] border border-emerald-400/40 flex items-center justify-center">
                              <Play className="w-2.5 h-2.5 text-emerald-300 fill-emerald-300" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-full h-16 my-auto rounded bg-[#111827] border border-white/10 flex items-center justify-center">
                            <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center">
                              <Play className="w-2.5 h-2.5 text-white fill-white ml-0.5" />
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-1">
                          <h3 className="text-[11px] font-bold text-white truncate">{tpl.name}</h3>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-text-muted flex-shrink-0">
                            {tpl.platformBadge}
                          </span>
                        </div>
                        <p className="text-[10px] text-text-muted line-clamp-1">{tpl.description}</p>
                        <button
                          type="button"
                          className={`mt-1 w-full py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                            isActive
                              ? 'bg-lime-400/20 text-lime-300 border border-lime-400/40'
                              : 'bg-[#222429] group-hover:bg-white text-white group-hover:text-black border border-white/10'
                          }`}
                        >
                          {isActive && <CheckCircle2 className="w-3 h-3" />}
                          <span>{isActive ? 'Active' : 'Use Template'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
