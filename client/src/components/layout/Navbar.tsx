'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Menu, ArrowRight } from 'lucide-react';
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs';
import { Button } from '../common/Button';
import { Logo } from '../common/Logo';
import { cn } from '../../utils/cn';

interface NavbarProps {
  onOpenSearch?: () => void;
  onOpenMobileSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch, onOpenMobileSidebar }) => {
  const pathname = usePathname() || '/';

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Explore Tools', href: '/tools' },
    { label: 'Premium', href: '/premium' },
    { label: 'About', href: '/about' },
    { label: 'FAQ', href: '/faq' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-nav transition-all">
      <div className="w-full max-w-[1720px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* LEFT: Mobile Menu Button (left side) + Brand Logo */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 -ml-1 text-text-secondary hover:text-white rounded-xl hover:bg-white/[0.08] transition-colors focus:outline-none"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link
            href="/"
            className="group focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg p-0.5"
            aria-label="EmityTools Home"
          >
            <Logo size="md" />
          </Link>
        </div>

        {/* CENTER: Clean 5-link pill nav ONLY when SIGNED OUT (hidden when logged in!) */}
        <Show when="signed-out">
          <nav
            className="hidden lg:flex items-center gap-1 bg-surface-elevated/60 border border-border/80 px-2.5 py-1.5 rounded-full backdrop-blur-md"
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
        </Show>

        {/* CENTER (Signed-in desktop): Clean expandable Search bar leaving space for future credits/plan badges */}
        <Show when="signed-in">
          <div className="hidden md:flex flex-1 max-w-md mx-auto">
            <button
              type="button"
              onClick={onOpenSearch}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2 text-xs text-text-muted hover:text-text-primary bg-surface/80 border border-white/10 hover:border-white/25 rounded-xl transition-all focus:outline-none"
              aria-label="Search tools"
            >
              <span className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5" />
                <span>Search 21+ tools...</span>
              </span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono text-text-muted bg-surface-elevated border border-border rounded">
                ⌘K
              </kbd>
            </button>
          </div>
        </Show>

        {/* RIGHT: Clean controls (Future-ready slot for subscription/credits + Profile on mobile & desktop) */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Quick Search icon on mobile (and signed-out desktop) */}
          <Show when="signed-out">
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 text-xs text-text-muted hover:text-text-primary bg-surface border border-border hover:border-border-hover rounded-lg transition-colors focus:outline-none"
              aria-label="Search tools"
            >
              <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden xl:inline-block px-1.5 py-0.5 text-[10px] font-mono text-text-muted bg-surface-elevated border border-border rounded">
                ⌘K
              </kbd>
            </button>
          </Show>

          <Show when="signed-in">
            <button
              type="button"
              onClick={onOpenSearch}
              className="md:hidden p-2 text-text-secondary hover:text-white bg-surface border border-white/10 rounded-xl transition-colors focus:outline-none"
              aria-label="Search tools"
            >
              <Search className="w-4 h-4" />
            </button>
          </Show>

          {/* Signed-Out Auth Buttons */}
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button variant="ghost" size="sm" className="px-2.5 sm:px-3 text-xs">
                Login
              </Button>
            </SignInButton>
            <div className="hidden sm:block">
              <SignUpButton mode="modal">
                <Button
                  variant="primary"
                  size="sm"
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Get Started
                </Button>
              </SignUpButton>
            </div>
          </Show>

          {/* Signed-In: Future-ready clean right area + Profile avatar button on BOTH desktop & mobile */}
          <Show when="signed-in">
            {/* Slot reserved for future Subscription / Credits pill */}
            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-text-secondary hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-colors"
            >
              Dashboard
            </Link>
            <div className="flex items-center">
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: 'w-8 h-8 ring-1 ring-white/25 hover:ring-white/60 transition-all',
                  },
                }}
              />
            </div>
          </Show>
        </div>
      </div>
    </header>
  );
};
