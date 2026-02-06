const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const existingUser = await prisma.user.findFirst();
  if (!existingUser) {
    const user = await prisma.user.create({
      data: {
        email: 'user@example.com',
        password: 'hashed_password_placeholder', // In a real app, hash this!
        name: 'Admin User',
      },
    });
    console.log('Created seeded user:', user);
  } else {
    console.log('User already exists:', existingUser);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
