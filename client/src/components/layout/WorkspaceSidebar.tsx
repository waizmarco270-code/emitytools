'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Compass,
  Crown,
  LayoutDashboard,
  Radio,
  Mic,
  Music,
  Video,
  FileText,
  Image as ImageIcon,
  Zap,
  Briefcase,
  DollarSign,
  AlignLeft,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  ChevronDown,
  X,
  Info,
  HelpCircle,
} from 'lucide-react';
import { Show } from '@clerk/nextjs';
import { cn } from '@/utils/cn';

interface WorkspaceSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const WorkspaceSidebar: React.FC<WorkspaceSidebarProps> = ({
  mobileOpen = false,
  onCloseMobile,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [premiumOpen, setPremiumOpen] = useState(true);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const pathname = usePathname() || '/';

  const mainLinks = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Explore', href: '/tools', icon: Compass },
    { label: 'Premium', href: '/premium', icon: Crown, highlight: true },
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  ];

  const flagshipTools = [
    { label: 'EmityCam', href: '/tools/webcam-recorder', icon: Video, badge: 'NEW' },
    { label: 'EmityConvert', href: '/tools/media-converter', icon: Zap },
    { label: 'EmityBG AI', href: '/tools/background-remover', icon: ImageIcon, badge: 'AI' },
    { label: 'EmityCrop', href: '/tools/universal-cropper', icon: Zap },
    { label: 'EmityEditor', href: '/tools/emityeditor', icon: Video },
    { label: 'EmityDrop', href: '/tools/airdrop', icon: Radio, badge: 'P2P' },
    { label: 'EmityClear', href: '/tools/noise-remover', icon: Mic, badge: 'AI' },
    { label: 'EmityWave', href: '/tools/audio-visualizer', icon: Music },
    { label: 'EmityClips', href: '/tools/stream-clip-generator', icon: Video },
  ];

  const categoryLinks = [
    { label: 'Documents', href: '/tools?category=documents', icon: FileText },
    { label: 'Images', href: '/tools?category=images', icon: ImageIcon },
    { label: 'Productivity', href: '/tools?category=productivity', icon: Zap },
    { label: 'Business', href: '/tools?category=business', icon: Briefcase },
    { label: 'Finance', href: '/tools?category=finance', icon: DollarSign },
    { label: 'Text Utilities', href: '/tools?category=text-utilities', icon: AlignLeft },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  };

  const renderSidebarBody = (isMobileDrawer: boolean) => {
    const isMini = collapsed && !isMobileDrawer;

    return (
      <div className="flex flex-col h-full">
        {/* Top Header */}
        <div
          className={cn(
            'flex items-center px-3 h-12 border-b border-white/[0.06] shrink-0',
            isMini ? 'justify-center' : 'justify-between'
          )}
        >
          {!isMini && (
            <span className="text-[10px] font-mono uppercase tracking-widest text-text-muted font-semibold">
              Workspace
            </span>
          )}
          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-text-muted hover:text-white hover:bg-white/[0.08] transition-colors"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((p) => !p)}
              className="p-1.5 rounded-lg text-text-muted hover:text-white hover:bg-white/[0.06] transition-colors"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Scrollable Modern Compact Nav */}
        <div className="flex-1 overflow-y-auto py-3 px-2.5 flex flex-col gap-3 scrollbar-none">
          {/* 1. Core Navigation — sleek 2x2 grid when expanded so it saves huge vertical space! */}
          {isMini ? (
            <div className="flex flex-col gap-1">
              {mainLinks.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    className={cn(
                      'flex items-center justify-center h-9 rounded-xl transition-all',
                      active
                        ? 'bg-white text-black shadow-sm'
                        : item.highlight
                        ? 'text-amber-300 hover:bg-amber-500/10'
                        : 'text-text-secondary hover:text-white hover:bg-white/[0.06]'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              {mainLinks.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={isMobileDrawer ? onCloseMobile : undefined}
                    className={cn(
                      'flex items-center gap-2 px-2.5 py-2 rounded-xl text-[11px] font-semibold border transition-all',
                      active
                        ? 'bg-white text-black border-white shadow-sm'
                        : item.highlight
                        ? 'text-amber-300 bg-amber-500/[0.06] border-amber-500/20 hover:bg-amber-500/15'
                        : 'text-text-secondary bg-white/[0.02] border-white/[0.06] hover:text-white hover:bg-white/[0.06]'
                    )}
                  >
                    <Icon className={cn('w-3.5 h-3.5 shrink-0', item.highlight && !active && 'text-amber-400')} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {/* 2. Collapsible Accordion: Premium Suite */}
          <div className="flex flex-col gap-0.5 pt-2 border-t border-white/[0.06]">
            {!isMini && (
              <button
                type="button"
                onClick={() => setPremiumOpen((p) => !p)}
                className="w-full px-2 py-1.5 rounded-lg flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-amber-300/90 hover:text-amber-200 hover:bg-white/[0.04] font-semibold transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Crown className="w-3 h-3" />
                  <span>Studios ({flagshipTools.length})</span>
                </span>
                <ChevronDown
                  className={cn(
                    'w-3.5 h-3.5 transition-transform duration-200',
                    premiumOpen ? 'rotate-180' : ''
                  )}
                />
              </button>
            )}

            {(premiumOpen || isMini) && (
              <div className="flex flex-col gap-0.5 mt-0.5">
                {flagshipTools.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={isMobileDrawer ? onCloseMobile : undefined}
                      title={isMini ? item.label : undefined}
                      className={cn(
                        'flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all',
                        isMini && 'justify-center px-0 py-2',
                        active
                          ? 'bg-white/15 text-white font-semibold'
                          : 'text-text-secondary hover:text-white hover:bg-white/[0.05]'
                      )}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Icon className={cn('w-3.5 h-3.5 shrink-0', active ? 'text-white' : 'text-sky-400/90')} />
                        {!isMini && <span className="truncate">{item.label}</span>}
                      </span>
                      {!isMini && item.badge && (
                        <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/20 leading-none">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Collapsible Accordion: Categories (collapsed by default -> ZERO endless scrolling!) */}
          {!isMini && (
            <div className="flex flex-col gap-0.5 pt-2 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={() => setCategoriesOpen((p) => !p)}
                className="w-full px-2 py-1.5 rounded-lg flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-text-muted hover:text-white hover:bg-white/[0.04] font-semibold transition-colors"
              >
                <span>Categories ({categoryLinks.length})</span>
                <ChevronDown
                  className={cn(
                    'w-3.5 h-3.5 transition-transform duration-200',
                    categoriesOpen ? 'rotate-180' : ''
                  )}
                />
              </button>

              {categoriesOpen && (
                <div className="grid grid-cols-1 gap-0.5 mt-0.5">
                  {categoryLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={isMobileDrawer ? onCloseMobile : undefined}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-text-muted hover:text-white hover:bg-white/[0.05] transition-all"
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Signed-out Mobile Info Links */}
          {isMobileDrawer && (
            <Show when="signed-out">
              <div className="pt-2 border-t border-white/[0.06] flex flex-col gap-0.5">
                <Link
                  href="/about"
                  onClick={onCloseMobile}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-text-muted hover:text-white hover:bg-white/[0.05]"
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>About</span>
                </Link>
                <Link
                  href="/faq"
                  onClick={onCloseMobile}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-text-muted hover:text-white hover:bg-white/[0.05]"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>FAQ</span>
                </Link>
              </div>
            </Show>
          )}
        </div>

        {/* Bottom Privacy Status Pill */}
        <div className="p-2.5 border-t border-white/[0.06] shrink-0">
          <div
            className={cn(
              'flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/20 text-[10px] text-emerald-300',
              isMini && 'justify-center px-0'
            )}
            title="100% Client-Side Sandboxed"
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
            {!isMini && <span className="truncate font-semibold">100% Local • Zero Uploads</span>}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        aria-label="Workspace Sidebar"
        className={cn(
          'hidden lg:flex flex-col shrink-0 sticky top-16 h-[calc(100vh-4rem)] border-r border-white/[0.08] bg-[#0a0a0c]/95 backdrop-blur-xl transition-all duration-300 z-30 select-none',
          collapsed ? 'w-[64px]' : 'w-56'
        )}
      >
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Slide-Over Drawer (opened from LEFT menu button in Navbar!) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile Navigation Drawer"
            className="relative z-10 w-[264px] max-w-[82vw] h-full bg-[#0a0a0c] border-r border-white/10 shadow-2xl flex flex-col"
          >
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
};
