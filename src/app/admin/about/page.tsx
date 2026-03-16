import { AdminAboutEditor } from '@/app/admin/about/components/AdminAboutEditor';
import { DEFAULT_ABOUT_PAGE_CONTENT } from '@/lib/content/defaults';
import { getAboutPageContent } from '@/lib/content/repository';
import type { AboutPageContentDocument } from '@/lib/content/types';
import { getPublicProjectList } from '@/lib/projects/repository';
import type { ProjectSummary } from '@/lib/projects/types';
import { DEFAULT_SITE_SETTINGS } from '@/lib/settings/defaults';
import { getSiteSettings } from '@/lib/settings/repository';
import type { SiteIdentity } from '@/lib/settings/types';

export const dynamic = 'force-dynamic';

function fallbackContent(): AboutPageContentDocument {
  return {
    ...DEFAULT_ABOUT_PAGE_CONTENT,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function fallbackIdentity(): SiteIdentity {
  return DEFAULT_SITE_SETTINGS.identity;
}

function deriveToolTags(projects: ProjectSummary[]): string[] {
  const map = new Map<string, number>();
  for (const project of projects) {
    for (const tool of project.tools) {
      map.set(tool, (map.get(tool) ?? 0) + 1);
    }
  }

  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tool]) => tool);
}

export default async function AdminAboutPage() {
  let content = fallbackContent();
  let identity = fallbackIdentity();
  let derivedTools: string[] = [];
  try {
    const [aboutContent, siteSettings, projects] = await Promise.all([
      getAboutPageContent(),
      getSiteSettings(),
      getPublicProjectList(),
    ]);
    content = aboutContent;
    identity = siteSettings.identity;
    derivedTools = deriveToolTags(projects);
  } catch {
    content = fallbackContent();
    identity = fallbackIdentity();
    derivedTools = [];
  }

  return (
    <AdminAboutEditor
      initialContent={content}
      initialIdentity={identity}
      derivedTools={derivedTools}
    />
  );
}
