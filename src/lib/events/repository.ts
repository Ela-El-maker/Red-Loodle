import type {
  ActivityEventType as DbActivityEventType,
  AdminNotificationStatus as DbNotificationStatus,
  AdminNotificationType as DbNotificationType,
} from '@prisma/client';
import { Prisma } from '@prisma/client';

import { prisma } from '@/lib/prisma';
import type {
  ActivityRecord,
  ActivityType,
  AdminNotificationRecord,
  NotificationStatus,
  NotificationType,
} from '@/lib/events/types';

const activityToDb: Record<ActivityType, DbActivityEventType> = {
  Project: 'PROJECT',
  Reflection: 'REFLECTION',
  Message: 'MESSAGE',
  Settings: 'SETTINGS',
  Media: 'MEDIA',
  Auth: 'AUTH',
  System: 'SYSTEM',
};

const activityFromDb: Record<DbActivityEventType, ActivityType> = {
  PROJECT: 'Project',
  REFLECTION: 'Reflection',
  MESSAGE: 'Message',
  SETTINGS: 'Settings',
  MEDIA: 'Media',
  AUTH: 'Auth',
  SYSTEM: 'System',
};

const notificationToDb: Record<NotificationType, DbNotificationType> = {
  Project: 'PROJECT',
  Reflection: 'REFLECTION',
  Message: 'MESSAGE',
  Settings: 'SETTINGS',
  Media: 'MEDIA',
  System: 'SYSTEM',
};

const notificationFromDb: Record<DbNotificationType, NotificationType> = {
  PROJECT: 'Project',
  REFLECTION: 'Reflection',
  MESSAGE: 'Message',
  SETTINGS: 'Settings',
  MEDIA: 'Media',
  SYSTEM: 'System',
};

function statusToDb(status: NotificationStatus): DbNotificationStatus {
  return status === 'read' ? 'READ' : 'UNREAD';
}

function statusFromDb(status: DbNotificationStatus): NotificationStatus {
  return status === 'READ' ? 'read' : 'unread';
}

function mapActivity(row: {
  id: string;
  type: DbActivityEventType;
  actionLabel: string;
  targetType: string | null;
  targetId: string | null;
  targetTitle: string;
  detail: string;
  before: unknown;
  after: unknown;
  actorId: string | null;
  actorLabel: string;
  createdAt: Date;
}): ActivityRecord {
  return {
    id: row.id,
    type: activityFromDb[row.type],
    actionLabel: row.actionLabel,
    targetType: row.targetType ?? undefined,
    targetId: row.targetId ?? undefined,
    targetTitle: row.targetTitle,
    detail: row.detail,
    before: row.before != null ? JSON.stringify(row.before, null, 2) : undefined,
    after: row.after != null ? JSON.stringify(row.after, null, 2) : undefined,
    actorId: row.actorId ?? undefined,
    actorLabel: row.actorLabel,
    timestamp: row.createdAt.toISOString(),
  };
}

function mapNotification(row: {
  id: string;
  type: DbNotificationType;
  title: string;
  description: string;
  status: DbNotificationStatus;
  archived: boolean;
  relatedTargetType: string | null;
  relatedTargetId: string | null;
  actorId: string | null;
  actorLabel: string | null;
  createdAt: Date;
}): AdminNotificationRecord {
  return {
    id: row.id,
    type: notificationFromDb[row.type],
    title: row.title,
    description: row.description,
    status: statusFromDb(row.status),
    archived: row.archived,
    relatedTargetType: row.relatedTargetType ?? undefined,
    relatedTargetId: row.relatedTargetId ?? undefined,
    actorId: row.actorId ?? undefined,
    actorLabel: row.actorLabel ?? undefined,
    timestamp: row.createdAt.toISOString(),
  };
}

function toInputJsonValue(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined) return undefined;
  return value as Prisma.InputJsonValue;
}

export async function createActivityEvent(input: {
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
}): Promise<ActivityRecord> {
  const created = await prisma.activityEvent.create({
    data: {
      type: activityToDb[input.type],
      actionLabel: input.actionLabel,
      targetType: input.targetType,
      targetId: input.targetId,
      targetTitle: input.targetTitle,
      detail: input.detail,
      before: toInputJsonValue(input.before),
      after: toInputJsonValue(input.after),
      actorId: input.actorId,
      actorLabel: input.actorLabel ?? 'System',
    },
  });

  return mapActivity(created);
}

export async function getActivityEvents(filters?: {
  type?: ActivityType;
  search?: string;
  limit?: number;
}): Promise<ActivityRecord[]> {
  const where: {
    type?: DbActivityEventType;
    OR?: Array<{
      targetTitle?: { contains: string; mode: 'insensitive' };
      detail?: { contains: string; mode: 'insensitive' };
      actionLabel?: { contains: string; mode: 'insensitive' };
    }>;
  } = {};

  if (filters?.type) {
    where.type = activityToDb[filters.type];
  }

  if (filters?.search) {
    where.OR = [
      { targetTitle: { contains: filters.search, mode: 'insensitive' } },
      { detail: { contains: filters.search, mode: 'insensitive' } },
      { actionLabel: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  const rows = await prisma.activityEvent.findMany({
    where,
    orderBy: [{ createdAt: 'desc' }],
    take: filters?.limit ?? 250,
  });

  return rows.map(mapActivity);
}

export async function clearActivityEvents(): Promise<number> {
  const result = await prisma.activityEvent.deleteMany({});
  return result.count;
}

export async function createAdminNotification(input: {
  type: NotificationType;
  title: string;
  description: string;
  relatedTargetType?: string;
  relatedTargetId?: string;
  actorId?: string;
  actorLabel?: string;
  status?: NotificationStatus;
  archived?: boolean;
}): Promise<AdminNotificationRecord> {
  const created = await prisma.adminNotification.create({
    data: {
      type: notificationToDb[input.type],
      title: input.title,
      description: input.description,
      relatedTargetType: input.relatedTargetType,
      relatedTargetId: input.relatedTargetId,
      actorId: input.actorId,
      actorLabel: input.actorLabel,
      status: statusToDb(input.status ?? 'unread'),
      archived: input.archived ?? false,
    },
  });

  return mapNotification(created);
}

export async function getAdminNotifications(filters?: {
  type?: NotificationType;
  status?: NotificationStatus;
  archived?: boolean;
  limit?: number;
}): Promise<AdminNotificationRecord[]> {
  const rows = await prisma.adminNotification.findMany({
    where: {
      type: filters?.type ? notificationToDb[filters.type] : undefined,
      status: filters?.status ? statusToDb(filters.status) : undefined,
      archived: filters?.archived,
    },
    orderBy: [{ createdAt: 'desc' }],
    take: filters?.limit ?? 250,
  });

  return rows.map(mapNotification);
}

export async function updateAdminNotificationState(
  id: string,
  patch: { status?: NotificationStatus; archived?: boolean }
): Promise<AdminNotificationRecord> {
  const updated = await prisma.adminNotification.update({
    where: { id },
    data: {
      status: patch.status ? statusToDb(patch.status) : undefined,
      archived: patch.archived,
    },
  });
  return mapNotification(updated);
}

export async function markAllNotificationsRead(): Promise<number> {
  const result = await prisma.adminNotification.updateMany({
    where: { status: 'UNREAD', archived: false },
    data: { status: 'READ' },
  });
  return result.count;
}

export async function clearAllNotifications(): Promise<number> {
  const result = await prisma.adminNotification.deleteMany({});
  return result.count;
}

export async function countUnreadNotifications(): Promise<number> {
  return prisma.adminNotification.count({
    where: { status: 'UNREAD', archived: false },
  });
}
