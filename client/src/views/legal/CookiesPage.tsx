'use client';

import React from 'react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';

export const CookiesPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Cookie Policy"
        description="EmityTools Cookie and Local Storage Policy. Transparent information about how local state is used on our platform."
        canonical="/cookies"
        breadcrumbs={[{ label: 'Cookie Policy', href: '/cookies' }]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: 'Cookie Policy' }]} />

        <div className="mb-10">
          <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
            Legal &amp; Trust
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-1">
            Cookie &amp; Local Storage Policy
          </h1>
          <p className="text-xs text-text-muted mt-2">
            Last Updated: November 2026 • EmityGate Brand Standard
          </p>
        </div>

        <div className="prose prose-invert max-w-none text-text-secondary text-sm leading-relaxed space-y-6">
          <p>
            At <strong>EmityTools</strong>, we are committed to complete transparency regarding how data is stored on your device. We prioritize minimalist digital hygiene and avoid invasive tracking mechanisms.
          </p>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">1. Do We Use Tracking Cookies?</h3>
            <p>
              In our launch phase, EmityTools does <strong>not</strong> deploy third-party advertising cookies, behavioral tracking scripts, or cross-site fingerprinting technologies.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">2. How We Use Browser LocalStorage</h3>
            <p>
              Instead of traditional tracking cookies, we utilize standard HTML5 browser <code>localStorage</code> strictly for functional client-side features:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1.5">
              <li>
                <code>emity_favorites</code>: Stores the identifiers of tools you have bookmarked, so your favorites list remains available between browser sessions.
              </li>
              <li>
                <code>emity_theme</code>: Remembers your display preferences.
              </li>
            </ul>
            <p className="mt-2">
              This data remains strictly on your device and is never transmitted to any external server.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">3. Managing and Clearing Your Data</h3>
            <p>
              You can clear your local storage at any time using your browser&apos;s developer tools or settings menu (&ldquo;Clear Browsing Data&rdquo;). Doing so will simply reset your bookmarked favorites without affecting your ability to use the tools.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

