import prisma from './utils/prisma';
import bcrypt from 'bcryptjs';

async function seedUsers() {
  console.log('🌱 Seeding users...');

  const hashedPassword = await bcrypt.hash('123456', 10);

  // Tạo admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: {},
    create: {
      email: 'admin@test.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });

  // Tạo mentor user
  const mentor = await prisma.user.upsert({
    where: { email: 'mentor@test.com' },
    update: {},
    create: {
      email: 'mentor@test.com',
      password: hashedPassword,
      name: 'Mentor User',
      role: 'MENTOR',
    },
  });

  // Tạo mentee user
  const mentee = await prisma.user.upsert({
    where: { email: 'student@test.com' },
    update: {},
    create: {
      email: 'student@test.com',
      password: hashedPassword,
      name: 'Student User',
      role: 'MENTEE',
    },
  });

  console.log('✅ Created users:');
  console.log('📧 Admin: admin@test.com / 123456');
  console.log('📧 Mentor: mentor@test.com / 123456');
  console.log('📧 Student: student@test.com / 123456');
}

seedUsers()
  .then(() => {
    console.log('🎉 Seeding completed!');
    process.exit(0);
  })
  .catch((e) => {
    console.error('❌ Error seeding:', e);
    process.exit(1);
  });
