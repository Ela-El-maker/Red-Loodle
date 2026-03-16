import { NextResponse } from 'next/server';
import { z } from 'zod';

import {
  INVALID_RESET_CODE_MESSAGE,
  resetPasswordWithCode,
} from '@/lib/auth/password-reset';

export const runtime = 'nodejs';

const resetSchema = z
  .object({
    email: z.string().trim().email().max(254),
    code: z.string().trim().regex(/^\d{6}$/, 'Verification code must be 6 digits.'),
    newPassword: z.string().min(8).max(128),
    confirmPassword: z.string().min(8).max(128),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetSchema.parse(body);

    await resetPasswordWithCode({
      email: parsed.email,
      code: parsed.code,
      newPassword: parsed.newPassword,
    });

    return NextResponse.json(
      {
        ok: true,
        message: 'Password reset successful. You can now log in.',
      },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to reset password.';
    const status = message === INVALID_RESET_CODE_MESSAGE ? 400 : 400;
    return NextResponse.json(
      {
        ok: false,
        error: message,
      },
      { status }
    );
  }
}
