'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { Navbar } from './Navbar';
import { MobileBottomNav } from './MobileBottomNav';
import { Footer } from './Footer';
import { SearchModal } from './SearchModal';
import { ToastProvider } from '../common/Toast';

// Dynamically import BackgroundSmoke with SSR disabled so it loads smoothly without blocking layout chunks
const BackgroundSmoke = dynamic(
  () => import('./BackgroundSmoke').then((mod) => ({ default: mod.BackgroundSmoke })),
  { ssr: false }
);

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const pathname = usePathname();

  // Scroll to top on route changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Global Cmd+K / Ctrl+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <ToastProvider>
      <div className="relative min-h-screen flex flex-col bg-[#080808] text-text-primary selection:bg-white/20 selection:text-white">
        {/* Luxury Atmospheric Smoke & Mist Layer (z-0 on top of dark base) */}
        <BackgroundSmoke />

        {/* Top Navbar */}
        <Navbar onOpenSearch={() => setIsSearchOpen(true)} />

        {/* Main Content Area */}
        <main className="relative z-10 flex-1 safe-pb sm:pb-0">
          {children}
        </main>

        {/* Footer */}
        <Footer />

        {/* Mobile Fixed Bottom Navigation Bar */}
        <React.Suspense fallback={null}>
          <MobileBottomNav />
        </React.Suspense>

        {/* Global Search Modal */}
        <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      </div>
    </ToastProvider>
  );
};
