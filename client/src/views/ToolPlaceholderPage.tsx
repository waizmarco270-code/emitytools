'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import { TOOLS } from '../data/toolsData';
import { SEOHead } from '../components/seo/SEOHead';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const ToolPlaceholderPage: React.FC = () => {
  const params = useParams();
  const slug = params?.slug as string;
  const tool = TOOLS.find((t) => t.slug === slug);

  if (!tool) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-white mb-2">Tool Not Found</h1>
        <p className="text-text-secondary text-sm mb-6">
          The requested tool does not exist or has been relocated.
        </p>
        <Link href="/tools">
          <Button variant="primary" size="md">
            Explore All Tools
          </Button>
        </Link>
      </div>
    );
  }

  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    operatingSystem: 'Any modern web browser',
    applicationCategory: tool.category,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description: tool.description,
    author: {
      '@type': 'Person',
      name: 'WaizMarco',
    },
    publisher: {
      '@type': 'Organization',
      name: 'EmityGate',
    },
  };

  return (
    <>
      <SEOHead
        title={tool.name}
        description={tool.description}
        canonical={`/tools/${tool.slug}`}
        breadcrumbs={[
          { label: 'Explore Tools', href: '/tools' },
          { label: tool.name, href: `/tools/${tool.slug}` },
        ]}
        jsonLd={softwareSchema}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: 'Explore Tools', href: '/tools' },
            { label: tool.name },
          ]}
        />

        {/* Tool Header */}
        <div className="mb-8 pb-6 border-b border-border">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted bg-surface px-2.5 py-1 rounded-md border border-border">
              {tool.category}
            </span>
            {tool.badge && <Badge variant="subtle">{tool.badge}</Badge>}
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            {tool.name}
          </h1>
          <p className="text-base sm:text-lg text-text-secondary mt-3 leading-relaxed">
            {tool.longDescription}
          </p>
        </div>

        {/* Phase 1 Staging Notice & Tool Architecture Staging */}
        <div className="mb-10 p-6 rounded-2xl bg-surface-elevated border border-border-hover shadow-luxury">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center text-white shrink-0">
                <Clock className="w-5 h-5 text-neutral-300" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Tool Module Architecture Staged
                </h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  Phase 1 Foundation complete. Tool interactive logic builds in upcoming phase.
                </p>
              </div>
            </div>
            <Link href="/tools">
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
                Browse All Tools
              </Button>
            </Link>
          </div>
        </div>

        {/* Core Capabilities Checklist */}
        <div className="mb-10">
          <h2 className="text-lg font-bold text-white mb-4">Core Capabilities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tool.features.map((feature, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-surface border border-border flex items-start gap-3"
              >
                <CheckCircle2 className="w-4 h-4 text-white mt-0.5 shrink-0" />
                <span className="text-xs sm:text-sm text-text-secondary leading-snug">
                  {feature}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy & Sandboxing Guarantee */}
        <div className="p-6 rounded-2xl bg-surface border border-border">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Privacy Guarantee</h3>
          </div>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
            {tool.privacyNote}
          </p>
        </div>

        {/* Navigation back */}
        <div className="mt-10 pt-6 border-t border-border flex items-center justify-between">
          <Link href="/tools">
            <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Explore
            </Button>
          </Link>
          <span className="text-xs text-text-muted">
            Created by WaizMarco • EmityGate
          </span>
        </div>
      </div>
    </>
  );
};
