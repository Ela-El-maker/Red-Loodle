import {
  Prisma,
  PrismaClient,
  ProjectCategory,
  ProjectStatus,
  ProjectVisibility,
  ReflectionTagType,
  ReflectionVisibility,
} from '@prisma/client';

import { ensureDeterministicAdminUser } from './admin-user';
import { ALL_PROJECTS } from '../src/data/projects';
import { DEFAULT_PROJECT_CONTENT, PROJECT_CONTENT_SEED } from '../src/data/project-content-seed';
import { SEED_REFLECTIONS } from '../src/data/reflections';
import {
  DEFAULT_ABOUT_PAGE_CONTENT,
  DEFAULT_HOME_PAGE_CONTENT,
} from '../src/lib/content/defaults';
import { DEFAULT_SITE_SETTINGS } from '../src/lib/settings/defaults';

const prisma = new PrismaClient();

const STATUS_TO_DB: Record<string, ProjectStatus> = {
  Idea: 'IDEA',
  Planning: 'PLANNING',
  Active: 'ACTIVE',
  Completed: 'COMPLETED',
  Paused: 'PAUSED',
  Archived: 'ARCHIVED',
};

const CATEGORY_TO_DB: Record<string, ProjectCategory> = {
  Design: 'DESIGN',
  Code: 'CODE',
  Writing: 'WRITING',
  Research: 'RESEARCH',
  Experiment: 'EXPERIMENT',
};

const REFLECTION_TAG_TO_DB: Record<string, ReflectionTagType> = {
  project: 'PROJECT',
  category: 'CATEGORY',
  topic: 'TOPIC',
};

const REFLECTION_VISIBILITY_TO_DB: Record<string, ReflectionVisibility> = {
  Public: 'PUBLIC',
  Private: 'PRIVATE',
};

function asPrismaJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function visibilityFromStatus(status: string): ProjectVisibility {
  if (status === 'Idea' || status === 'Planning') return 'DRAFT';
  if (status === 'Archived') return 'PRIVATE';
  return 'PUBLIC';
}

async function seedAdminUser() {
  return ensureDeterministicAdminUser(prisma);
}

async function migrateLegacyRedlineBranding(adminId: string) {
  const legacySlug = 'redline-portfolio';
  const canonicalSlug = 'redloodle-portfolio';
  const canonicalProject = ALL_PROJECTS.find((project) => project.id === canonicalSlug);

  if (!canonicalProject) return;

  const legacyProject = await prisma.project.findUnique({
    where: { slug: legacySlug },
    select: { id: true },
  });

  if (legacyProject) {
    const canonicalExisting = await prisma.project.findUnique({
      where: { slug: canonicalSlug },
      select: { id: true },
    });

    if (canonicalExisting) {
      await prisma.project.delete({ where: { id: legacyProject.id } });
    } else {
      await prisma.project.update({
        where: { id: legacyProject.id },
        data: {
          slug: canonicalSlug,
          title: canonicalProject.title,
          summary: canonicalProject.summary,
          updatedById: adminId,
        },
      });
    }
  }

  await prisma.reflection.updateMany({
    where: { tag: 'REDLINE' },
    data: { tag: 'REDLOODLE' },
  });

  await prisma.reflection.updateMany({
    where: { tagHref: '/archive/redline-portfolio' },
    data: { tagHref: '/archive/redloodle-portfolio' },
  });
}

async function seedProjects(adminId: string) {
  for (const project of ALL_PROJECTS) {
    const visibility = visibilityFromStatus(project.status);

    const upserted = await prisma.project.upsert({
      where: { slug: project.id },
      update: {
        title: project.title,
        summary: project.summary,
        status: STATUS_TO_DB[project.status],
        category: CATEGORY_TO_DB[project.category],
        visibility,
        dateStarted: project.dateStarted,
        year: project.year,
        duration: null,
        role: null,
        tools: project.tools,
        updatedById: adminId,
        publishedAt: visibility === 'PUBLIC' ? new Date() : null,
      },
      create: {
        slug: project.id,
        title: project.title,
        summary: project.summary,
        status: STATUS_TO_DB[project.status],
        category: CATEGORY_TO_DB[project.category],
        visibility,
        dateStarted: project.dateStarted,
        year: project.year,
        duration: null,
        role: null,
        tools: project.tools,
        createdById: adminId,
        updatedById: adminId,
        publishedAt: visibility === 'PUBLIC' ? new Date() : null,
      },
    });

    const content = PROJECT_CONTENT_SEED[project.id] || {
      ...DEFAULT_PROJECT_CONTENT,
      overview: project.summary,
      objective: `Document and deliver ${project.title}.`,
      problem: 'Capture project intent, process, and outcomes in one place.',
      process: 'Iterative execution with regular documentation checkpoints.',
      decisions: 'Prioritized clarity, continuity, and maintainability.',
      outcome: project.summary,
      lessons: 'Documentation quality improves with structured templates.',
    };

    await prisma.projectContent.upsert({
      where: { projectId: upserted.id },
      update: { content: asPrismaJson(content) },
      create: {
        projectId: upserted.id,
        content: asPrismaJson(content),
      },
    });
  }
}

async function seedReflections(adminId: string) {
  for (const reflection of SEED_REFLECTIONS) {
    await prisma.reflection.upsert({
      where: { id: reflection.id },
      update: {
        date: reflection.date,
        title: reflection.title,
        body: reflection.body,
        tag: reflection.tag,
        tagType: REFLECTION_TAG_TO_DB[reflection.tagType],
        tagHref: reflection.tagHref,
        visibility: REFLECTION_VISIBILITY_TO_DB[reflection.visibility],
        updatedById: adminId,
      },
      create: {
        id: reflection.id,
        date: reflection.date,
        title: reflection.title,
        body: reflection.body,
        tag: reflection.tag,
        tagType: REFLECTION_TAG_TO_DB[reflection.tagType],
        tagHref: reflection.tagHref,
        visibility: REFLECTION_VISIBILITY_TO_DB[reflection.visibility],
        createdById: adminId,
        updatedById: adminId,
      },
    });
  }
}

async function seedSiteSettings(adminId: string) {
  await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: {
      identity: asPrismaJson(DEFAULT_SITE_SETTINGS.identity),
      socialLinks: asPrismaJson(DEFAULT_SITE_SETTINGS.socialLinks),
      footerLinks: asPrismaJson(DEFAULT_SITE_SETTINGS.footerLinks),
      adminProfile: asPrismaJson(DEFAULT_SITE_SETTINGS.adminProfile),
      siteInfo: asPrismaJson(DEFAULT_SITE_SETTINGS.siteInfo),
      displayPreferences: asPrismaJson(DEFAULT_SITE_SETTINGS.displayPreferences),
      visibilityDefaults: asPrismaJson(DEFAULT_SITE_SETTINGS.visibilityDefaults),
      updatedById: adminId,
    },
    create: {
      id: 'default',
      identity: asPrismaJson(DEFAULT_SITE_SETTINGS.identity),
      socialLinks: asPrismaJson(DEFAULT_SITE_SETTINGS.socialLinks),
      footerLinks: asPrismaJson(DEFAULT_SITE_SETTINGS.footerLinks),
      adminProfile: asPrismaJson(DEFAULT_SITE_SETTINGS.adminProfile),
      siteInfo: asPrismaJson(DEFAULT_SITE_SETTINGS.siteInfo),
      displayPreferences: asPrismaJson(DEFAULT_SITE_SETTINGS.displayPreferences),
      visibilityDefaults: asPrismaJson(DEFAULT_SITE_SETTINGS.visibilityDefaults),
      updatedById: adminId,
    },
  });
}

async function seedHomeAboutContent(adminId: string) {
  await prisma.homePageContent.upsert({
    where: { id: 'default' },
    update: {
      content: asPrismaJson(DEFAULT_HOME_PAGE_CONTENT),
      updatedById: adminId,
    },
    create: {
      id: 'default',
      content: asPrismaJson(DEFAULT_HOME_PAGE_CONTENT),
      updatedById: adminId,
    },
  });

  await prisma.aboutPageContent.upsert({
    where: { id: 'default' },
    update: {
      content: asPrismaJson(DEFAULT_ABOUT_PAGE_CONTENT),
      updatedById: adminId,
    },
    create: {
      id: 'default',
      content: asPrismaJson(DEFAULT_ABOUT_PAGE_CONTENT),
      updatedById: adminId,
    },
  });
}

async function main() {
  const admin = await seedAdminUser();
  await migrateLegacyRedlineBranding(admin.id);
  await seedProjects(admin.id);
  await seedReflections(admin.id);
  await seedSiteSettings(admin.id);
  await seedHomeAboutContent(admin.id);
  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
