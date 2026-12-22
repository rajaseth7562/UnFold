const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const clubs = await prisma.club.findMany({
    where: { name: 'National Service Scheme' },
    orderBy: { createdAt: 'desc' }
  });
  
  if (clubs.length === 0) {
    console.log("No NSS club found");
    return;
  }
  
  const clubId = clubs[0].id;
  console.log("Found NSS Club ID:", clubId);
  
  const events = await prisma.event.findMany({
    where: { 
      OR: [
        { organizerName: 'National Service Scheme' },
        { organizerName: 'NSS' },
        { name: { contains: 'Blood Donation' } }
      ]
    }
  });
  
  for (const event of events) {
    console.log("Updating event:", event.name);
    await prisma.event.update({
      where: { id: event.id },
      data: { organizerClubId: clubId }
    });
  }
  
  console.log("Done linking events to club!");
}

main().finally(() => prisma.$disconnect());
