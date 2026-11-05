'use client';

import React, { useEffect } from 'react';
import { BreadcrumbItem } from '../../types';

interface SEOHeadProps {
  title?: string;
  description?: string;
  canonical?: string;
  ogType?: 'website' | 'article';
  breadcrumbs?: BreadcrumbItem[];
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description = 'Discover powerful online tools designed to simplify everyday tasks, save time and help you work smarter. An EmityGate product created by WaizMarco.',
  canonical,
  ogType = 'website',
  breadcrumbs,
  jsonLd,
}) => {
  const siteUrl = 'https://emitytools.com';
  const pageTitle = title
    ? `${title} — EmityTools`
    : 'EmityTools — Powerful tools. Simpler workflows.';
  const currentUrl = canonical ? `${siteUrl}${canonical}` : siteUrl;

  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  // Base Schema: Organization + WebSite + Person
  const baseSchemas: Array<Record<string, unknown>> = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'EmityGate',
      url: 'https://emitytools.com',
      brand: {
        '@type': 'Brand',
        name: 'EmityTools',
      },
      founder: {
        '@type': 'Person',
        name: 'WaizMarco',
        jobTitle: 'Founder & Creator',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'EmityTools',
      url: 'https://emitytools.com',
      description: 'Powerful online tools designed to simplify everyday tasks, save time and help you work smarter.',
      creator: {
        '@type': 'Person',
        name: 'WaizMarco',
      },
      publisher: {
        '@type': 'Organization',
        name: 'EmityGate',
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://emitytools.com/tools?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'WaizMarco',
      jobTitle: 'Founder and Creator',
      worksFor: {
        '@type': 'Organization',
        name: 'EmityGate',
      },
      description: 'Founder and creator of EmityTools, built under the EmityGate product brand.',
    },
  ];

  if (breadcrumbs && breadcrumbs.length > 0) {
    baseSchemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: siteUrl,
        },
        ...breadcrumbs.map((b, index) => ({
          '@type': 'ListItem',
          position: index + 2,
          name: b.label,
          item: b.href ? `${siteUrl}${b.href}` : undefined,
        })),
      ],
    });
  }

  const allSchemas = jsonLd
    ? Array.isArray(jsonLd)
      ? [...baseSchemas, ...jsonLd]
      : [...baseSchemas, jsonLd]
    : baseSchemas;

  return (
    <>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={currentUrl} />

      {/* Open Graph */}
      <meta property="og:site_name" content="EmityTools" />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:type" content={ogType} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={description} />

      {/* Structured Data JSON-LD */}
      {allSchemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
};
