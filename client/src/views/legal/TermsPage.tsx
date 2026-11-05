'use client';

import React from 'react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';

export const TermsPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Terms of Service"
        description="EmityTools Terms of Service. Understand terms of access, acceptable use, and intellectual property."
        canonical="/terms"
        breadcrumbs={[{ label: 'Terms of Service', href: '/terms' }]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: 'Terms of Service' }]} />

        <div className="mb-10">
          <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
            Legal &amp; Trust
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-1">
            Terms of Service
          </h1>
          <p className="text-xs text-text-muted mt-2">
            Last Updated: November 2026 • EmityGate Brand Standard
          </p>
        </div>

        <div className="prose prose-invert max-w-none text-text-secondary text-sm leading-relaxed space-y-6">
          <p>
            Welcome to <strong>EmityTools</strong>, an online productivity platform created by <strong>WaizMarco</strong> under the parent brand <strong>EmityGate</strong>. By accessing or using our website, you agree to comply with and be bound by the following terms.
          </p>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">1. Permitted Use</h3>
            <p>
              EmityTools grants you a personal, non-exclusive, revocable license to use our web-based tools for lawful personal, academic, and business workflows. You agree not to:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Use the services to generate, process, or distribute unlawful or harmful material.</li>
              <li>Attempt to disrupt, overload, reverse-engineer, or breach any security infrastructure of the platform.</li>
              <li>Automate scraping or denial of service against platform endpoints.</li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">2. Intellectual Property Rights</h3>
            <p>
              All trademarks, product branding, software design, interface elements, and logos relating to <strong>EmityTools</strong> and <strong>EmityGate</strong> are the exclusive property of WaizMarco and EmityGate. All rights are reserved. You retain full ownership of any content, files, or documents that you process using the tools.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">3. Service Availability and Modifications</h3>
            <p>
              We reserve the right to update, modify, suspend, or discontinue any tool or feature at any time without prior notice. While we strive for maximum uptime and reliability, EmityTools is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">4. Limitation of Liability</h3>
            <p>
              In no event shall EmityTools, EmityGate, or WaizMarco be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of or inability to use the tools or calculations.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">5. Governing Law</h3>
            <p>
              These Terms shall be governed by and construed in accordance with applicable legal principles, without regard to conflict of law provisions.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

