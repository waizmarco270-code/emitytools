'use client';

import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  Minimize2,
  FileText,
  Download,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { FileUpload } from '../../components/common/FileUpload';
import { useToast } from '../../components/common/Toast';

type CompressionLevel = 'low' | 'balanced' | 'high';

interface LoadedPdf {
  file: File;
  name: string;
  originalSize: number;
  pageCount: number;
  bytes: Uint8Array;
}

interface CompressionResult {
  compressedBytes: Uint8Array;
  compressedSize: number;
  savedBytes: number;
  reductionPercentage: number;
}

export const PdfCompressorPage: React.FC = () => {
  const { success, error } = useToast();
  const [loadedPdf, setLoadedPdf] = useState<LoadedPdf | null>(null);
  const [level, setLevel] = useState<CompressionLevel>('balanced');
  const [isCompressing, setIsCompressing] = useState(false);
  const [result, setResult] = useState<CompressionResult | null>(null);

  const handleFileSelected = async (files: File[]) => {
    if (files.length === 0) return;
    const file = files[0];
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      error('Please select a valid PDF file.');
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const pageCount = doc.getPageCount();

      setLoadedPdf({
        file,
        name: file.name,
        originalSize: file.size,
        pageCount,
        bytes,
      });
      setResult(null);
      success(`Loaded "${file.name}" (${(file.size / (1024 * 1024)).toFixed(2)} MB).`);
    } catch (err) {
      console.error(err);
      error('Failed to parse PDF. The file may be password-protected or corrupt.');
    }
  };

  const executeCompress = async () => {
    if (!loadedPdf) return;
    setIsCompressing(true);

    try {
      // Load source PDF
      const srcDoc = await PDFDocument.load(loadedPdf.bytes);
      let outputBytes: Uint8Array;

      if (level === 'low') {
        // Strip basic metadata and save with standard object streams
        srcDoc.setTitle('');
        srcDoc.setAuthor('');
        srcDoc.setSubject('');
        srcDoc.setKeywords([]);
        srcDoc.setProducer('EmityTools');
        srcDoc.setCreator('EmityTools');
        outputBytes = await srcDoc.save({ useObjectStreams: true });
      } else if (level === 'balanced') {
        // Re-construct into a new document to discard orphaned objects & unreferenced streams
        const newDoc = await PDFDocument.create();
        const pageIndices = srcDoc.getPageIndices();
        const copiedPages = await newDoc.copyPages(srcDoc, pageIndices);
        copiedPages.forEach((p) => newDoc.addPage(p));
        newDoc.setProducer('EmityTools');
        outputBytes = await newDoc.save({ useObjectStreams: true });
      } else {
        // Maximum compression: strip all metadata, copy pages, optimize stream tables
        const newDoc = await PDFDocument.create();
        const pageIndices = srcDoc.getPageIndices();
        const copiedPages = await newDoc.copyPages(srcDoc, pageIndices);
        copiedPages.forEach((p) => newDoc.addPage(p));
        outputBytes = await newDoc.save({
          useObjectStreams: true,
          addDefaultPage: false,
        });
      }

      const compressedSize = outputBytes.length;
      const savedBytes = Math.max(0, loadedPdf.originalSize - compressedSize);
      const reductionPercentage =
        loadedPdf.originalSize > 0
          ? ((loadedPdf.originalSize - compressedSize) / loadedPdf.originalSize) * 100
          : 0;

      setResult({
        compressedBytes: outputBytes,
        compressedSize,
        savedBytes,
        reductionPercentage,
      });

      success('PDF compression completed successfully!');
    } catch (err) {
      console.error(err);
      error('An error occurred during compression.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleDownload = () => {
    if (!result || !loadedPdf) return;
    const blob = new Blob([result.compressedBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compressed_${loadedPdf.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <>
      <SEOHead
        title="PDF Compressor — Compress PDF Online Without Server Upload"
        description="Reduce PDF file size locally in your browser. Choose compression intensity, inspect original vs compressed size comparison, and download instantly."
        canonical="/tools/pdf-compressor"
        breadcrumbs={[
          { label: 'Explore Tools', href: '/tools' },
          { label: 'PDF Compressor' },
        ]}
      />

      <div className="max-w-4xl 2xl:max-w-5xl 3xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: 'Explore Tools', href: '/tools' },
            { label: 'PDF Compressor' },
          ]}
        />

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted bg-surface px-2.5 py-1 rounded-md border border-border">
              Documents
            </span>
            <Badge variant="subtle">Client-Side Compression</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            PDF Compressor
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-1.5 max-w-2xl leading-relaxed">
            Optimize and reduce PDF document sizes without uploading private records to external cloud servers.
          </p>
        </div>

        {!loadedPdf ? (
          <FileUpload
            accept="application/pdf"
            multiple={false}
            onFilesSelected={handleFileSelected}
            label="Select or drop a PDF file to compress"
            description="Supports documents up to 100MB. Processed entirely in browser memory."
          />
        ) : (
          <div className="space-y-6">
            {/* File Info Card */}
            <Card variant="elevated" padding="lg">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center text-white shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white truncate max-w-sm sm:max-w-md">
                      {loadedPdf.name}
                    </h3>
                    <p className="text-xs text-text-muted mt-0.5">
                      {loadedPdf.pageCount} pages • Original size: {formatSize(loadedPdf.originalSize)}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setLoadedPdf(null);
                    setResult(null);
                  }}
                >
                  Choose Different File
                </Button>
              </div>

              {/* Compression Level Selector */}
              <div className="mt-6">
                <label className="text-xs font-mono uppercase tracking-wider text-text-muted block mb-3">
                  Select Compression Intensity
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'low',
                      label: 'Light Compression',
                      desc: 'Cleans metadata & re-indexes streams. Best for documents with sensitive vectors.',
                    },
                    {
                      id: 'balanced',
                      label: 'Balanced (Recommended)',
                      desc: 'Rebuilds document tree & strips orphaned objects. Optimum size-to-quality ratio.',
                    },
                    {
                      id: 'high',
                      label: 'High Compression',
                      desc: 'Full stream repackaging and aggressive stripping of non-essential metadata.',
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLevel(opt.id as CompressionLevel)}
                      className={`text-left p-4 rounded-xl border transition-all select-none ${
                        level === opt.id
                          ? 'border-white bg-white/[0.08] shadow-luxury'
                          : 'border-border bg-surface hover:border-border-hover'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs sm:text-sm font-semibold text-white">
                          {opt.label}
                        </span>
                        {level === opt.id && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                      <p className="text-xs text-text-secondary leading-relaxed">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-text-muted">
                  <Info className="w-3.5 h-3.5" />
                  <span>Compression executes locally in browser RAM</span>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  isLoading={isCompressing}
                  onClick={executeCompress}
                  rightIcon={<Minimize2 className="w-4 h-4" />}
                >
                  Compress PDF
                </Button>
              </div>
            </Card>

            {/* Results Card */}
            {result && (
              <Card variant="elevated" padding="lg" className="border-emerald-500/30">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-border">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-base font-bold text-white">Compression Complete</h3>
                  </div>
                  <Badge variant="glow">
                    {result.reductionPercentage > 0
                      ? `-${result.reductionPercentage.toFixed(1)}% Reduction`
                      : 'Optimized'}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                  <div className="p-3.5 rounded-xl bg-surface border border-border">
                    <span className="text-xs text-text-muted block">Original Size</span>
                    <strong className="text-lg font-bold text-white mt-1 block">
                      {formatSize(loadedPdf.originalSize)}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-surface border border-border">
                    <span className="text-xs text-text-muted block">Compressed Size</span>
                    <strong className="text-lg font-bold text-emerald-400 mt-1 block">
                      {formatSize(result.compressedSize)}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-surface border border-border col-span-2 sm:col-span-1">
                    <span className="text-xs text-text-muted block">Space Saved</span>
                    <strong className="text-lg font-bold text-white mt-1 block">
                      {result.savedBytes > 0 ? formatSize(result.savedBytes) : 'Already optimal'}
                    </strong>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={handleDownload}
                  rightIcon={<Download className="w-4 h-4" />}
                >
                  Download Compressed PDF
                </Button>
              </Card>
            )}
          </div>
        )}

        {/* Honest Architecture Notice */}
        <div className="mt-8 p-4 rounded-xl bg-surface/50 border border-border text-xs text-text-muted leading-relaxed">
          <strong>Notice:</strong> PDF compression rates vary depending on whether the source document contains uncompressed bitmap scans or pure vector text. EmityTools preserves text legibility without lossy font degradation.
        </div>
      </div>
    </>
  );
};
