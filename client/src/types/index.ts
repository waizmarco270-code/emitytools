export type ToolCategory =
  | 'Premium'
  | 'Audio & Video'
  | 'Documents'
  | 'Images'
  | 'Productivity'
  | 'Business'
  | 'Finance'
  | 'Text Utilities';

export interface ToolColorTheme {
  primary: string;
  badgeClass: string;
  iconClass: string;
  borderHoverClass: string;
  glowGradient: string;
}

export interface ToolMetadata {
  id: string;
  name: string;
  slug: string;
  description: string;
  longDescription: string;
  category: ToolCategory;
  iconName: string;
  badge?: string;
  features: string[];
  isPopular?: boolean;
  status: 'available' | 'in-development' | 'beta';
  privacyNote: string;
  colorTheme?: ToolColorTheme;
}

export interface CategoryInfo {
  name: ToolCategory;
  slug: string;
  description: string;
  iconName: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'Platform' | 'Tools' | 'Privacy' | 'File Processing' | 'Accounts' | 'Subscriptions' | 'Payments' | 'Support';
}

export interface NavItem {
  label: string;
  href: string;
  badge?: string;
  iconName?: string;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  ogType?: 'website' | 'article';
  schema?: Record<string, unknown> | Array<Record<string, unknown>>;
  breadcrumbs?: BreadcrumbItem[];
}

