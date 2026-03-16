import bcrypt from 'bcryptjs';
import { Prisma, PrismaClient, UserRole } from '@prisma/client';

const DEFAULT_ADMIN_ID = 'seed-admin';
const DEFAULT_ADMIN_EMAIL = 'admin@redloodle.dev';
const DEFAULT_ADMIN_PASSWORD = 'ChangeMe123!';
const DEFAULT_ADMIN_NAME = 'Admin';

function isTruthy(value: string | undefined): boolean {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes';
}

export async function ensureDeterministicAdminUser(prisma: PrismaClient) {
  const adminId = process.env.ADMIN_USER_ID || DEFAULT_ADMIN_ID;
  const email = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
  const resetPassword = isTruthy(process.env.ADMIN_RESET_PASSWORD_ON_SEED);

  const hash = await bcrypt.hash(password, 12);
  const existingById = await prisma.user.findUnique({
    where: { id: adminId },
  });

  if (existingById) {
    const updateData: Prisma.UserUpdateInput = {
      role: UserRole.ADMIN,
      name: DEFAULT_ADMIN_NAME,
    };

    if (resetPassword) {
      updateData.passwordHash = hash;
    }

    return prisma.user.update({
      where: { id: existingById.id },
      data: updateData,
    });
  }

  const existingByEmail = await prisma.user.findUnique({
    where: { email },
  });

  if (existingByEmail) {
    const updateData: Prisma.UserUpdateInput = {
      role: UserRole.ADMIN,
      name: DEFAULT_ADMIN_NAME,
    };

    if (resetPassword) {
      updateData.passwordHash = hash;
    }

    return prisma.user.update({
      where: { id: existingByEmail.id },
      data: updateData,
    });
  }

  return prisma.user.create({
    data: {
      id: adminId,
      email,
      passwordHash: hash,
      role: UserRole.ADMIN,
      name: DEFAULT_ADMIN_NAME,
    },
  });
}
