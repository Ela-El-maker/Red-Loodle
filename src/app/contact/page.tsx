import type { Metadata } from 'next';

import Header from '@/components/Header';
import SiteFooter from '@/components/SiteFooter';
import { buildPageMetadata } from '@/lib/seo';
import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';

import ContactClientPage from './ContactClientPage';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { siteInfo } = await getPublicSiteSettingsSnapshot();
  const title = `Contact - ${siteInfo.siteName}`;
  return buildPageMetadata({
    title,
    description: `Reach ${siteInfo.siteName}. ${siteInfo.tagline}`,
    siteName: siteInfo.siteName,
    path: '/contact',
    keywords: [siteInfo.siteName, 'contact', 'project inquiry'],
  });
}

export default async function ContactPage() {
  const { siteInfo } = await getPublicSiteSettingsSnapshot();

  return (
    <div className="min-h-screen bg-void flex flex-col">
      <Header />
      <ContactClientPage
        siteName={siteInfo.siteName}
        tagline={siteInfo.tagline}
      />
      <SiteFooter />
    </div>
  );
}

