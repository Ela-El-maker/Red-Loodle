export type MessageStatus = 'unread' | 'read';

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  inquiryType: string;
  timestamp: string;
  status: MessageStatus;
  archived: boolean;
}

export interface CreateContactMessageInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  inquiryType?: string;
}
