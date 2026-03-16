import { Buffer } from 'buffer';

import { NextResponse } from 'next/server';
import { z } from 'zod';

import { requireAdminSession } from '@/lib/auth';
import { putObjectByKey } from '@/lib/storage/uploadthing';

const querySchema = z.object({
  key: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9/_\-.]*$/),
  contentType: z.string().min(1),
});

export const runtime = 'nodejs';

export async function PUT(request: Request) {
  try {
    await requireAdminSession();

    const url = new URL(request.url);
    const parsed = querySchema.parse({
      key: url.searchParams.get('key') ?? '',
      contentType: url.searchParams.get('contentType') ?? '',
    });

    const body = await request.arrayBuffer();
    const bytes = Buffer.from(body);

    const uploaded = await putObjectByKey({
      key: parsed.key,
      contentType: parsed.contentType,
      body: bytes,
    });

    return NextResponse.json({
      ok: true,
      key: uploaded.key,
      publicUrl: uploaded.publicUrl,
      fileKey: uploaded.fileKey,
      ufsUrl: uploaded.ufsUrl,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to upload file.';
    const status = message === 'Unauthorized' ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
