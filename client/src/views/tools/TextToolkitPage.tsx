'use client';

import React, { useState, useMemo } from 'react';
import {
  Copy,
  Check,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { useToast } from '../../components/common/Toast';

export const TextToolkitPage: React.FC = () => {
  const { success } = useToast();
  const [text, setText] = useState<string>(
    'EmityTools is an online tools and productivity SaaS platform engineered for students, professionals, creators, freelancers, and businesses. Built with precision and a luxury monochrome aesthetic by WaizMarco for EmityGate.'
  );
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Live Metrics
  const metrics = useMemo(() => {
    const raw = text;
    const trimmed = raw.trim();

    // Characters
    const charCount = raw.length;
    const charNoSpaces = raw.replace(/\s/g, '').length;

    // Words
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;

    // Sentences
    const sentences = trimmed
      ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0;

    // Paragraphs
    const paragraphs = trimmed
      ? trimmed.split(/\n+/).filter((p) => p.trim().length > 0).length
      : 0;

    // Reading & Speaking times
    const readingTimeMinutes = Math.ceil(words / 200);
    const speakingTimeMinutes = Math.ceil(words / 130);

    return {
      charCount,
      charNoSpaces,
      words,
      sentences,
      paragraphs,
      readingTime: `${readingTimeMinutes} min`,
      speakingTime: `${speakingTimeMinutes} min`,
    };
  }, [text]);

  // Casing Transformations
  const toUppercase = () => setText((prev) => prev.toUpperCase());
  const toLowercase = () => setText((prev) => prev.toLowerCase());

  const toTitleCase = () => {
    setText((prev) =>
      prev.replace(
        /\w\S*/g,
        (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase()
      )
    );
  };

  const toSentenceCase = () => {
    setText((prev) =>
      prev.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase())
    );
  };

  const toCamelCase = () => {
    setText((prev) =>
      prev
        .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) =>
          index === 0 ? word.toLowerCase() : word.toUpperCase()
        )
        .replace(/\s+/g, '')
    );
  };

  const toSnakeCase = () => {
    setText((prev) =>
      prev
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '_')
        .replace(/[^\w_]/g, '')
    );
  };

  const toKebabCase = () => {
    setText((prev) =>
      prev
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]/g, '')
    );
  };

  // Cleanups
  const removeExtraSpaces = () => {
    setText((prev) => prev.replace(/[ \t]+/g, ' ').trim());
    success('Normalized extra spaces!');
  };

  const removeDuplicateLines = () => {
    const lines = text.split('\n');
    const seen = new Set<string>();
    const uniqueLines: string[] = [];

    lines.forEach((line) => {
      if (!seen.has(line)) {
        seen.add(line);
        uniqueLines.push(line);
      }
    });

    setText(uniqueLines.join('\n'));
    success('Removed duplicate lines!');
  };

  const removeBlankLines = () => {
    const lines = text.split('\n').filter((l) => l.trim().length > 0);
    setText(lines.join('\n'));
    success('Removed blank lines!');
  };

  const trimAllLines = () => {
    const lines = text.split('\n').map((l) => l.trim());
    setText(lines.join('\n'));
    success('Trimmed line whitespace!');
  };

  const stripHtml = () => {
    const cleaned = text.replace(/<[^>]*>?/gm, '');
    setText(cleaned);
    success('Stripped HTML tags!');
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setIsCopied(true);
    success('Text copied to clipboard!');
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <>
      <SEOHead
        title="Text Toolkit — Word Counter, Case Converter & Whitespace Cleaner"
        description="Analyze word count, character count, sentence structure, convert cases (UPPERCASE, lowercase, Title Case), remove duplicate lines, and clean text."
        canonical="/tools/text-toolkit"
        breadcrumbs={[
          { label: 'Explore Tools', href: '/tools' },
          { label: 'Text Toolkit' },
        ]}
      />

      <div className="max-w-6xl 2xl:max-w-7xl 3xl:max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: 'Explore Tools', href: '/tools' },
            { label: 'Text Toolkit' },
          ]}
        />

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted bg-surface px-2.5 py-1 rounded-md border border-border">
              Text Utilities
            </span>
            <Badge variant="subtle">Live Metric Analysis</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Text Toolkit
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-1.5 max-w-2xl leading-relaxed">
            Real-time character analysis, string transformations, duplicate line cleaner, and whitespace normalizer.
          </p>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          <Card variant="default" padding="sm" className="text-center">
            <span className="text-[11px] font-mono uppercase text-text-muted block">Words</span>
            <strong className="text-xl sm:text-2xl font-bold font-mono text-white block mt-1">
              {metrics.words}
            </strong>
          </Card>

          <Card variant="default" padding="sm" className="text-center">
            <span className="text-[11px] font-mono uppercase text-text-muted block">Characters</span>
            <strong className="text-xl sm:text-2xl font-bold font-mono text-white block mt-1">
              {metrics.charCount}
            </strong>
          </Card>

          <Card variant="default" padding="sm" className="text-center">
            <span className="text-[11px] font-mono uppercase text-text-muted block">No Spaces</span>
            <strong className="text-xl sm:text-2xl font-bold font-mono text-text-secondary block mt-1">
              {metrics.charNoSpaces}
            </strong>
          </Card>

          <Card variant="default" padding="sm" className="text-center">
            <span className="text-[11px] font-mono uppercase text-text-muted block">Sentences</span>
            <strong className="text-xl sm:text-2xl font-bold font-mono text-white block mt-1">
              {metrics.sentences}
            </strong>
          </Card>

          <Card variant="default" padding="sm" className="text-center">
            <span className="text-[11px] font-mono uppercase text-text-muted block">Paragraphs</span>
            <strong className="text-xl sm:text-2xl font-bold font-mono text-white block mt-1">
              {metrics.paragraphs}
            </strong>
          </Card>

          <Card variant="default" padding="sm" className="text-center">
            <span className="text-[11px] font-mono uppercase text-text-muted block">Read Time</span>
            <strong className="text-base sm:text-lg font-bold font-mono text-emerald-400 block mt-2">
              {metrics.readingTime}
            </strong>
          </Card>
        </div>

        {/* Workspace: Left Actions & Textarea */}
        <div className="space-y-4">
          {/* Action Toolbar */}
          <Card variant="elevated" padding="md">
            <div className="space-y-3">
              {/* Casing transformations */}
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-text-muted block mb-2">
                  Case Transformations
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'UPPERCASE', action: toUppercase },
                    { label: 'lowercase', action: toLowercase },
                    { label: 'Title Case', action: toTitleCase },
                    { label: 'Sentence case', action: toSentenceCase },
                    { label: 'camelCase', action: toCamelCase },
                    { label: 'snake_case', action: toSnakeCase },
                    { label: 'kebab-case', action: toKebabCase },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={btn.action}
                      className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-elevated text-xs font-mono text-text-secondary hover:text-white border border-border hover:border-border-hover transition-colors"
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cleaning operations */}
              <div className="pt-3 border-t border-border">
                <span className="text-xs font-mono uppercase tracking-wider text-text-muted block mb-2">
                  Text Cleaning &amp; Formatting
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={removeExtraSpaces}
                    className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-elevated text-xs font-medium text-text-secondary hover:text-white border border-border transition-colors"
                  >
                    Remove Extra Spaces
                  </button>
                  <button
                    type="button"
                    onClick={removeDuplicateLines}
                    className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-elevated text-xs font-medium text-text-secondary hover:text-white border border-border transition-colors"
                  >
                    Remove Duplicate Lines
                  </button>
                  <button
                    type="button"
                    onClick={removeBlankLines}
                    className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-elevated text-xs font-medium text-text-secondary hover:text-white border border-border transition-colors"
                  >
                    Remove Blank Lines
                  </button>
                  <button
                    type="button"
                    onClick={trimAllLines}
                    className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-elevated text-xs font-medium text-text-secondary hover:text-white border border-border transition-colors"
                  >
                    Trim Line Edges
                  </button>
                  <button
                    type="button"
                    onClick={stripHtml}
                    className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-elevated text-xs font-medium text-text-secondary hover:text-white border border-border transition-colors"
                  >
                    Strip HTML Tags
                  </button>
                </div>
              </div>
            </div>
          </Card>

          {/* Text Area Card */}
          <Card variant="default" padding="none" className="overflow-hidden">
            <div className="p-3 bg-surface-elevated/70 border-b border-border flex items-center justify-between text-xs">
              <span className="text-text-muted font-mono">Editor Buffer</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setText('')}
                  className="text-text-muted hover:text-red-400 p-1 rounded transition-colors"
                  title="Clear text"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleCopy}
                  leftIcon={isCopied ? <Check className="w-3.5 h-3.5 text-black" /> : <Copy className="w-3.5 h-3.5" />}
                >
                  {isCopied ? 'Copied' : 'Copy Text'}
                </Button>
              </div>
            </div>

            <textarea
              rows={12}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type your text here..."
              className="w-full bg-surface text-sm sm:text-base text-white p-4 font-mono outline-none resize-y leading-relaxed border-none"
            />
          </Card>
        </div>

        {/* Privacy Note */}
        <div className="mt-8 p-4 rounded-xl bg-surface border border-border flex items-center gap-3 text-xs text-text-secondary">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>All text transformations and statistics are processed strictly in client memory.</span>
        </div>
      </div>
    </>
  );
};
