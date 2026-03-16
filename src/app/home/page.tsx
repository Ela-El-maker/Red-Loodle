import type { Metadata } from 'next';

import Header from '@/components/Header';
import SiteFooter from '@/components/SiteFooter';
import { getPublicHomePageContent } from '@/lib/content/public';
import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';
import { absoluteUrl, buildPageMetadata } from '@/lib/seo';

import FeaturedProjects from './components/FeaturedProjects';
import HeroSection from './components/HeroSection';
import QuoteBreather from './components/QuoteBreather';
import StatusStrip from './components/StatusStrip';
import WhatThisDocuments from './components/WhatThisDocuments';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { siteInfo } = await getPublicSiteSettingsSnapshot();
  const title = `${siteInfo.siteName} - Project Command Center`;
  return buildPageMetadata({
    title,
    description: siteInfo.tagline,
    siteName: siteInfo.siteName,
    path: '/home',
    keywords: [siteInfo.siteName, 'portfolio', 'project archive', 'documentation'],
  });
}

export default async function HomePage() {
  const [{ siteInfo, identity, socialLinks }, homeContent] = await Promise.all([
    getPublicSiteSettingsSnapshot(),
    getPublicHomePageContent(),
  ]);
  const sameAs = socialLinks
    .map((link) => link.url.trim())
    .filter(Boolean);
  const personName = identity.fullName || siteInfo.siteName;
  const personDescription = identity.shortBio || siteInfo.tagline;
  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteInfo.siteName,
    url: absoluteUrl('/home'),
    description: siteInfo.tagline,
    inLanguage: 'en',
  };
  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: personName,
    description: personDescription,
    url: absoluteUrl('/about'),
    image: identity.avatarUrl || undefined,
    sameAs,
  };

  return (
    <div className="relative bg-void min-h-screen scanlines">
      <div className="noise-overlay" aria-hidden="true" />
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      <main>
        <HeroSection
          siteName={siteInfo.siteName}
          tagline={siteInfo.tagline}
          heroLabel={homeContent.heroLabel}
          heroDescription={homeContent.heroDescription}
        />
        <StatusStrip />
        <FeaturedProjects />
        <WhatThisDocuments
          title={homeContent.whatSectionTitle}
          description={homeContent.whatSectionDescription}
          pillars={homeContent.pillars}
        />
        <QuoteBreather
          siteName={siteInfo.siteName}
          tagline={siteInfo.tagline}
          quoteText={homeContent.quoteText}
        />
      </main>

      <SiteFooter />
    </div>
  );
}

