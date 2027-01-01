'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import {
  ArrowLeft,
  Wand2,
  Upload,
  ShieldCheck,
  Zap,
  RotateCcw,
  Image as ImageIcon,
  Sparkles,
  Crown,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { useToast } from '../../components/common/Toast';
import { ResumeSessionBanner } from '../../components/common/ResumeSessionBanner';
import {
  LocalToolSession,
  clearLocalSession,
  loadLocalSession,
  recordToolHistoryMetadata,
  saveLocalSession,
} from '@/lib/sessionStore';
import {
  BgBackdropSettings,
  BgExportSettings,
  BgSubjectFx,
  BrushTool,
  ChromaSettings,
} from '../../components/tools/background-remover/types';
import {
  generateSampleSubjectDataUrl,
  removeBackgroundChromaKey,
  removeBackgroundWithAI,
} from '../../components/tools/background-remover/bgEngine';
import { BgEditorCanvas } from '../../components/tools/background-remover/BgEditorCanvas';
import { BgControlsPanel } from '../../components/tools/background-remover/BgControlsPanel';

export const BackgroundRemoverPage: React.FC = () => {
  const { userId } = useAuth();
  const { success, error, info } = useToast();

  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement>(null);
  const maskUndoStackRef = useRef<ImageData[]>([]);

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [fileTitle, setFileTitle] = useState('');
  const [originalImg, setOriginalImg] = useState<HTMLImageElement | null>(null);
  const [hasCutout, setHasCutout] = useState(false);
  const [maskVersion, setMaskVersion] = useState(0);
  const [canUndoBrush, setCanUndoBrush] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [progressLabel, setProgressLabel] = useState('');
  const [progressPct, setProgressPct] = useState(0);
  const [showBeforeAfter, setShowBeforeAfter] = useState(false);

  const [brushTool, setBrushTool] = useState<BrushTool>('none');
  const [brushSize, setBrushSize] = useState(32);

  const [backdrop, setBackdrop] = useState<BgBackdropSettings>({
    mode: 'transparent',
    solidColor: '#ffffff',
    gradientId: 'cyber',
  });

  const [fx, setFx] = useState<BgSubjectFx>({
    outlineEnabled: false,
    outlineColor: '#ffffff',
    outlineWidth: 10,
    shadowEnabled: false,
    shadowBlur: 24,
    shadowOpacity: 45,
    shadowOffsetY: 12,
    blurAmount: 16,
  });

  const [chroma, setChroma] = useState<ChromaSettings>({
    keyColor: '#00b140',
    tolerance: 55,
    softness: 18,
  });

  const [exportSettings, setExportSettings] = useState<BgExportSettings>({
    format: 'png',
    quality: 94,
    scale: 1,
  });

  const [savedSession, setSavedSession] = useState<LocalToolSession<{
    backdrop: BgBackdropSettings;
    fx: BgSubjectFx;
    chroma: ChromaSettings;
  }> | null>(null);

  // Check saved IndexedDB session on mount
  useEffect(() => {
    if (!userId || originalImg) return;
    loadLocalSession<{
      backdrop: BgBackdropSettings;
      fx: BgSubjectFx;
      chroma: ChromaSettings;
    }>(userId, 'background-remover').then((sess) => {
      if (sess) setSavedSession(sess);
    });
  }, [userId, originalImg]);

  // Auto-save active project locally
  useEffect(() => {
    if (!userId || !originalImg) return;
    saveLocalSession({
      userId,
      toolSlug: 'background-remover',
      toolName: 'EmityBG Studio',
      summary: `Backdrop: ${backdrop.mode}${fx.outlineEnabled ? ' • Outline' : ''}`,
      state: { backdrop, fx, chroma },
      fileBlob: uploadedFile || null,
      fileName: fileTitle || 'Sample Subject',
      fileType: uploadedFile?.type || null,
    });
  }, [userId, originalImg, backdrop, fx, chroma, uploadedFile, fileTitle]);

  const drawCutoutBlobToMask = useCallback((blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const mc = maskCanvasRef.current;
      if (mc) {
        mc.width = img.naturalWidth;
        mc.height = img.naturalHeight;
        const ctx = mc.getContext('2d')!;
        ctx.clearRect(0, 0, mc.width, mc.height);
        ctx.drawImage(img, 0, 0);
        maskUndoStackRef.current = [];
        setCanUndoBrush(false);
        setHasCutout(true);
        setMaskVersion((v) => v + 1);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, []);

  const loadImageSrc = useCallback(
    (src: string, file: File | null, title: string, autoChroma?: boolean) => {
      const img = new Image();
      img.onload = () => {
        setOriginalImg(img);
        setUploadedFile(file);
        setFileTitle(title);
        setHasCutout(false);
        setBrushTool('none');
        setShowBeforeAfter(false);
        if (maskCanvasRef.current) {
          maskCanvasRef.current.width = 0;
          maskCanvasRef.current.height = 0;
        }
        setMaskVersion((v) => v + 1);

        if (autoChroma) {
          removeBackgroundChromaKey(img, {
            keyColor: '#00b140',
            tolerance: 55,
            softness: 18,
          }).then((blob) => {
            drawCutoutBlobToMask(blob);
            info('Sample loaded & auto-keyed in 5ms! Try Outline, DSLR Blur, or Before/After.');
          });
        }
      };
      img.src = src;
    },
    [drawCutoutBlobToMask, info]
  );

  const handleFileUpload = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          loadImageSrc(reader.result, file, file.name);
          if (userId) {
            recordToolHistoryMetadata(userId, {
              toolSlug: 'background-remover',
              toolName: 'EmityBG Studio',
              action: 'Loaded Image',
              fileName: file.name,
              fileSizeBytes: file.size,
              summary: 'Ready for AI or Chroma cutout',
            });
          }
          success(`Loaded "${file.name}" — click Remove Background (AI) or Instant Color Key!`);
        }
      };
      reader.readAsDataURL(file);
    },
    [loadImageSrc, userId, success]
  );

  // Paste Image via Ctrl+V
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            handleFileUpload(
              new File([blob], `pasted_${Date.now()}.png`, { type: blob.type })
            );
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFileUpload]);

  const handleRunAIRemoval = async () => {
    if (!originalImg) return;
    setIsProcessing(true);
    setProgressLabel('Preparing on-device AI...');
    setProgressPct(5);

    try {
      let inputBlob: Blob | File | null = uploadedFile;
      if (!inputBlob) {
        const res = await fetch(originalImg.src);
        inputBlob = await res.blob();
      }
      const cutoutBlob = await removeBackgroundWithAI(inputBlob, (lbl, pct) => {
        setProgressLabel(lbl);
        setProgressPct(pct);
      });
      drawCutoutBlobToMask(cutoutBlob);
      success('Background removed cleanly on your device!');

      if (userId) {
        recordToolHistoryMetadata(userId, {
          toolSlug: 'background-remover',
          toolName: 'EmityBG Studio',
          action: 'AI Background Removed',
          fileName: fileTitle,
          summary: 'On-device AI cutout',
        });
      }
    } catch {
      error(
        'AI model could not load (check internet for first-time model cache). You can still use Instant Color Key!'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRunChromaKey = async () => {
    if (!originalImg) return;
    setIsProcessing(true);
    setProgressLabel('Applying instant color key...');
    setProgressPct(60);
    try {
      const blob = await removeBackgroundChromaKey(originalImg, chroma);
      drawCutoutBlobToMask(blob);
      success('Instant color key applied!');
    } catch {
      error('Could not apply color key.');
    } finally {
      setIsProcessing(false);
      setProgressPct(0);
    }
  };

  const handlePushMaskUndo = () => {
    const mc = maskCanvasRef.current;
    if (!mc || mc.width === 0) return;
    const ctx = mc.getContext('2d')!;
    const snapshot = ctx.getImageData(0, 0, mc.width, mc.height);
    maskUndoStackRef.current = [...maskUndoStackRef.current.slice(-14), snapshot];
    setCanUndoBrush(true);
  };

  const handleUndoBrush = () => {
    const mc = maskCanvasRef.current;
    const stack = maskUndoStackRef.current;
    if (!mc || stack.length === 0) return;
    const prev = stack.pop()!;
    mc.getContext('2d')!.putImageData(prev, 0, 0);
    setCanUndoBrush(stack.length > 0);
    setMaskVersion((v) => v + 1);
  };

  const handleExport = () => {
    const out = outputCanvasRef.current;
    if (!out) return;
    const mime =
      exportSettings.format === 'jpeg'
        ? 'image/jpeg'
        : exportSettings.format === 'webp'
        ? 'image/webp'
        : 'image/png';

    // Ensure JPEG has solid fill
    let targetCanvas: HTMLCanvasElement = out;
    if (mime === 'image/jpeg' && backdrop.mode === 'transparent') {
      const flat = document.createElement('canvas');
      flat.width = out.width;
      flat.height = out.height;
      const fCtx = flat.getContext('2d')!;
      fCtx.fillStyle = '#ffffff';
      fCtx.fillRect(0, 0, flat.width, flat.height);
      fCtx.drawImage(out, 0, 0);
      targetCanvas = flat;
    }

    targetCanvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const base = fileTitle.replace(/\.[^/.]+$/, '') || 'emitybg';
        a.href = url;
        a.download = `${base}_nobg.${exportSettings.format}`;
        a.click();
        URL.revokeObjectURL(url);
        success(`Downloaded ${exportSettings.format.toUpperCase()} cutout!`);
      },
      mime,
      mime === 'image/png' ? undefined : exportSettings.quality / 100
    );
  };

  const handleCopyToClipboard = async () => {
    const out = outputCanvasRef.current;
    if (!out) return;
    out.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        success('Cutout copied to clipboard!');
      } catch {
        error('Clipboard copy blocked in this browser. Use Download instead.');
      }
    }, 'image/png');
  };

  return (
    <>
      <SEOHead
        title="EmityBG Studio — Free On-Device AI Background Remover"
        description="Remove image backgrounds locally in your browser with AI or Chroma Key, add YouTube thumbnail outlines, DSLR blur, studio shadows, and brush touch-up. Zero uploads."
        canonical="/tools/background-remover"
      />

      {/* Hidden mask canvas storing editable RGBA cutout */}
      <canvas ref={maskCanvasRef} className="hidden" />

      <div className="min-h-screen bg-[#080808] text-text-primary px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto flex flex-col gap-6">
        {/* Top Breadcrumb & Header */}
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
                <span>EmityBG Studio</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30 font-bold uppercase inline-flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  <span>On-Device AI</span>
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl">
                1-click AI background removal &amp; green-screen keying with Erase/Restore brush, Thumbnail Outline, DSLR Blur &amp; zero uploads.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-[11px] text-text-muted">
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-white/[0.06] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero Cloud Uploads</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-white/[0.06] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-fuchsia-400" />
                <span>Supports Ctrl+V Paste</span>
              </span>
            </div>
          </div>
        </div>

        {/* STAGE 1: UPLOAD / PASTE / DEMO */}
        {!originalImg ? (
          <div className="max-w-3xl mx-auto w-full my-4 flex flex-col gap-5">
            {savedSession && (
              <ResumeSessionBanner
                summary={savedSession.summary}
                fileName={savedSession.fileName}
                updatedAt={savedSession.updatedAt}
                onResume={() => {
                  const s = savedSession;
                  setSavedSession(null);
                  setBackdrop(s.state.backdrop);
                  setFx(s.state.fx);
                  setChroma(s.state.chroma);
                  if (s.fileBlob && s.fileName) {
                    handleFileUpload(
                      new File([s.fileBlob], s.fileName, {
                        type: s.fileType || 'image/png',
                      })
                    );
                  } else {
                    loadImageSrc(
                      generateSampleSubjectDataUrl(),
                      null,
                      'Creator Sample (Green Screen).png',
                      true
                    );
                  }
                }}
                onDiscard={async () => {
                  if (userId) await clearLocalSession(userId, 'background-remover');
                  setSavedSession(null);
                }}
              />
            )}

            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) handleFileUpload(f);
              }}
              className="group rounded-3xl bg-gradient-to-b from-[#1a1120] to-[#0b0a0e] border-2 border-dashed border-white/15 hover:border-fuchsia-400/60 p-10 sm:p-14 text-center cursor-pointer transition-all flex flex-col items-center gap-4 shadow-2xl"
            >
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileUpload(f);
                }}
              />

              <div className="p-4 rounded-2xl bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30 group-hover:scale-110 transition-transform">
                <Upload className="w-8 h-8" />
              </div>

              <div className="flex flex-col gap-1.5">
                <h2 className="text-lg sm:text-2xl font-extrabold text-white">
                  Drop Any Portrait, Product, or Thumbnail Image
                </h2>
                <p className="text-xs sm:text-sm text-text-secondary max-w-md mx-auto">
                  Supports <strong className="text-white">PNG, JPG, WebP</strong> — or press{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-mono text-[11px]">
                    Ctrl+V
                  </kbd>{' '}
                  to paste directly from clipboard!
                </p>
              </div>

              <span className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs sm:text-sm shadow-lg group-hover:bg-neutral-200 transition-colors">
                Select Image
              </span>
            </label>

            <div className="p-4 rounded-2xl bg-surface-elevated/40 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-fuchsia-500/15 text-fuchsia-300">
                  <Sparkles className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white">
                    Test EmityBG Instantly (Zero Wait)
                  </h3>
                  <p className="text-[11px] text-text-muted">
                    Load our sample creator avatar with auto-keyed green screen, ready for outlines &amp; blur!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  loadImageSrc(
                    generateSampleSubjectDataUrl(),
                    null,
                    'Creator Sample (Green Screen).png',
                    true
                  )
                }
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-500 text-white font-extrabold text-xs whitespace-nowrap hover:from-fuchsia-400 hover:to-violet-400 transition-all shadow-lg"
              >
                <Wand2 className="w-3.5 h-3.5 inline mr-1.5" />
                Try Sample Cutout
              </button>
            </div>
          </div>
        ) : (
          /* STAGE 2: FULL STUDIO EDITOR */
          <div className="flex flex-col gap-4">
            <div className="p-3 rounded-xl bg-[#111214] border border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ImageIcon className="w-4 h-4 text-fuchsia-400 flex-shrink-0" />
                <span className="text-xs font-bold text-white truncate max-w-sm">
                  {fileTitle}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOriginalImg(null);
                  setUploadedFile(null);
                  setHasCutout(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-surface hover:bg-white/10 text-xs text-text-secondary hover:text-white border border-white/10 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Change Image</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 xl:col-span-8">
                <BgEditorCanvas
                  originalImg={originalImg}
                  maskCanvasRef={maskCanvasRef}
                  outputCanvasRef={outputCanvasRef}
                  maskVersion={maskVersion}
                  backdrop={backdrop}
                  fx={fx}
                  brushTool={brushTool}
                  brushSize={brushSize}
                  showBeforeAfter={showBeforeAfter}
                  isProcessing={isProcessing}
                  progressLabel={progressLabel}
                  progressPct={progressPct}
                  onToggleBeforeAfter={() => setShowBeforeAfter((p) => !p)}
                  onMaskEdited={() => setMaskVersion((v) => v + 1)}
                  onPushMaskUndo={handlePushMaskUndo}
                />
              </div>

              <div className="lg:col-span-5 xl:col-span-4">
                <BgControlsPanel
                  hasCutout={hasCutout}
                  isProcessing={isProcessing}
                  backdrop={backdrop}
                  fx={fx}
                  chroma={chroma}
                  brushTool={brushTool}
                  brushSize={brushSize}
                  canUndoBrush={canUndoBrush}
                  exportSettings={exportSettings}
                  onRunAIRemoval={handleRunAIRemoval}
                  onRunChromaKey={handleRunChromaKey}
                  onChromaChange={(patch) => setChroma((p) => ({ ...p, ...patch }))}
                  onBackdropChange={(patch) => setBackdrop((p) => ({ ...p, ...patch }))}
                  onFxChange={(patch) => setFx((p) => ({ ...p, ...patch }))}
                  onBrushToolChange={setBrushTool}
                  onBrushSizeChange={setBrushSize}
                  onUndoBrush={handleUndoBrush}
                  onExportSettingsChange={(patch) =>
                    setExportSettings((p) => ({ ...p, ...patch }))
                  }
                  onExport={handleExport}
                  onCopyToClipboard={handleCopyToClipboard}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
