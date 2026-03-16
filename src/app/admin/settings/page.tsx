import { AdminSettingsEditor } from '@/app/admin/settings/components/AdminSettingsEditor';
import { requireAdminSession } from '@/lib/auth';
import { DEFAULT_SITE_SETTINGS } from '@/lib/settings/defaults';
import { getSiteSettings } from '@/lib/settings/repository';
import type { SiteSettingsDocument } from '@/lib/settings/types';

export const dynamic = 'force-dynamic';

function fallbackSettings(): SiteSettingsDocument {
  return {
    ...DEFAULT_SITE_SETTINGS,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export default async function AdminSettingsPage() {
  const session = await requireAdminSession();
  const initialAdminEmail = session.user.email ?? '';

  let settings = fallbackSettings();
  try {
    settings = await getSiteSettings();
  } catch {
    settings = fallbackSettings();
  }

  return (
    <AdminSettingsEditor
      initialSettings={settings}
      initialAdminEmail={initialAdminEmail}
    />
  );
}
