'use client';

import React from 'react';
import Link from 'next/link';
import { Home, Compass } from 'lucide-react';
import { SEOHead } from '../components/seo/SEOHead';
import { Button } from '../components/common/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="404 — Page Not Found"
        description="The requested page could not be located on EmityTools."
        canonical="/404"
      />

      <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 py-16 text-center">
        <div className="max-w-md mx-auto">
          <span className="text-6xl sm:text-8xl font-black font-mono text-white/10 tracking-widest block mb-4">
            404
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Page Not Found
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-3 leading-relaxed">
            The page you are looking for has been relocated, renamed, or does not exist.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/" className="w-full sm:w-auto">
              <Button variant="primary" size="md" className="w-full" leftIcon={<Home className="w-4 h-4" />}>
                Return Home
              </Button>
            </Link>
            <Link href="/tools" className="w-full sm:w-auto">
              <Button variant="outline" size="md" className="w-full" leftIcon={<Compass className="w-4 h-4" />}>
                Explore Tools
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
