'use client';

import React from 'react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';

export const AccessibilityPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Accessibility Statement"
        description="EmityTools Accessibility Statement. Our commitment to WCAG 2.1 AA standards, high contrast, keyboard navigation, and screen reader compatibility."
        canonical="/accessibility"
        breadcrumbs={[{ label: 'Accessibility Statement', href: '/accessibility' }]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: 'Accessibility Statement' }]} />

        <div className="mb-10">
          <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
            Legal &amp; Inclusion
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-1">
            Accessibility Statement
          </h1>
          <p className="text-xs text-text-muted mt-2">
            Last Updated: November 2026 • EmityGate Brand Standard
          </p>
        </div>

        <div className="prose prose-invert max-w-none text-text-secondary text-sm leading-relaxed space-y-6">
          <p>
            <strong>EmityTools</strong> is committed to ensuring digital accessibility for all users, including people with disabilities. We continually refine the user experience and apply relevant accessibility standards to make digital tools simpler and universally usable.
          </p>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">1. Conformance Standards</h3>
            <p>
              We aim to conform to the <strong>Web Content Accessibility Guidelines (WCAG) 2.1 Level AA</strong>. These guidelines specify how to make web content more accessible to people with visual, auditory, cognitive, and motor impairments.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">2. Accessibility Implementations in EmityTools</h3>
            <ul className="list-disc pl-5 mt-2 space-y-2">
              <li>
                <strong>Keyboard Operability:</strong> All interactive elements, buttons, inputs, modals, and tool links are fully navigable using standard keyboard inputs (Tab, Shift+Tab, Enter, Space, and Escape).
              </li>
              <li>
                <strong>Visible Focus Indicators:</strong> High-contrast focus rings are rendered for all active keyboard elements to assist users with motor or visual limitations.
              </li>
              <li>
                <strong>Monochrome Contrast:</strong> Our minimal luxury visual system maintains strict contrast ratios (exceeding 4.5:1 for body text and 3:1 for large text) between dark surfaces and white text.
              </li>
              <li>
                <strong>Screen Reader Semantic Markup:</strong> We use semantic HTML5 elements (<code>header</code>, <code>nav</code>, <code>main</code>, <code>footer</code>, <code>button</code>, <code>dialog</code>) with appropriate ARIA attributes for state and expanded menus.
              </li>
              <li>
                <strong>Respect for Reduced Motion:</strong> Our CSS media queries automatically disable or minimize animations when users have specified <code>prefers-reduced-motion</code> in their operating system settings.
              </li>
              <li>
                <strong>Responsive Mobile Touch Targets:</strong> Touch targets on mobile (including the fixed bottom navigation bar) meet or exceed the minimum recommended 44×44 CSS pixel target size.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">3. Feedback and Contact</h3>
            <p>
              We welcome your feedback on the accessibility of EmityTools. If you encounter any barriers or have suggestions for improvement, please let us know via our{' '}
              <a href="/contact" className="text-white underline">
                Contact Page
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

