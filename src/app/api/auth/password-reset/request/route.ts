import { NextResponse } from 'next/server';
import { z } from 'zod';

import {
  buildPasswordResetFingerprint,
  enforcePasswordResetRateLimit,
  evaluatePasswordResetSpam,
  requestPasswordResetCode,
} from '@/lib/auth/password-reset';

export const runtime = 'nodejs';

const requestSchema = z.object({
  email: z.string().trim().email().max(254),
  website: z.string().optional(),
  startedAtMs: z.number().int().optional(),
});

function getRequestIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const [ip] = forwarded.split(',');
    return ip?.trim();
  }
  return request.headers.get('x-real-ip') ?? undefined;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.parse(body);
    const requestedIp = getRequestIp(request);
    const spamVerdict = evaluatePasswordResetSpam({
      website: parsed.website,
      startedAtMs: parsed.startedAtMs,
    });

    const baseMessage =
      'If an account exists for that email, a verification code has been sent.';

    if (spamVerdict.reason === 'honeypot') {
      return NextResponse.json({ ok: true, message: baseMessage }, { status: 202 });
    }

    if (spamVerdict.blocked) {
      return NextResponse.json({ ok: true, message: baseMessage }, { status: 202 });
    }

    const fingerprint = buildPasswordResetFingerprint({
      requestedIp,
      email: parsed.email,
    });
    const rateLimit = await enforcePasswordResetRateLimit(fingerprint);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          ok: true,
          message: `${baseMessage} Please wait before requesting another code.`,
          retryAfterSeconds: rateLimit.retryAfterSeconds,
        },
        { status: 202 }
      );
    }

    const result = await requestPasswordResetCode({
      email: parsed.email,
      requestedIp,
    });

    if (result.status === 'throttled') {
      return NextResponse.json(
        {
          ok: true,
          message: `${baseMessage} Please wait before requesting another code.`,
          retryAfterSeconds: result.retryAfterSeconds,
        },
        { status: 202 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        message: baseMessage,
      },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to process request.';
    const status = message === 'SMTP is not configured.' ? 503 : 400;
    return NextResponse.json(
      {
        ok: false,
        error:
          status === 503
            ? 'Email service is not configured. Please contact support.'
            : message,
      },
      { status }
    );
  }
}
