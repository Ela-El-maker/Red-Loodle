import Header from '@/components/Header';
import SiteFooter from '@/components/SiteFooter';
import { getCachedPublicProjectList } from '@/lib/projects/public';
import { getPublicSiteSettingsSnapshot } from '@/lib/settings/public';

import ArchiveClientPage from './ArchiveClientPage';

export const dynamic = 'force-dynamic';

export default async function ArchivePage() {
  const [{ siteInfo, displayPreferences }, projects] = await Promise.all([
    getPublicSiteSettingsSnapshot(),
    getCachedPublicProjectList(),
  ]);

  return (
    <div className="relative bg-void min-h-screen scanlines">
      <div className="noise-overlay" aria-hidden="true" />
      <Header />
      <ArchiveClientPage
        siteName={siteInfo.siteName}
        defaultSortOrder={displayPreferences.sortOrder}
        defaultProjectsPerPage={displayPreferences.projectsPerPage}
        initialProjects={projects}
      />
      <SiteFooter />
    </div>
  );
}

