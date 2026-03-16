import {
  createActivityEvent,
  createAdminNotification,
} from '@/lib/events/repository';
import type { ActivityType, NotificationType } from '@/lib/events/types';

export async function recordAdminEvent(input: {
  activity: {
    type: ActivityType;
    actionLabel: string;
    targetType?: string;
    targetId?: string;
    targetTitle: string;
    detail: string;
    before?: unknown;
    after?: unknown;
    actorId?: string;
    actorLabel?: string;
  };
  notification?: {
    type: NotificationType;
    title: string;
    description: string;
    relatedTargetType?: string;
    relatedTargetId?: string;
    actorId?: string;
    actorLabel?: string;
  };
}) {
  await createActivityEvent(input.activity);
  if (input.notification) {
    await createAdminNotification(input.notification);
  }
}

export async function safeRecordAdminEvent(input: Parameters<typeof recordAdminEvent>[0]) {
  try {
    await recordAdminEvent(input);
  } catch {
    // Non-blocking logging path.
  }
}

