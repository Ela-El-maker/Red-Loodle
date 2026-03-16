import React from 'react';
import type { Metadata } from 'next';

import { buildPageMetadata } from '@/lib/seo';
import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { siteInfo } = await getPublicSiteSettingsSnapshot();
  const title = `Reflections - ${siteInfo.siteName}`;
  return buildPageMetadata({
    title,
    description: `Process notes, patterns, and lessons across ${siteInfo.siteName} projects.`,
    siteName: siteInfo.siteName,
    path: '/reflections',
    keywords: [siteInfo.siteName, 'reflections', 'lessons learned', 'process notes'],
  });
}

export default function ReflectionsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
