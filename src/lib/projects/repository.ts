import {
  Prisma,
  ProjectCategory as DbProjectCategory,
  ProjectStatus as DbProjectStatus,
  ProjectVisibility as DbProjectVisibility,
} from '@prisma/client';

import { DEFAULT_PROJECT_CONTENT } from '@/data/project-content-seed';
import { prisma } from '@/lib/prisma';
import type {
  AdminProjectAsset,
  ProjectAsset,
  ProjectAssetFilters,
  ProjectLookup,
  ProjectContentDocument,
  ProjectDetail,
  ProjectFilters,
  ProjectSummary,
  UpsertProjectInput,
  VisibilityRule,
  ProjectStatus,
  ProjectCategory,
} from '@/lib/projects/types';

const statusToDb: Record<ProjectStatus, DbProjectStatus> = {
  Idea: 'IDEA',
  Planning: 'PLANNING',
  Active: 'ACTIVE',
  Completed: 'COMPLETED',
  Paused: 'PAUSED',
  Archived: 'ARCHIVED',
};

const statusFromDb: Record<DbProjectStatus, ProjectStatus> = {
  IDEA: 'Idea',
  PLANNING: 'Planning',
  ACTIVE: 'Active',
  COMPLETED: 'Completed',
  PAUSED: 'Paused',
  ARCHIVED: 'Archived',
};

const categoryToDb: Record<ProjectCategory, DbProjectCategory> = {
  Design: 'DESIGN',
  Code: 'CODE',
  Writing: 'WRITING',
  Research: 'RESEARCH',
  Experiment: 'EXPERIMENT',
};

const categoryFromDb: Record<DbProjectCategory, ProjectCategory> = {
  DESIGN: 'Design',
  CODE: 'Code',
  WRITING: 'Writing',
  RESEARCH: 'Research',
  EXPERIMENT: 'Experiment',
};

const visibilityToDb: Record<VisibilityRule, DbProjectVisibility> = {
  Public: 'PUBLIC',
  Draft: 'DRAFT',
  Private: 'PRIVATE',
};

const visibilityFromDb: Record<DbProjectVisibility, VisibilityRule> = {
  PUBLIC: 'Public',
  DRAFT: 'Draft',
  PRIVATE: 'Private',
};

function deriveYear(dateStarted?: string, fallback?: number): number {
  if (fallback && Number.isFinite(fallback)) return fallback;
  const maybe = dateStarted?.slice(0, 4);
  const year = Number(maybe);
  if (Number.isFinite(year) && year > 1900 && year < 3000) return year;
  return new Date().getFullYear();
}

function normalizeContent(content: unknown): ProjectContentDocument {
  if (!content || typeof content !== 'object') return { ...DEFAULT_PROJECT_CONTENT };
  const raw = content as Partial<ProjectContentDocument>;
  return {
    ...DEFAULT_PROJECT_CONTENT,
    ...raw,
    whatNext: {
      ...DEFAULT_PROJECT_CONTENT.whatNext,
      ...(raw.whatNext ?? {}),
    },
    processSteps: Array.isArray(raw.processSteps) ? raw.processSteps : [],
    decisionCards: Array.isArray(raw.decisionCards) ? raw.decisionCards : [],
    metrics: Array.isArray(raw.metrics) ? raw.metrics : [],
    timeline: Array.isArray(raw.timeline) ? raw.timeline : [],
    versions: Array.isArray(raw.versions) ? raw.versions : [],
    relatedSlugs: Array.isArray(raw.relatedSlugs) ? raw.relatedSlugs : [],
    gallery: Array.isArray(raw.gallery) ? raw.gallery : [],
  };
}

function mapProject(
  project: Prisma.ProjectGetPayload<{ include: { content: true; assets: true } }>
): ProjectDetail {
  const content = normalizeContent(project.content?.content);
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    status: statusFromDb[project.status],
    category: categoryFromDb[project.category],
    visibility: visibilityFromDb[project.visibility],
    dateStarted: project.dateStarted ?? '',
    year: project.year,
    duration: project.duration ?? '',
    role: project.role ?? '',
    tools: project.tools,
    coverImageUrl: project.coverImageUrl ?? '',
    liveUrl: project.liveUrl ?? '',
    repoUrl: project.repoUrl ?? '',
    caseStudyUrl: project.caseStudyUrl ?? '',
    publishedAt: project.publishedAt?.toISOString() ?? null,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
    content: {
      ...content,
      gallery: content.gallery,
    },
  };
}

function toSummary(detail: ProjectDetail): ProjectSummary {
  return detail;
}

function asPrismaJson(content: ProjectContentDocument): Prisma.InputJsonValue {
  return content as unknown as Prisma.InputJsonValue;
}

async function getProjectDetailById(projectId: string): Promise<ProjectDetail> {
  const row = await prisma.project.findUnique({
    where: { id: projectId },
    include: { content: true, assets: true },
  });

  if (!row) {
    throw new Error('Project not found.');
  }

  return mapProject(row);
}

function applyFilters(filters: ProjectFilters | undefined, publicOnly: boolean): Prisma.ProjectWhereInput {
  const where: Prisma.ProjectWhereInput = {};
  if (publicOnly) {
    where.visibility = 'PUBLIC';
  }

  if (!filters) return where;

  if (filters.status) where.status = statusToDb[filters.status];
  if (filters.category) where.category = categoryToDb[filters.category];
  if (filters.visibility && !publicOnly) where.visibility = visibilityToDb[filters.visibility];
  if (filters.year) where.year = filters.year;
  if (filters.tool) where.tools = { has: filters.tool };
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { summary: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  return where;
}

export async function getAdminProjectList(filters?: ProjectFilters): Promise<ProjectSummary[]> {
  const rows = await prisma.project.findMany({
    where: applyFilters(filters, false),
    include: { content: true, assets: true },
    orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
    take: filters?.limit,
  });
  return rows.map((row) => toSummary(mapProject(row)));
}

export async function getAdminProjectListPage(
  filters: ProjectFilters | undefined,
  page: number,
  pageSize: number
): Promise<{
  projects: ProjectSummary[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const safePageSize = Math.min(50, Math.max(1, Math.floor(pageSize)));
  const where = applyFilters(filters, false);
  const total = await prisma.project.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(totalPages, Math.max(1, Math.floor(page)));

  const rows = await prisma.project.findMany({
    where,
    include: { content: true, assets: true },
    orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
    skip: (safePage - 1) * safePageSize,
    take: safePageSize,
  });

  return {
    projects: rows.map((row) => toSummary(mapProject(row))),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}

export async function getAdminProjectBySlug(slug: string): Promise<ProjectDetail | null> {
  const row = await prisma.project.findUnique({
    where: { slug },
    include: { content: true, assets: true },
  });
  return row ? mapProject(row) : null;
}

export async function getPublicProjectList(filters?: ProjectFilters): Promise<ProjectSummary[]> {
  const rows = await prisma.project.findMany({
    where: applyFilters(filters, true),
    include: { content: true, assets: true },
    orderBy: [
      { publishedAt: { sort: 'desc', nulls: 'last' } },
      { updatedAt: 'desc' },
      { createdAt: 'desc' },
      { year: 'desc' },
    ],
    take: filters?.limit,
  });
  return rows.map((row) => toSummary(mapProject(row)));
}

export async function getPublicProjectBySlug(slug: string): Promise<ProjectDetail | null> {
  const row = await prisma.project.findFirst({
    where: { slug, visibility: 'PUBLIC' },
    include: { content: true, assets: true },
  });
  return row ? mapProject(row) : null;
}

export async function createProject(input: UpsertProjectInput, actorId: string): Promise<ProjectSummary> {
  const exists = await prisma.project.findUnique({ where: { slug: input.slug } });
  if (exists) {
    throw new Error('A project with this slug already exists.');
  }

  const created = await prisma.project.create({
    data: {
      slug: input.slug,
      title: input.title,
      summary: input.summary,
      status: statusToDb[input.status],
      category: categoryToDb[input.category],
      visibility: visibilityToDb[input.visibility],
      dateStarted: input.dateStarted,
      year: deriveYear(input.dateStarted, input.year),
      duration: input.duration,
      role: input.role,
      tools: input.tools,
      coverImageUrl: input.coverImageUrl,
      liveUrl: input.liveUrl,
      repoUrl: input.repoUrl,
      caseStudyUrl: input.caseStudyUrl,
      publishedAt: input.visibility === 'Public' ? new Date() : null,
      createdById: actorId,
      updatedById: actorId,
      content: {
        create: {
          content: asPrismaJson(input.content),
        },
      },
    },
  });

  const detail = await getProjectDetailById(created.id);
  return toSummary(detail);
}

export async function saveProjectDraft(input: UpsertProjectInput, actorId: string): Promise<ProjectSummary> {
  const upserted = await prisma.project.upsert({
    where: { slug: input.slug },
    create: {
      slug: input.slug,
      title: input.title,
      summary: input.summary,
      status: statusToDb[input.status],
      category: categoryToDb[input.category],
      visibility: 'DRAFT',
      dateStarted: input.dateStarted,
      year: deriveYear(input.dateStarted, input.year),
      duration: input.duration,
      role: input.role,
      tools: input.tools,
      coverImageUrl: input.coverImageUrl,
      liveUrl: input.liveUrl,
      repoUrl: input.repoUrl,
      caseStudyUrl: input.caseStudyUrl,
      createdById: actorId,
      updatedById: actorId,
      content: {
        create: {
          content: asPrismaJson(input.content),
        },
      },
    },
    update: {
      title: input.title,
      summary: input.summary,
      status: statusToDb[input.status],
      category: categoryToDb[input.category],
      visibility: 'DRAFT',
      dateStarted: input.dateStarted,
      year: deriveYear(input.dateStarted, input.year),
      duration: input.duration,
      role: input.role,
      tools: input.tools,
      coverImageUrl: input.coverImageUrl,
      liveUrl: input.liveUrl,
      repoUrl: input.repoUrl,
      caseStudyUrl: input.caseStudyUrl,
      updatedById: actorId,
      publishedAt: null,
      content: {
        upsert: {
          create: { content: asPrismaJson(input.content) },
          update: { content: asPrismaJson(input.content) },
        },
      },
    },
  });

  const detail = await getProjectDetailById(upserted.id);
  return toSummary(detail);
}

export async function updateProject(
  projectId: string,
  input: Omit<UpsertProjectInput, 'slug'>,
  actorId: string
): Promise<ProjectSummary> {
  const updated = await prisma.project.update({
    where: { id: projectId },
    data: {
      title: input.title,
      summary: input.summary,
      status: statusToDb[input.status],
      category: categoryToDb[input.category],
      visibility: visibilityToDb[input.visibility],
      dateStarted: input.dateStarted,
      year: deriveYear(input.dateStarted, input.year),
      duration: input.duration,
      role: input.role,
      tools: input.tools,
      coverImageUrl: input.coverImageUrl,
      liveUrl: input.liveUrl,
      repoUrl: input.repoUrl,
      caseStudyUrl: input.caseStudyUrl,
      publishedAt: input.visibility === 'Public' ? new Date() : null,
      updatedById: actorId,
      content: {
        upsert: {
          create: { content: asPrismaJson(input.content) },
          update: { content: asPrismaJson(input.content) },
        },
      },
    },
  });

  const detail = await getProjectDetailById(updated.id);
  return toSummary(detail);
}

export async function setProjectVisibility(
  projectId: string,
  visibility: VisibilityRule,
  actorId: string
): Promise<ProjectSummary> {
  const updated = await prisma.project.update({
    where: { id: projectId },
    data: {
      visibility: visibilityToDb[visibility],
      publishedAt: visibility === 'Public' ? new Date() : null,
      updatedById: actorId,
    },
    include: { content: true, assets: true },
  });

  return toSummary(mapProject(updated));
}

export async function getAdminProjectLookup(): Promise<ProjectLookup[]> {
  const rows = await prisma.project.findMany({
    select: {
      id: true,
      slug: true,
      title: true,
    },
    orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
  });

  return rows;
}

export async function deleteProject(
  projectId: string
): Promise<{ id: string; slug: string }> {
  const existing = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, slug: true },
  });

  if (!existing) {
    throw new Error('Project not found.');
  }

  await prisma.project.delete({
    where: { id: projectId },
  });

  return existing;
}

export async function uploadAssetMetadata(input: {
  projectId: string;
  key: string;
  publicUrl: string;
  mimeType: string;
  sizeBytes: number;
  kind: string;
  actorId: string;
}): Promise<ProjectAsset> {
  const asset = await prisma.projectAsset.create({
    data: {
      projectId: input.projectId,
      key: input.key,
      publicUrl: input.publicUrl,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      kind: input.kind,
      uploadedById: input.actorId,
    },
  });

  return {
    id: asset.id,
    projectId: asset.projectId,
    key: asset.key,
    publicUrl: asset.publicUrl,
    mimeType: asset.mimeType,
    sizeBytes: asset.sizeBytes,
    kind: asset.kind,
    createdAt: asset.createdAt.toISOString(),
  };
}

export async function updateProjectAssetMetadata(input: {
  assetId: string;
  mimeType: string;
  sizeBytes: number;
  kind?: string;
}): Promise<AdminProjectAsset> {
  const asset = await prisma.projectAsset.update({
    where: { id: input.assetId },
    data: {
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      kind: input.kind,
    },
    include: {
      project: {
        select: {
          slug: true,
          title: true,
        },
      },
    },
  });

  return {
    id: asset.id,
    projectId: asset.projectId,
    projectSlug: asset.project.slug,
    projectTitle: asset.project.title,
    key: asset.key,
    publicUrl: asset.publicUrl,
    mimeType: asset.mimeType,
    sizeBytes: asset.sizeBytes,
    kind: asset.kind,
    createdAt: asset.createdAt.toISOString(),
  };
}

export async function getAdminProjectAssetList(
  filters?: ProjectAssetFilters
): Promise<AdminProjectAsset[]> {
  const where: Prisma.ProjectAssetWhereInput = {};

  if (filters?.projectId) where.projectId = filters.projectId;
  if (filters?.kind) where.kind = filters.kind;
  if (filters?.search) {
    where.OR = [
      { key: { contains: filters.search, mode: 'insensitive' } },
      { publicUrl: { contains: filters.search, mode: 'insensitive' } },
      {
        project: {
          title: { contains: filters.search, mode: 'insensitive' },
        },
      },
    ];
  }

  const rows = await prisma.projectAsset.findMany({
    where,
    include: {
      project: {
        select: {
          slug: true,
          title: true,
        },
      },
    },
    orderBy: [{ createdAt: 'desc' }],
    take: filters?.limit,
  });

  return rows.map((asset) => ({
    id: asset.id,
    projectId: asset.projectId,
    projectSlug: asset.project.slug,
    projectTitle: asset.project.title,
    key: asset.key,
    publicUrl: asset.publicUrl,
    mimeType: asset.mimeType,
    sizeBytes: asset.sizeBytes,
    kind: asset.kind,
    createdAt: asset.createdAt.toISOString(),
  }));
}

export async function deleteProjectAsset(
  assetId: string
): Promise<{ id: string; projectId: string; projectSlug: string; key: string }> {
  const existing = await prisma.projectAsset.findUnique({
    where: { id: assetId },
    include: {
      project: {
        select: {
          slug: true,
        },
      },
    },
  });

  if (!existing) {
    throw new Error('Media asset not found.');
  }

  await prisma.projectAsset.delete({
    where: { id: assetId },
  });

  return {
    id: existing.id,
    projectId: existing.projectId,
    projectSlug: existing.project.slug,
    key: existing.key,
  };
}

export async function getProjectAssetById(
  assetId: string
): Promise<{
  id: string;
  projectId: string;
  projectSlug: string;
  projectTitle: string;
  key: string;
  publicUrl: string;
} | null> {
  const asset = await prisma.projectAsset.findUnique({
    where: { id: assetId },
    include: {
      project: {
        select: {
          slug: true,
          title: true,
        },
      },
    },
  });

  if (!asset) return null;

  return {
    id: asset.id,
    projectId: asset.projectId,
    projectSlug: asset.project.slug,
    projectTitle: asset.project.title,
    key: asset.key,
    publicUrl: asset.publicUrl,
  };
}

export async function removeAssetReferencesFromProjectMedia(input: {
  projectId: string;
  publicUrl: string;
  actorId?: string;
}): Promise<{
  projectId: string;
  projectSlug: string;
  clearedCover: boolean;
  removedFromGallery: number;
  removedFromProcessSteps: number;
}> {
  const project = await prisma.project.findUnique({
    where: { id: input.projectId },
    include: {
      content: true,
    },
  });

  if (!project) {
    throw new Error('Project not found.');
  }

  const currentContent = normalizeContent(project.content?.content);
  const filteredGallery = currentContent.gallery.filter(
    (item) => item.src !== input.publicUrl
  );
  const removedFromGallery = currentContent.gallery.length - filteredGallery.length;

  const updatedProcessSteps = currentContent.processSteps.map((step) => {
    if (step.image === input.publicUrl) {
      const { image: _image, ...rest } = step;
      return rest;
    }
    return step;
  });
  const removedFromProcessSteps = currentContent.processSteps.filter(
    (step) => step.image === input.publicUrl
  ).length;

  const clearedCover = project.coverImageUrl === input.publicUrl;
  const contentChanged = removedFromGallery > 0 || removedFromProcessSteps > 0;

  if (!clearedCover && !contentChanged) {
    return {
      projectId: project.id,
      projectSlug: project.slug,
      clearedCover: false,
      removedFromGallery: 0,
      removedFromProcessSteps: 0,
    };
  }

  const nextContent: ProjectContentDocument = {
    ...currentContent,
    gallery: filteredGallery,
    processSteps: updatedProcessSteps,
  };

  await prisma.project.update({
    where: { id: input.projectId },
    data: {
      coverImageUrl: clearedCover ? null : undefined,
      updatedById: input.actorId,
      content: contentChanged
        ? {
            upsert: {
              create: { content: asPrismaJson(nextContent) },
              update: { content: asPrismaJson(nextContent) },
            },
          }
        : undefined,
    },
  });

  return {
    projectId: project.id,
    projectSlug: project.slug,
    clearedCover,
    removedFromGallery,
    removedFromProcessSteps,
  };
}

export async function getOrphanProjectAssets(limit = 500): Promise<
  Array<{
    id: string;
    projectId: string;
    projectSlug: string;
    projectTitle: string;
    key: string;
    publicUrl: string;
  }>
> {
  const rows = await prisma.projectAsset.findMany({
    include: {
      project: {
        select: {
          slug: true,
          title: true,
          coverImageUrl: true,
          content: {
            select: {
              content: true,
            },
          },
        },
      },
    },
    orderBy: [{ createdAt: 'desc' }],
    take: limit,
  });

  const orphans: Array<{
    id: string;
    projectId: string;
    projectSlug: string;
    projectTitle: string;
    key: string;
    publicUrl: string;
  }> = [];

  for (const asset of rows) {
    const content = normalizeContent(asset.project.content?.content);
    const referencedUrls = new Set<string>();
    if (asset.project.coverImageUrl) {
      referencedUrls.add(asset.project.coverImageUrl);
    }
    for (const galleryItem of content.gallery) {
      if (galleryItem.src) referencedUrls.add(galleryItem.src);
    }
    for (const step of content.processSteps) {
      if (step.image) referencedUrls.add(step.image);
    }

    if (!referencedUrls.has(asset.publicUrl)) {
      orphans.push({
        id: asset.id,
        projectId: asset.projectId,
        projectSlug: asset.project.slug,
        projectTitle: asset.project.title,
        key: asset.key,
        publicUrl: asset.publicUrl,
      });
    }
  }

  return orphans;
}

