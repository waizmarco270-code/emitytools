'use client';

import React from 'react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';

export const PrivacyPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Privacy Policy"
        description="EmityTools Privacy Policy. Learn how our client-side architecture safeguards your files, data, and privacy."
        canonical="/privacy"
        breadcrumbs={[{ label: 'Privacy Policy', href: '/privacy' }]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />

        <div className="mb-10">
          <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
            Legal &amp; Trust
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-1">
            Privacy Policy
          </h1>
          <p className="text-xs text-text-muted mt-2">
            Effective Date: November 2026 • EmityGate Brand Standard
          </p>
        </div>

        <div className="prose prose-invert max-w-none text-text-secondary text-sm leading-relaxed space-y-6">
          <section className="p-6 rounded-2xl bg-surface border border-border">
            <h2 className="text-base font-bold text-white mb-2">Our Fundamental Privacy Commitment</h2>
            <p>
              At <strong>EmityTools</strong> (an <strong>EmityGate</strong> product, created by <strong>WaizMarco</strong>), user privacy is an architectural priority rather than a marketing afterthought. We believe that everyday utility tools do not require collecting or storing your personal documents, photos, or business numbers.
            </p>
          </section>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">1. Client-Side Sandboxed Processing</h3>
            <p>
              The core tools on EmityTools (such as the PDF Toolkit, PDF Compressor, Image Optimizer, Image Converter, QR Generator, and Invoice Generator) process your files and inputs directly inside your web browser’s memory using modern client-side APIs (such as HTML5 Canvas, WebAssembly, and JavaScript File API).
            </p>
            <p className="mt-2">
              Your source files are <strong>not uploaded</strong>, inspected, copied, or stored on our remote servers. When you close the browser tab or refresh the page, any active processing memory is cleared by your browser sandbox.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">2. Data We May Collect</h3>
            <p>We only collect data that you deliberately provide to us:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1.5">
              <li>
                <strong>Contact Inquiries:</strong> If you contact us via the Contact Us form, we receive the name, email address, subject, and message you submit so that we can reply to you.
              </li>
              <li>
                <strong>Optional Waitlist Registration:</strong> If you sign up for future Pro feature notifications, your submitted email address is stored solely to notify you when the service becomes available.
              </li>
              <li>
                <strong>Local Preferences:</strong> We use browser localStorage to persist user settings, such as your saved tool favorites. This data never leaves your device.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">3. Analytics and Performance Monitoring</h3>
            <p>
              We monitor anonymous, aggregated technical metrics (such as page load time, Core Web Vitals, and browser error rates) to diagnose bugs and maintain platform reliability. We do not sell, rent, or trade your personal data to third-party data brokers or advertising networks.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">4. Third-Party Integrations</h3>
            <p>
              In future subscription phases, payment processing will be handled by authorized, PCI-DSS compliant payment providers (such as Razorpay). We will never receive or store your raw credit card numbers or banking passwords.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">5. Updates to This Policy</h3>
            <p>
              As new tools or account services are released, this Privacy Policy will be updated accordingly. Continued use of EmityTools constitutes acknowledgment of the updated policy terms.
            </p>
          </div>

          <div className="pt-6 border-t border-white/[0.08] text-xs text-text-muted">
            For questions regarding this policy or data inquiries, reach out through our official{' '}
            <a href="/contact" className="text-white underline">
              Contact Page
            </a>
            .
          </div>
        </div>
      </div>
    </>
  );
};

