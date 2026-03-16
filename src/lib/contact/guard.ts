import { createHash } from 'node:crypto';

import { prisma } from '@/lib/prisma';

const DEFAULT_RATE_WINDOW_SECONDS = 10 * 60;
const DEFAULT_RATE_MAX_ATTEMPTS = 5;
const DEFAULT_RATE_BLOCK_SECONDS = 30 * 60;
const DEFAULT_MIN_FILL_SECONDS = 2;
const DEFAULT_MAX_LINKS = 2;
const DEFAULT_FINGERPRINT_SALT = 'redloodle-contact-guard';

function parseEnvNumber(
  value: string | undefined,
  fallback: number,
  min: number,
  max: number
): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(parsed)));
}

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0]?.trim() || 'unknown';
  }

  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp.trim();

  return 'unknown';
}

function countLinks(value: string): number {
  const matches = value.match(/(https?:\/\/|www\.)/gi);
  return matches ? matches.length : 0;
}

export function evaluateContactSpam(input: {
  website?: string;
  startedAtMs?: number;
  subject: string;
  message: string;
}): {
  blocked: boolean;
  reason: 'none' | 'honeypot' | 'too_fast' | 'too_many_links';
  userMessage?: string;
} {
  const website = input.website?.trim() ?? '';
  if (website.length > 0) {
    return { blocked: true, reason: 'honeypot' };
  }

  const minFillSeconds = parseEnvNumber(
    process.env.CONTACT_MIN_FORM_FILL_SECONDS,
    DEFAULT_MIN_FILL_SECONDS,
    1,
    30
  );

  if (Number.isFinite(input.startedAtMs)) {
    const elapsed = Date.now() - Number(input.startedAtMs);
    if (elapsed < minFillSeconds * 1000) {
      return {
        blocked: true,
        reason: 'too_fast',
        userMessage: 'Submission was too fast. Please review and try again.',
      };
    }
  }

  const maxLinks = parseEnvNumber(process.env.CONTACT_MAX_LINKS, DEFAULT_MAX_LINKS, 0, 10);
  const totalLinks = countLinks(`${input.subject}\n${input.message}`);
  if (totalLinks > maxLinks) {
    return {
      blocked: true,
      reason: 'too_many_links',
      userMessage: 'Too many links detected. Please shorten your message.',
    };
  }

  return { blocked: false, reason: 'none' };
}

export function buildContactFingerprint(request: Request, normalizedEmail: string): string {
  const ip = getClientIp(request);
  const userAgent = request.headers.get('user-agent') || 'unknown-agent';
  const salt = process.env.CONTACT_FINGERPRINT_SALT || DEFAULT_FINGERPRINT_SALT;

  return createHash('sha256').update(`${salt}:${ip}:${userAgent}:${normalizedEmail}`).digest('hex');
}

export async function enforceContactRateLimit(
  fingerprint: string
): Promise<{ allowed: true; remaining: number } | { allowed: false; retryAfterSeconds: number }> {
  const now = new Date();
  const windowSeconds = parseEnvNumber(
    process.env.CONTACT_RATE_LIMIT_WINDOW_SECONDS,
    DEFAULT_RATE_WINDOW_SECONDS,
    10,
    24 * 60 * 60
  );
  const blockSeconds = parseEnvNumber(
    process.env.CONTACT_RATE_LIMIT_BLOCK_SECONDS,
    DEFAULT_RATE_BLOCK_SECONDS,
    10,
    24 * 60 * 60
  );
  const maxAttempts = parseEnvNumber(
    process.env.CONTACT_RATE_LIMIT_MAX_ATTEMPTS,
    DEFAULT_RATE_MAX_ATTEMPTS,
    1,
    100
  );

  return prisma.$transaction(async (tx) => {
    const current = await tx.contactRateLimit.findUnique({
      where: { fingerprint },
    });

    if (!current) {
      await tx.contactRateLimit.create({
        data: {
          fingerprint,
          attempts: 1,
          windowStartedAt: now,
          blockedUntil: null,
        },
      });
      return { allowed: true as const, remaining: maxAttempts - 1 };
    }

    if (current.blockedUntil && current.blockedUntil > now) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((current.blockedUntil.getTime() - now.getTime()) / 1000)
      );
      return { allowed: false as const, retryAfterSeconds };
    }

    const windowAgeMs = now.getTime() - current.windowStartedAt.getTime();
    const windowMs = windowSeconds * 1000;

    if (windowAgeMs >= windowMs) {
      await tx.contactRateLimit.update({
        where: { fingerprint },
        data: {
          attempts: 1,
          windowStartedAt: now,
          blockedUntil: null,
        },
      });
      return { allowed: true as const, remaining: maxAttempts - 1 };
    }

    const nextAttempts = current.attempts + 1;
    if (nextAttempts > maxAttempts) {
      const blockedUntil = new Date(now.getTime() + blockSeconds * 1000);
      await tx.contactRateLimit.update({
        where: { fingerprint },
        data: {
          attempts: nextAttempts,
          blockedUntil,
        },
      });
      return { allowed: false as const, retryAfterSeconds: blockSeconds };
    }

    await tx.contactRateLimit.update({
      where: { fingerprint },
      data: {
        attempts: nextAttempts,
        blockedUntil: null,
      },
    });
    return { allowed: true as const, remaining: maxAttempts - nextAttempts };
  });
}
