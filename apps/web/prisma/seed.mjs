import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main(){
  const admin = await prisma.user.upsert({
    where: { email: 'admin@admin.com' },
    update: {},
    create: { email: 'admin@admin.com', password: 'password' }
  });

  await prisma.habit.createMany({ data: [
    { title: 'Drink water', userId: admin.id },
    { title: '10 min walk', userId: admin.id }
  ]});
}

main().finally(()=>prisma.$disconnect());