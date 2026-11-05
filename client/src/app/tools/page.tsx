import React, { Suspense } from 'react';
import { ExplorePage } from '@/views/ExplorePage';

export default function ToolsCatalogPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-text-muted text-sm">Loading tools...</div>}>
      <ExplorePage />
    </Suspense>
  );
}
