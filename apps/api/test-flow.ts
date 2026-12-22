import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const coll = await prisma.college.findFirst({
    where: { shortName: 'NIT Jamshedpur' },
    include: { domains: true },
  });
  console.log('NIT JSR:', JSON.stringify(coll, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
