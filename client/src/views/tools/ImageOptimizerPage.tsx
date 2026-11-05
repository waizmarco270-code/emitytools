'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Sliders,
  Image as ImageIcon,
  Download,
  ShieldCheck,
  RefreshCw,
  Lock,
  Unlock,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { FileUpload } from '../../components/common/FileUpload';
import { useToast } from '../../components/common/Toast';

interface LoadedImage {
  file: File;
  name: string;
  originalSize: number;
  originalWidth: number;
  originalHeight: number;
  objectUrl: string;
  imgElement: HTMLImageElement;
}

export const ImageOptimizerPage: React.FC = () => {
  const { success, error } = useToast();
  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);

  // Controls
  const [quality, setQuality] = useState<number>(80);
  const [targetWidth, setTargetWidth] = useState<number>(0);
  const [targetHeight, setTargetHeight] = useState<number>(0);
  const [lockAspectRatio, setLockAspectRatio] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<number>(1);
  const [previewTab, setPreviewTab] = useState<'optimized' | 'original' | 'split'>('optimized');

  // Optimized result state
  const [optimizedBlob, setOptimizedBlob] = useState<Blob | null>(null);
  const [optimizedUrl, setOptimizedUrl] = useState<string>('');
  const [optimizedSize, setOptimizedSize] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleImageSelected = (files: File[]) => {
    if (files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) {
      error('Please select an image file (JPG, PNG, or WebP).');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const ratio = w / h;

      setLoadedImage({
        file,
        name: file.name,
        originalSize: file.size,
        originalWidth: w,
        originalHeight: h,
        objectUrl,
        imgElement: img,
      });

      setTargetWidth(w);
      setTargetHeight(h);
      setAspectRatio(ratio);
      setQuality(80);
      success(`Loaded "${file.name}" (${w}×${h}px).`);
    };
    img.onerror = () => {
      error('Failed to load image.');
    };
    img.src = objectUrl;
  };

  // Re-optimize whenever width, height, or quality changes
  const runOptimization = useCallback(() => {
    if (!loadedImage || targetWidth <= 0 || targetHeight <= 0) return;

    setIsProcessing(true);
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      setIsProcessing(false);
      return;
    }

    // High quality rendering
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(loadedImage.imgElement, 0, 0, targetWidth, targetHeight);

    const format = loadedImage.file.type === 'image/png' ? 'image/png' : 'image/jpeg';

    canvas.toBlob(
      (blob) => {
        if (blob) {
          if (optimizedUrl) {
            URL.revokeObjectURL(optimizedUrl);
          }
          const newUrl = URL.createObjectURL(blob);
          setOptimizedBlob(blob);
          setOptimizedUrl(newUrl);
          setOptimizedSize(blob.size);
        }
        setIsProcessing(false);
      },
      format,
      quality / 100
    );
  }, [loadedImage, targetWidth, targetHeight, quality]);

  useEffect(() => {
    if (loadedImage) {
      const timer = setTimeout(() => {
        runOptimization();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [loadedImage, targetWidth, targetHeight, quality, runOptimization]);

  // Width changed
  const handleWidthChange = (val: number) => {
    setTargetWidth(val);
    if (lockAspectRatio && aspectRatio > 0) {
      setTargetHeight(Math.round(val / aspectRatio));
    }
  };

  // Height changed
  const handleHeightChange = (val: number) => {
    setTargetHeight(val);
    if (lockAspectRatio && aspectRatio > 0) {
      setTargetWidth(Math.round(val * aspectRatio));
    }
  };

  // Scale presets (100%, 75%, 50%, 25%)
  const applyScalePreset = (percent: number) => {
    if (!loadedImage) return;
    const factor = percent / 100;
    const newW = Math.round(loadedImage.originalWidth * factor);
    const newH = Math.round(loadedImage.originalHeight * factor);
    setTargetWidth(newW);
    setTargetHeight(newH);
  };

  const handleDownload = () => {
    if (!optimizedBlob || !loadedImage) return;
    const a = document.createElement('a');
    a.href = optimizedUrl;
    const ext = loadedImage.name.substring(loadedImage.name.lastIndexOf('.'));
    const base = loadedImage.name.substring(0, loadedImage.name.lastIndexOf('.'));
    a.download = `${base}_optimized${ext || '.jpg'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    success('Optimized image downloaded!');
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const savedBytes = loadedImage ? loadedImage.originalSize - optimizedSize : 0;
  const reductionPercent =
    loadedImage && loadedImage.originalSize > 0
      ? ((loadedImage.originalSize - optimizedSize) / loadedPdfOrImg(loadedImage.originalSize)) * 100
      : 0;

  function loadedPdfOrImg(sz: number) {
    return sz > 0 ? sz : 1;
  }

  return (
    <>
      <SEOHead
        title="Image Optimizer — Compress & Resize JPG, PNG & WebP Online"
        description="Optimize and resize images with instant real-time quality slider, dimension controls, and zero server upload privacy."
        canonical="/tools/image-optimizer"
        breadcrumbs={[
          { label: 'Explore Tools', href: '/tools' },
          { label: 'Image Optimizer' },
        ]}
      />

      <div className="max-w-5xl 2xl:max-w-6xl 3xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: 'Explore Tools', href: '/tools' },
            { label: 'Image Optimizer' },
          ]}
        />

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted bg-surface px-2.5 py-1 rounded-md border border-border">
              Images
            </span>
            <Badge variant="subtle">HTML5 Canvas Engine</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Image Optimizer
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-1.5 max-w-2xl leading-relaxed">
            Compress and resize your images while inspecting side-by-side quality and byte reduction in real time.
          </p>
        </div>

        {!loadedImage ? (
          <FileUpload
            accept="image/jpeg,image/png,image/webp"
            multiple={false}
            onFilesSelected={handleImageSelected}
            label="Select or drop an image to optimize"
            description="Supports JPG, PNG, and WebP up to 50MB."
          />
        ) : (
          <div className="space-y-6">
            {/* Top Toolbar: File Name & Change Button */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-surface border border-border">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/[0.08] flex items-center justify-center text-white shrink-0">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white truncate max-w-xs sm:max-w-md">
                    {loadedImage.name}
                  </h3>
                  <p className="text-xs text-text-muted">
                    Original: {loadedImage.originalWidth}×{loadedImage.originalHeight}px •{' '}
                    {formatSize(loadedImage.originalSize)}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setLoadedImage(null);
                  setOptimizedBlob(null);
                }}
              >
                Choose Different Image
              </Button>
            </div>

            {/* Split View: Left Controls, Right Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Controls Column (5 cols) */}
              <div className="lg:col-span-5 space-y-5">
                <Card variant="elevated" padding="md">
                  <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-text-muted" />
                    <span>Quality &amp; Compression</span>
                  </h3>

                  {/* Quality Slider */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-text-secondary">Image Quality</span>
                      <strong className="text-white font-mono">{quality}%</strong>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      step={1}
                      value={quality}
                      onChange={(e) => setQuality(parseInt(e.target.value, 10))}
                      className="w-full accent-white bg-surface-elevated rounded-lg cursor-pointer h-2"
                    />
                    <div className="flex justify-between text-[10px] text-text-muted font-mono">
                      <span>Maximum Savings</span>
                      <span>Balanced (80%)</span>
                      <span>Best Quality</span>
                    </div>
                  </div>

                  {/* Resize Dimensions */}
                  <div className="mt-6 pt-5 border-t border-border space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-white">Resize Dimensions</label>
                      <button
                        type="button"
                        onClick={() => setLockAspectRatio(!lockAspectRatio)}
                        className="inline-flex items-center gap-1 text-[11px] text-text-muted hover:text-white transition-colors"
                      >
                        {lockAspectRatio ? (
                          <>
                            <Lock className="w-3 h-3 text-emerald-400" />
                            <span>Ratio Locked</span>
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3 h-3 text-text-muted" />
                            <span>Ratio Unlocked</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="text-[11px] text-text-muted block mb-1">Width (px)</span>
                        <input
                          type="number"
                          value={targetWidth}
                          onChange={(e) => handleWidthChange(parseInt(e.target.value, 10) || 0)}
                          className="w-full bg-surface text-sm text-white px-3 py-1.5 rounded-lg border border-border focus:border-white/40 outline-none"
                        />
                      </div>
                      <div>
                        <span className="text-[11px] text-text-muted block mb-1">Height (px)</span>
                        <input
                          type="number"
                          value={targetHeight}
                          onChange={(e) => handleHeightChange(parseInt(e.target.value, 10) || 0)}
                          className="w-full bg-surface text-sm text-white px-3 py-1.5 rounded-lg border border-border focus:border-white/40 outline-none"
                        />
                      </div>
                    </div>

                    {/* Scale Presets */}
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[11px] text-text-muted">Presets:</span>
                      {[100, 75, 50, 25].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => applyScalePreset(p)}
                          className="px-2 py-0.5 rounded bg-surface border border-border text-[11px] text-text-secondary hover:text-white transition-colors"
                        >
                          {p}%
                        </button>
                      ))}
                    </div>
                  </div>
                </Card>

                {/* Savings Summary & Download */}
                <Card variant="elevated" padding="md" className="border-emerald-500/20">
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="p-3 rounded-lg bg-surface border border-border">
                      <span className="text-[11px] text-text-muted block">Original</span>
                      <strong className="text-sm font-bold text-white block mt-0.5">
                        {formatSize(loadedImage.originalSize)}
                      </strong>
                    </div>
                    <div className="p-3 rounded-lg bg-surface border border-border">
                      <span className="text-[11px] text-text-muted block">Optimized</span>
                      <strong className="text-sm font-bold text-emerald-400 block mt-0.5">
                        {formatSize(optimizedSize)}
                      </strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-text-muted mb-4 px-1">
                    <span>Reduction:</span>
                    <strong className="text-white font-mono">
                      {reductionPercent > 0
                        ? `-${reductionPercent.toFixed(1)}% (${formatSize(savedBytes)} saved)`
                        : 'Identical size'}
                    </strong>
                  </div>

                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    className="w-full"
                    onClick={handleDownload}
                    rightIcon={<Download className="w-4 h-4" />}
                  >
                    Download Optimized Image
                  </Button>
                </Card>
              </div>

              {/* Preview Column (7 cols) */}
              <div className="lg:col-span-7 space-y-3">
                {/* Preview Tabs */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 p-1 rounded-lg bg-surface border border-border">
                    <button
                      type="button"
                      onClick={() => setPreviewTab('optimized')}
                      className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                        previewTab === 'optimized'
                          ? 'bg-white text-black font-semibold'
                          : 'text-text-secondary hover:text-white'
                      }`}
                    >
                      Optimized Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTab('original')}
                      className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                        previewTab === 'original'
                          ? 'bg-white text-black font-semibold'
                          : 'text-text-secondary hover:text-white'
                      }`}
                    >
                      Original
                    </button>
                  </div>

                  <span className="text-xs font-mono text-text-muted">
                    {targetWidth} × {targetHeight} px
                  </span>
                </div>

                {/* Preview Canvas / Image Box */}
                <Card
                  variant="default"
                  padding="none"
                  className="overflow-hidden min-h-[380px] flex items-center justify-center bg-black/60 relative p-4"
                >
                  <img
                    src={previewTab === 'original' ? loadedImage.objectUrl : optimizedUrl || loadedImage.objectUrl}
                    alt="Preview"
                    className="max-h-[460px] max-w-full object-contain rounded-lg shadow-luxury"
                  />
                  {isProcessing && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <RefreshCw className="w-6 h-6 text-white animate-spin" />
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Privacy Note */}
        <div className="mt-12 p-4 rounded-xl bg-surface border border-border flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-xs text-text-secondary">
            All image compression and downscaling algorithms operate locally through your browser&apos;s HTML5 Canvas hardware acceleration.
          </p>
        </div>
      </div>
    </>
  );
};
