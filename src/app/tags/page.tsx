import Header from '@/components/Header';
import SiteFooter from '@/components/SiteFooter';
import { getCachedPublicProjectList } from '@/lib/projects/public';
import type { ProjectSummary } from '@/lib/projects/types';
import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';

import TagsClientPage from './TagsClientPage';

export const dynamic = 'force-dynamic';

export default async function TagsPage() {
  const { siteInfo } = await getPublicSiteSettingsSnapshot();
  let projects: ProjectSummary[] = [];
  try {
    projects = await getCachedPublicProjectList();
  } catch {
    projects = [];
  }

  return (
    <div className="relative bg-void min-h-screen scanlines">
      <div className="noise-overlay" aria-hidden="true" />
      <Header />
      <TagsClientPage siteName={siteInfo.siteName} initialProjects={projects} />
      <SiteFooter />
    </div>
  );
}
