'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import {
  ArrowLeft,
  Crop,
  Upload,
  ShieldCheck,
  Zap,
  RotateCcw,
  Image as ImageIcon,
  Film,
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
  CropHistorySnapshot,
  CropRectPct,
  CropShape,
  ExportSettings,
  GridOverlay,
  MediaKind,
  TransformSettings,
} from '../../components/tools/universal-cropper/types';
import {
  exportCroppedAnimatedFFmpeg,
  exportCroppedImageBlob,
  generateSampleCropImageDataUrl,
} from '../../components/tools/universal-cropper/cropExporter';
import { InteractiveCropCanvas } from '../../components/tools/universal-cropper/InteractiveCropCanvas';
import { CropControlsPanel } from '../../components/tools/universal-cropper/CropControlsPanel';

const DEFAULT_CROP: CropRectPct = { x: 10, y: 10, width: 80, height: 80 };
const DEFAULT_TRANSFORM: TransformSettings = {
  rotation: 0,
  flipH: false,
  flipV: false,
  zoom: 100,
};

export const UniversalCropperPage: React.FC = () => {
  const { userId } = useAuth();
  const { success, error, info } = useToast();

  const videoRef = useRef<HTMLVideoElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Media State
  const [mediaKind, setMediaKind] = useState<MediaKind | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [fileTitle, setFileTitle] = useState<string>('');
  const [naturalWidth, setNaturalWidth] = useState(1280);
  const [naturalHeight, setNaturalHeight] = useState(720);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Crop & Transform State
  const [crop, setCrop] = useState<CropRectPct>(DEFAULT_CROP);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('free');
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);
  const [shape, setShape] = useState<CropShape>('rectangle');
  const [cornerRadius, setCornerRadius] = useState(25);
  const [grid, setGrid] = useState<GridOverlay>('thirds');
  const [transform, setTransform] = useState<TransformSettings>(DEFAULT_TRANSFORM);

  // Undo / Redo Stack
  const [history, setHistory] = useState<CropHistorySnapshot[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Export State
  const [exportSettings, setExportSettings] = useState<ExportSettings>({
    imageFormat: 'png',
    animatedFormat: 'mp4',
    quality: 92,
    scale: 1,
    backgroundColor: 'transparent',
    gifFps: 12,
    trimStart: 0,
    trimEnd: 0,
  });
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState('');

  // Saved Session State
  const [savedSession, setSavedSession] = useState<LocalToolSession<{
    crop: CropRectPct;
    transform: TransformSettings;
    shape: CropShape;
    cornerRadius: number;
    selectedPresetId: string;
    aspectRatio: number | null;
    mediaKind: MediaKind;
  }> | null>(null);

  const pushHistory = useCallback(
    (snap: CropHistorySnapshot) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        const next = [...sliced, snap].slice(-30);
        setHistoryIndex(next.length - 1);
        return next;
      });
    },
    [historyIndex]
  );

  // Load saved IndexedDB session on mount
  useEffect(() => {
    if (!userId || mediaKind) return;
    loadLocalSession<{
      crop: CropRectPct;
      transform: TransformSettings;
      shape: CropShape;
      cornerRadius: number;
      selectedPresetId: string;
      aspectRatio: number | null;
      mediaKind: MediaKind;
    }>(userId, 'universal-cropper').then((sess) => {
      if (sess) setSavedSession(sess);
    });
  }, [userId, mediaKind]);

  // Auto-save work locally to IndexedDB (zero server upload!)
  useEffect(() => {
    if (!userId || !mediaKind) return;
    saveLocalSession({
      userId,
      toolSlug: 'universal-cropper',
      toolName: 'EmityCrop Studio',
      summary: `${mediaKind.toUpperCase()} • ${shape} • ${selectedPresetId}`,
      state: {
        crop,
        transform,
        shape,
        cornerRadius,
        selectedPresetId,
        aspectRatio,
        mediaKind,
      },
      fileBlob: uploadedFile || null,
      fileName: fileTitle || 'Sample Crop Image',
      fileType: uploadedFile?.type || null,
    });
  }, [
    userId,
    mediaKind,
    crop,
    transform,
    shape,
    cornerRadius,
    selectedPresetId,
    aspectRatio,
    uploadedFile,
    fileTitle,
  ]);

  // Video playhead sync
  useEffect(() => {
    if (mediaKind !== 'video' || !isPlaying) return;
    const id = setInterval(() => {
      if (videoRef.current) {
        setCurrentTime(videoRef.current.currentTime);
      }
    }, 100);
    return () => clearInterval(id);
  }, [mediaKind, isPlaying]);

  // Cleanup object URLs
  useEffect(() => {
    return () => {
      if (mediaUrl && mediaUrl.startsWith('blob:')) {
        URL.revokeObjectURL(mediaUrl);
      }
    };
  }, [mediaUrl]);

  // Handle File Loading (Image, GIF, or Video)
  const handleLoadFile = useCallback(
    (file: File) => {
      if (mediaUrl && mediaUrl.startsWith('blob:')) URL.revokeObjectURL(mediaUrl);

      const isGif =
        file.type === 'image/gif' || /\.gif$/i.test(file.name);
      const isVideo =
        file.type.startsWith('video/') || /\.(mp4|mov|webm|mkv|avi)$/i.test(file.name);
      const kind: MediaKind = isGif ? 'gif' : isVideo ? 'video' : 'image';

      const url = URL.createObjectURL(file);
      setUploadedFile(file);
      setMediaUrl(url);
      setFileTitle(file.name);
      setMediaKind(kind);
      setCrop(DEFAULT_CROP);
      setTransform(DEFAULT_TRANSFORM);
      setShape('rectangle');
      setSelectedPresetId('free');
      setAspectRatio(null);
      setIsPlaying(true);
      setCurrentTime(0);
      setExportSettings((prev) => ({
        ...prev,
        animatedFormat: kind === 'gif' ? 'gif' : 'mp4',
        trimStart: 0,
        trimEnd: 0,
      }));
      setHistory([
        { crop: DEFAULT_CROP, transform: DEFAULT_TRANSFORM, shape: 'rectangle', cornerRadius: 25 },
      ]);
      setHistoryIndex(0);

      if (userId) {
        recordToolHistoryMetadata(userId, {
          toolSlug: 'universal-cropper',
          toolName: 'EmityCrop Studio',
          action: `Loaded ${kind.toUpperCase()}`,
          fileName: file.name,
          fileSizeBytes: file.size,
          summary: `Opened in Universal Cropper`,
        });
      }
      success(`Loaded ${kind.toUpperCase()}: "${file.name}"`);
    },
    [mediaUrl, userId, success]
  );

  // Paste Image from Clipboard (Ctrl+V)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/') || item.type.startsWith('video/')) {
          const blob = item.getAsFile();
          if (blob) {
            handleLoadFile(
              new File([blob], `pasted_${Date.now()}.${blob.type.split('/')[1] || 'png'}`, {
                type: blob.type,
              })
            );
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleLoadFile]);

  const handleLoadSample = () => {
    if (mediaUrl && mediaUrl.startsWith('blob:')) URL.revokeObjectURL(mediaUrl);
    const dataUrl = generateSampleCropImageDataUrl();
    setUploadedFile(null);
    setMediaUrl(dataUrl);
    setFileTitle('EmityCrop Sample (1280×800).png');
    setMediaKind('image');
    setNaturalWidth(1280);
    setNaturalHeight(800);
    setCrop({ x: 25, y: 12, width: 50, height: 76 });
    setTransform(DEFAULT_TRANSFORM);
    setShape('circle');
    setSelectedPresetId('1:1');
    setAspectRatio(1);
    setHistory([
      {
        crop: { x: 25, y: 12, width: 50, height: 76 },
        transform: DEFAULT_TRANSFORM,
        shape: 'circle',
        cornerRadius: 25,
      },
    ]);
    setHistoryIndex(0);
    info('Sample loaded with Circle + 1:1 preset! Drag handles or switch shapes.');
  };

  // Apply Aspect Ratio Preset Centered on Current Media
  const handleSelectPreset = (id: string, ratio: number | null) => {
    setSelectedPresetId(id);
    setAspectRatio(ratio);

    let nextCrop = { ...crop };
    if (ratio && naturalWidth > 0 && naturalHeight > 0) {
      const mediaAspect = naturalWidth / naturalHeight;
      const ratioInPct = ratio / mediaAspect;
      let w = 78;
      let h = w / ratioInPct;
      if (h > 84) {
        h = 84;
        w = h * ratioInPct;
      }
      nextCrop = {
        x: Math.max(0, (100 - w) / 2),
        y: Math.max(0, (100 - h) / 2),
        width: Math.min(100, w),
        height: Math.min(100, h),
      };
      setCrop(nextCrop);
    }
    pushHistory({ crop: nextCrop, transform, shape, cornerRadius });
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const prevIdx = historyIndex - 1;
    const snap = history[prevIdx];
    setHistoryIndex(prevIdx);
    setCrop(snap.crop);
    setTransform(snap.transform);
    setShape(snap.shape);
    setCornerRadius(snap.cornerRadius);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    const snap = history[nextIdx];
    setHistoryIndex(nextIdx);
    setCrop(snap.crop);
    setTransform(snap.transform);
    setShape(snap.shape);
    setCornerRadius(snap.cornerRadius);
  };

  const handleResetAll = () => {
    setCrop(DEFAULT_CROP);
    setTransform(DEFAULT_TRANSFORM);
    setShape('rectangle');
    setSelectedPresetId('free');
    setAspectRatio(null);
    pushHistory({
      crop: DEFAULT_CROP,
      transform: DEFAULT_TRANSFORM,
      shape: 'rectangle',
      cornerRadius: 25,
    });
  };

  const getActiveMediaEl = () =>
    mediaKind === 'video' ? videoRef.current : imageRef.current;

  const triggerDownload = (blob: Blob, ext: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const base = fileTitle.replace(/\.[^/.]+$/, '') || 'emitycrop';
    a.href = url;
    a.download = `${base}_cropped.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExport = async () => {
    if (!mediaKind) return;
    setIsExporting(true);
    setExportProgress(5);
    setExportStatus('Preparing crop export...');

    try {
      if (mediaKind === 'image') {
        const el = getActiveMediaEl();
        if (!el) throw new Error('Media not ready');
        const blob = await exportCroppedImageBlob(
          el,
          naturalWidth,
          naturalHeight,
          crop,
          transform,
          shape,
          cornerRadius,
          exportSettings
        );
        triggerDownload(blob, exportSettings.imageFormat);
        success(`Exported cropped ${exportSettings.imageFormat.toUpperCase()}!`);
      } else {
        if (!uploadedFile) throw new Error('Original file required for video/GIF export');
        const blob = await exportCroppedAnimatedFFmpeg(
          uploadedFile,
          naturalWidth,
          naturalHeight,
          crop,
          transform,
          exportSettings,
          (pct) => setExportProgress(pct),
          (msg) => setExportStatus(msg)
        );
        triggerDownload(blob, exportSettings.animatedFormat);
        success(
          `Exported cropped ${exportSettings.animatedFormat.toUpperCase()} with zero server upload!`
        );
      }

      if (userId) {
        recordToolHistoryMetadata(userId, {
          toolSlug: 'universal-cropper',
          toolName: 'EmityCrop Studio',
          action: `Exported Cropped ${mediaKind.toUpperCase()}`,
          fileName: fileTitle,
          summary: `${Math.round((crop.width / 100) * naturalWidth)}×${Math.round(
            (crop.height / 100) * naturalHeight
          )} px • ${shape}`,
        });
      }
    } catch {
      error(
        mediaKind === 'image'
          ? 'Could not export image. Please try another format.'
          : 'FFmpeg export failed in this browser. Try PNG Frame snapshot or a shorter clip.'
      );
    } finally {
      setIsExporting(false);
      setExportProgress(0);
      setExportStatus('');
    }
  };

  const handleCopyToClipboard = async () => {
    const el = getActiveMediaEl();
    if (!el) return;
    try {
      const blob = await exportCroppedImageBlob(
        el,
        naturalWidth,
        naturalHeight,
        crop,
        transform,
        shape,
        cornerRadius,
        { ...exportSettings, imageFormat: 'png' }
      );
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      success('Cropped image copied to clipboard!');
    } catch {
      error('Clipboard copy is blocked in this browser. Use Export instead.');
    }
  };

  const handleSaveSnapshot = async () => {
    const el = getActiveMediaEl();
    if (!el) return;
    try {
      const blob = await exportCroppedImageBlob(
        el,
        naturalWidth,
        naturalHeight,
        crop,
        transform,
        shape,
        cornerRadius,
        { ...exportSettings, imageFormat: 'png' }
      );
      triggerDownload(blob, 'png');
      success('Saved crisp PNG frame snapshot!');
    } catch {
      error('Could not capture PNG frame.');
    }
  };

  return (
    <>
      <SEOHead
        title="EmityCrop Studio — Universal Image, GIF & Video Cropper"
        description="Crop images, animated GIFs, and videos with 8-handle precision, shape masks (circle, rounded, squircle), aspect ratios, rotation, and 100% client-side export."
        canonical="/tools/universal-cropper"
      />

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
                <span>EmityCrop Studio</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-bold uppercase inline-flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  <span>Universal Cropper</span>
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-2xl">
                Crop <strong className="text-white">Images, Animated GIFs &amp; Videos</strong> with pixel-exact 8-handle precision, shape masks, rotation &amp; 100% client-side export.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-[11px] text-text-muted">
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-white/[0.06] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero Server Uploads</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-white/[0.06] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                <span>Supports Ctrl+V Paste</span>
              </span>
            </div>
          </div>
        </div>

        {/* STAGE 1: UPLOAD / PASTE / DEMO */}
        {!mediaKind ? (
          <div className="max-w-3xl mx-auto w-full my-4 flex flex-col gap-5">
            {savedSession && (
              <ResumeSessionBanner
                summary={savedSession.summary}
                fileName={savedSession.fileName}
                updatedAt={savedSession.updatedAt}
                onResume={() => {
                  const s = savedSession;
                  setSavedSession(null);
                  setCrop(s.state.crop);
                  setTransform(s.state.transform);
                  setShape(s.state.shape);
                  setCornerRadius(s.state.cornerRadius);
                  setSelectedPresetId(s.state.selectedPresetId);
                  setAspectRatio(s.state.aspectRatio);
                  if (s.fileBlob && s.fileName) {
                    handleLoadFile(
                      new File([s.fileBlob], s.fileName, {
                        type: s.fileType || s.fileBlob.type || 'image/png',
                      })
                    );
                  } else {
                    handleLoadSample();
                  }
                }}
                onDiscard={async () => {
                  if (userId) await clearLocalSession(userId, 'universal-cropper');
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
              className="group rounded-3xl bg-gradient-to-b from-[#11171a] to-[#0b0c0f] border-2 border-dashed border-white/15 hover:border-cyan-400/60 p-10 sm:p-14 text-center cursor-pointer transition-all flex flex-col items-center gap-4 shadow-2xl"
            >
              <input
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleLoadFile(f);
                }}
              />

              <div className="p-4 rounded-2xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 group-hover:scale-110 transition-transform">
                <Upload className="w-8 h-8" />
              </div>

              <div className="flex flex-col gap-1.5">
                <h2 className="text-lg sm:text-2xl font-extrabold text-white">
                  Drop Any Image, GIF, or Video Here
                </h2>
                <p className="text-xs sm:text-sm text-text-secondary max-w-md mx-auto">
                  Supports <strong className="text-white">PNG, JPG, WebP, SVG, GIF, MP4, MOV, WebM</strong> — or press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-mono text-[11px]">Ctrl+V</kbd> to paste a screenshot!
                </p>
              </div>

              <span className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs sm:text-sm shadow-lg group-hover:bg-neutral-200 transition-colors">
                Browse File to Crop
              </span>
            </label>

            {/* 1-Click Sample Button */}
            <div className="p-4 rounded-2xl bg-surface-elevated/40 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-300">
                  <Sparkles className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white">
                    Want to test the smooth cropper right now?
                  </h3>
                  <p className="text-[11px] text-text-muted">
                    Load our crisp 1280×800 sample with Circle / 1:1 avatar framing ready.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLoadSample}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 text-black font-extrabold text-xs whitespace-nowrap hover:from-cyan-300 hover:to-sky-300 transition-all shadow-lg"
              >
                ⚡ Try Sample Crop
              </button>
            </div>
          </div>
        ) : (
          /* STAGE 2: FULL STUDIO WORKSPACE */
          <div className="flex flex-col gap-4">
            {/* Top Active File Bar */}
            <div className="p-3 rounded-xl bg-[#111214] border border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {mediaKind === 'video' ? (
                  <Film className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                ) : (
                  <ImageIcon className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                )}
                <span className="text-xs font-bold text-white truncate max-w-sm">
                  {fileTitle}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMediaKind(null);
                  setUploadedFile(null);
                  if (mediaUrl && mediaUrl.startsWith('blob:')) URL.revokeObjectURL(mediaUrl);
                  setMediaUrl('');
                }}
                className="px-3 py-1.5 rounded-lg bg-surface hover:bg-white/10 text-xs text-text-secondary hover:text-white border border-white/10 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Change File</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Interactive Crop Stage */}
              <div className="lg:col-span-7 xl:col-span-8">
                <InteractiveCropCanvas
                  mediaKind={mediaKind}
                  mediaUrl={mediaUrl}
                  naturalWidth={naturalWidth}
                  naturalHeight={naturalHeight}
                  crop={crop}
                  aspectRatio={aspectRatio}
                  shape={shape}
                  cornerRadius={cornerRadius}
                  grid={grid}
                  transform={transform}
                  videoRef={videoRef}
                  imageRef={imageRef}
                  duration={duration}
                  currentTime={currentTime}
                  isPlaying={isPlaying}
                  onTogglePlay={() => {
                    const v = videoRef.current;
                    if (!v) return;
                    if (v.paused) {
                      v.play().catch(() => {});
                      setIsPlaying(true);
                    } else {
                      v.pause();
                      setIsPlaying(false);
                    }
                  }}
                  onSeek={(t) => {
                    setCurrentTime(t);
                    if (videoRef.current) videoRef.current.currentTime = t;
                  }}
                  onCropChange={setCrop}
                  onCropCommit={(finalCrop) =>
                    pushHistory({ crop: finalCrop, transform, shape, cornerRadius })
                  }
                  onMediaReady={(w, h, dur) => {
                    setNaturalWidth(w);
                    setNaturalHeight(h);
                    if (dur && dur > 0) {
                      setDuration(dur);
                      setExportSettings((prev) => ({
                        ...prev,
                        trimEnd: prev.trimEnd > 0 ? prev.trimEnd : dur,
                      }));
                    }
                  }}
                />
              </div>

              {/* Right: Pro Controls Inspector */}
              <div className="lg:col-span-5 xl:col-span-4">
                <CropControlsPanel
                  mediaKind={mediaKind}
                  naturalWidth={naturalWidth}
                  naturalHeight={naturalHeight}
                  duration={duration}
                  crop={crop}
                  selectedPresetId={selectedPresetId}
                  aspectRatio={aspectRatio}
                  shape={shape}
                  cornerRadius={cornerRadius}
                  grid={grid}
                  transform={transform}
                  exportSettings={exportSettings}
                  isExporting={isExporting}
                  exportProgress={exportProgress}
                  exportStatus={exportStatus}
                  canUndo={historyIndex > 0}
                  canRedo={historyIndex < history.length - 1}
                  onUndo={handleUndo}
                  onRedo={handleRedo}
                  onResetAll={handleResetAll}
                  onSelectPreset={handleSelectPreset}
                  onCropChange={(next) => setCrop(next)}
                  onShapeChange={(s) => {
                    setShape(s);
                    pushHistory({ crop, transform, shape: s, cornerRadius });
                  }}
                  onCornerRadiusChange={setCornerRadius}
                  onGridChange={setGrid}
                  onTransformChange={(patch) => {
                    const nextT = { ...transform, ...patch };
                    setTransform(nextT);
                    pushHistory({ crop, transform: nextT, shape, cornerRadius });
                  }}
                  onExportSettingsChange={(patch) =>
                    setExportSettings((prev) => ({ ...prev, ...patch }))
                  }
                  onExport={handleExport}
                  onCopyToClipboard={handleCopyToClipboard}
                  onSaveSnapshot={handleSaveSnapshot}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
