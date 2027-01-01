'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth, SignInButton, SignUpButton } from '@clerk/nextjs';
import { Lock, ShieldCheck, Sparkles, ArrowRight, History, X, Eye } from 'lucide-react';
import { TOOLS } from '@/data/toolsData';
import { recordToolHistoryMetadata } from '@/lib/sessionStore';

interface ToolAccessGuardProps {
  children: React.ReactNode;
}

export const ToolAccessGuard: React.FC<ToolAccessGuardProps> = ({ children }) => {
  const pathname = usePathname() || '/';
  const { isLoaded, isSignedIn, userId } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const isToolWorkspace = pathname.startsWith('/tools/') && pathname !== '/tools';
  const slug = isToolWorkspace ? pathname.replace('/tools/', '').split('/')[0] : '';

  const matchedTool = TOOLS.find(
    (t) =>
      t.slug === slug ||
      (slug === 'emityclips' && t.slug === 'stream-clip-generator') ||
      (slug === 'emitywave' && t.slug === 'audio-visualizer')
  );
  const toolName = matchedTool?.name || 'EmityTools Studio';

  // Close modal automatically if user signs in
  useEffect(() => {
    if (isSignedIn) {
      setShowAuthModal(false);
    }
  }, [isSignedIn]);

  // Record lightweight workspace visit metadata to Firestore when signed in
  useEffect(() => {
    if (!isToolWorkspace || !isLoaded || !isSignedIn || !userId || !slug) return;
    const sessionKey = `emity_visited_${userId}_${slug}`;
    if (sessionStorage.getItem(sessionKey)) return;
    sessionStorage.setItem(sessionKey, '1');

    recordToolHistoryMetadata(userId, {
      toolSlug: slug,
      toolName,
      action: 'Opened Workspace',
      summary: `Accessed ${toolName} workspace`,
    });
  }, [isToolWorkspace, isLoaded, isSignedIn, userId, slug, toolName]);

  if (!isToolWorkspace) {
    return <>{children}</>;
  }

  const requiresLoginOnAction = isLoaded && !isSignedIn;

  const handleInterceptAction = (e: React.SyntheticEvent) => {
    if (!requiresLoginOnAction) return;

    const target = e.target as HTMLElement | null;
    if (!target) return;

    // Allow safe navigation links (e.g., Back to Tools, footer links) and preview bar
    if (target.closest('a[href]') || target.closest('[data-allow-preview="true"]')) {
      return;
    }

    // Intercept interactive tool controls (buttons, inputs, labels/dropzones, selects, textareas)
    const isInteractive = Boolean(
      target.closest('button, input, select, textarea, label, [role="button"], canvas')
    );

    if (isInteractive) {
      e.preventDefault();
      e.stopPropagation();
      setShowAuthModal(true);
    }
  };

  return (
    <div className="relative w-full">
      {/* Subtle Preview Mode Bar when signed out */}
      {requiresLoginOnAction && (
        <div
          data-allow-preview="true"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4"
        >
          <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-white/[0.04] to-transparent border border-amber-400/25 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-text-secondary">
              <Eye className="w-4 h-4 text-amber-300 flex-shrink-0" />
              <span>
                <strong className="text-white">Preview Mode:</strong> Explore {toolName} freely — sign in free when you&apos;re ready to use it.
              </span>
            </div>
            <SignInButton mode="modal">
              <button
                type="button"
                className="px-3.5 py-1.5 rounded-xl bg-white text-black font-bold text-xs hover:bg-neutral-200 transition-colors flex items-center gap-1.5"
              >
                <Lock className="w-3 h-3" />
                <span>Sign In</span>
              </button>
            </SignInButton>
          </div>
        </div>
      )}

      {/* Unblurred Tool Workspace — intercepts clicks/uploads/changes when signed out */}
      <div
        onClickCapture={handleInterceptAction}
        onChangeCapture={handleInterceptAction}
        onDropCapture={handleInterceptAction}
        onSubmitCapture={handleInterceptAction}
      >
        {children}
      </div>

      {/* Professional Login Popup Modal (Triggered when signed-out user tries to use tool) */}
      {requiresLoginOnAction && showAuthModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
          onClick={() => setShowAuthModal(false)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-[#111111]/95 border border-white/15 p-6 sm:p-8 shadow-[0_0_80px_rgba(0,0,0,0.9)] flex flex-col items-center text-center gap-5 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-text-muted hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-white/15 to-white/5 border border-white/20 flex items-center justify-center shadow-lg">
              <Lock className="w-6 h-6 text-white" />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-bold flex items-center justify-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Sign In to Continue</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Unlock {toolName}
              </h2>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                Create a free EmityTools account or sign in to run tools, auto-save your local sessions, and sync activity history.
              </p>
            </div>

            <div className="w-full grid grid-cols-2 gap-2 text-[11px] text-text-secondary">
              <div className="p-2.5 rounded-xl bg-surface border border-white/[0.06] flex items-center justify-center gap-1.5">
                <History className="w-3.5 h-3.5 text-sky-400" />
                <span>Auto-Save Session</span>
              </div>
              <div className="p-2.5 rounded-xl bg-surface border border-white/[0.06] flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>100% Client-Side</span>
              </div>
            </div>

            <div className="w-full flex flex-col sm:flex-row gap-2.5 pt-1">
              <SignInButton mode="modal">
                <button
                  type="button"
                  onClick={() => setShowAuthModal(false)}
                  className="flex-1 py-3 px-4 rounded-xl bg-white text-black font-extrabold text-xs sm:text-sm hover:bg-neutral-200 transition-all flex items-center justify-center gap-1.5 shadow-lg"
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </SignInButton>

              <SignUpButton mode="modal">
                <button
                  type="button"
                  onClick={() => setShowAuthModal(false)}
                  className="flex-1 py-3 px-4 rounded-xl bg-surface hover:bg-white/10 text-white border border-white/15 font-bold text-xs sm:text-sm transition-all"
                >
                  Create Free Account
                </button>
              </SignUpButton>
            </div>

            <Link
              href="/tools"
              onClick={() => setShowAuthModal(false)}
              className="text-xs text-text-muted hover:text-white transition-colors"
            >
              Continue browsing tools directory →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
