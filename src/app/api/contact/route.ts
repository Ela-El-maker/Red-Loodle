import { NextResponse } from 'next/server';
import { z } from 'zod';

import {
  buildContactFingerprint,
  enforceContactRateLimit,
  evaluateContactSpam,
} from '@/lib/contact/guard';
import { safeRecordAdminEvent } from '@/lib/events/record';
import { createContactMessage } from '@/lib/messages/repository';

const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(1).max(180),
  message: z.string().trim().min(1).max(4000),
  inquiryType: z.string().trim().max(64).optional(),
  website: z.string().optional(),
  startedAtMs: z.number().int().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.parse(body);
    const normalizedEmail = parsed.email.toLowerCase();

    const spamVerdict = evaluateContactSpam({
      website: parsed.website,
      startedAtMs: parsed.startedAtMs,
      subject: parsed.subject,
      message: parsed.message,
    });

    if (spamVerdict.reason === 'honeypot') {
      return NextResponse.json({ ok: true }, { status: 202 });
    }

    if (spamVerdict.blocked) {
      return NextResponse.json(
        {
          ok: false,
          error: spamVerdict.userMessage || 'Message blocked by anti-spam protection.',
        },
        { status: 400 }
      );
    }

    const fingerprint = buildContactFingerprint(request, normalizedEmail);
    const limit = await enforceContactRateLimit(fingerprint);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Too many submissions. Please try again later.',
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(limit.retryAfterSeconds),
          },
        }
      );
    }

    const saved = await createContactMessage({
      name: parsed.name,
      email: normalizedEmail,
      subject: parsed.subject,
      message: parsed.message,
      inquiryType: parsed.inquiryType,
    });
    await safeRecordAdminEvent({
      activity: {
        type: 'Message',
        actionLabel: 'MESSAGE RECEIVED',
        targetType: 'contact_message',
        targetId: saved.id,
        targetTitle: saved.subject,
        detail: `New ${saved.inquiryType} inquiry from ${saved.name}.`,
        actorLabel: saved.name,
        after: saved,
      },
      notification: {
        type: 'Message',
        title: `New message: ${saved.subject}`,
        description: `${saved.name} (${saved.email}) sent a ${saved.inquiryType} inquiry.`,
        relatedTargetType: 'contact_message',
        relatedTargetId: saved.id,
        actorLabel: saved.name,
      },
    });
    return NextResponse.json({ ok: true, message: saved }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to submit contact message.',
      },
      { status: 400 }
    );
  }
}
