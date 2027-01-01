'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Search,
  ArrowRight,
  Shield,
  Zap,
  Smartphone,
  Sparkles,
  Layers,
  ArrowUpRight,
  ChevronDown,
  Cpu,
  Crown,
} from 'lucide-react';
import { TOOLS, CATEGORIES } from '../data/toolsData';
import { FAQ_DATA } from '../data/faqData';
import { ToolCard } from '../components/common/ToolCard';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { SEOHead } from '../components/seo/SEOHead';

export const HomePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('emity_favorites') || '[]');
    } catch {
      return [];
    }
  });

  const router = useRouter();

  const handleToggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem('emity_favorites', JSON.stringify(next));
      return next;
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/tools?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const premiumTools = useMemo(
    () =>
      TOOLS.filter((t) =>
        ['webcam-recorder', 'media-converter', 'background-remover', 'airdrop'].includes(t.slug)
      ),
    []
  );

  const popularTools = useMemo(
    () =>
      TOOLS.filter(
        (t) =>
          ![
            'emityeditor',
            'airdrop',
            'noise-remover',
            'audio-visualizer',
            'stream-clip-generator',
          ].includes(t.slug) &&
          (t.isPopular || t.badge === 'Proprietary' || t.badge === 'New')
      ).slice(0, 6),
    []
  );
  const previewFaqs = useMemo(() => FAQ_DATA.slice(0, 5), []);

  return (
    <>
      <SEOHead
        title="Everything You Need. Nothing You Don't."
        description="EmityTools provides practical, privacy-conscious digital tools designed to simplify everyday tasks, save time and help you work smarter. An EmityGate product."
      />

      <div className="relative overflow-hidden">
        {/* Subtle Luxury Background Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl 2xl:max-w-[1536px] h-[500px] bg-gradient-to-b from-white/[0.04] via-transparent to-transparent pointer-events-none blur-3xl -z-10" />

        {/* SECTION 2: HERO */}
        <section className="pt-16 sm:pt-24 2xl:pt-32 pb-16 sm:pb-20 2xl:pb-28 px-4 sm:px-6 lg:px-8 2xl:px-12 max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1720px] mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            {/* Pill tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-xs 2xl:text-sm text-text-secondary mb-6 backdrop-blur-md shadow-sm flex-wrap justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>EmityTools Suite</span>
              <span className="text-text-muted">•</span>
              <span className="text-white font-medium">{TOOLS.length} Local Tools</span>
              <span className="text-text-muted">•</span>
              <span className="text-rose-300 font-mono">EmityCam Studio</span>
              <span className="text-text-muted">•</span>
              <span className="text-sky-400 font-mono">EmityDrop P2P</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl 2xl:text-8xl font-extrabold tracking-tight text-white max-w-4xl 2xl:max-w-6xl leading-[1.08]">
              Everything You Need.{' '}
              <span className="text-text-muted block sm:inline">Nothing You Don&apos;t.</span>
            </h1>

            {/* Supporting Text */}
            <p className="mt-6 text-base sm:text-xl 2xl:text-2xl text-text-secondary max-w-2xl 2xl:max-w-3xl leading-relaxed">
              Discover powerful online tools designed to simplify everyday tasks, save time and
              help you work smarter.
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
              <Link href="/tools" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="primary"
                  className="w-full sm:w-auto px-8"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Explore All Tools
                </Button>
              </Link>
              <Link href="/premium" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto px-8 border-amber-400/30 text-amber-300 hover:bg-amber-500/10"
                  leftIcon={<Crown className="w-4 h-4 text-amber-400" />}
                >
                  Premium Suite
                </Button>
              </Link>
            </div>

            {/* Prominent Functional Tool Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-10 w-full max-w-2xl 2xl:max-w-3xl relative group"
            >
              <div className="relative flex items-center rounded-2xl bg-surface/90 border border-border group-hover:border-border-hover focus-within:border-white/50 focus-within:ring-2 focus-within:ring-white/20 shadow-luxury transition-all duration-300 backdrop-blur-md p-1.5 sm:p-2">
                <div className="pl-3.5 pr-2 text-text-muted flex items-center">
                  <Search className="w-5 h-5 group-focus-within:text-white transition-colors" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tools (e.g., WaizCipher, PDF Toolkit, QR Scanner, Invoice)..."
                  className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-text-muted outline-none px-2 py-2"
                />
                <Button
                  type="submit"
                  size="md"
                  variant="secondary"
                  className="hidden sm:inline-flex shrink-0 text-xs px-5"
                >
                  Search
                </Button>
              </div>

              {/* Quick tags below search */}
              <div className="mt-3 flex items-center justify-center flex-wrap gap-2 text-xs text-text-muted">
                <span>Quick search:</span>
                {['EmityDrop P2P', 'EmityClear AI', 'EmityWave Studio', 'PDF Toolkit', 'Invoice Generator'].map(
                  (tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => router.push(`/tools?q=${encodeURIComponent(tag)}`)}
                      className="px-2.5 py-1 rounded-md bg-white/[0.04] hover:bg-white/[0.08] hover:text-white text-text-secondary border border-white/[0.06] transition-colors"
                    >
                      {tag}
                    </button>
                  )
                )}
              </div>
            </form>
          </motion.div>
        </section>

        {/* SECTION 2.5: PREMIUM FLAGSHIP SUITE (SEPARATE FROM STANDARD TOOLS) */}
        <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 2xl:px-12 max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1720px] mx-auto border-t border-border/60">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-amber-300 mb-2">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                <span>Flagship AI &amp; P2P Studios</span>
              </div>
              <h2 className="text-2xl sm:text-3xl 2xl:text-4xl font-bold tracking-tight text-white">
                Premium Tools Suite
              </h2>
              <p className="text-sm text-text-secondary mt-1 max-w-xl">
                Next-generation client-side studios — AirDrop P2P, AI Noise Removal, and Music Video engines — unlocked free with your account.
              </p>
            </div>
            <Link href="/premium">
              <Button variant="outline" size="sm" className="border-amber-400/30 text-amber-300 hover:bg-amber-500/10" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Open Premium Page
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {premiumTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={favorites.includes(tool.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        </section>

        {/* SECTION 3: STANDARD POPULAR TOOLS */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 2xl:px-12 max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1720px] mx-auto border-t border-border/60">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-text-muted mb-2">
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span>Everyday Utilities</span>
              </div>
              <h2 className="text-2xl sm:text-3xl 2xl:text-4xl font-bold tracking-tight text-white">
                Essential Tools
              </h2>
              <p className="text-sm text-text-secondary mt-1 max-w-lg">
                Engineered for speed, privacy, and frictionless everyday productivity.
              </p>
            </div>
            <Link href="/tools">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                View all {TOOLS.length} tools
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5 sm:gap-6">
            {popularTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={favorites.includes(tool.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        </section>

        {/* SECTION 4: EXPLORE BY CATEGORY */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 2xl:px-12 max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1720px] mx-auto border-t border-border/60 bg-gradient-to-b from-transparent via-white/[0.01] to-transparent">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
              Structured Workspaces
            </span>
            <h2 className="text-2xl sm:text-3xl 2xl:text-4xl font-bold tracking-tight text-white mt-1">
              Explore by Category
            </h2>
            <p className="text-sm text-text-secondary mt-2">
              Organized into dedicated operational domains to keep your workflow streamlined.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">
            {CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/tools?category=${encodeURIComponent(category.name)}`}
                className="group"
              >
                <Card
                  variant="interactive"
                  padding="md"
                  className="h-full flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono text-text-muted uppercase">Category</span>
                      <ArrowUpRight className="w-4 h-4 text-text-muted group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                    <h3 className="text-base font-semibold text-text-primary group-hover:text-white transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-xs text-text-secondary leading-relaxed mt-1.5">
                      {category.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/[0.06] text-[11px] text-text-muted flex items-center justify-between">
                    <span>
                      {TOOLS.filter((t) => t.category === category.name).length} tools available
                    </span>
                    <span className="text-white font-medium group-hover:underline">Browse →</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* SECTION 5: WHY EMITYTOOLS? */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 2xl:px-12 max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1720px] mx-auto border-t border-border/60">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
              Engineered Differently
            </span>
            <h2 className="text-2xl sm:text-3xl 2xl:text-4xl font-bold tracking-tight text-white mt-1">
              Why EmityTools?
            </h2>
            <p className="text-sm text-text-secondary mt-2">
              Built on honest engineering principles. No bloated upsells, no fake claims, and no unnecessary server uploads.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Zap,
                title: 'Simple Workflows',
                desc: 'Clean interfaces built for instant completion. Zero mandatory onboarding or multi-step account hurdles.',
              },
              {
                icon: Cpu,
                title: 'Fast Local Processing',
                desc: 'Client-side processing executes in your browser memory for immediate, latency-free results.',
              },
              {
                icon: Shield,
                title: 'Privacy-Conscious Architecture',
                desc: 'Your documents, images, and financial values remain inside your browser sandbox and are not stored remotely.',
              },
              {
                icon: Smartphone,
                title: 'Cross-Device Compatibility',
                desc: 'Designed with precision from small 320px smartphones to ultrawide desktop monitors.',
              },
              {
                icon: Layers,
                title: 'Practical Functionality',
                desc: 'Every tool addresses real everyday problems for students, creators, freelancers, and businesses.',
              },
              {
                icon: Sparkles,
                title: 'Continuously Growing Suite',
                desc: 'A permanent commitment to expanding our utility suite under the EmityGate brand standard.',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-surface border border-border hover:border-border-hover transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white mb-4">
                  <feature.icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-white tracking-tight mb-2">
                  {feature.title}
                </h3>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 6: HOW IT WORKS */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 2xl:px-12 max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1720px] mx-auto border-t border-border/60 bg-surface/30 rounded-3xl my-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
              Zero Friction
            </span>
            <h2 className="text-2xl sm:text-3xl 2xl:text-4xl font-bold tracking-tight text-white mt-1">
              How It Works
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Three clear steps to solve your task without friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {[
              {
                step: '01',
                title: 'Choose a tool',
                desc: 'Browse our organized categories or launch instantly using the search bar or command palette.',
              },
              {
                step: '02',
                title: 'Complete your task',
                desc: 'Input numbers, upload files, or configure adjustments with instant live feedback.',
              },
              {
                step: '03',
                title: 'Download or use result',
                desc: 'Export your high-resolution files, copy formatted text, or download generated PDFs immediately.',
              },
            ].map((s, idx) => (
              <div
                key={idx}
                className="relative p-6 rounded-xl bg-surface border border-border flex flex-col justify-between"
              >
                <div>
                  <span className="text-3xl font-extrabold font-mono text-white/20 block mb-3">
                    {s.step}
                  </span>
                  <h3 className="text-base font-semibold text-white mb-2">{s.title}</h3>
                  <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 7: BRAND PHILOSOPHY */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center">
          <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
            Our Purpose
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mt-2 mb-6">
            &ldquo;Powerful tools. Simpler workflows.&rdquo;
          </h2>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed mb-6">
            EmityTools was created with a clear standard: digital tools should be clean, focused,
            and respect the user&apos;s time. We reject convoluted funnels, intrusive advertising,
            and misleading subscription traps. By combining luxury monochrome design with
            client-side performance, we give you dependable tools that simply do what they promise.
          </p>
          <div className="inline-flex items-center gap-2 text-xs text-text-muted font-mono">
            <span>Parent Brand:</span>
            <span className="text-white font-semibold">EmityGate</span>
          </div>
        </section>

        {/* SECTION 8: FOUNDER SECTION */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 2xl:px-12 max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1720px] mx-auto border-t border-border/60">
          <div className="rounded-3xl bg-surface-elevated/70 border border-border-hover p-8 sm:p-12 lg:p-14 2xl:p-16 relative overflow-hidden shadow-luxury">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
              <div className="lg:col-span-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs text-text-secondary mb-4">
                  <span>Founder Attribution</span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl 2xl:text-5xl font-bold tracking-tight text-white">
                  Built with purpose by WaizMarco.
                </h2>
                <p className="text-sm sm:text-base 2xl:text-lg text-text-secondary mt-4 leading-relaxed max-w-2xl 2xl:max-w-3xl">
                  EmityTools is an independent digital product created under the EmityGate brand, with
                  a focus on building practical tools that make everyday digital tasks simpler.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link href="/founder">
                    <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                      Meet the Founder
                    </Button>
                  </Link>
                  <Link href="/about">
                    <Button variant="outline" size="md">
                      Read About EmityGate
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Founder Profile Card Preview */}
              <div className="p-6 2xl:p-8 rounded-2xl bg-surface border border-border flex flex-col justify-between shadow-lg">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 2xl:w-20 2xl:h-20 rounded-2xl overflow-hidden ring-2 ring-white/15 shrink-0 bg-black shadow-md">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/founder.jpg"
                      alt="WaizMarco — Founder & Creator"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <h3 className="text-base 2xl:text-lg font-bold text-white">WaizMarco</h3>
                    <p className="text-xs 2xl:text-sm text-text-secondary">Founder &amp; Creator</p>
                    <p className="text-[11px] 2xl:text-xs text-text-muted font-mono mt-0.5">EmityGate Brand</p>
                  </div>
                </div>
                <p className="text-xs 2xl:text-sm text-text-secondary leading-relaxed border-t border-white/[0.06] pt-3">
                  Architecting digital products with minimal luxury aesthetics and client-side computational integrity.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 9: FAQ PREVIEW */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 2xl:px-12 max-w-4xl 2xl:max-w-5xl mx-auto border-t border-border/60">
          <div className="text-center mb-12">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
              Clear Answers
            </span>
            <h2 className="text-2xl sm:text-3xl 2xl:text-4xl font-bold tracking-tight text-white mt-1">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Honest explanations regarding our platform, privacy model, and usage.
            </p>
          </div>

          <div className="space-y-3">
            {previewFaqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-xl bg-surface border border-border overflow-hidden transition-colors hover:border-border-hover"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 focus:outline-none"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm 2xl:text-base font-semibold text-text-primary tracking-tight">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-text-muted transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm 2xl:text-base text-text-secondary leading-relaxed border-t border-white/[0.04]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="text-center mt-8">
            <Link href="/faq">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Browse all FAQs
              </Button>
            </Link>
          </div>
        </section>

        {/* SECTION 10: FINAL CTA */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 2xl:px-12 max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1720px] mx-auto border-t border-border/60">
          <div className="rounded-3xl bg-gradient-to-b from-surface-elevated to-surface border border-border-hover p-8 sm:p-16 2xl:p-20 text-center relative overflow-hidden shadow-luxury">
            <h2 className="text-3xl sm:text-5xl 2xl:text-6xl font-extrabold text-white tracking-tight">
              Make everyday work simpler.
            </h2>
            <p className="text-sm sm:text-base 2xl:text-lg text-text-secondary max-w-xl 2xl:max-w-2xl mx-auto mt-4 leading-relaxed">
              Experience fast, private, monochrome productivity tools built without clutter.
            </p>
            <div className="mt-8 flex justify-center">
              <Link href="/tools">
                <Button size="lg" variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Explore Tools
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};
