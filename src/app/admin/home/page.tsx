import { AdminHomeEditor } from '@/app/admin/home/components/AdminHomeEditor';
import { DEFAULT_HOME_PAGE_CONTENT } from '@/lib/content/defaults';
import { getHomePageContent } from '@/lib/content/repository';
import type { HomePageContentDocument } from '@/lib/content/types';

export const dynamic = 'force-dynamic';

function fallbackContent(): HomePageContentDocument {
  return {
    ...DEFAULT_HOME_PAGE_CONTENT,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export default async function AdminHomePage() {
  let content = fallbackContent();
  try {
    content = await getHomePageContent();
  } catch {
    content = fallbackContent();
  }

  return <AdminHomeEditor initialContent={content} />;
}
