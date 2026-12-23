import { Prisma, PrismaClient } from '@prisma/client';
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
          } catch {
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

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'
  );
}

async function main() {
  const allowNetwork =
    process.argv.includes('--allow-network') || process.env.ALLOW_NETWORK_SEED === 'true';

  if (!allowNetwork) {
    console.log(
      'Skipping external dataset fetch (disabled by default to protect existing data).',
    );
    console.log(
      'To copy colleges safely between databases, use apps/api/prisma/copy-colleges.ts.',
    );
    console.log(
      'If you intentionally want to fetch external datasets, re-run with --allow-network or ALLOW_NETWORK_SEED=true.',
    );
    return;
  }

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
    const rawName = typeof item.name === 'string' ? item.name.trim() : '';
    const rawCode = typeof item.aishe_code === 'string' ? item.aishe_code.trim() : '';
    if (rawName && rawCode) {
      const norm = normalizeName(rawName);
      nameMap.set(norm, rawCode);
      exactMap.set(norm, item);
    }
  }

  console.log('Phase 1: Upserting Hipolabs domains...');
  let hipoImported = 0;
  let hipoConflicts = 0;
  for (const h of indianHipo) {
    const rawName = typeof h.name === 'string' ? h.name.trim() : '';
    if (!rawName) continue;

    // Check if we can find an AISHE match
    const norm = normalizeName(rawName);
    const aisheCode = nameMap.get(norm)?.trim() || null;
    let district: string | null = null;
    const rawState =
      typeof h['state-province'] === 'string' ? h['state-province'].trim() : '';
    let city = rawState || 'Unknown City'; // fallback

    if (aisheCode) {
      const a = exactMap.get(norm);
      const rawDistrict = typeof a?.district === 'string' ? a.district.trim() : '';
      district = rawDistrict || null;
      if (district) city = district; // Use district as city if available
    }

    const officialName = rawName.substring(0, 200).trim();
    if (!officialName) continue;

    // Never overwrite existing aisheCode or district with null
    const updateData: Prisma.CollegeUpdateInput = {};
    if (aisheCode) updateData.aisheCode = aisheCode;
    if (district) updateData.district = district;

    let collegeId: string;
    try {
      const existing = await prisma.college.findUnique({
        where: { officialName },
        select: { id: true, aisheCode: true, district: true },
      });

      if (existing) {
        collegeId = existing.id;
        const safeUpdate: Prisma.CollegeUpdateInput = {};
        if (!existing.aisheCode && aisheCode) safeUpdate.aisheCode = aisheCode;
        if (!existing.district && district) safeUpdate.district = district;
        if (Object.keys(safeUpdate).length > 0) {
          await prisma.college.update({ where: { id: existing.id }, data: safeUpdate });
        }
      } else {
        const created = await prisma.college.upsert({
          where: { officialName },
          update: updateData,
          create: {
            officialName,
            type: 'UNIVERSITY', // Hipolabs is mostly universities
            city: city.substring(0, 100),
            state: (rawState || 'Unknown State').substring(0, 100),
            aisheCode,
            district: district ? district.substring(0, 100) : null,
          },
          select: { id: true },
        });
        collegeId = created.id;
      }
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        hipoConflicts++;
        console.warn(`Skipping Hipolabs conflict for "${officialName}" (P2002).`);
        continue;
      }
      throw error;
    }

    if (h.domains && Array.isArray(h.domains)) {
      for (const rawDomain of h.domains) {
        const domain = typeof rawDomain === 'string' ? rawDomain.trim().toLowerCase() : '';
        if (!domain) continue;
        try {
          await prisma.collegeDomain.upsert({
            where: { domain },
            update: { isActive: true },
            create: { domain, collegeId },
          });
        } catch (error) {
          if (isUniqueConstraintError(error)) {
            console.warn(`Skipping domain conflict for "${domain}" (P2002).`);
            continue;
          }
          throw error;
        }
      }
    }
    hipoImported++;
  }
  console.log(
    `Imported ${hipoImported} Hipolabs institutions with domains (${hipoConflicts} conflicts skipped).`,
  );

  console.log('Phase 2: Upserting AISHE institutions (without domains)...');

  const aisheBatch: Prisma.CollegeCreateManyInput[] = [];
  let aisheImported = 0;

  for (const a of aisheData) {
    const rawName = typeof a.name === 'string' ? a.name.trim() : '';
    const rawCode = typeof a.aishe_code === 'string' ? a.aishe_code.trim() : '';
    if (!rawName || !rawCode) continue;

    const rawDistrict = typeof a.district === 'string' ? a.district.trim() : '';
    const rawState = typeof a.state === 'string' ? a.state.trim() : '';

    aisheBatch.push({
      officialName: rawName.substring(0, 200).trim(),
      aisheCode: rawCode.substring(0, 50),
      type: 'COLLEGE',
      city: (rawDistrict || 'Unknown City').substring(0, 100),
      state: (rawState || 'Unknown State').substring(0, 100),
      district: rawDistrict ? rawDistrict.substring(0, 100) : null,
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
