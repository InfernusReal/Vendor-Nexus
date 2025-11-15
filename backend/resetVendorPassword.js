const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function resetVendorPassword() {
  const email = 'test1234@gmail.com';
  const newPassword = 'vendor123';
  
  console.log(`Resetting password for ${email}...`);
  
  // Hash the new password
  const passwordHash = await bcrypt.hash(newPassword, 12);
  
  // Update the user
  const updated = await prisma.user.update({
    where: { email },
    data: { passwordHash }
  });
  
  console.log('✅ Password reset successful!');
  console.log(`Email: ${email}`);
  console.log(`New Password: ${newPassword}`);
}

resetVendorPassword()
  .catch(console.error)
  .finally(() => prisma.$disconnect());