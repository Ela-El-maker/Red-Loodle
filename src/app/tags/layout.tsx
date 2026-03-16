import React from 'react';
import type { Metadata } from 'next';

import { buildPageMetadata } from '@/lib/seo';
import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { siteInfo } = await getPublicSiteSettingsSnapshot();
  const title = `Tags and Tools - ${siteInfo.siteName}`;
  return buildPageMetadata({
    title,
    description: `Tool index derived from public ${siteInfo.siteName} projects.`,
    siteName: siteInfo.siteName,
    path: '/tags',
    keywords: [siteInfo.siteName, 'tags', 'tools', 'technology index'],
  });
}

export default function TagsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
