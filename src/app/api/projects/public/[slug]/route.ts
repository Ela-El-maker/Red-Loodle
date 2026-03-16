import { NextResponse } from 'next/server';

import { getPublicProjectBySlug } from '@/lib/projects/repository';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const project = await getPublicProjectBySlug(slug);

    if (!project) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    return NextResponse.json({ project });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load project.' },
      { status: 500 }
    );
  }
}

