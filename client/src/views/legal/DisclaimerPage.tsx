'use client';

import React from 'react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';

export const DisclaimerPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Disclaimer"
        description="EmityTools Disclaimer regarding calculation accuracy, commercial invoices, and tax estimations."
        canonical="/disclaimer"
        breadcrumbs={[{ label: 'Disclaimer', href: '/disclaimer' }]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: 'Disclaimer' }]} />

        <div className="mb-10">
          <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
            Legal &amp; Trust
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-1">
            Disclaimer
          </h1>
          <p className="text-xs text-text-muted mt-2">
            Last Updated: November 2026 • EmityGate Brand Standard
          </p>
        </div>

        <div className="prose prose-invert max-w-none text-text-secondary text-sm leading-relaxed space-y-6">
          <section className="p-6 rounded-2xl bg-surface border border-border">
            <h2 className="text-base font-bold text-white mb-2">General Information Notice</h2>
            <p>
              The digital utilities, calculators, and generators provided on <strong>EmityTools</strong> (an <strong>EmityGate</strong> product, created by <strong>WaizMarco</strong>) are intended solely for general informational, organizational, and productivity purposes.
            </p>
          </section>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">1. No Financial, Tax, or Legal Advice</h3>
            <p>
              The financial and tax calculators (including the GST Calculator, EMI Calculator, Percentage Calculator, and Invoice Generator) perform mathematical computations based on user-supplied numbers and standard arithmetic formulas.
            </p>
            <p className="mt-2">
              These outputs do <strong>not</strong> constitute certified financial advice, formal tax accounting, or legal counsel. Statutory tax rules, local GST regulations, and bank lending terms vary by jurisdiction and change periodically. Always verify results with a certified tax consultant, chartered accountant, or legal professional before filing taxes or signing loan agreements.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">2. Accuracy and Verification of Outputs</h3>
            <p>
              While we test our computational algorithms rigorously to ensure maximum mathematical precision, EmityTools makes no warranties, express or implied, regarding the total error-free operation or exact suitability of calculations for specific statutory filings.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">3. User Responsibility for Data Backups</h3>
            <p>
              Because EmityTools processes files locally in your browser memory without retaining remote copies, users are solely responsible for keeping independent backups of original documents, images, and invoice data. EmityTools cannot restore documents that were not saved locally.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

