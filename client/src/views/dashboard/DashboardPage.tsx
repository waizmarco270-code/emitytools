'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import {
  LayoutDashboard,
  Bookmark,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ArrowUpRight,
  History,
  RotateCcw,
  Trash2,
  Cloud,
} from 'lucide-react';
import { TOOLS } from '../../data/toolsData';
import { SEOHead } from '../../components/seo/SEOHead';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { ToolCard } from '../../components/common/ToolCard';
import {
  LocalToolSession,
  ToolHistoryMetadata,
  clearLocalSession,
  fetchUserHistoryMetadata,
  listUserLocalSessions,
} from '@/lib/sessionStore';

export const DashboardPage: React.FC = () => {
  const { user: clerkUser } = useUser();
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('emity_favorites') || '[]');
    } catch {
      return [];
    }
  });

  const [localSessions, setLocalSessions] = useState<LocalToolSession[]>([]);
  const [cloudHistory, setCloudHistory] = useState<ToolHistoryMetadata[]>([]);

  useEffect(() => {
    if (!clerkUser?.id) return;
    listUserLocalSessions(clerkUser.id).then(setLocalSessions);
    fetchUserHistoryMetadata(clerkUser.id, 12).then(setCloudHistory);
  }, [clerkUser?.id]);

  const displayName =
    clerkUser?.fullName ||
    clerkUser?.firstName ||
    clerkUser?.primaryEmailAddress?.emailAddress ||
    'Guest User';

  const handleToggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem('emity_favorites', JSON.stringify(next));
      return next;
    });
  };

  const favoriteTools = TOOLS.filter((t) => favorites.includes(t.id));

  return (
    <>
      <SEOHead
        title="User Dashboard"
        description="EmityTools user dashboard. Access your favorited productivity tools, plan entitlements, and active workspace."
        canonical="/dashboard"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Welcome Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-border">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-text-muted mb-1">
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Workspace Dashboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Hello, {displayName}
            </h1>
            <p className="text-xs sm:text-sm text-text-secondary mt-1">
              Manage your saved tools, workspace shortcuts, and plan status.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/tools">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Explore All Tools
              </Button>
            </Link>
          </div>
        </div>

        {/* Status Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <Card variant="default" padding="md">
            <span className="text-xs font-mono uppercase text-text-muted">Current Plan</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xl font-bold text-white">Free Tier</span>
              <Badge variant="subtle" size="sm">
                Active
              </Badge>
            </div>
            <p className="text-[11px] text-text-muted mt-2">Unlimited client-side execution</p>
          </Card>

          <Card variant="default" padding="md">
            <span className="text-xs font-mono uppercase text-text-muted">Launch Suite</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xl font-bold text-white">10 / 10</span>
              <span className="text-xs text-emerald-400 font-mono">Available</span>
            </div>
            <p className="text-[11px] text-text-muted mt-2">All tools ready to launch</p>
          </Card>

          <Card variant="default" padding="md">
            <span className="text-xs font-mono uppercase text-text-muted">Saved Favorites</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xl font-bold text-white">{favorites.length}</span>
              <Bookmark className="w-4 h-4 text-text-muted" />
            </div>
            <p className="text-[11px] text-text-muted mt-2">Bookmarked in local storage</p>
          </Card>

          <Card variant="default" padding="md">
            <span className="text-xs font-mono uppercase text-text-muted">Privacy Model</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-base font-bold text-white">Local Sandbox</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-[11px] text-text-muted mt-2">Zero cloud file storage</p>
          </Card>
        </div>

        {/* Resumable Local Sessions & Cloud History Metadata */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          {/* 1. Local IndexedDB Resumable Sessions */}
          <div className="p-5 rounded-2xl bg-surface/70 border border-border flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-sky-400" />
                <h2 className="text-sm sm:text-base font-bold text-white">
                  Resumable Local Sessions ({localSessions.length})
                </h2>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                On-Device Only
              </span>
            </div>

            {localSessions.length === 0 ? (
              <p className="text-xs text-text-muted py-4 text-center">
                No interrupted sessions yet. Your active work in tools auto-saves locally so you never lose progress.
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {localSessions.map((sess) => (
                  <div
                    key={sess.key}
                    className="p-3 rounded-xl bg-background-secondary border border-white/[0.06] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{sess.toolName}</p>
                      <p className="text-[11px] text-text-muted truncate">
                        {sess.fileName ? `${sess.fileName} • ` : ''}
                        {sess.summary}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!clerkUser?.id) return;
                          await clearLocalSession(clerkUser.id, sess.toolSlug);
                          setLocalSessions((prev) => prev.filter((x) => x.key !== sess.key));
                        }}
                        className="p-1.5 rounded-lg text-text-muted hover:text-rose-400"
                        title="Discard saved session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        href={`/tools/${sess.toolSlug}`}
                        className="px-3 py-1.5 rounded-lg bg-white text-black font-bold text-[11px] hover:bg-neutral-200 flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Resume</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. Firestore Metadata Activity History */}
          <div className="p-5 rounded-2xl bg-surface/70 border border-border flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm sm:text-base font-bold text-white">
                  Synced Activity History ({cloudHistory.length})
                </h2>
              </div>
              <span className="text-[10px] font-mono text-text-muted">
                Metadata Only • Zero Files
              </span>
            </div>

            {cloudHistory.length === 0 ? (
              <p className="text-xs text-text-muted py-4 text-center">
                Your tool activity metadata (tool name, file name &amp; timestamps) will sync here automatically.
              </p>
            ) : (
              <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
                {cloudHistory.map((item, idx) => (
                  <Link
                    key={item.id || idx}
                    href={`/tools/${item.toolSlug}`}
                    className="p-2.5 rounded-xl bg-background-secondary hover:bg-white/[0.04] border border-white/[0.06] flex items-center justify-between gap-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">
                        {item.toolName} — <span className="text-amber-300">{item.action}</span>
                      </p>
                      <p className="text-[11px] text-text-muted truncate">
                        {item.fileName ? `${item.fileName} • ` : ''}
                        {item.summary}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-text-muted flex-shrink-0">
                      {new Date(item.updatedAtMs).toLocaleDateString()}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Favorited Tools Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-white" />
              <h2 className="text-lg font-bold text-white">Your Saved Favorites</h2>
            </div>
            <Link href="/tools" className="text-xs text-text-secondary hover:text-white">
              Manage tools →
            </Link>
          </div>

          {favoriteTools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {favoriteTools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  isFavorite={true}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-surface border border-dashed border-border text-center">
              <Bookmark className="w-6 h-6 text-text-muted mx-auto mb-2" />
              <p className="text-sm font-semibold text-white">No favorited tools yet</p>
              <p className="text-xs text-text-secondary max-w-sm mx-auto mt-1">
                Click the bookmark icon on any tool card across the site to pin it to your personal workspace.
              </p>
              <Link href="/tools" className="inline-block mt-4">
                <Button variant="outline" size="sm">
                  Browse Tools
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Pro Plan Roadmap Preview */}
        <div className="p-6 sm:p-8 rounded-2xl bg-surface-elevated border border-border-hover shadow-luxury flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.08] text-[10px] font-mono uppercase tracking-wider text-white mb-2">
              <Sparkles className="w-3 h-3" />
              <span>Upcoming Roadmap</span>
            </div>
            <h3 className="text-lg font-bold text-white">Upgrade to EmityTools Pro</h3>
            <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-xl">
              Future Pro features will unlock automated batch processing, cloud invoice synchronization, team templates, and custom branding.
            </p>
          </div>
          <Link href="/pricing">
            <Button variant="outline" size="md" rightIcon={<ArrowUpRight className="w-4 h-4" />}>
              View Pro Roadmap
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
};
