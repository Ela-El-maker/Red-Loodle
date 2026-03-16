import { NextResponse } from 'next/server';
import { z } from 'zod';

import { requireAdminSession } from '@/lib/auth';
import { updateAdminNotificationState } from '@/lib/events/repository';

const patchSchema = z.object({
  status: z.enum(['unread', 'read']).optional(),
  archived: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const body = await request.json();
    const parsed = patchSchema.parse(body);
    const updated = await updateAdminNotificationState(id, parsed);
    return NextResponse.json({ notification: updated });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to update notification state.';
    const status = message === 'Unauthorized' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

