'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Crown, Sparkles, ShieldCheck, Zap, ArrowLeft, ArrowRight } from 'lucide-react';
import { TOOLS } from '@/data/toolsData';
import { ToolCard } from '@/components/common/ToolCard';
import { SEOHead } from '@/components/seo/SEOHead';

const PREMIUM_SLUGS = new Set([
  'webcam-recorder',
  'media-converter',
  'background-remover',
  'universal-cropper',
  'emityeditor',
  'airdrop',
  'noise-remover',
  'audio-visualizer',
  'stream-clip-generator',
]);

export const PremiumToolsPage: React.FC = () => {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('emity_favorites') || '[]');
    } catch {
      return [];
    }
  });

  const handleToggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem('emity_favorites', JSON.stringify(next));
      return next;
    });
  };

  const premiumTools = useMemo(
    () => TOOLS.filter((t) => t.category === 'Premium' || PREMIUM_SLUGS.has(t.slug)),
    []
  );

  return (
    <>
      <SEOHead
        title="Premium Suite — Flagship AI & P2P Tools"
        description="Explore EmityTools Premium Suite: EmityDrop P2P AirDrop, EmityClear AI Noise Remover, EmityWave Studio, and EmityClips — 100% free & client-side."
        canonical="/premium"
      />

      <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-10 max-w-7xl mx-auto flex flex-col gap-10">
        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#16161b] via-[#101014] to-[#0a0a0d] border border-amber-400/25 p-6 sm:p-10 shadow-2xl">
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col gap-4 max-w-3xl">
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-white transition-colors w-fit"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to All Standard Tools</span>
            </Link>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold w-fit">
              <Crown className="w-3.5 h-3.5" />
              <span>EmityTools Flagship Premium Suite</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Pro-Grade AI &amp; P2P Studios.{' '}
              <span className="text-amber-300">100% Free.</span>
            </h1>

            <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
              Our most advanced client-side engines — encrypted P2P AirDrop, spectral AI noise removal, 60 FPS music visualizers, and stream clip studios — all running locally in your browser with zero server uploads.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-text-secondary">
              <span className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Zero Cloud Uploads</span>
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Auto-Saved Local Sessions</span>
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-sky-400" />
                <span>No Watermarks</span>
              </span>
            </div>
          </div>
        </div>

        {/* Premium Tools Grid */}
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-400" />
              <span>Flagship Studios ({premiumTools.length})</span>
            </h2>
            <Link
              href="/tools"
              className="text-xs text-text-secondary hover:text-white flex items-center gap-1"
            >
              <span>Browse Standard Tools</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {premiumTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={favorites.includes(tool.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

