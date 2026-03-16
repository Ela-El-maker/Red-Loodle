import { NextResponse } from 'next/server';
import { z } from 'zod';

import { requireAdminSession } from '@/lib/auth';
import {
  clearAllNotifications,
  countUnreadNotifications,
  getAdminNotifications,
  markAllNotificationsRead,
} from '@/lib/events/repository';

const patchSchema = z.object({
  action: z.enum(['markAllRead']),
});

export async function GET(request: Request) {
  try {
    await requireAdminSession();
    const summary =
      new URL(request.url).searchParams.get('summary')?.toLowerCase() ?? '';

    if (summary === '1' || summary === 'true') {
      const unreadCount = await countUnreadNotifications();
      return NextResponse.json({ unreadCount });
    }

    const notifications = await getAdminNotifications();
    return NextResponse.json({ notifications });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    const status = message === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = patchSchema.parse(body);
    if (parsed.action === 'markAllRead') {
      const updated = await markAllNotificationsRead();
      return NextResponse.json({ ok: true, updated });
    }
    return NextResponse.json({ ok: true, updated: 0 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to update notifications.';
    const status = message === 'Unauthorized' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE() {
  try {
    await requireAdminSession();
    const deleted = await clearAllNotifications();
    return NextResponse.json({ ok: true, deleted });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to clear notifications.';
    const status = message === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
