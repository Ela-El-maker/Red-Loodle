import { NextResponse } from 'next/server';

import { prisma } from '@/lib/prisma';

function shouldIncludeDatabaseCheck(request: Request) {
  const value =
    new URL(request.url).searchParams.get('includeDb')?.toLowerCase() ?? '';
  return value === '1' || value === 'true' || value === 'yes';
}

export async function GET(request: Request) {
  const startedAt = Date.now();

  if (!shouldIncludeDatabaseCheck(request)) {
    return NextResponse.json(
      {
        ok: true,
        service: 'redloodle-app',
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.round(process.uptime()),
        checks: {
          app: { status: 'ok' },
        },
        durationMs: Date.now() - startedAt,
      },
      { status: 200 }
    );
  }

  let databaseOk = false;
  let databaseError: string | undefined;
  try {
    await prisma.$queryRaw`SELECT 1`;
    databaseOk = true;
  } catch (error) {
    databaseError =
      error instanceof Error ? error.message : 'Database ping failed.';
  }
  const ok = databaseOk;

  return NextResponse.json(
    {
      ok,
      service: 'redloodle-app',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      checks: {
        database: databaseOk ? { status: 'ok' } : { status: 'error', detail: databaseError },
      },
      durationMs: Date.now() - startedAt,
    },
    { status: ok ? 200 : 503 }
  );
}
