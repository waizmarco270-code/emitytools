'use client';

import React, { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import {
  Layers,
  FileText,
  RotateCw,
  Scissors,
  ArrowUpDown,
  Download,
  Trash2,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { FileUpload } from '../../components/common/FileUpload';
import { useToast } from '../../components/common/Toast';

type ToolkitMode = 'merge' | 'split-extract' | 'rotate' | 'reorder';

interface LoadedPdfFile {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  pdfDoc: PDFDocument;
  bytes: Uint8Array;
}

interface PageMeta {
  index: number; // 0-based
  pageNumber: number; // 1-based
  rotation: number; // 0, 90, 180, 270
  selected: boolean;
}

export const PdfToolkitPage: React.FC = () => {
  const { success, error } = useToast();
  const [mode, setMode] = useState<ToolkitMode>('merge');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');

  // Mode: Merge files
  const [mergeFiles, setMergeFiles] = useState<LoadedPdfFile[]>([]);

  // Mode: Single document manipulation (Split, Extract, Rotate, Reorder)
  const [activeFile, setActiveFile] = useState<LoadedPdfFile | null>(null);
  const [pages, setPages] = useState<PageMeta[]>([]);
  const [pageRangeInput, setPageRangeInput] = useState('');

  // Handle uploading files for merge mode
  const handleMergeFilesAdded = async (newFiles: File[]) => {
    setIsProcessing(true);
    setProgressMsg('Loading PDF files...');
    try {
      const loaded: LoadedPdfFile[] = [];
      for (const file of newFiles) {
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
          continue;
        }
        const arrayBuffer = await file.arrayBuffer();
        const bytes = new Uint8Array(arrayBuffer);
        const doc = await PDFDocument.load(bytes);
        loaded.push({
          id: Math.random().toString(36).substring(2, 9),
          name: file.name,
          size: file.size,
          pageCount: doc.getPageCount(),
          pdfDoc: doc,
          bytes,
        });
      }

      if (loaded.length === 0) {
        error('Please select valid PDF documents.');
      } else {
        setMergeFiles((prev) => [...prev, ...loaded]);
        success(`Added ${loaded.length} PDF file(s).`);
      }
    } catch (err) {
      console.error(err);
      error('Failed to parse one or more PDF files. Make sure files are not password protected.');
    } finally {
      setIsProcessing(false);
      setProgressMsg('');
    }
  };

  // Handle single PDF uploaded for Split/Extract/Rotate/Reorder
  const handleSingleFileLoaded = async (files: File[]) => {
    if (files.length === 0) return;
    const file = files[0];
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      error('Please select a valid PDF file.');
      return;
    }

    setIsProcessing(true);
    setProgressMsg('Analyzing PDF structure...');
    try {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      const doc = await PDFDocument.load(bytes);
      const count = doc.getPageCount();

      const pageMetaList: PageMeta[] = [];
      for (let i = 0; i < count; i++) {
        const page = doc.getPage(i);
        pageMetaList.push({
          index: i,
          pageNumber: i + 1,
          rotation: page.getRotation().angle || 0,
          selected: false,
        });
      }

      setActiveFile({
        id: Math.random().toString(36).substring(2, 9),
        name: file.name,
        size: file.size,
        pageCount: count,
        pdfDoc: doc,
        bytes,
      });
      setPages(pageMetaList);
      setPageRangeInput('');
      success(`Loaded "${file.name}" with ${count} pages.`);
    } catch (err) {
      console.error(err);
      error('Could not load PDF document. Ensure it is not encrypted or corrupted.');
    } finally {
      setIsProcessing(false);
      setProgressMsg('');
    }
  };

  // MERGE ACTION
  const executeMerge = async () => {
    if (mergeFiles.length < 2) {
      error('Please add at least 2 PDF files to merge.');
      return;
    }

    setIsProcessing(true);
    setProgressMsg('Merging PDF documents in your browser...');
    try {
      const mergedPdf = await PDFDocument.create();

      for (const item of mergeFiles) {
        const doc = await PDFDocument.load(item.bytes);
        const copiedPages = await mergedPdf.copyPages(doc, doc.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedBytes = await mergedPdf.save();
      downloadBlob(mergedBytes, 'merged_document.pdf');
      success('PDFs merged and downloaded successfully!');
    } catch (err) {
      console.error(err);
      error('Failed to merge PDFs.');
    } finally {
      setIsProcessing(false);
      setProgressMsg('');
    }
  };

  // ROTATE ACTION
  const handleRotatePage = (index: number) => {
    setPages((prev) =>
      prev.map((p, idx) => {
        if (idx === index) {
          return { ...p, rotation: (p.rotation + 90) % 360 };
        }
        return p;
      })
    );
  };

  const handleRotateAll = () => {
    setPages((prev) =>
      prev.map((p) => ({
        ...p,
        rotation: (p.rotation + 90) % 360,
      }))
    );
  };

  const executeSaveRotated = async () => {
    if (!activeFile) return;
    setIsProcessing(true);
    setProgressMsg('Applying page rotations...');
    try {
      const doc = await PDFDocument.load(activeFile.bytes);
      pages.forEach((p, idx) => {
        const page = doc.getPage(idx);
        page.setRotation(degrees(p.rotation));
      });
      const rotatedBytes = await doc.save();
      downloadBlob(rotatedBytes, `rotated_${activeFile.name}`);
      success('Rotated PDF generated and downloaded!');
    } catch (err) {
      console.error(err);
      error('Failed to rotate PDF.');
    } finally {
      setIsProcessing(false);
      setProgressMsg('');
    }
  };

  // REORDER ACTION
  const movePage = (fromIndex: number, direction: 'up' | 'down') => {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= pages.length) return;

    setPages((prev) => {
      const updated = [...prev];
      const temp = updated[fromIndex];
      updated[fromIndex] = updated[toIndex];
      updated[toIndex] = temp;
      return updated;
    });
  };

  const executeSaveReordered = async () => {
    if (!activeFile) return;
    setIsProcessing(true);
    setProgressMsg('Reordering document pages...');
    try {
      const originalDoc = await PDFDocument.load(activeFile.bytes);
      const reorderedDoc = await PDFDocument.create();

      const pageIndicesToCopy = pages.map((p) => p.index);
      const copiedPages = await reorderedDoc.copyPages(originalDoc, pageIndicesToCopy);

      copiedPages.forEach((page, i) => {
        page.setRotation(degrees(pages[i].rotation));
        reorderedDoc.addPage(page);
      });

      const bytes = await reorderedDoc.save();
      downloadBlob(bytes, `reordered_${activeFile.name}`);
      success('Reordered PDF saved and downloaded!');
    } catch (err) {
      console.error(err);
      error('Failed to reorder PDF pages.');
    } finally {
      setIsProcessing(false);
      setProgressMsg('');
    }
  };

  // SPLIT & EXTRACT ACTION
  const togglePageSelection = (index: number) => {
    setPages((prev) =>
      prev.map((p, idx) => (idx === index ? { ...p, selected: !p.selected } : p))
    );
  };

  const handleApplyRangeInput = (rangeStr: string) => {
    setPageRangeInput(rangeStr);
    if (!rangeStr.trim()) {
      setPages((prev) => prev.map((p) => ({ ...p, selected: false })));
      return;
    }

    const selectedIndices = new Set<number>();
    const parts = rangeStr.split(',');

    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.includes('-')) {
        const [startStr, endStr] = trimmed.split('-');
        const start = parseInt(startStr, 10);
        const end = parseInt(endStr, 10);
        if (!isNaN(start) && !isNaN(end)) {
          for (let p = Math.min(start, end); p <= Math.max(start, end); p++) {
            if (p >= 1 && p <= pages.length) {
              selectedIndices.add(p - 1);
            }
          }
        }
      } else {
        const p = parseInt(trimmed, 10);
        if (!isNaN(p) && p >= 1 && p <= pages.length) {
          selectedIndices.add(p - 1);
        }
      }
    }

    setPages((prev) =>
      prev.map((p, idx) => ({ ...p, selected: selectedIndices.has(idx) }))
    );
  };

  const executeExtract = async () => {
    if (!activeFile) return;
    const selectedPages = pages.filter((p) => p.selected);

    if (selectedPages.length === 0) {
      error('Please select at least one page to extract.');
      return;
    }

    setIsProcessing(true);
    setProgressMsg(`Extracting ${selectedPages.length} selected pages...`);
    try {
      const sourceDoc = await PDFDocument.load(activeFile.bytes);
      const newDoc = await PDFDocument.create();

      const indicesToCopy = selectedPages.map((p) => p.index);
      const copiedPages = await newDoc.copyPages(sourceDoc, indicesToCopy);

      copiedPages.forEach((page, i) => {
        page.setRotation(degrees(selectedPages[i].rotation));
        newDoc.addPage(page);
      });

      const bytes = await newDoc.save();
      downloadBlob(bytes, `extracted_${selectedPages.length}_pages.pdf`);
      success(`Extracted ${selectedPages.length} pages successfully!`);
    } catch (err) {
      console.error(err);
      error('Failed to extract selected pages.');
    } finally {
      setIsProcessing(false);
      setProgressMsg('');
    }
  };

  // Helper download function
  const downloadBlob = (bytes: Uint8Array, filename: string) => {
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <>
      <SEOHead
        title="PDF Toolkit — Merge, Split, Rotate & Reorder PDF Pages"
        description="Free online PDF manipulation suite. Merge multiple files, split pages, rotate orientations, and visually reorder pages with 100% client-side privacy."
        canonical="/tools/pdf-toolkit"
        breadcrumbs={[
          { label: 'Explore Tools', href: '/tools' },
          { label: 'PDF Toolkit' },
        ]}
      />

      <div className="max-w-6xl 2xl:max-w-7xl 3xl:max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: 'Explore Tools', href: '/tools' },
            { label: 'PDF Toolkit' },
          ]}
        />

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted bg-surface px-2.5 py-1 rounded-md border border-border">
              Documents
            </span>
            <Badge variant="subtle">100% Client-Side</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            PDF Toolkit
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-1.5 max-w-2xl leading-relaxed">
            Merge, split, extract, rotate, and reorder PDF pages directly inside your browser. No server uploads, total confidentiality.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar border-b border-border">
          {[
            { id: 'merge', label: 'Merge Files', icon: Layers },
            { id: 'split-extract', label: 'Extract & Split', icon: Scissors },
            { id: 'rotate', label: 'Rotate Pages', icon: RotateCw },
            { id: 'reorder', label: 'Reorder Pages', icon: ArrowUpDown },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id as ToolkitMode)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all shrink-0 ${
                  active
                    ? 'bg-white text-black font-semibold shadow-sm'
                    : 'bg-surface text-text-secondary border border-border hover:border-border-hover hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* MODE: MERGE */}
        {mode === 'merge' && (
          <div className="space-y-6">
            <FileUpload
              accept="application/pdf"
              multiple={true}
              onFilesSelected={handleMergeFilesAdded}
              label="Select or drop PDF files to merge"
              description="Add two or more PDF documents. You can reorder files before combining."
            />

            {mergeFiles.length > 0 && (
              <Card variant="elevated" padding="lg">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-border">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Files to Merge ({mergeFiles.length})
                    </h3>
                    <p className="text-xs text-text-muted mt-0.5">
                      Total Pages:{' '}
                      <strong className="text-white">
                        {mergeFiles.reduce((acc, f) => acc + f.pageCount, 0)}
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setMergeFiles([])}
                    >
                      Clear All
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      isLoading={isProcessing}
                      onClick={executeMerge}
                      rightIcon={<Download className="w-4 h-4" />}
                    >
                      Merge &amp; Download
                    </Button>
                  </div>
                </div>

                {/* Merge File List */}
                <div className="space-y-2">
                  {mergeFiles.map((file, idx) => (
                    <div
                      key={file.id}
                      className="p-3.5 rounded-xl bg-surface border border-border flex items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-md bg-white/[0.08] flex items-center justify-center font-mono text-xs text-text-secondary shrink-0">
                          {idx + 1}
                        </span>
                        <FileText className="w-4 h-4 text-white shrink-0" />
                        <div className="min-w-0">
                          <p className="text-text-primary font-medium truncate">{file.name}</p>
                          <p className="text-[11px] text-text-muted">
                            {file.pageCount} pages • {formatFileSize(file.size)}
                          </p>
                        </div>
                      </div>

                      {/* Controls: Move Up, Move Down, Delete */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            setMergeFiles((prev) => {
                              const updated = [...prev];
                              const temp = updated[idx];
                              updated[idx] = updated[idx - 1];
                              updated[idx - 1] = temp;
                              return updated;
                            });
                          }}
                          className="p-1.5 rounded-lg text-text-muted hover:text-white disabled:opacity-30 disabled:hover:text-text-muted transition-colors"
                          title="Move up"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === mergeFiles.length - 1}
                          onClick={() => {
                            setMergeFiles((prev) => {
                              const updated = [...prev];
                              const temp = updated[idx];
                              updated[idx] = updated[idx + 1];
                              updated[idx + 1] = temp;
                              return updated;
                            });
                          }}
                          className="p-1.5 rounded-lg text-text-muted hover:text-white disabled:opacity-30 disabled:hover:text-text-muted transition-colors"
                          title="Move down"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMergeFiles((prev) => prev.filter((_, i) => i !== idx));
                          }}
                          className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors ml-1"
                          title="Remove file"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        )}

        {/* MODES: SPLIT-EXTRACT, ROTATE, REORDER */}
        {mode !== 'merge' && (
          <div className="space-y-6">
            {!activeFile ? (
              <FileUpload
                accept="application/pdf"
                multiple={false}
                onFilesSelected={handleSingleFileLoaded}
                label={`Select or drop a PDF to ${
                  mode === 'split-extract'
                    ? 'extract & split pages'
                    : mode === 'rotate'
                    ? 'rotate pages'
                    : 'reorder pages'
                }`}
                description="Upload your document to manipulate pages with live visual representation."
              />
            ) : (
              <Card variant="elevated" padding="lg">
                {/* Active File Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 mb-6 border-b border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center text-white shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-white truncate max-w-sm sm:max-w-md">
                        {activeFile.name}
                      </h3>
                      <p className="text-xs text-text-muted mt-0.5">
                        {pages.length} pages • {formatFileSize(activeFile.size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setActiveFile(null);
                        setPages([]);
                      }}
                    >
                      Change PDF
                    </Button>

                    {/* Mode Specific Execute Button */}
                    {mode === 'split-extract' && (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        isLoading={isProcessing}
                        onClick={executeExtract}
                        rightIcon={<Download className="w-4 h-4" />}
                      >
                        Extract ({pages.filter((p) => p.selected).length}) Pages
                      </Button>
                    )}

                    {mode === 'rotate' && (
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={handleRotateAll}
                          leftIcon={<RotateCw className="w-3.5 h-3.5" />}
                        >
                          Rotate All +90°
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          isLoading={isProcessing}
                          onClick={executeSaveRotated}
                          rightIcon={<Download className="w-4 h-4" />}
                        >
                          Save Rotated PDF
                        </Button>
                      </div>
                    )}

                    {mode === 'reorder' && (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        isLoading={isProcessing}
                        onClick={executeSaveReordered}
                        rightIcon={<Download className="w-4 h-4" />}
                      >
                        Save Reordered PDF
                      </Button>
                    )}
                  </div>
                </div>

                {/* Range input helper for split-extract */}
                {mode === 'split-extract' && (
                  <div className="mb-6 p-4 rounded-xl bg-surface border border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="flex-1">
                      <label className="text-xs font-medium text-text-secondary block mb-1">
                        Select by Page Range (e.g., <code>1, 3-5, 8</code>):
                      </label>
                      <input
                        type="text"
                        value={pageRangeInput}
                        onChange={(e) => handleApplyRangeInput(e.target.value)}
                        placeholder="e.g. 1-3, 5"
                        className="w-full bg-surface-elevated text-sm text-white px-3 py-1.5 rounded-lg border border-border outline-none focus:border-white/40"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-2 sm:pt-4">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setPages((prev) => prev.map((p) => ({ ...p, selected: true })))
                        }
                      >
                        Select All
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setPages((prev) => prev.map((p) => ({ ...p, selected: false })))
                        }
                      >
                        Deselect All
                      </Button>
                    </div>
                  </div>
                )}

                {/* Interactive Pages Visual Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {pages.map((p, idx) => (
                    <div
                      key={idx}
                      onClick={() => mode === 'split-extract' && togglePageSelection(idx)}
                      className={`relative flex flex-col items-center justify-between p-3 rounded-xl border transition-all duration-200 select-none ${
                        mode === 'split-extract' ? 'cursor-pointer' : ''
                      } ${
                        p.selected
                          ? 'border-white bg-white/[0.08] shadow-luxury'
                          : 'border-border bg-surface hover:border-border-hover'
                      }`}
                    >
                      {/* Top Header inside page card */}
                      <div className="w-full flex items-center justify-between text-[11px] font-mono text-text-muted mb-2">
                        <span>Page {p.pageNumber}</span>
                        {p.rotation !== 0 && (
                          <span className="text-white text-[10px] bg-white/[0.1] px-1 rounded">
                            {p.rotation}°
                          </span>
                        )}
                      </div>

                      {/* Visual Page Representation */}
                      <div
                        className="w-full aspect-[3/4] rounded-lg bg-surface-elevated border border-white/[0.08] flex items-center justify-center relative overflow-hidden transition-transform duration-300 my-2"
                        style={{
                          transform: `rotate(${p.rotation}deg)`,
                        }}
                      >
                        <FileText className="w-8 h-8 text-neutral-500" />
                        <span className="absolute bottom-2 text-xs font-mono text-text-muted">
                          P.{p.pageNumber}
                        </span>
                      </div>

                      {/* Bottom Controls / Status */}
                      <div className="w-full mt-2 pt-2 border-t border-white/[0.06] flex items-center justify-center">
                        {mode === 'split-extract' && (
                          <span
                            className={`text-[11px] font-medium ${
                              p.selected ? 'text-white' : 'text-text-muted'
                            }`}
                          >
                            {p.selected ? 'Selected ✓' : 'Click to select'}
                          </span>
                        )}

                        {mode === 'rotate' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRotatePage(idx);
                            }}
                            className="flex items-center gap-1 text-[11px] text-text-secondary hover:text-white px-2 py-1 rounded bg-white/[0.05] hover:bg-white/[0.1] transition-colors"
                          >
                            <RotateCw className="w-3 h-3" />
                            <span>Rotate +90°</span>
                          </button>
                        )}

                        {mode === 'reorder' && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => movePage(idx, 'up')}
                              className="p-1 text-text-muted hover:text-white disabled:opacity-20"
                              title="Move left/up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-[11px] font-mono text-text-muted">
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              disabled={idx === pages.length - 1}
                              onClick={() => movePage(idx, 'down')}
                              className="p-1 text-text-muted hover:text-white disabled:opacity-20"
                              title="Move right/down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        )}

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <Card variant="elevated" padding="lg" className="max-w-sm w-full text-center">
              <RefreshCw className="w-8 h-8 text-white animate-spin mx-auto mb-3" />
              <h3 className="text-base font-bold text-white">Processing Document</h3>
              <p className="text-xs text-text-secondary mt-1">{progressMsg || 'Please wait...'}</p>
            </Card>
          </div>
        )}

        {/* Privacy Note */}
        <div className="mt-12 p-5 rounded-2xl bg-surface border border-border flex items-start sm:items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-xs text-text-secondary leading-relaxed">
            <strong>Client-Side Guarantee:</strong> All PDF manipulations execute strictly inside your device’s JavaScript runtime using WebAssembly and TypedArrays. Your confidential files are never uploaded to remote servers.
          </p>
        </div>
      </div>
    </>
  );
};
