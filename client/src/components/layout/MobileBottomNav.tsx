'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Home, Compass, Bookmark, LayoutDashboard, User } from 'lucide-react';
import { cn } from '../../utils/cn';

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname() || '/';
  const searchParams = useSearchParams();
  const isFavorites = searchParams?.get('filter') === 'favorites';

  const navItems = [
    {
      label: 'Home',
      href: '/',
      icon: Home,
      isActive: pathname === '/',
    },
    {
      label: 'Explore',
      href: '/tools',
      icon: Compass,
      isActive: pathname.startsWith('/tools') && !isFavorites,
    },
    {
      label: 'Favorites',
      href: '/tools?filter=favorites',
      icon: Bookmark,
      isActive: isFavorites,
    },
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      isActive: pathname.startsWith('/dashboard'),
    },
    {
      label: 'Profile',
      href: '/profile',
      icon: User,
      isActive: pathname.startsWith('/profile'),
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="sm:hidden fixed bottom-0 left-0 right-0 z-40 glass-bottom-nav pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-md mx-auto items-center px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.isActive;

          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center h-full min-h-[44px] min-w-[44px] transition-all duration-200 select-none relative group',
                'focus:outline-none focus-visible:ring-1 focus-visible:ring-white rounded-lg',
                active ? 'text-white' : 'text-text-muted hover:text-text-secondary'
              )}
              aria-current={active ? 'page' : undefined}
            >
              {/* Active glow indicator */}
              {active && (
                <div className="absolute top-1.5 w-7 h-0.5 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
              )}

              <div
                className={cn(
                  'p-1 rounded-md transition-transform',
                  active && 'scale-110'
                )}
              >
                <Icon
                  className={cn(
                    'w-5 h-5 transition-colors',
                    active ? 'stroke-[2.2px]' : 'stroke-[1.6px]'
                  )}
                />
              </div>

              <span
                className={cn(
                  'text-[10px] tracking-tight transition-all font-medium mt-0.5',
                  active ? 'font-semibold text-white' : 'text-text-muted'
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

