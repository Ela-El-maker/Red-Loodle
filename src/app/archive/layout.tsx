import type { Metadata } from 'next';
import React from 'react';

import { buildPageMetadata } from '@/lib/seo';
import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { siteInfo } = await getPublicSiteSettingsSnapshot();
  const title = `Archive - ${siteInfo.siteName}`;
  return buildPageMetadata({
    title,
    description: `All projects, documented from start to finish in ${siteInfo.siteName}.`,
    siteName: siteInfo.siteName,
    path: '/archive',
    keywords: [siteInfo.siteName, 'archive', 'projects', 'case studies'],
  });
}

export default function ArchiveLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

