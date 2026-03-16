export type ActivityType =
  | 'Project'
  | 'Reflection'
  | 'Message'
  | 'Settings'
  | 'Media'
  | 'Auth'
  | 'System';

export interface ActivityRecord {
  id: string;
  type: ActivityType;
  actionLabel: string;
  targetType?: string;
  targetId?: string;
  targetTitle: string;
  detail: string;
  before?: string;
  after?: string;
  actorId?: string;
  actorLabel: string;
  timestamp: string;
}

export type NotificationType =
  | 'Project'
  | 'Reflection'
  | 'Message'
  | 'Settings'
  | 'Media'
  | 'System';

export type NotificationStatus = 'unread' | 'read';

export interface AdminNotificationRecord {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  status: NotificationStatus;
  archived: boolean;
  relatedTargetType?: string;
  relatedTargetId?: string;
  actorId?: string;
  actorLabel?: string;
  timestamp: string;
}

