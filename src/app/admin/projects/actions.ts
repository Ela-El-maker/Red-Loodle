'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireAdminSession } from '@/lib/auth';
import {
  createProject,
  deleteProject,
  saveProjectDraft,
  setProjectVisibility,
  updateProject,
  uploadAssetMetadata,
} from '@/lib/projects/repository';
import { DEFAULT_PROJECT_CONTENT } from '@/data/project-content-seed';
import { safeRecordAdminEvent } from '@/lib/events/record';
import type {
  ProjectCategory,
  ProjectContentDocument,
  ProjectStatus,
  VisibilityRule,
} from '@/lib/projects/types';

const contentSchema: z.ZodType<ProjectContentDocument> = z.object({
  overview: z.string(),
  objective: z.string(),
  problem: z.string(),
  process: z.string(),
  decisions: z.string(),
  outcome: z.string(),
  lessons: z.string(),
  processSteps: z.array(
    z.object({
      number: z.string(),
      title: z.string(),
      description: z.string(),
      image: z.string().optional(),
      imageAlt: z.string().optional(),
    })
  ),
  decisionCards: z.array(
    z.object({
      decision: z.string(),
      why: z.string(),
      alternative: z.string(),
    })
  ),
  metrics: z.array(
    z.object({
      value: z.string(),
      label: z.string(),
    })
  ),
  timeline: z.array(
    z.object({
      date: z.string(),
      type: z.enum(['Started', 'Milestone', 'Pivot', 'Update', 'Completed']),
      title: z.string(),
      description: z.string(),
    })
  ),
  versions: z.array(
    z.object({
      tag: z.string(),
      date: z.string(),
      note: z.string(),
    })
  ),
  whatNext: z.object({
    plannedImprovements: z.array(z.string()),
    unresolvedIssues: z.array(z.string()),
    v2Ideas: z.array(z.string()),
  }),
  relatedSlugs: z.array(z.string()),
  gallery: z.array(
    z.object({
      src: z.string(),
      alt: z.string(),
      caption: z.string().optional(),
    })
  ),
});

const baseProjectSchema = z.object({
  slug: z.string().min(2),
  title: z.string().min(2),
  summary: z.string().min(2),
  status: z.enum(['Idea', 'Planning', 'Active', 'Completed', 'Paused', 'Archived']) as z.ZodType<ProjectStatus>,
  category: z.enum(['Design', 'Code', 'Writing', 'Research', 'Experiment']) as z.ZodType<ProjectCategory>,
  visibility: z.enum(['Public', 'Draft', 'Private']) as z.ZodType<VisibilityRule>,
  dateStarted: z.string().optional(),
  year: z.number().int().optional(),
  duration: z.string().optional(),
  role: z.string().optional(),
  tools: z.array(z.string()),
  coverImageUrl: z.string().optional(),
  liveUrl: z.string().optional(),
  repoUrl: z.string().optional(),
  caseStudyUrl: z.string().optional(),
  content: contentSchema.default(DEFAULT_PROJECT_CONTENT),
});

const updateSchema = baseProjectSchema.omit({ slug: true }).extend({
  projectId: z.string().min(1),
});

function revalidateProjectPaths(slug?: string) {
  revalidatePath('/home');
  revalidatePath('/archive');
  revalidatePath('/tags');
  revalidatePath('/admin/projects');
  if (slug) {
    revalidatePath(`/archive/${slug}`);
    revalidatePath(`/admin/projects/${slug}/edit`);
  }
}

export async function createProjectAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const parsed = baseProjectSchema.parse(input);
    const project = await createProject(parsed, session.user.id);
    await safeRecordAdminEvent({
      activity: {
        type: 'Project',
        actionLabel: 'PROJECT CREATED',
        targetType: 'project',
        targetId: project.id,
        targetTitle: project.title,
        detail: `Created with status ${project.status} and visibility ${project.visibility}.`,
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
        after: project,
      },
      notification: {
        type: 'Project',
        title: `Project created: ${project.title}`,
        description: `Status: ${project.status} · Visibility: ${project.visibility}`,
        relatedTargetType: 'project',
        relatedTargetId: project.id,
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
      },
    });
    revalidateProjectPaths(project.slug);
    return { ok: true as const, data: project };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : 'Failed to create project.',
    };
  }
}

export async function saveProjectDraftAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const payload = typeof input === 'object' && input !== null ? input : {};
    const parsed = baseProjectSchema.parse({ ...payload, visibility: 'Draft' });
    const project = await saveProjectDraft(parsed, session.user.id);
    await safeRecordAdminEvent({
      activity: {
        type: 'Project',
        actionLabel: 'PROJECT DRAFT SAVED',
        targetType: 'project',
        targetId: project.id,
        targetTitle: project.title,
        detail: 'Draft saved.',
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
      },
    });
    revalidateProjectPaths(project.slug);
    return { ok: true as const, data: project };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : 'Failed to save draft.',
    };
  }
}

export async function updateProjectAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const parsed = updateSchema.parse(input);

    const project = await updateProject(
      parsed.projectId,
      {
        title: parsed.title,
        summary: parsed.summary,
        status: parsed.status,
        category: parsed.category,
        visibility: parsed.visibility,
        dateStarted: parsed.dateStarted,
        year: parsed.year,
        duration: parsed.duration,
        role: parsed.role,
        tools: parsed.tools,
        coverImageUrl: parsed.coverImageUrl,
        liveUrl: parsed.liveUrl,
        repoUrl: parsed.repoUrl,
        caseStudyUrl: parsed.caseStudyUrl,
        content: parsed.content,
      },
      session.user.id
    );
    await safeRecordAdminEvent({
      activity: {
        type: 'Project',
        actionLabel: 'PROJECT UPDATED',
        targetType: 'project',
        targetId: project.id,
        targetTitle: project.title,
        detail: `Updated status ${project.status} and visibility ${project.visibility}.`,
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
        after: project,
      },
      notification: {
        type: 'Project',
        title: `Project updated: ${project.title}`,
        description: `Status: ${project.status} · Visibility: ${project.visibility}`,
        relatedTargetType: 'project',
        relatedTargetId: project.id,
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
      },
    });

    revalidateProjectPaths(project.slug);
    return { ok: true as const, data: project };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : 'Failed to update project.',
    };
  }
}

export async function setProjectVisibilityAction(projectId: string, visibility: VisibilityRule, slug?: string) {
  try {
    const session = await requireAdminSession();
    const project = await setProjectVisibility(projectId, visibility, session.user.id);
    await safeRecordAdminEvent({
      activity: {
        type: 'Project',
        actionLabel: 'PROJECT VISIBILITY UPDATED',
        targetType: 'project',
        targetId: project.id,
        targetTitle: project.title,
        detail: `Visibility set to ${project.visibility}.`,
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
      },
      notification: {
        type: 'Project',
        title: `Visibility changed: ${project.title}`,
        description: `Now ${project.visibility}`,
        relatedTargetType: 'project',
        relatedTargetId: project.id,
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
      },
    });
    revalidateProjectPaths(slug ?? project.slug);
    return { ok: true as const, data: project };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : 'Failed to update visibility.',
    };
  }
}

export async function deleteProjectAction(projectId: string, slug?: string) {
  try {
    const session = await requireAdminSession();
    const deleted = await deleteProject(projectId);
    await safeRecordAdminEvent({
      activity: {
        type: 'Project',
        actionLabel: 'PROJECT DELETED',
        targetType: 'project',
        targetId: deleted.id,
        targetTitle: deleted.slug,
        detail: 'Project permanently removed.',
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
      },
      notification: {
        type: 'Project',
        title: `Project deleted: ${deleted.slug}`,
        description: 'Project removed from archive.',
        relatedTargetType: 'project',
        relatedTargetId: deleted.id,
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
      },
    });
    revalidateProjectPaths(slug ?? deleted.slug);
    return { ok: true as const, data: deleted };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : 'Failed to delete project.',
    };
  }
}

const uploadMetaSchema = z.object({
  projectId: z.string().min(1),
  key: z.string().min(1),
  publicUrl: z
    .string()
    .min(1)
    .refine(
      (value) =>
        value.startsWith('/uploads/') ||
        z.string().url().safeParse(value).success,
      {
        message: 'publicUrl must be an absolute URL or local /uploads path.',
      }
    ),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().nonnegative(),
  kind: z.string().min(1),
});

export async function uploadAssetMetadataAction(input: unknown) {
  try {
    const session = await requireAdminSession();
    const actorLabel = session.user.name ?? session.user.email ?? 'Admin';
    const parsed = uploadMetaSchema.parse(input);

    const asset = await uploadAssetMetadata({
      ...parsed,
      actorId: session.user.id,
    });
    await safeRecordAdminEvent({
      activity: {
        type: 'Media',
        actionLabel: 'MEDIA ATTACHED',
        targetType: 'project_asset',
        targetId: asset.id,
        targetTitle: asset.key,
        detail: `Attached media to project ${parsed.projectId}.`,
        actorId: session.user.id,
        actorLabel,
        after: asset,
      },
      notification: {
        type: 'Media',
        title: 'Media attached to project',
        description: asset.key,
        relatedTargetType: 'project_asset',
        relatedTargetId: asset.id,
        actorId: session.user.id,
        actorLabel,
      },
    });

    revalidatePath(`/admin/projects/${parsed.projectId}`);

    return { ok: true as const, data: asset };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : 'Failed to attach media.',
    };
  }
}

