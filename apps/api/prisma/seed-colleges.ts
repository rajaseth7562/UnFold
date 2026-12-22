import { PrismaClient } from '@prisma/client';
import * as https from 'https';

const prisma = new PrismaClient();

function fetchJson(url: string): Promise<any> {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': 'Node.js' } }, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            resolve(null);
          }
        });
      })
      .on('error', reject);
  });
}

function normalizeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function main() {
  console.log('Fetching datasets...');
  const [hipoData, aisheData] = await Promise.all([
    fetchJson(
      'https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json',
    ),
    fetchJson(
      'https://raw.githubusercontent.com/BrahmjotSingh0/aishe-institutions-list/main/data/institutions.json',
    ),
  ]);

  if (!hipoData || !aisheData) {
    throw new Error('Failed to fetch datasets');
  }

  const indianHipo = hipoData.filter((u: any) => u.country === 'India');
  console.log(
    `Found ${indianHipo.length} Hipolabs universities and ${aisheData.length} AISHE institutions.`,
  );

  const nameMap = new Map<string, string>(); // normalized name -> aishe code
  const exactMap = new Map<string, any>(); // normalized name -> record

  // Pre-process AISHE for fast matching
  for (const item of aisheData) {
    if (item.name && item.aishe_code) {
      const norm = normalizeName(item.name);
      nameMap.set(norm, item.aishe_code);
      exactMap.set(norm, item);
    }
  }

  console.log('Phase 1: Upserting Hipolabs domains...');
  let hipoImported = 0;
  for (const h of indianHipo) {
    if (!h.name) continue;

    // Check if we can find an AISHE match
    const norm = normalizeName(h.name);
    let aisheCode = nameMap.get(norm) || null;
    let district = null;
    let city = h['state-province'] || 'Unknown City'; // fallback

    if (aisheCode) {
      const a = exactMap.get(norm);
      district = a.district || null;
      if (a.district) city = a.district; // Use district as city if available
    }

    const officialName = h.name.substring(0, 200);

    const created = await prisma.college.upsert({
      where: { officialName },
      update: {
        aisheCode,
        district,
      },
      create: {
        officialName,
        type: 'UNIVERSITY', // Hipolabs is mostly universities
        city,
        state: h['state-province'] || 'Unknown State',
        aisheCode,
        district,
      },
    });

    if (h.domains && Array.isArray(h.domains)) {
      for (const domain of h.domains) {
        await prisma.collegeDomain.upsert({
          where: { domain },
          update: { isActive: true },
          create: { domain, collegeId: created.id },
        });
      }
    }
    hipoImported++;
  }
  console.log(`Imported ${hipoImported} Hipolabs institutions with domains.`);

  console.log('Phase 2: Upserting AISHE institutions (without domains)...');

  // We'll process them in batches for speed. Let's do batches of 1000.
  // Prisma doesn't have an `upsertMany`, and `createMany` skips duplicates based on unique constraints.
  // Since we want to ignore ones that already exist by name, we can use createMany with skipDuplicates.

  const aisheBatch: any[] = [];
  let aisheImported = 0;

  for (const a of aisheData) {
    if (!a.name || !a.aishe_code) continue;

    const norm = normalizeName(a.name);
    // If it was already imported via Hipolabs, skip it in createMany.
    // It's covered by the officialName unique constraint anyway, but we should make sure we don't blow up.

    aisheBatch.push({
      officialName: a.name.substring(0, 200),
      aisheCode: a.aishe_code,
      type: 'COLLEGE',
      city: a.district || 'Unknown City',
      state: a.state || 'Unknown State',
      district: a.district,
    });

    if (aisheBatch.length >= 2000) {
      const res = await prisma.college.createMany({
        data: aisheBatch,
        skipDuplicates: true, // IMPORTANT: skips if officialName or aisheCode already exists
      });
      aisheImported += res.count;
      aisheBatch.length = 0; // clear
    }
  }

  if (aisheBatch.length > 0) {
    const res = await prisma.college.createMany({
      data: aisheBatch,
      skipDuplicates: true,
    });
    aisheImported += res.count;
  }

  console.log(`Imported ${aisheImported} new AISHE institutions.`);
  console.log('Database seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
