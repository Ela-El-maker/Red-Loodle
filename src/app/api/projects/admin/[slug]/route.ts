import { NextResponse } from 'next/server';

import { requireAdminSession } from '@/lib/auth';
import { getAdminProjectBySlug } from '@/lib/projects/repository';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await requireAdminSession();
    const { slug } = await params;
    const project = await getAdminProjectBySlug(slug);

    if (!project) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    return NextResponse.json({ project });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    const status = message === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

