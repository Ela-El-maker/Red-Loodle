import bcrypt from 'bcryptjs';
import { createHash, randomInt } from 'crypto';
import { UserRole } from '@prisma/client';

import { safeRecordAdminEvent } from '@/lib/events/record';
import { sendPasswordResetCodeEmail } from '@/lib/email/password-reset';
import { prisma } from '@/lib/prisma';

export const INVALID_RESET_CODE_MESSAGE = 'Invalid or expired verification code.';

const DEFAULT_CODE_TTL_MINUTES = 15;
const DEFAULT_REQUEST_COOLDOWN_SECONDS = 60;
const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_RATE_WINDOW_SECONDS = 10 * 60;
const DEFAULT_RATE_MAX_ATTEMPTS = 5;
const DEFAULT_RATE_BLOCK_SECONDS = 30 * 60;
const DEFAULT_MIN_FORM_FILL_SECONDS = 2;
const DEFAULT_FINGERPRINT_SALT = 'redloodle-password-reset-guard';

function parseEnvNumber(
  value: string | undefined,
  fallback: number,
  min: number,
  max: number
) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  if (parsed < min) return min;
  if (parsed > max) return max;
  return Math.floor(parsed);
}

function normalizeEmail(email: string) {
  return email.toLowerCase().trim();
}

function sanitizeIp(ip: string | undefined) {
  if (!ip) return undefined;
  const trimmed = ip.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, 120);
}

function generateVerificationCode() {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

function codeTtlMinutes() {
  return parseEnvNumber(process.env.PASSWORD_RESET_CODE_TTL_MINUTES, DEFAULT_CODE_TTL_MINUTES, 5, 60);
}

function requestCooldownSeconds() {
  return parseEnvNumber(
    process.env.PASSWORD_RESET_REQUEST_COOLDOWN_SECONDS,
    DEFAULT_REQUEST_COOLDOWN_SECONDS,
    10,
    600
  );
}

function maxAttempts() {
  return parseEnvNumber(process.env.PASSWORD_RESET_MAX_ATTEMPTS, DEFAULT_MAX_ATTEMPTS, 1, 10);
}

function passwordResetRateWindowSeconds() {
  return parseEnvNumber(
    process.env.PASSWORD_RESET_RATE_LIMIT_WINDOW_SECONDS,
    DEFAULT_RATE_WINDOW_SECONDS,
    10,
    24 * 60 * 60
  );
}

function passwordResetRateMaxAttempts() {
  return parseEnvNumber(
    process.env.PASSWORD_RESET_RATE_LIMIT_MAX_ATTEMPTS,
    DEFAULT_RATE_MAX_ATTEMPTS,
    1,
    100
  );
}

function passwordResetRateBlockSeconds() {
  return parseEnvNumber(
    process.env.PASSWORD_RESET_RATE_LIMIT_BLOCK_SECONDS,
    DEFAULT_RATE_BLOCK_SECONDS,
    10,
    24 * 60 * 60
  );
}

function passwordResetMinFillSeconds() {
  return parseEnvNumber(
    process.env.PASSWORD_RESET_MIN_FORM_FILL_SECONDS,
    DEFAULT_MIN_FORM_FILL_SECONDS,
    1,
    30
  );
}

export function evaluatePasswordResetSpam(input: {
  website?: string;
  startedAtMs?: number;
}): { blocked: boolean; reason: 'none' | 'honeypot' | 'too_fast' } {
  const website = input.website?.trim() ?? '';
  if (website.length > 0) {
    return { blocked: true, reason: 'honeypot' };
  }

  if (Number.isFinite(input.startedAtMs)) {
    const elapsed = Date.now() - Number(input.startedAtMs);
    if (elapsed < passwordResetMinFillSeconds() * 1000) {
      return { blocked: true, reason: 'too_fast' };
    }
  }

  return { blocked: false, reason: 'none' };
}

export function buildPasswordResetFingerprint(input: {
  requestedIp?: string;
  email: string;
}) {
  const ip = sanitizeIp(input.requestedIp) ?? 'unknown';
  const email = normalizeEmail(input.email);
  const salt =
    process.env.PASSWORD_RESET_FINGERPRINT_SALT ||
    process.env.CONTACT_FINGERPRINT_SALT ||
    DEFAULT_FINGERPRINT_SALT;
  const hash = createHash('sha256').update(`${salt}:${ip}:${email}`).digest('hex');
  return `password_reset:${hash}`;
}

export async function enforcePasswordResetRateLimit(fingerprint: string) {
  const now = new Date();
  const windowSeconds = passwordResetRateWindowSeconds();
  const blockSeconds = passwordResetRateBlockSeconds();
  const maxAttempts = passwordResetRateMaxAttempts();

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
    if (windowAgeMs >= windowSeconds * 1000) {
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

async function pruneOldResetCodes() {
  const cutoff = new Date(Date.now() - 1000 * 60 * 60 * 24 * 7);
  await prisma.passwordResetCode.deleteMany({
    where: {
      OR: [{ expiresAt: { lt: cutoff } }, { consumedAt: { lt: cutoff } }],
    },
  });
}

export async function requestPasswordResetCode(input: {
  email: string;
  requestedIp?: string;
}) {
  const email = normalizeEmail(input.email);
  if (!email) {
    return {
      status: 'ignored' as const,
    };
  }

  await pruneOldResetCodes();

  const adminUser = await prisma.user.findFirst({
    where: {
      email,
      role: UserRole.ADMIN,
    },
    select: { id: true, email: true },
  });

  if (!adminUser) {
    return {
      status: 'ignored' as const,
    };
  }

  const latestCode = await prisma.passwordResetCode.findFirst({
    where: { userId: adminUser.id },
    orderBy: { createdAt: 'desc' },
    select: { createdAt: true },
  });

  if (latestCode) {
    const elapsedSeconds = Math.floor((Date.now() - latestCode.createdAt.getTime()) / 1000);
    const cooldown = requestCooldownSeconds();
    if (elapsedSeconds < cooldown) {
      return {
        status: 'throttled' as const,
        retryAfterSeconds: cooldown - elapsedSeconds,
      };
    }
  }

  const code = generateVerificationCode();
  const codeHash = await bcrypt.hash(code, 12);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + codeTtlMinutes() * 60_000);

  await prisma.passwordResetCode.updateMany({
    where: {
      userId: adminUser.id,
      consumedAt: null,
    },
    data: {
      consumedAt: now,
    },
  });

  const created = await prisma.passwordResetCode.create({
    data: {
      userId: adminUser.id,
      codeHash,
      expiresAt,
      requestedIp: sanitizeIp(input.requestedIp),
    },
    select: {
      id: true,
    },
  });

  try {
    await sendPasswordResetCodeEmail({
      toEmail: adminUser.email,
      code,
      expiresInMinutes: codeTtlMinutes(),
    });
  } catch (error) {
    await prisma.passwordResetCode
      .delete({
        where: { id: created.id },
      })
      .catch(() => undefined);
    throw error;
  }

  await safeRecordAdminEvent({
    activity: {
      type: 'Auth',
      actionLabel: 'PASSWORD RESET CODE SENT',
      targetType: 'user',
      targetId: adminUser.id,
      targetTitle: adminUser.email,
      detail: 'Password reset verification code sent.',
      actorId: adminUser.id,
      actorLabel: adminUser.email,
    },
    notification: {
      type: 'System',
      title: `Password reset requested for ${adminUser.email}`,
      description: 'Verification code issued for password reset.',
      relatedTargetType: 'user',
      relatedTargetId: adminUser.id,
      actorId: adminUser.id,
      actorLabel: adminUser.email,
    },
  });

  return {
    status: 'sent' as const,
  };
}

export async function resetPasswordWithCode(input: {
  email: string;
  code: string;
  newPassword: string;
}) {
  const email = normalizeEmail(input.email);
  if (!email) {
    throw new Error(INVALID_RESET_CODE_MESSAGE);
  }

  if (input.newPassword.trim().length < 8) {
    throw new Error('New password must be at least 8 characters.');
  }

  const adminUser = await prisma.user.findFirst({
    where: {
      email,
      role: UserRole.ADMIN,
    },
    select: { id: true, email: true },
  });

  if (!adminUser) {
    throw new Error(INVALID_RESET_CODE_MESSAGE);
  }

  const now = new Date();
  const token = await prisma.passwordResetCode.findFirst({
    where: {
      userId: adminUser.id,
      consumedAt: null,
      expiresAt: { gt: now },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (!token) {
    throw new Error(INVALID_RESET_CODE_MESSAGE);
  }

  const maxAllowedAttempts = maxAttempts();
  if (token.attempts >= maxAllowedAttempts) {
    await prisma.passwordResetCode.update({
      where: { id: token.id },
      data: { consumedAt: now },
    });
    throw new Error(INVALID_RESET_CODE_MESSAGE);
  }

  const valid = await bcrypt.compare(input.code.trim(), token.codeHash);
  if (!valid) {
    const nextAttempts = token.attempts + 1;
    await prisma.passwordResetCode.update({
      where: { id: token.id },
      data: {
        attempts: { increment: 1 },
        consumedAt: nextAttempts >= maxAllowedAttempts ? now : undefined,
      },
    });
    throw new Error(INVALID_RESET_CODE_MESSAGE);
  }

  const passwordHash = await bcrypt.hash(input.newPassword, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: adminUser.id },
      data: { passwordHash },
    }),
    prisma.passwordResetCode.updateMany({
      where: { userId: adminUser.id, consumedAt: null },
      data: { consumedAt: now },
    }),
  ]);

  await safeRecordAdminEvent({
    activity: {
      type: 'Auth',
      actionLabel: 'PASSWORD RESET COMPLETED',
      targetType: 'user',
      targetId: adminUser.id,
      targetTitle: adminUser.email,
      detail: 'Password reset completed with verification code.',
      actorId: adminUser.id,
      actorLabel: adminUser.email,
    },
    notification: {
      type: 'System',
      title: `Password reset completed for ${adminUser.email}`,
      description: 'Admin account password was changed via verification flow.',
      relatedTargetType: 'user',
      relatedTargetId: adminUser.id,
      actorId: adminUser.id,
      actorLabel: adminUser.email,
    },
  });
}
