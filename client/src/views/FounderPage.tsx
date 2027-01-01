'use client';

import React from 'react';
import Link from 'next/link';
import {
  Building2,
  ExternalLink,
  Code2,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { SEOHead } from '../components/seo/SEOHead';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { Button } from '../components/common/Button';

export const FounderPage: React.FC = () => {
  const founderJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'WaizMarco',
    jobTitle: 'Founder and Creator',
    worksFor: {
      '@type': 'Organization',
      name: 'EmityGate',
      url: 'https://emitytools.com',
    },
    brand: {
      '@type': 'Brand',
      name: 'EmityTools',
      url: 'https://emitytools.com',
    },
    sameAs: [
      'https://github.com/waizmarco',
      'https://instagram.com/waizmarco',
      'https://x.com/WMonazzum',
    ],
    description:
      'WaizMarco is the founder and creator of EmityTools, an online tools and productivity SaaS platform developed under the parent brand EmityGate.',
  };

  return (
    <>
      <SEOHead
        title="WaizMarco — Founder & Creator of EmityTools | EmityGate"
        description="Public profile of WaizMarco, founder and creator of EmityTools under parent brand EmityGate. Learn about the product vision, architecture, and technology ecosystem."
        canonical="/founder"
        breadcrumbs={[{ label: 'Founder Profile', href: '/founder' }]}
        jsonLd={founderJsonLd}
      />

      <div className="max-w-4xl 2xl:max-w-5xl 3xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: 'Founder Profile' }]} />

        {/* Hero Card */}
        <div className="rounded-3xl bg-surface-elevated border border-border-hover p-6 sm:p-10 shadow-luxury mb-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 shadow-lg ring-2 ring-white/15 bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/founder.jpg"
                alt="WaizMarco — Founder & Creator of EmityTools"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs text-text-secondary mb-2">
                <span>Verified Official Profile</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                WaizMarco
              </h1>
              <p className="text-base text-text-secondary mt-1 font-medium">
                Founder &amp; Creator of <span className="text-white">EmityTools</span>
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-text-muted">
                <span className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-text-secondary" />
                  Organization: <strong className="text-text-primary">EmityGate</strong>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-text-secondary" />
                  Product Architecture &amp; SaaS Engineering
                </span>
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="mt-8 pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-3">
            <a
              href="https://instagram.com/waizmarco"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-pink-500/15 to-amber-500/15 border border-pink-400/30 hover:border-pink-400/60 hover:text-white text-xs font-medium text-pink-200 transition-colors"
            >
              <span>Instagram (@waizmarco)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://x.com/WMonazzum"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/[0.06] border border-white/15 hover:border-white/40 hover:text-white text-xs font-medium text-text-primary transition-colors"
            >
              <span>X (@WMonazzum)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://github.com/waizmarco"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-surface border border-border hover:border-border-hover hover:text-white text-xs font-medium text-text-secondary transition-colors"
            >
              <span>GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <span className="text-xs text-text-muted px-1">Official Verified Channels</span>
          </div>
        </div>

        {/* Factual Q&A Section targeting search queries */}
        <div className="space-y-10">
          {/* Who is WaizMarco? */}
          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-3">
              Who is WaizMarco?
            </h2>
            <div className="text-sm sm:text-base text-text-secondary leading-relaxed space-y-3">
              <p>
                WaizMarco is the founder, creator, and lead architect of <strong>EmityTools</strong>, an online productivity and digital utility platform developed under the umbrella of <strong>EmityGate</strong>.
              </p>
              <p>
                With a background centered around software design, user experience architecture, and full-stack development, WaizMarco established EmityTools to challenge the current landscape of slow, advertisement-heavy online utility websites by offering high-precision, client-side tools with a minimalist luxury aesthetic.
              </p>
            </div>
          </section>

          {/* Who created EmityTools and what is EmityGate? */}
          <section className="p-6 sm:p-8 rounded-2xl bg-surface border border-border">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-3">
              What is EmityGate?
            </h2>
            <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
              <strong>EmityGate</strong> is the parent organization and brand under which WaizMarco builds and incubates digital software products. EmityTools serves as the primary productivity and digital utility product in the EmityGate ecosystem. All intellectual property, design direction, and engineering standards for EmityTools stem from the EmityGate ethos.
            </p>
          </section>

          {/* Why EmityTools Was Created */}
          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-3">
              Why EmityTools was Created
            </h2>
            <p className="text-sm sm:text-base text-text-secondary leading-relaxed mb-4">
              The motivation behind EmityTools came from observing how fragmented and frustrating simple daily digital operations had become:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: 'Eliminating Forced Uploads',
                  desc: 'Most web tools upload sensitive user documents or images to unknown remote servers. EmityTools was architected to keep processing within the browser memory.',
                },
                {
                  title: 'Removing Clutter & Deception',
                  desc: 'Utility sites are notoriously packed with deceptive download buttons and spam ads. EmityTools adopts a luxury monochrome Linear-inspired workspace.',
                },
                {
                  title: 'Speed & Accessibility',
                  desc: 'Instant startup without required logins for everyday tasks, accessible across any screen size from 320px mobile to desktop.',
                },
                {
                  title: 'Comprehensive Suite',
                  desc: 'Consolidating 10 critical modules—documents, images, invoicing, text, and financial calculators—under one coherent design system.',
                },
              ].map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-surface border border-border">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Product Vision & Ecosystem */}
          <section className="p-6 sm:p-8 rounded-2xl bg-surface border border-border">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-3">
              Product Vision &amp; Ecosystem
            </h2>
            <p className="text-sm text-text-secondary leading-relaxed mb-4">
              Under WaizMarco&apos;s product stewardship, EmityTools is planned for continuous expansion across subsequent phases, moving from client-side standalone modules to enterprise-ready productivity automation, optional Pro team synchronization, and developer APIs.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
              <span className="text-xs text-text-muted">
                Explore the tools designed by WaizMarco
              </span>
              <Link href="/tools">
                <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Explore EmityTools
                </Button>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
};
