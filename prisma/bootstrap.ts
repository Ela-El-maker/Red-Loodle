import { PrismaClient } from '@prisma/client';

import { ensureDeterministicAdminUser } from './admin-user';

const prisma = new PrismaClient();

async function main() {
  const admin = await ensureDeterministicAdminUser(prisma);
  console.log(`Bootstrap complete. Admin user ready: ${admin.email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
