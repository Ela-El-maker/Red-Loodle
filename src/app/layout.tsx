import React from 'react';
import type { Metadata, Viewport } from 'next';

import PageTransition from '@/components/PageTransition';
import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';
import { absoluteUrl } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';
import '../styles/tailwind.css';

function normalizeIconUrl(value: string | undefined, fallback: string) {
  const trimmed = value?.trim();
  if (!trimmed) return fallback;
  return trimmed;
}

function toAbsoluteAssetUrl(urlOrPath: string) {
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  return absoluteUrl(urlOrPath);
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#05060a',
};

export async function generateMetadata(): Promise<Metadata> {
  const { siteInfo } = await getPublicSiteSettingsSnapshot();
  const title = `${siteInfo.siteName} - Project Command Center`;
  const faviconUrl = normalizeIconUrl(siteInfo.faviconUrl, '/favicon.ico');
  const appIconUrl = normalizeIconUrl(siteInfo.appIconUrl, '/icon-512.png');
  const socialImageUrl = toAbsoluteAssetUrl(appIconUrl);
  const faviconIconEntry = faviconUrl.toLowerCase().endsWith('.ico')
    ? { url: faviconUrl, type: 'image/x-icon' as const }
    : { url: faviconUrl };

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: siteInfo.siteName,
    title,
    description: siteInfo.tagline,
    manifest: '/manifest.webmanifest',
    keywords: [
      siteInfo.siteName,
      'documentation',
      'project archive',
      'portfolio',
      'case study',
      'engineering process',
    ],
    alternates: {
      canonical: absoluteUrl('/home'),
    },
    openGraph: {
      type: 'website',
      siteName: siteInfo.siteName,
      title,
      description: siteInfo.tagline,
      url: absoluteUrl('/home'),
      images: [{ url: socialImageUrl }],
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: siteInfo.tagline,
      images: [socialImageUrl],
    },
    icons: {
      icon: [
        faviconIconEntry,
        { url: appIconUrl },
      ],
      shortcut: [faviconUrl],
      apple: [{ url: appIconUrl }],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <PageTransition />
        {children}
      </body>
    </html>
  );
}
