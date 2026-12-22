import { PrismaClient, CollegeType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const college = await prisma.college.upsert({
    where: { officialName: 'National Institute of Technology, Jamshedpur' },
    update: {
      shortName: 'NIT Jamshedpur',
      type: CollegeType.INSTITUTE,
      city: 'Jamshedpur',
      state: 'Jharkhand',
      countryCode: 'IN',
      isActive: true,
    },
    create: {
      officialName: 'National Institute of Technology, Jamshedpur',
      shortName: 'NIT Jamshedpur',
      type: CollegeType.INSTITUTE,
      city: 'Jamshedpur',
      state: 'Jharkhand',
      countryCode: 'IN',
      isActive: true,
    },
  });

  // Ensure domain exists and is connected
  await prisma.collegeDomain.upsert({
    where: { domain: 'nitjsr.ac.in' },
    update: { collegeId: college.id, isActive: true },
    create: {
      collegeId: college.id,
      domain: 'nitjsr.ac.in',
      isActive: true,
    },
  });

  console.log('Successfully added NIT Jamshedpur and nitjsr.ac.in to the database:', college.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
