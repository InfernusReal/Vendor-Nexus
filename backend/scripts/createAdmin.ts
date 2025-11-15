import 'dotenv/config';
import { prisma } from '../src/utils/database';
import { AuthService } from '../src/services/authService';

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@vendor-nexus.demo';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin123!';
const ADMIN_NAME = process.env.SEED_ADMIN_NAME || 'Demo Admin';

async function main() {
  const existing = await prisma.user.findUnique({
    where: { email: ADMIN_EMAIL },
  });

  if (existing) {
    console.log(`Admin user ${ADMIN_EMAIL} already exists. Updating password...`);
    const passwordHash = await AuthService.hashPassword(ADMIN_PASSWORD);
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        name: ADMIN_NAME,
        passwordHash,
        role: 'ADMIN',
        status: 'ACTIVE',
      },
    });
    console.log('Admin credentials reset successfully.');
  } else {
    console.log(`Creating admin user ${ADMIN_EMAIL}...`);
    const passwordHash = await AuthService.hashPassword(ADMIN_PASSWORD);
    await prisma.user.create({
      data: {
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        passwordHash,
        role: 'ADMIN',
        status: 'ACTIVE',
      },
    });
    console.log('Admin user created successfully.');
  }

  console.log(`Email: ${ADMIN_EMAIL}`);
  console.log(`Password: ${ADMIN_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error('Failed to create admin user', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
