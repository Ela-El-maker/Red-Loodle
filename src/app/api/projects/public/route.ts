import { NextResponse } from 'next/server';

import { getPublicProjectList } from '@/lib/projects/repository';
import type { ProjectCategory, ProjectStatus } from '@/lib/projects/types';

const statusOptions: ProjectStatus[] = ['Idea', 'Planning', 'Active', 'Completed', 'Paused', 'Archived'];
const categoryOptions: ProjectCategory[] = ['Design', 'Code', 'Writing', 'Research', 'Experiment'];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const statusRaw = searchParams.get('status');
    const categoryRaw = searchParams.get('category');
    const tool = searchParams.get('tool');
    const search = searchParams.get('search');
    const year = searchParams.get('year');
    const limit = searchParams.get('limit');

    const status =
      statusRaw && statusOptions.includes(statusRaw as ProjectStatus)
        ? (statusRaw as ProjectStatus)
        : undefined;
    const category =
      categoryRaw && categoryOptions.includes(categoryRaw as ProjectCategory)
        ? (categoryRaw as ProjectCategory)
        : undefined;

    const projects = await getPublicProjectList({
      status,
      category,
      tool: tool ?? undefined,
      search: search ?? undefined,
      year: year ? Number(year) : undefined,
      limit: limit ? Number(limit) : undefined,
    });

    return NextResponse.json({ projects });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load projects.' },
      { status: 500 }
    );
  }
}
