import type { Metadata } from 'next';

import { getCachedPublicProjectBySlug } from '@/lib/projects/public';
import { buildPageMetadata } from '@/lib/seo';
import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { siteInfo } = await getPublicSiteSettingsSnapshot();

  let project = null;
  try {
    project = await getCachedPublicProjectBySlug(slug);
  } catch {
    project = null;
  }

  const title = project
    ? `${project.title} - ${siteInfo.siteName}`
    : `Project - ${siteInfo.siteName}`;
  const description =
    project?.summary || `A documented project in the ${siteInfo.siteName} archive.`;

  return buildPageMetadata({
    title,
    description,
    siteName: siteInfo.siteName,
    path: `/archive/${slug}`,
    type: 'article',
    image: project?.coverImageUrl,
    keywords: project ? [project.title, ...project.tools] : [siteInfo.siteName, 'project'],
    noIndex: !project,
  });
}

export default function ArchiveSlugLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
