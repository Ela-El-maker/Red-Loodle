import { ProjectEditorForm } from '@/app/admin/projects/components/ProjectEditorForm';
import { getAdminProjectLookup } from '@/lib/projects/repository';
import type { ProjectLookup } from '@/lib/projects/types';
import { getSiteSettings } from '@/lib/settings/repository';

export default async function NewProjectPage() {
  let defaultVisibility: 'Public' | 'Draft' | 'Private' = 'Draft';
  try {
    const settings = await getSiteSettings();
    defaultVisibility = settings.visibilityDefaults.defaultNewProjectVisibility;
  } catch {
    defaultVisibility = 'Draft';
  }
  let projectLookup: ProjectLookup[] = [];
  try {
    projectLookup = await getAdminProjectLookup();
  } catch {
    projectLookup = [];
  }

  return (
    <ProjectEditorForm
      mode="create"
      createDefaults={{ visibility: defaultVisibility }}
      projectLookup={projectLookup}
    />
  );
}

