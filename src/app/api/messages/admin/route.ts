import { NextResponse } from 'next/server';

import { requireAdminSession } from '@/lib/auth';
import {
  countUnreadMessages,
  getAdminMessageList,
} from '@/lib/messages/repository';

export async function GET(request: Request) {
  try {
    await requireAdminSession();
    const summary =
      new URL(request.url).searchParams.get('summary')?.toLowerCase() ?? '';

    if (summary === '1' || summary === 'true') {
      const unreadCount = await countUnreadMessages();
      return NextResponse.json({ unreadCount });
    }

    const messages = await getAdminMessageList();
    return NextResponse.json({ messages });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unauthorized';
    const status = message === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
