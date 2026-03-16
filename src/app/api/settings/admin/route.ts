import { NextResponse } from 'next/server';

import { requireAdminSession } from '@/lib/auth';
import { getSiteSettings } from '@/lib/settings/repository';

export async function GET() {
  try {
    await requireAdminSession();
    const settings = await getSiteSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    const status = message === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
