import { randomUUID } from 'crypto';

import { NextResponse } from 'next/server';
import { z } from 'zod';

import { requireAdminSession } from '@/lib/auth';
import { createPresignedUploadUrl } from '@/lib/storage';

const schema = z.object({
  projectId: z.string().min(1).optional(),
  filename: z.string().min(1),
  contentType: z.string().min(1),
  kind: z.string().min(1).max(50).default('project-media'),
  key: z
    .string()
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9/_\-.]*$/)
    .optional(),
});

function sanitizeFilename(filename: string): string {
  return filename
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function sanitizePathSegment(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();

    const json = await request.json();
    const input = schema.parse(json);

    const safeName = sanitizeFilename(input.filename);
    const safeKind = sanitizePathSegment(input.kind || 'file') || 'file';
    const key =
      input.key ??
      (input.projectId
        ? `projects/${input.projectId}/${Date.now()}-${randomUUID()}-${safeName}`
        : `settings/${safeKind}/${Date.now()}-${randomUUID()}-${safeName}`);

    const signed = await createPresignedUploadUrl({
      key,
      contentType: input.contentType,
      expiresIn: 900,
    });

    return NextResponse.json({
      key,
      kind: input.kind,
      uploadUrl: signed.uploadUrl,
      publicUrl: signed.publicUrl,
      method: 'PUT',
      headers: {
        'Content-Type': input.contentType,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid upload payload.', issues: error.issues }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : 'Failed to create upload URL.';
    const status = message === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

