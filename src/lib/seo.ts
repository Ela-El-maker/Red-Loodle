import type { Metadata } from 'next';

import { SITE_URL } from '@/lib/site';

const DEFAULT_OG_IMAGE_PATH = '/assets/images/app_logo.png';

function normalizePath(path: string) {
  if (!path) return '';
  return path.startsWith('/') ? path : `/${path}`;
}

function toAbsoluteUrl(urlOrPath?: string | null) {
  if (!urlOrPath) return undefined;
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  return `${SITE_URL}${normalizePath(urlOrPath)}`;
}

export function absoluteUrl(path = '') {
  return `${SITE_URL}${normalizePath(path)}`;
}

export function buildPageMetadata(input: {
  title: string;
  description: string;
  siteName: string;
  path: string;
  keywords?: string[];
  image?: string | null;
  type?: 'website' | 'article';
  noIndex?: boolean;
}): Metadata {
  const canonical = absoluteUrl(input.path);
  const ogImage = toAbsoluteUrl(input.image) ?? absoluteUrl(DEFAULT_OG_IMAGE_PATH);
  const robots = input.noIndex
    ? { index: false, follow: false, nocache: true }
    : { index: true, follow: true };

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords,
    robots,
    alternates: {
      canonical,
    },
    openGraph: {
      type: input.type ?? 'website',
      siteName: input.siteName,
      title: input.title,
      description: input.description,
      url: canonical,
      images: [{ url: ogImage }],
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [ogImage],
    },
  };
}
