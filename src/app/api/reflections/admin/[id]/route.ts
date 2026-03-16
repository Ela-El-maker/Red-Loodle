import { NextResponse } from 'next/server';

import { requireAdminSession } from '@/lib/auth';
import { getAdminReflectionById } from '@/lib/reflections/repository';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const reflection = await getAdminReflectionById(id);

    if (!reflection) {
      return NextResponse.json(
        { error: 'Reflection not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ reflection });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    const status = message === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
