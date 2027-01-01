import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowUpRight } from 'lucide-react';
import { Logo } from '../common/Logo';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-20 w-full bg-[#0d0d0d] border-t border-white/10 mt-20 pt-16 pb-28 sm:pb-16 text-text-secondary text-sm">
      <div className="max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-border">
          {/* Brand info (2 columns on large screens) */}
          <div className="lg:col-span-2 flex flex-col justify-between">
            <div>
              <Link href="/" className="inline-flex items-center mb-4 group" aria-label="EmityTools Home">
                <Logo size="lg" showParentBrand={false} />
              </Link>
              <p className="text-base text-text-primary font-medium tracking-tight mt-1">
                Powerful tools. Simpler workflows.
              </p>
              <p className="text-xs text-text-muted mt-2 max-w-sm leading-relaxed">
                Practical, privacy-conscious digital tools designed to simplify everyday tasks for students, professionals, creators, and businesses.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-border w-fit text-xs text-text-muted">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Client-side sandboxed processing</span>
              </div>
              <p className="text-xs text-text-muted">
                An <span className="text-text-secondary font-medium">EmityGate</span> product.
              </p>
            </div>
          </div>

          {/* Column 1: Product */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-text-primary font-semibold mb-4">
              Product
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/tools" className="hover:text-white transition-colors">
                  Explore Tools
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white transition-colors">
                  Pricing & Plans
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">
                  User Dashboard
                </Link>
              </li>
              <li>
                <Link href="/tools/audio-visualizer" className="hover:text-violet-400 transition-colors font-medium">
                  EmityWave Studio
                </Link>
              </li>
              <li>
                <Link href="/tools/waizcipher" className="hover:text-indigo-400 transition-colors font-medium">
                  WaizCipher
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-toolkit" className="hover:text-white transition-colors">
                  PDF Toolkit
                </Link>
              </li>
              <li>
                <Link href="/tools/invoice-generator" className="hover:text-white transition-colors">
                  Invoice Generator
                </Link>
              </li>
              <li>
                <Link href="/tools/gst-calculator" className="hover:text-white transition-colors">
                  GST Calculator
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Company */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-text-primary font-semibold mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/founder" className="hover:text-white transition-colors flex items-center gap-1">
                  <span>Founder Profile</span>
                  <ArrowUpRight className="w-3 h-3 text-text-muted" />
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/waizmarco"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  <span>GitHub Ecosystem</span>
                  <ArrowUpRight className="w-3 h-3 text-text-muted" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Resources & Legal */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-text-primary font-semibold mb-4">
              Resources
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/faq" className="hover:text-white transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="hover:text-white transition-colors">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-white transition-colors">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/accessibility" className="hover:text-white transition-colors">
                  Accessibility Statement
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6 text-center sm:text-left">
            <span>© {currentYear} EmityTools. All rights reserved.</span>
            <span className="hidden sm:inline text-border">•</span>
            <span className="text-text-secondary">An EmityGate product.</span>
          </div>

          <div className="flex items-center gap-4 text-center sm:text-right">
            <span className="text-text-secondary">
              Created and developed by <span className="text-white font-medium">WaizMarco</span>.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
