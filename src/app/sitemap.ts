import type { MetadataRoute } from 'next';

import { getCachedPublicProjectList } from '@/lib/projects/public';
import type { ProjectSummary } from '@/lib/projects/types';
import { SITE_URL } from '@/lib/site';
import { buildToolIndex } from '@/lib/tags/index';

function url(path: string) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  let projects: ProjectSummary[] = [];
  try {
    projects = await getCachedPublicProjectList();
  } catch {
    projects = [];
  }

  const toolEntries = buildToolIndex(projects);

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: url('/home'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: url('/archive'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: url('/tags'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: url('/reflections'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: url('/about'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: url('/contact'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ];

  const projectEntries: MetadataRoute.Sitemap = projects.map((project) => ({
    url: url(`/archive/${project.slug}`),
    lastModified: project.updatedAt ? new Date(project.updatedAt) : now,
    changeFrequency: 'weekly',
    priority: 0.75,
  }));

  const tagEntries: MetadataRoute.Sitemap = toolEntries.map((entry) => ({
    url: url(`/tags/${encodeURIComponent(entry.tag)}`),
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.55,
  }));

  return [...staticEntries, ...projectEntries, ...tagEntries];
}
