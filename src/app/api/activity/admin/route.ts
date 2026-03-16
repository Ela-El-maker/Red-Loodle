import { NextResponse } from 'next/server';
import { z } from 'zod';

import { requireAdminSession } from '@/lib/auth';
import { clearActivityEvents, getActivityEvents } from '@/lib/events/repository';
import type { ActivityType } from '@/lib/events/types';

const querySchema = z.object({
  type: z
    .enum(['Project', 'Reflection', 'Message', 'Settings', 'Media', 'Auth', 'System'])
    .optional(),
  q: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(500).optional(),
});

export async function GET(request: Request) {
  try {
    await requireAdminSession();
    const url = new URL(request.url);
    const parsed = querySchema.parse({
      type: url.searchParams.get('type') ?? undefined,
      q: url.searchParams.get('q') ?? undefined,
      limit: url.searchParams.get('limit') ?? undefined,
    });

    const events = await getActivityEvents({
      type: parsed.type as ActivityType | undefined,
      search: parsed.q?.trim() || undefined,
      limit: parsed.limit,
    });
    return NextResponse.json({ events });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    const status = message === 'Unauthorized' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE() {
  try {
    await requireAdminSession();
    const deleted = await clearActivityEvents();
    return NextResponse.json({ ok: true, deleted });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to clear activity log.';
    const status = message === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

