'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Bookmark,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react';
import { TOOLS } from '../../data/toolsData';
import { SEOHead } from '../../components/seo/SEOHead';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { ToolCard } from '../../components/common/ToolCard';

export const DashboardPage: React.FC = () => {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('emity_favorites') || '[]');
    } catch {
      return [];
    }
  });

  const [user] = useState(() => {
    try {
      const stored = localStorage.getItem('emity_auth_user');
      return stored ? JSON.parse(stored) : { name: 'Guest User', email: 'guest@emitytools.com' };
    } catch {
      return { name: 'Guest User', email: 'guest@emitytools.com' };
    }
  });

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
              Hello, {user.name}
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
