'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Cpu, Target, Compass, Sparkles, ArrowRight } from 'lucide-react';
import { SEOHead } from '../components/seo/SEOHead';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';

export const AboutPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="About Us — Mission, Vision & Philosophy"
        description="Learn about EmityTools, our parent brand EmityGate, our product philosophy, and our founder WaizMarco. Built for practical, privacy-conscious digital productivity."
        canonical="/about"
        breadcrumbs={[{ label: 'About Us', href: '/about' }]}
      />

      <div className="max-w-4xl 2xl:max-w-5xl 3xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: 'About Us' }]} />

        {/* Header */}
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs text-text-secondary mb-4">
            <span>An EmityGate Product</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            About EmityTools
          </h1>
          <p className="text-base sm:text-lg text-text-secondary mt-3 leading-relaxed">
            Building reliable, minimal, and privacy-conscious software designed to solve everyday digital tasks with zero friction.
          </p>
        </div>

        {/* Section 1: What is EmityTools? */}
        <section className="mb-14">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-4 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-white" />
            <span>What is EmityTools?</span>
          </h2>
          <div className="prose prose-invert max-w-none text-text-secondary text-sm sm:text-base leading-relaxed space-y-4">
            <p>
              EmityTools is an online tools and productivity SaaS platform engineered for students, professionals, creators, freelancers, and businesses. We provide targeted web utilities that accomplish daily digital operations—such as PDF page management, image compression and conversion, QR code generation, tax computations, and commercial invoice generation.
            </p>
            <p>
              Unlike conventional tool aggregators cluttered with disruptive advertisements, forced signups, and confusing interfaces, EmityTools adheres to a luxury monochrome aesthetic inspired by Linear and modern SaaS precision.
            </p>
          </div>
        </section>

        {/* Section 2: Mission & Vision */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          <Card variant="elevated" padding="lg">
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white mb-4">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Our Mission</h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              To deliver practical, high-utility digital tools that simplify everyday workflows, eliminate redundant complexity, and protect user data privacy through client-side computing.
            </p>
          </Card>

          <Card variant="elevated" padding="lg">
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white mb-4">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Our Vision</h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              To establish EmityTools as an indispensable productivity suite where individuals and enterprises execute technical tasks with speed, precision, and confidence.
            </p>
          </Card>
        </section>

        {/* Section 3: Product Philosophy */}
        <section className="mb-14">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-6">
            Product Philosophy
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                title: 'Privacy-First Architecture',
                desc: 'We prioritize browser-side execution using modern web sandboxes. Your documents, photos, and calculations remain on your device.',
                icon: ShieldCheck,
              },
              {
                title: 'Zero Latency & Zero Bloat',
                desc: 'Fast, lightweight interactions without multi-step wizards or unnecessary server round-trips.',
                icon: Cpu,
              },
              {
                title: 'Minimal Luxury Design',
                desc: 'A refined monochrome palette with high contrast, precise typography, and subtle micro-interactions that elevate focus.',
                icon: Sparkles,
              },
              {
                title: 'Transparent & Honest Utility',
                desc: 'We never promise unattainable compression percentages or market fake premium features. What you see is what executes.',
                icon: Target,
              },
            ].map((p, i) => (
              <div key={i} className="p-5 rounded-xl bg-surface border border-border">
                <p.icon className="w-5 h-5 text-white mb-3" />
                <h4 className="text-sm font-semibold text-white mb-1.5">{p.title}</h4>
                <p className="text-xs text-text-secondary leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: EmityGate Relationship */}
        <section className="mb-14 p-6 sm:p-8 rounded-2xl bg-surface border border-border">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-text-muted">Parent Ecosystem</span>
              <h3 className="text-xl font-bold text-white mt-0.5">The EmityGate Brand</h3>
            </div>
            <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs text-text-secondary font-mono">
              EmityGate Ecosystem
            </span>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">
            EmityTools is developed and operated as a flagship digital product under the <strong>EmityGate</strong> brand. EmityGate represents our broader parent initiative to design and engineer focused digital products, web systems, and computational utilities that elevate how people interact with technology.
          </p>
        </section>

        {/* Section 5: Founder Introduction */}
        <section className="p-6 sm:p-8 rounded-2xl bg-surface-elevated border border-border-hover shadow-luxury">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-white text-black font-extrabold text-2xl flex items-center justify-center shrink-0">
              WM
            </div>
            <div className="flex-1">
              <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
                Founder &amp; Creator
              </span>
              <h3 className="text-xl font-bold text-white mt-0.5">WaizMarco</h3>
              <p className="text-xs text-text-secondary mt-1">
                Founder of EmityTools and architect behind the EmityGate product ecosystem.
              </p>
            </div>
            <Link href="/founder">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                View Founder Profile
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </>
  );
};
