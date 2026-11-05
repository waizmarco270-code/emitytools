'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Bookmark, X } from 'lucide-react';
import { TOOLS, CATEGORIES } from '../data/toolsData';
import { ToolCard } from '../components/common/ToolCard';
import { EmptyState } from '../components/common/EmptyState';
import { SEOHead } from '../components/seo/SEOHead';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';

export const ExplorePage: React.FC = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialCategory = searchParams?.get('category') || 'All';
  const initialQuery = searchParams?.get('q') || '';
  const initialFilter = searchParams?.get('filter') || '';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState<boolean>(initialFilter === 'favorites');

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('emity_favorites') || '[]');
    } catch {
      return [];
    }
  });

  // Keep state in sync with query params if url changes
  useEffect(() => {
    const cat = searchParams?.get('category') || 'All';
    const q = searchParams?.get('q') || '';
    const f = searchParams?.get('filter') || '';
    setSelectedCategory(cat);
    setSearchQuery(q);
    setShowFavoritesOnly(f === 'favorites');
  }, [searchParams]);

  const handleToggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem('emity_favorites', JSON.stringify(next));
      return next;
    });
  };

  const filteredTools = useMemo(() => {
    return TOOLS.filter((tool) => {
      // Category filter
      if (selectedCategory !== 'All' && tool.category !== selectedCategory) {
        return false;
      }
      // Favorites filter
      if (showFavoritesOnly && !favorites.includes(tool.id)) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = tool.name.toLowerCase().includes(q);
        const matchesDesc = tool.description.toLowerCase().includes(q);
        const matchesCategory = tool.category.toLowerCase().includes(q);
        const matchesFeatures = tool.features.some((f) => f.toLowerCase().includes(q));
        if (!matchesName && !matchesDesc && !matchesCategory && !matchesFeatures) {
          return false;
        }
      }
      return true;
    });
  }, [selectedCategory, showFavoritesOnly, searchQuery, favorites]);

  const updateCategory = (category: string) => {
    setSelectedCategory(category);
    setShowFavoritesOnly(false);
    const newParams = new URLSearchParams(searchParams ? searchParams.toString() : '');
    if (category === 'All') newParams.delete('category');
    else newParams.set('category', category);
    newParams.delete('filter');
    router.push(`/tools${newParams.toString() ? `?${newParams.toString()}` : ''}`);
  };

  const toggleFavoritesFilter = () => {
    const nextVal = !showFavoritesOnly;
    setShowFavoritesOnly(nextVal);
    const newParams = new URLSearchParams(searchParams ? searchParams.toString() : '');
    if (nextVal) {
      newParams.set('filter', 'favorites');
    } else {
      newParams.delete('filter');
    }
    router.push(`/tools${newParams.toString() ? `?${newParams.toString()}` : ''}`);
  };

  const clearAllFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setShowFavoritesOnly(false);
    router.push('/tools');
  };

  return (
    <>
      <SEOHead
        title="Explore All Tools"
        description="Browse all 12 curated online tools for documents, images, QR codes, proprietary encryption, business invoicing, and financial calculations. Client-side, fast, and privacy-conscious."
        canonical="/tools"
        breadcrumbs={[{ label: 'Explore Tools', href: '/tools' }]}
      />

      <div className="max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: 'Explore Tools' }]} />

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl 2xl:text-5xl font-extrabold text-white tracking-tight">
            Explore All Tools
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-2 max-w-2xl leading-relaxed">
            Discover our collection of 12 production tools engineered for precision, speed, and privacy. Filter by category or search by specific capability.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md 2xl:max-w-lg">
            <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                const p = new URLSearchParams(searchParams ? searchParams.toString() : '');
                if (e.target.value) p.set('q', e.target.value);
                else p.delete('q');
                router.push(`/tools${p.toString() ? `?${p.toString()}` : ''}`);
              }}
              placeholder="Filter by name, keyword or task..."
              className="w-full bg-surface text-sm text-white placeholder:text-text-muted pl-10 pr-9 py-2.5 rounded-xl border border-border hover:border-border-hover focus:border-white/40 focus:ring-1 focus:ring-white/40 outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  const p = new URLSearchParams(searchParams ? searchParams.toString() : '');
                  p.delete('q');
                  router.push(`/tools${p.toString() ? `?${p.toString()}` : ''}`);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Filter actions */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <button
              type="button"
              onClick={toggleFavoritesFilter}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors shrink-0 ${
                showFavoritesOnly
                  ? 'bg-white text-black border-white font-semibold'
                  : 'bg-surface text-text-secondary border-border hover:border-border-hover hover:text-white'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${showFavoritesOnly ? 'fill-black' : ''}`} />
              <span>Favorites ({favorites.length})</span>
            </button>

            {(selectedCategory !== 'All' || searchQuery || showFavoritesOnly) && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-3 py-2 rounded-xl text-xs text-text-muted hover:text-white bg-surface border border-border hover:border-border-hover transition-colors shrink-0"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          <button
            type="button"
            onClick={() => updateCategory('All')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all shrink-0 ${
              selectedCategory === 'All' && !showFavoritesOnly
                ? 'bg-white text-black font-semibold'
                : 'bg-surface text-text-secondary border border-border hover:border-border-hover hover:text-white'
            }`}
          >
            All Tools ({TOOLS.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = TOOLS.filter((t) => t.category === cat.name).length;
            const isSelected = selectedCategory === cat.name && !showFavoritesOnly;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => updateCategory(cat.name)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all shrink-0 ${
                  isSelected
                    ? 'bg-white text-black font-semibold'
                    : 'bg-surface text-text-secondary border border-border hover:border-border-hover hover:text-white'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between text-xs text-text-muted mb-6">
          <span>
            Showing <strong className="text-white font-mono">{filteredTools.length}</strong> of{' '}
            {TOOLS.length} tools
          </span>
          {showFavoritesOnly && (
            <span className="text-text-secondary">Filtering saved favorites</span>
          )}
        </div>

        {/* Tool Cards Grid */}
        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 3xl:grid-cols-4 gap-5 sm:gap-6">
            {filteredTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={favorites.includes(tool.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No matching tools found"
            description="We couldn't find any tools matching your current category and search criteria."
            actionLabel="View all tools"
            onAction={clearAllFilters}
          />
        )}
      </div>
    </>
  );
};
