'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Sparkles, Bell } from 'lucide-react';
import { SEOHead } from '../components/seo/SEOHead';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { useToast } from '../components/common/Toast';

export const PricingPage: React.FC = () => {
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const { success, error } = useToast();

  const handleJoinWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail || !waitlistEmail.includes('@')) {
      error('Please enter a valid email address.');
      return;
    }
    success('You are on the Pro waitlist! We will notify you upon launch.');
    setWaitlistEmail('');
    setWaitlistOpen(false);
  };

  return (
    <>
      <SEOHead
        title="Pricing & Plans — Free & Future Pro"
        description="EmityTools is 100% free at initial launch. Explore our current zero-cost tools and view the roadmap for upcoming Pro subscription automation."
        canonical="/pricing"
        breadcrumbs={[{ label: 'Pricing', href: '/pricing' }]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: 'Pricing' }]} />

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs text-text-secondary mb-3">
            <span>Honest &amp; Transparent</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Simple, Transparent Pricing
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-3 leading-relaxed">
            All 10 launch tools are 100% free to use. No hidden fees, no credit card required, and no forced paywalls.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch max-w-4xl mx-auto mb-16">
          {/* FREE PLAN */}
          <Card
            variant="default"
            padding="lg"
            className="flex flex-col justify-between border-white/20 bg-surface/90"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Free Plan</h3>
                <Badge variant="subtle" size="sm">
                  Active Now
                </Badge>
              </div>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl sm:text-5xl font-extrabold text-white">$0</span>
                <span className="text-xs text-text-muted">/ forever</span>
              </div>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-6">
                Complete access to all 10 core tools with client-side privacy and unlimited standard usage.
              </p>

              <div className="space-y-3 pt-4 border-t border-white/[0.08] text-xs sm:text-sm text-text-secondary">
                {[
                  'Access to all 10 launch tools',
                  'Client-side sandboxed file processing',
                  'No registration or account required',
                  'Unlimited PDF page operations & merges',
                  'Image optimization and conversion',
                  'Custom invoice generator with PDF export',
                  'Full financial and text calculation suites',
                ].map((feat, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-white shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/[0.08]">
              <Link href="/tools" className="w-full">
                <Button variant="primary" size="lg" className="w-full">
                  Start Using Free Tools
                </Button>
              </Link>
            </div>
          </Card>

          {/* PRO PLAN (Coming Soon) */}
          <Card
            variant="elevated"
            padding="lg"
            className="flex flex-col justify-between border-white/20 relative shadow-luxury"
          >
            <div className="absolute top-4 right-4">
              <Badge variant="glow" size="sm">
                Coming Soon
              </Badge>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-xl font-bold text-white">Pro Plan</h3>
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl sm:text-5xl font-extrabold text-white">Future</span>
                <span className="text-xs text-text-muted">tier</span>
              </div>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-6">
                Designed for power users, agencies, and teams requiring automated batch queues and synchronization.
              </p>

              <div className="space-y-3 pt-4 border-t border-white/[0.08] text-xs sm:text-sm text-text-secondary">
                {[
                  'Everything in the Free plan',
                  'Batch file conversion queues',
                  'Cloud synchronization of invoice templates',
                  'Custom business branding & watermark remover',
                  'Automated scheduled workflows',
                  'Developer API throughput & webhooks',
                  'Priority technical assistance',
                ].map((feat, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-text-muted shrink-0" />
                    <span className="text-text-muted">{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/[0.08]">
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={() => setWaitlistOpen(true)}
                rightIcon={<Bell className="w-4 h-4" />}
              >
                Join Pro Waitlist
              </Button>
            </div>
          </Card>
        </div>

        {/* Honest Commercial Policy Notice */}
        <div className="p-6 rounded-2xl bg-surface border border-border text-xs text-text-secondary max-w-2xl mx-auto text-center leading-relaxed">
          <p>
            <strong>Commercial Transparency:</strong> EmityTools does not collect payments or credit card information during the initial launch phase. Pro subscriptions will be formally launched once the multi-tenant subscription engine and Razorpay integrations are fully deployed.
          </p>
        </div>

        {/* Waitlist Modal */}
        <Modal
          isOpen={waitlistOpen}
          onClose={() => setWaitlistOpen(false)}
          title="Join the EmityTools Pro Waitlist"
          description="Be the first to access batch processing, cloud invoice sync, and team productivity workflows."
        >
          <form onSubmit={handleJoinWaitlist} className="space-y-4 pt-2">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@company.com"
              value={waitlistEmail}
              onChange={(e) => setWaitlistEmail(e.target.value)}
              required
            />
            <p className="text-[11px] text-text-muted">
              We respect your inbox. You will only receive a notification when Pro is formally activated.
            </p>
            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setWaitlistOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Notify Me
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </>
  );
};
