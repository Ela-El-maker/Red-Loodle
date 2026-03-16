import { Buffer } from 'buffer';

import { NextResponse } from 'next/server';

import { requireAdminSession } from '@/lib/auth';
import {
  assertSafeStorageKey,
  toLocalPublicUrl,
  writeLocalObjectByKey,
} from '@/lib/storage/local';

export const runtime = 'nodejs';

export async function PUT(request: Request) {
  try {
    await requireAdminSession();

    const key = new URL(request.url).searchParams.get('key');
    if (!key) {
      return NextResponse.json({ error: 'Missing storage key.' }, { status: 400 });
    }

    assertSafeStorageKey(key);
    const body = await request.arrayBuffer();
    const bytes = Buffer.from(body);

    await writeLocalObjectByKey(key, bytes);
    return NextResponse.json({ ok: true, key, publicUrl: toLocalPublicUrl(key) });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to upload file.';
    const status = message === 'Unauthorized' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
