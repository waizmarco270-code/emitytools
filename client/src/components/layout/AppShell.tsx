'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { Show } from '@clerk/nextjs';
import { Navbar } from './Navbar';
import { MobileBottomNav } from './MobileBottomNav';
import { Footer } from './Footer';
import { SearchModal } from './SearchModal';
import { ToastProvider } from '../common/Toast';
import { ClerkFirebaseSync } from '../auth/ClerkFirebaseSync';
import { ToolAccessGuard } from '../auth/ToolAccessGuard';
import { WorkspaceSidebar } from './WorkspaceSidebar';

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
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const pathname = usePathname();

  // Scroll to top & close mobile drawer on route changes
  useEffect(() => {
    window.scrollTo(0, 0);
    setIsMobileSidebarOpen(false);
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
      <ClerkFirebaseSync />
      <div className="relative min-h-screen flex flex-col bg-[#080808] text-text-primary selection:bg-white/20 selection:text-white">
        {/* Luxury Atmospheric Smoke & Mist Layer */}
        <BackgroundSmoke />

        {/* Clean Top Navbar */}
        <Navbar
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />

        {/* Workspace Shell: Modern Collapsible Sidebar + Main Content */}
        <div className="relative z-10 flex-1 flex min-w-0">
          <WorkspaceSidebar
            mobileOpen={isMobileSidebarOpen}
            onCloseMobile={() => setIsMobileSidebarOpen(false)}
          />
          <main className="flex-1 min-w-0 safe-pb sm:pb-0">
            <ToolAccessGuard>{children}</ToolAccessGuard>
          </main>
        </div>

        {/* Footer — ONLY visible when signed OUT (clean workspace when logged in!) */}
        <Show when="signed-out">
          <Footer />
        </Show>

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
