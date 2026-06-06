import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // 1. Створюємо тестового користувача
  const student = await prisma.user.upsert({
    where: { email: 'student@smartalgo.ai' },
    update: {},
    create: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      email: 'student@smartalgo.ai',
      passwordHash: 'hashed_password',
      role: 'STUDENT',
      xp: 0,
      level: 1,
    },
  });

  // 2. Створюємо викладача
  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@smartalgo.ai' },
    update: {},
    create: {
      email: 'teacher@smartalgo.ai',
      passwordHash: 'hashed_password',
      role: 'TEACHER',
    },
  });

  // 3. Створюємо завдання
  const task = await prisma.task.upsert({
    where: { id: '888e4567-e89b-12d3-a456-426614174888' },
    update: {},
    create: {
      id: '888e4567-e89b-12d3-a456-426614174888',
      title: 'Сортування бульбашкою',
      description: 'Реалізуйте класичний алгоритм сортування бульбашкою на мові Python.',
      difficulty: 'EASY',
      authorId: teacher.id,
    },
  });

  console.log('✅ Seed data created successfully!');
  console.log('Student ID:', student.id);
  console.log('Task ID:', task.id);
}

main()
  .catch((e) => {
    console.error(err => err.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
