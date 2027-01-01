'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import {
  ArrowLeft,
  LayoutGrid,
  Upload,
  ShieldCheck,
  Zap,
  Sparkles,
  Flame,
  RotateCcw,
  Film,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { useToast } from '../../components/common/Toast';
import { createDemoGamingStream } from '../../components/tools/clip-generator/demoStreamGenerator';
import {
  COLOR_PRESETS,
  ColorGradeSettings,
  EditorSettings,
  VIDEO_TEMPLATES,
  VideoTemplate,
} from '../../components/tools/emityeditor/types';
import { TemplatePickerModal } from '../../components/tools/emityeditor/TemplatePickerModal';
import { EditorCanvasPreview } from '../../components/tools/emityeditor/EditorCanvasPreview';
import { EditorControlsSidebar } from '../../components/tools/emityeditor/EditorControlsSidebar';
import { ResumeSessionBanner } from '../../components/common/ResumeSessionBanner';
import {
  LocalToolSession,
  clearLocalSession,
  loadLocalSession,
  recordToolHistoryMetadata,
  saveLocalSession,
} from '@/lib/sessionStore';

export const EmityEditorPage: React.FC = () => {
  const { userId } = useAuth();
  const { success, info } = useToast();

  const videoRef = useRef<HTMLVideoElement>(null);
  const demoCanvasRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const demoCtrlRef = useRef<{ start: () => void; stop: () => void } | null>(null);

  const [mediaMode, setMediaMode] = useState<'none' | 'file' | 'demo'>('none');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [fileTitle, setFileTitle] = useState('');
  const [duration, setDuration] = useState(15);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [showBeforeAfter, setShowBeforeAfter] = useState(false);

  const [colorGrade, setColorGrade] = useState<ColorGradeSettings>({
    preset: '4k-crisp',
    ...COLOR_PRESETS['4k-crisp'].settings,
  });

  const [customTemplates, setCustomTemplates] = useState<VideoTemplate[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('emity_custom_templates') || '[]');
    } catch {
      return [];
    }
  });

  const [settings, setSettings] = useState<EditorSettings>({
    templateId: VIDEO_TEMPLATES[5].id, // Gaming Split-Cam default
    aspectRatio: VIDEO_TEMPLATES[5].aspectRatio,
    handle: VIDEO_TEMPLATES[5].defaultHandle,
    authorTitle: VIDEO_TEMPLATES[5].defaultAuthorTitle,
    hookText: VIDEO_TEMPLATES[5].defaultHook,
    subtitleText: 'BRO ACTUALLY CLUTCHED THIS AT 1 HP IN RANKED!',
    subtitleCues: [],
    subtitleStyle: VIDEO_TEMPLATES[5].subtitleStyle,
    subtitlePosition: 'bottom',
    subtitleScale: 100,
    verified: true,
    showProgressBar: true,
    showEngagementBar: true,
    engagementText: '♥ 14.2K     💬 842     ↻ 3.1K     🔖 Save',
    footerTag: '',
    cardTheme: 'auto',
    accentColor: '#a3e635',
    cornerRadius: 20,
    badgeText: VIDEO_TEMPLATES[5].badgeText || '',
    trimStart: 0,
    trimEnd: 15,
    speed: 1,
    volumeBoost: 100,
    zoomPunch: false,
    videoZoom: 100,
    flipHorizontal: false,
    facecamCrop: { x: 2, y: 55, w: 28, h: 40 },
    gameplayCrop: { x: 22, y: 12, w: 72, h: 78 },
  });

  const [savedSession, setSavedSession] = useState<LocalToolSession<{
    settings: EditorSettings;
    colorGrade: ColorGradeSettings;
    mediaMode: 'file' | 'demo';
  }> | null>(null);

  const activeTemplate =
    [...customTemplates, ...VIDEO_TEMPLATES].find((t) => t.id === settings.templateId) ||
    VIDEO_TEMPLATES[0];

  const handleSaveCustomTemplate = (tpl: VideoTemplate) => {
    setCustomTemplates((prev) => {
      const next = [tpl, ...prev];
      try {
        localStorage.setItem('emity_custom_templates', JSON.stringify(next));
      } catch {}
      return next;
    });
    success(`Saved custom template "${tpl.name}"!`);
  };

  const handleDeleteCustomTemplate = (id: string) => {
    setCustomTemplates((prev) => {
      const next = prev.filter((t) => t.id !== id);
      try {
        localStorage.setItem('emity_custom_templates', JSON.stringify(next));
      } catch {}
      return next;
    });
    info('Removed custom template.');
  };

  // Check for saved IndexedDB session on mount
  useEffect(() => {
    if (!userId || mediaMode !== 'none') return;
    loadLocalSession<{
      settings: EditorSettings;
      colorGrade: ColorGradeSettings;
      mediaMode: 'file' | 'demo';
    }>(userId, 'emityeditor').then((sess) => {
      if (sess) setSavedSession(sess);
    });
  }, [userId, mediaMode]);

  // Auto-save active project locally
  useEffect(() => {
    if (!userId || mediaMode === 'none') return;
    saveLocalSession({
      userId,
      toolSlug: 'emityeditor',
      toolName: 'EmityEditor Studio',
      summary: `${activeTemplate.name} • ${colorGrade.preset}`,
      state: { settings, colorGrade, mediaMode },
      fileBlob: uploadedFile || null,
      fileName: fileTitle || 'Gaming Demo Clip',
      fileType: uploadedFile?.type || null,
    });
  }, [userId, mediaMode, settings, colorGrade, uploadedFile, fileTitle, activeTemplate.name]);

  // Cleanup URLs & Demo loop
  useEffect(() => {
    return () => {
      demoCtrlRef.current?.stop();
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  // Demo timer tick when in demo mode
  useEffect(() => {
    if (mediaMode !== 'demo' || !isPlaying) return;
    const t = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.1 * settings.speed;
        return next >= (settings.trimEnd || duration) ? settings.trimStart : next;
      });
    }, 100);
    return () => clearInterval(t);
  }, [mediaMode, isPlaying, duration, settings.speed, settings.trimStart, settings.trimEnd]);

  const handleLoadFile = (file: File) => {
    demoCtrlRef.current?.stop();
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    const url = URL.createObjectURL(file);
    setUploadedFile(file);
    setVideoUrl(url);
    setFileTitle(file.name);
    setMediaMode('file');
    setCurrentTime(0);
    setIsPlaying(true);

    if (userId) {
      recordToolHistoryMetadata(userId, {
        toolSlug: 'emityeditor',
        toolName: 'EmityEditor Studio',
        action: 'Loaded Video Project',
        fileName: file.name,
        fileSizeBytes: file.size,
        summary: `Template: ${activeTemplate.name}`,
      });
    }
    success(`Loaded "${file.name}" into EmityEditor Studio!`);
  };

  const handleLoadDemo = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setUploadedFile(null);
    setVideoUrl(null);
    setFileTitle('GTA VI Vice City Chase (60 FPS Demo)');
    setMediaMode('demo');
    setDuration(15);
    setSettings((prev) => ({ ...prev, trimStart: 0, trimEnd: 15 }));
    setCurrentTime(0);
    setIsPlaying(true);

    if (demoCanvasRef.current) {
      demoCtrlRef.current?.stop();
      const ctrl = createDemoGamingStream(demoCanvasRef.current);
      ctrl.start();
      demoCtrlRef.current = ctrl;
    }
    info('Loaded 60 FPS Gaming Demo! Try switching templates & Before/After color enhancement.');
  };

  const handleSelectTemplate = (tpl: VideoTemplate) => {
    setSettings((prev) => ({
      ...prev,
      templateId: tpl.id,
      aspectRatio: tpl.aspectRatio,
      handle: tpl.defaultHandle,
      authorTitle: tpl.defaultAuthorTitle,
      hookText: tpl.defaultHook,
      badgeText: tpl.badgeText || '',
      subtitleStyle: tpl.subtitleStyle,
    }));
    success(`Applied "${tpl.name}" template!`);
  };

  const handleTogglePlay = () => {
    const vid = videoRef.current;
    if (mediaMode === 'file' && vid) {
      if (vid.paused) {
        vid.play().catch(() => {});
        setIsPlaying(true);
      } else {
        vid.pause();
        setIsPlaying(false);
      }
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleSeek = (t: number) => {
    setCurrentTime(t);
    if (mediaMode === 'file' && videoRef.current) {
      videoRef.current.currentTime = t;
    }
  };

  return (
    <>
      <SEOHead
        title="EmityEditor Studio — Viral Video Templates & 4K Color Enhancer"
        description="Edit gaming clips and social videos with 12+ pre-made viral templates, 4K color grading enhancement, Before/After slider, and zero-watermark client-side export."
        canonical="/tools/emityeditor"
      />

      {/* Hidden source elements */}
      <canvas ref={demoCanvasRef} className="hidden" width={1280} height={720} />
      {videoUrl && (
        <video
          ref={videoRef}
          src={videoUrl}
          playsInline
          autoPlay
          loop
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration || 15;
            setDuration(d);
            setSettings((prev) => ({ ...prev, trimStart: 0, trimEnd: Math.min(60, d) }));
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          className="hidden"
        />
      )}

      <div className="min-h-screen bg-[#080808] text-text-primary px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto flex flex-col gap-6">
        {/* Top Header */}
        <div className="flex flex-col gap-3">
          <Link
            href="/premium"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-white transition-colors w-fit"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Premium Suite</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5 flex-wrap">
                <span>EmityEditor Studio</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-lime-400/15 text-lime-300 border border-lime-400/30 font-bold uppercase">
                  12 Viral Templates
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl">
                Enhance video quality &amp; color grading, apply viral social/gaming templates in 1 click, and export watermark-free HD videos locally.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setIsTemplateModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-xs flex items-center gap-1.5 shadow-lg transition-colors"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Browse Templates</span>
              </button>
              <span className="px-2.5 py-2 rounded-xl bg-surface border border-white/[0.06] text-[11px] text-text-muted flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero Uploads</span>
              </span>
            </div>
          </div>
        </div>

        {/* STAGE 1: UPLOAD OR DEMO */}
        {mediaMode === 'none' ? (
          <div className="max-w-3xl mx-auto w-full my-4 flex flex-col gap-5">
            {savedSession && (
              <ResumeSessionBanner
                summary={savedSession.summary}
                fileName={savedSession.fileName}
                updatedAt={savedSession.updatedAt}
                onResume={() => {
                  const s = savedSession;
                  setSavedSession(null);
                  setSettings(s.state.settings);
                  setColorGrade(s.state.colorGrade);
                  if (s.fileBlob && s.fileName) {
                    const f = new File([s.fileBlob], s.fileName, {
                      type: s.fileType || 'video/mp4',
                    });
                    handleLoadFile(f);
                  } else {
                    handleLoadDemo();
                  }
                }}
                onDiscard={async () => {
                  if (userId) await clearLocalSession(userId, 'emityeditor');
                  setSavedSession(null);
                }}
              />
            )}

            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) handleLoadFile(f);
              }}
              className="group rounded-3xl bg-gradient-to-b from-[#151714] to-[#0b0c0d] border-2 border-dashed border-white/15 hover:border-lime-400/60 p-10 sm:p-14 text-center cursor-pointer transition-all flex flex-col items-center gap-4 shadow-2xl"
            >
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleLoadFile(f);
                }}
              />
              <div className="p-4 rounded-2xl bg-lime-400/15 text-lime-300 border border-lime-400/30 group-hover:scale-110 transition-transform">
                <Upload className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl font-extrabold text-white">
                  Drop Your Gaming Clip or Video Here
                </h2>
                <p className="text-xs sm:text-sm text-text-secondary max-w-md mx-auto mt-1">
                  Supports <strong className="text-white">MP4, MOV, WebM</strong>. Apply Twitter/X cards, Split-Cam gaming layouts, 4K color grading &amp; viral captions.
                </p>
              </div>
              <span className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs sm:text-sm shadow-lg">
                Select Video File
              </span>
            </label>

            <div className="p-4 rounded-2xl bg-surface-elevated/40 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-amber-500/15 text-amber-300">
                  <Flame className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white">
                    Test Templates &amp; Color Grading Instantly
                  </h3>
                  <p className="text-[11px] text-text-muted">
                    Launch our built-in 60 FPS GTA VI chase + facecam clip in 1 click.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLoadDemo}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 text-black font-extrabold text-xs whitespace-nowrap shadow-lg"
              >
                ⚡ Load 60 FPS Gaming Demo
              </button>
            </div>
          </div>
        ) : (
          /* STAGE 2: FULL EDITOR WORKSPACE */
          <div className="flex flex-col gap-4">
            <div className="p-3 rounded-xl bg-[#111214] border border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Film className="w-4 h-4 text-lime-400 flex-shrink-0" />
                <span className="text-xs font-bold text-white truncate max-w-sm">
                  {fileTitle}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  demoCtrlRef.current?.stop();
                  setIsPlaying(false);
                  setMediaMode('none');
                }}
                className="px-3 py-1.5 rounded-lg bg-surface hover:bg-white/10 text-xs text-text-secondary hover:text-white border border-white/10 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Change Video</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <EditorCanvasPreview
                  videoRef={videoRef}
                  demoCanvasRef={demoCanvasRef}
                  canvasRef={canvasRef}
                  template={activeTemplate}
                  settings={settings}
                  colorGrade={colorGrade}
                  duration={duration}
                  currentTime={currentTime}
                  isPlaying={isPlaying}
                  showBeforeAfter={showBeforeAfter}
                  onTogglePlay={handleTogglePlay}
                  onSeek={handleSeek}
                  onToggleBeforeAfter={() => setShowBeforeAfter((p) => !p)}
                  onUpdateColor={setColorGrade}
                  onExportSuccess={(msg) => {
                    success(msg);
                    if (userId) {
                      recordToolHistoryMetadata(userId, {
                        toolSlug: 'emityeditor',
                        toolName: 'EmityEditor Studio',
                        action: 'Exported Edited Video',
                        fileName: fileTitle,
                        summary: `Template: ${activeTemplate.name} • ${colorGrade.preset}`,
                      });
                    }
                  }}
                />
              </div>

              <div className="lg:col-span-5">
                <EditorControlsSidebar
                  activeTemplate={activeTemplate}
                  settings={settings}
                  colorGrade={colorGrade}
                  duration={duration}
                  currentTime={currentTime}
                  totalTemplatesCount={customTemplates.length + VIDEO_TEMPLATES.length}
                  onOpenTemplatePicker={() => setIsTemplateModalOpen(true)}
                  onSaveAsCustomTemplate={() => {
                    const tpl: VideoTemplate = {
                      id: `custom-${Date.now()}`,
                      name: `${settings.handle || 'My'} Custom Style`,
                      category: 'Gaming & Viral',
                      platformBadge: 'Custom',
                      description: `${settings.aspectRatio} • Custom saved look`,
                      aspectRatio: settings.aspectRatio,
                      cardStyle: activeTemplate.cardStyle,
                      defaultHook: settings.hookText,
                      defaultHandle: settings.handle,
                      defaultAuthorTitle: settings.authorTitle,
                      badgeText: settings.badgeText || undefined,
                      badgeColor: settings.accentColor,
                      subtitleStyle: settings.subtitleStyle,
                      isCustom: true,
                      cardTheme: settings.cardTheme,
                      accentColor: settings.accentColor,
                    };
                    handleSaveCustomTemplate(tpl);
                    setSettings((prev) => ({ ...prev, templateId: tpl.id }));
                  }}
                  onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
                  onUpdateColor={setColorGrade}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Template Picker Modal */}
      <TemplatePickerModal
        isOpen={isTemplateModalOpen}
        activeTemplateId={settings.templateId}
        customTemplates={customTemplates}
        currentSettings={settings}
        onSelectTemplate={(tpl) => {
          handleSelectTemplate(tpl);
          if (tpl.cardTheme) {
            setSettings((prev) => ({ ...prev, cardTheme: tpl.cardTheme! }));
          }
          if (tpl.accentColor) {
            setSettings((prev) => ({ ...prev, accentColor: tpl.accentColor! }));
          }
        }}
        onSaveCustomTemplate={handleSaveCustomTemplate}
        onDeleteCustomTemplate={handleDeleteCustomTemplate}
        onClose={() => setIsTemplateModalOpen(false)}
      />
    </>
  );
};

