import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ProjectEditorForm } from '@/app/admin/projects/components/ProjectEditorForm';
import {
  getAdminProjectAssetList,
  getAdminProjectBySlug,
  getAdminProjectLookup,
} from '@/lib/projects/repository';
import type { ProjectLookup } from '@/lib/projects/types';

export const dynamic = 'force-dynamic';

export default async function EditProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getAdminProjectBySlug(slug);

  if (!project) {
    notFound();
  }
  const projectAssets = await getAdminProjectAssetList({
    projectId: project.id,
    limit: 200,
  });
  let projectLookup: ProjectLookup[] = [];
  try {
    projectLookup = await getAdminProjectLookup();
  } catch {
    projectLookup = [];
  }

  return (
    <div className="space-y-4">
      <Link
        href="/admin/projects"
        className="inline-flex font-mono text-[10px] tracking-[0.15em] uppercase text-indigo-bright hover:text-raw-white transition-colors"
      >
        Back to Projects
      </Link>
      <ProjectEditorForm
        mode="edit"
        initial={project}
        assets={projectAssets}
        projectLookup={projectLookup}
      />
    </div>
  );
}

