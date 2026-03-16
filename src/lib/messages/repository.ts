import type { ContactMessageStatus } from '@prisma/client';

import { prisma } from '@/lib/prisma';
import type {
  ContactMessageRecord,
  CreateContactMessageInput,
  MessageStatus,
} from '@/lib/messages/types';

function statusFromDb(status: ContactMessageStatus): MessageStatus {
  return status === 'READ' ? 'read' : 'unread';
}

function statusToDb(status: MessageStatus): ContactMessageStatus {
  return status === 'read' ? 'READ' : 'UNREAD';
}

function mapMessage(row: {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  inquiryType: string;
  status: ContactMessageStatus;
  archived: boolean;
  createdAt: Date;
}): ContactMessageRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    inquiryType: row.inquiryType,
    timestamp: row.createdAt.toISOString(),
    status: statusFromDb(row.status),
    archived: row.archived,
  };
}

export async function createContactMessage(
  input: CreateContactMessageInput
): Promise<ContactMessageRecord> {
  const created = await prisma.contactMessage.create({
    data: {
      name: input.name,
      email: input.email.toLowerCase().trim(),
      subject: input.subject,
      message: input.message,
      inquiryType: input.inquiryType?.trim() || 'General',
      status: 'UNREAD',
      archived: false,
    },
  });

  return mapMessage(created);
}

export async function getAdminMessageList(): Promise<ContactMessageRecord[]> {
  const rows = await prisma.contactMessage.findMany({
    orderBy: [{ createdAt: 'desc' }],
  });

  return rows.map(mapMessage);
}

export async function countUnreadMessages(): Promise<number> {
  return prisma.contactMessage.count({
    where: {
      status: 'UNREAD',
      archived: false,
    },
  });
}

export async function getMessageById(
  id: string
): Promise<ContactMessageRecord | null> {
  const row = await prisma.contactMessage.findUnique({
    where: { id },
  });
  return row ? mapMessage(row) : null;
}

export async function updateMessageState(
  id: string,
  patch: { status?: MessageStatus; archived?: boolean }
): Promise<ContactMessageRecord> {
  const updated = await prisma.contactMessage.update({
    where: { id },
    data: {
      status: patch.status ? statusToDb(patch.status) : undefined,
      archived: patch.archived,
    },
  });

  return mapMessage(updated);
}

export async function deleteMessageById(id: string): Promise<void> {
  await prisma.contactMessage.delete({
    where: { id },
  });
}
