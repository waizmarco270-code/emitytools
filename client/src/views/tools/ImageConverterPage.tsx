'use client';

import React, { useState } from 'react';
import {
  RefreshCw,
  Download,
  ShieldCheck,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { FileUpload } from '../../components/common/FileUpload';
import { useToast } from '../../components/common/Toast';

type ImageFormat = 'image/webp' | 'image/png' | 'image/jpeg';

interface ConvertedImageItem {
  id: string;
  originalFile: File;
  originalName: string;
  originalSize: number;
  originalFormat: string;
  thumbnailUrl: string;
  imgElement: HTMLImageElement;
  targetFormat: ImageFormat;
  convertedBlob?: Blob;
  convertedUrl?: string;
  convertedSize?: number;
  status: 'pending' | 'converting' | 'done' | 'error';
}

export const ImageConverterPage: React.FC = () => {
  const { success, error } = useToast();
  const [items, setItems] = useState<ConvertedImageItem[]>([]);
  const [globalTargetFormat, setGlobalTargetFormat] = useState<ImageFormat>('image/webp');
  const [isConvertingAll, setIsConvertingAll] = useState<boolean>(false);

  const handleFilesAdded = (files: File[]) => {
    const validImages = files.filter((f) => f.type.startsWith('image/'));
    if (validImages.length === 0) {
      error('Please select valid image files.');
      return;
    }

    const newItems: ConvertedImageItem[] = [];
    let loadedCount = 0;

    validImages.forEach((file) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        newItems.push({
          id: Math.random().toString(36).substring(2, 9),
          originalFile: file,
          originalName: file.name,
          originalSize: file.size,
          originalFormat: file.type || 'image/jpeg',
          thumbnailUrl: url,
          imgElement: img,
          targetFormat: globalTargetFormat,
          status: 'pending',
        });
        loadedCount++;
        if (loadedCount === validImages.length) {
          setItems((prev) => [...prev, ...newItems]);
          success(`Added ${newItems.length} image(s).`);
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount === validImages.length && newItems.length > 0) {
          setItems((prev) => [...prev, ...newItems]);
        }
      };
      img.src = url;
    });
  };

  const convertSingleItem = async (item: ConvertedImageItem, formatOverride?: ImageFormat) => {
    const format = formatOverride || item.targetFormat;
    const canvas = document.createElement('canvas');
    canvas.width = item.imgElement.naturalWidth;
    canvas.height = item.imgElement.naturalHeight;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // If converting to JPEG, fill background with white since JPEG doesn't support transparency
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(item.imgElement, 0, 0);

    return new Promise<ConvertedImageItem>((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const convertedUrl = URL.createObjectURL(blob);
            resolve({
              ...item,
              targetFormat: format,
              convertedBlob: blob,
              convertedUrl,
              convertedSize: blob.size,
              status: 'done',
            });
          } else {
            resolve({ ...item, status: 'error' });
          }
        },
        format,
        0.92
      );
    });
  };

  const handleConvertAll = async () => {
    if (items.length === 0) return;
    setIsConvertingAll(true);

    try {
      const updatedList: ConvertedImageItem[] = [];
      for (const item of items) {
        const converted = await convertSingleItem(item, globalTargetFormat);
        if (converted) updatedList.push(converted);
      }
      setItems(updatedList);
      success(`Converted ${updatedList.length} image(s) to ${formatExtension(globalTargetFormat)}!`);
    } catch (err) {
      console.error(err);
      error('Failed to convert some images.');
    } finally {
      setIsConvertingAll(false);
    }
  };

  const handleDownloadItem = (item: ConvertedImageItem) => {
    if (!item.convertedUrl) return;
    const ext = formatExtension(item.targetFormat);
    const baseName = item.originalName.substring(0, item.originalName.lastIndexOf('.')) || item.originalName;
    const a = document.createElement('a');
    a.href = item.convertedUrl;
    a.download = `${baseName}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadAll = () => {
    items.forEach((item) => {
      if (item.convertedUrl) {
        handleDownloadItem(item);
      }
    });
  };

  const formatExtension = (mime: string) => {
    if (mime === 'image/webp') return 'webp';
    if (mime === 'image/png') return 'png';
    return 'jpg';
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <>
      <SEOHead
        title="Image Converter — Convert JPG, PNG & WebP Batch Online"
        description="Fast, client-side batch image format conversion. Convert seamlessly between JPG, PNG, and WebP with zero uploads and maximum privacy."
        canonical="/tools/image-converter"
        breadcrumbs={[
          { label: 'Explore Tools', href: '/tools' },
          { label: 'Image Converter' },
        ]}
      />

      <div className="max-w-5xl 2xl:max-w-6xl 3xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: 'Explore Tools', href: '/tools' },
            { label: 'Image Converter' },
          ]}
        />

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted bg-surface px-2.5 py-1 rounded-md border border-border">
              Images
            </span>
            <Badge variant="subtle">Batch Conversion</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Image Converter
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-1.5 max-w-2xl leading-relaxed">
            Convert photos and graphics between WebP, PNG, and JPG. Multi-file batch support processed instantly in your browser.
          </p>
        </div>

        {/* Upload Box */}
        <FileUpload
          accept="image/*"
          multiple={true}
          onFilesSelected={handleFilesAdded}
          label="Select or drop images to convert"
          description="Upload one or multiple images (JPG, PNG, WebP, GIF, SVG). Batch processing supported."
        />

        {/* Active Items & Controls */}
        {items.length > 0 && (
          <div className="mt-8 space-y-6">
            <Card variant="elevated" padding="lg">
              {/* Batch Settings Bar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 mb-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono uppercase text-text-muted">Target Format:</span>
                  <div className="flex items-center gap-1.5 bg-surface p-1 rounded-lg border border-border">
                    {[
                      { label: 'WebP', value: 'image/webp' },
                      { label: 'PNG', value: 'image/png' },
                      { label: 'JPG', value: 'image/jpeg' },
                    ].map((fmt) => (
                      <button
                        key={fmt.value}
                        type="button"
                        onClick={() => setGlobalTargetFormat(fmt.value as ImageFormat)}
                        className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                          globalTargetFormat === fmt.value
                            ? 'bg-white text-black shadow-sm'
                            : 'text-text-secondary hover:text-white'
                        }`}
                      >
                        {fmt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setItems([])}
                  >
                    Clear All
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={isConvertingAll}
                    onClick={handleConvertAll}
                    rightIcon={<RefreshCw className="w-3.5 h-3.5" />}
                  >
                    Convert All ({items.length})
                  </Button>
                  {items.some((i) => i.status === 'done') && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={handleDownloadAll}
                      rightIcon={<Download className="w-3.5 h-3.5" />}
                    >
                      Download All
                    </Button>
                  )}
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-surface border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm"
                  >
                    {/* Thumbnail & File Details */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg bg-surface-elevated border border-border flex items-center justify-center overflow-hidden shrink-0">
                        <img
                          src={item.thumbnailUrl}
                          alt="Thumbnail"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate max-w-xs sm:max-w-sm">
                          {item.originalName}
                        </p>
                        <p className="text-[11px] text-text-muted mt-0.5">
                          {formatSize(item.originalSize)} • {item.imgElement.naturalWidth}×
                          {item.imgElement.naturalHeight}px
                        </p>
                      </div>
                    </div>

                    {/* Status & Conversion Output */}
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="flex items-center gap-2">
                        <ArrowRight className="w-3.5 h-3.5 text-text-muted" />
                        <span className="font-mono font-bold text-white uppercase text-xs">
                          {formatExtension(item.targetFormat)}
                        </span>
                        {item.status === 'done' && item.convertedSize && (
                          <Badge variant="subtle" size="sm">
                            {formatSize(item.convertedSize)}
                          </Badge>
                        )}
                      </div>

                      {/* Download or Remove Actions */}
                      <div className="flex items-center gap-2">
                        {item.status === 'done' ? (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => handleDownloadItem(item)}
                            rightIcon={<Download className="w-3.5 h-3.5" />}
                          >
                            Download
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              const res = await convertSingleItem(item);
                              if (res) {
                                setItems((prev) =>
                                  prev.map((i) => (i.id === item.id ? res : i))
                                );
                              }
                            }}
                          >
                            Convert
                          </Button>
                        )}

                        <button
                          type="button"
                          onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 text-text-muted hover:text-red-400 rounded-lg hover:bg-white/[0.05] transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Privacy Note */}
        <div className="mt-12 p-4 rounded-xl bg-surface border border-border flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-xs text-text-secondary">
            All images are converted directly in your browser without uploading to external servers. High-resolution canvas rendering ensures transparency preservation.
          </p>
        </div>
      </div>
    </>
  );
};
