import { NextResponse } from 'next/server';
import { z } from 'zod';

import { requireAdminSession } from '@/lib/auth';
import { safeRecordAdminEvent } from '@/lib/events/record';
import {
  deleteMessageById,
  getMessageById,
  updateMessageState,
} from '@/lib/messages/repository';

const patchSchema = z.object({
  status: z.enum(['unread', 'read']).optional(),
  archived: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdminSession();
    const { id } = await params;
    const body = await request.json();
    const parsed = patchSchema.parse(body);
    const before = await getMessageById(id);
    const updated = await updateMessageState(id, parsed);

    const actionLabel =
      parsed.archived === true
        ? 'MESSAGE ARCHIVED'
        : parsed.status === 'read'
          ? 'MESSAGE MARKED READ'
          : parsed.status === 'unread'
            ? 'MESSAGE MARKED UNREAD'
            : 'MESSAGE UPDATED';

    await safeRecordAdminEvent({
      activity: {
        type: 'Message',
        actionLabel,
        targetType: 'contact_message',
        targetId: updated.id,
        targetTitle: updated.subject,
        detail: `Status: ${updated.status}; archived: ${updated.archived}.`,
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
        before,
        after: updated,
      },
      notification: {
        type: 'Message',
        title: `Message updated: ${updated.subject}`,
        description: `${updated.name} - status ${updated.status}${updated.archived ? ' (archived)' : ''}.`,
        relatedTargetType: 'contact_message',
        relatedTargetId: updated.id,
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
      },
    });

    return NextResponse.json({ message: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to update message.';
    const status = message === 'Unauthorized' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdminSession();
    const { id } = await params;
    const before = await getMessageById(id);
    await deleteMessageById(id);
    await safeRecordAdminEvent({
      activity: {
        type: 'Message',
        actionLabel: 'MESSAGE DELETED',
        targetType: 'contact_message',
        targetId: id,
        targetTitle: before?.subject ?? id,
        detail: 'Contact message permanently removed.',
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
        before,
      },
      notification: {
        type: 'Message',
        title: `Message deleted: ${before?.subject ?? id}`,
        description: 'A contact message was removed from inbox history.',
        relatedTargetType: 'contact_message',
        relatedTargetId: id,
        actorId: session.user.id,
        actorLabel: session.user.name ?? session.user.email ?? 'Admin',
      },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to delete message.';
    const status = message === 'Unauthorized' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
