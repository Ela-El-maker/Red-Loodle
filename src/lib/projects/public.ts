import { cache } from 'react';

import { getPublicProjectBySlug, getPublicProjectList } from '@/lib/projects/repository';
import type { ProjectDetail, ProjectSummary } from '@/lib/projects/types';

export const getCachedPublicProjectList = cache(async (): Promise<ProjectSummary[]> => {
  try {
    return await getPublicProjectList();
  } catch {
    return [];
  }
});

export const getCachedPublicProjectBySlug = cache(
  async (slug: string): Promise<ProjectDetail | null> => {
    try {
      return await getPublicProjectBySlug(slug);
    } catch {
      return null;
    }
  }
);
