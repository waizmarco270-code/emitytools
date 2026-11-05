'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '../common/Button';
import { cn } from '../../utils/cn';

interface NavbarProps {
  onOpenSearch?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname() || '/';

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Explore Tools', href: '/tools' },
    { label: 'About', href: '/about' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'FAQ', href: '/faq' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-nav transition-all">
      <div className="max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 h-16 sm:h-18 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg p-1"
          aria-label="EmityTools Home"
        >
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-black font-bold tracking-tighter text-sm shadow-sm group-hover:scale-105 transition-transform">
            ET
          </div>
          <div className="flex flex-col">
            <span className="font-bold tracking-tight text-white text-base leading-none">
              Emity<span className="text-neutral-400">Tools</span>
            </span>
            <span className="text-[10px] text-text-muted font-mono leading-none mt-0.5">
              by EmityGate
            </span>
          </div>
        </Link>

        {/* Desktop Nav Items */}
        <nav
          className="hidden md:flex items-center gap-1 bg-surface-elevated/60 border border-border/80 px-2.5 py-1.5 rounded-full backdrop-blur-md"
          aria-label="Primary Navigation"
        >
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200',
                  active
                    ? 'bg-white text-black font-semibold shadow-sm'
                    : 'text-text-secondary hover:text-white hover:bg-white/[0.05]'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right side controls */}
        <div className="flex items-center gap-2.5">
          {/* Quick Search Button */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center gap-2 px-3 py-1.5 text-xs text-text-muted hover:text-text-primary bg-surface border border-border hover:border-border-hover rounded-lg transition-colors focus:outline-none"
            aria-label="Search tools"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Search tools</span>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono text-text-muted bg-surface-elevated border border-border rounded">
              ⌘K
            </kbd>
          </button>

          {/* Desktop Auth CTAs */}
          <div className="hidden sm:flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Login
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Get Started
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-text-secondary hover:text-white rounded-lg hover:bg-surface-elevated transition-colors focus:outline-none"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Dropdown (Desktop nav fallback) */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-background-secondary/95 backdrop-blur-xl px-4 py-5 animate-slide-up">
          <nav className="flex flex-col gap-1.5 mb-5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'px-4 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  isActive(link.href)
                    ? 'bg-surface-elevated text-white border border-border'
                    : 'text-text-secondary hover:text-white hover:bg-surface'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-4 border-t border-border flex flex-col gap-2">
            <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="outline" size="md" className="w-full">
                Login
              </Button>
            </Link>
            <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="primary" size="md" className="w-full">
                Get Started
              </Button>
            </Link>
            <div className="mt-2 text-center">
              <span className="text-[11px] text-text-muted flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Privacy-first client-side architecture
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

