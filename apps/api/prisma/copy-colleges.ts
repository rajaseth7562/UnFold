import { PrismaClient } from '@prisma/client';
import * as readline from 'readline';

const BATCH_SIZE = 1000;

function parseDbIdentity(rawUrl: string): { host: string; key: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('One of the database URLs is not a valid URL.');
  }
  const host = parsed.hostname || 'unknown-host';
  const port = parsed.port || '5432';
  const dbName = parsed.pathname.replace(/^\//, '');
  return {
    host,
    key: `${host.toLowerCase()}:${port}/${dbName}`,
  };
}

function askForConfirmation(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    let answered = false;
    rl.question(prompt, (answer) => {
      answered = true;
      rl.close();
      resolve(answer);
    });
    rl.on('close', () => {
      if (!answered) resolve('');
    });
  });
}

async function main() {
  const sourceUrl = process.env.SOURCE_DATABASE_URL?.trim();
  const targetUrl = process.env.TARGET_DATABASE_URL?.trim();

  if (!sourceUrl || !targetUrl) {
    console.error(
      'ERROR: Both SOURCE_DATABASE_URL and TARGET_DATABASE_URL environment variables must be set.',
    );
    process.exit(1);
  }

  const sourceId = parseDbIdentity(sourceUrl);
  const targetId = parseDbIdentity(targetUrl);

  if (sourceUrl === targetUrl || sourceId.key === targetId.key) {
    console.error('REFUSED: SOURCE_DATABASE_URL and TARGET_DATABASE_URL point to the same database.');
    process.exit(1);
  }

  const source = new PrismaClient({ datasources: { db: { url: sourceUrl } } });
  const target = new PrismaClient({ datasources: { db: { url: targetUrl } } });

  try {
    const [
      srcCollegesBefore,
      srcDomainsBefore,
      tgtCollegesBefore,
      tgtDomainsBefore,
    ] = await Promise.all([
      source.college.count(),
      source.collegeDomain.count(),
      target.college.count(),
      target.collegeDomain.count(),
    ]);

    console.log('--- Pre-check Summary ---');
    console.log(`Source DB host: ${sourceId.host}`);
    console.log(`Target DB host: ${targetId.host}`);
    console.log(`Source counts -> colleges: ${srcCollegesBefore}, college_domains: ${srcDomainsBefore}`);
    console.log(`Target counts (before) -> colleges: ${tgtCollegesBefore}, college_domains: ${tgtDomainsBefore}`);
    console.log('Mode: INSERT-ONLY (createMany with skipDuplicates: true). No deletes, truncates, or updates.');
    console.log('-------------------------');

    const answer = await askForConfirmation('Type YES to copy colleges and college_domains to target: ');
    if (answer.trim() !== 'YES') {
      console.log('Aborted. No changes were made to the target database.');
      return;
    }

    // Phase 1: Copy colleges preserving original IDs
    let collegesAdded = 0;
    let collegesProcessed = 0;
    let lastCollegeId: string | undefined;

    while (true) {
      const batch = await source.college.findMany({
        ...(lastCollegeId ? { where: { id: { gt: lastCollegeId } } } : {}),
        orderBy: { id: 'asc' },
        take: BATCH_SIZE,
      });

      if (batch.length === 0) break;

      const res = await target.college.createMany({
        data: batch.map((c) => ({
          id: c.id,
          officialName: c.officialName,
          shortName: c.shortName,
          type: c.type,
          city: c.city,
          state: c.state,
          countryCode: c.countryCode,
          isActive: c.isActive,
          aisheCode: c.aisheCode,
          district: c.district,
          createdAt: c.createdAt,
          updatedAt: c.updatedAt,
        })),
        skipDuplicates: true,
      });

      collegesAdded += res.count;
      collegesProcessed += batch.length;
      lastCollegeId = batch[batch.length - 1].id;

      if (collegesProcessed % 10000 === 0 || batch.length < BATCH_SIZE) {
        console.log(`Colleges progress: ${collegesProcessed}/${srcCollegesBefore} scanned, ${collegesAdded} inserted`);
      }
    }

    // Phase 2: Copy college_domains preserving original IDs and collegeId FKs
    let domainsAdded = 0;
    let domainsProcessed = 0;
    let domainsSkippedMissingCollege = 0;
    let lastDomainId: string | undefined;

    while (true) {
      const batch = await source.collegeDomain.findMany({
        ...(lastDomainId ? { where: { id: { gt: lastDomainId } } } : {}),
        orderBy: { id: 'asc' },
        take: BATCH_SIZE,
      });

      if (batch.length === 0) break;

      const collegeIds = [...new Set(batch.map((d) => d.collegeId))];
      const existingTargetColleges = await target.college.findMany({
        where: { id: { in: collegeIds } },
        select: { id: true },
      });
      const existingCollegeIdSet = new Set(existingTargetColleges.map((c) => c.id));

      const safeDomains = batch.filter((d) => existingCollegeIdSet.has(d.collegeId));
      domainsSkippedMissingCollege += batch.length - safeDomains.length;

      if (safeDomains.length > 0) {
        const res = await target.collegeDomain.createMany({
          data: safeDomains.map((d) => ({
            id: d.id,
            collegeId: d.collegeId,
            domain: d.domain,
            isActive: d.isActive,
            createdAt: d.createdAt,
          })),
          skipDuplicates: true,
        });
        domainsAdded += res.count;
      }

      domainsProcessed += batch.length;
      lastDomainId = batch[batch.length - 1].id;
    }

    const [
      srcCollegesAfter,
      srcDomainsAfter,
      tgtCollegesAfter,
      tgtDomainsAfter,
    ] = await Promise.all([
      source.college.count(),
      source.collegeDomain.count(),
      target.college.count(),
      target.collegeDomain.count(),
    ]);

    console.log('--- Copy Complete ---');
    console.log(`Colleges inserted this run: ${collegesAdded}`);
    console.log(`Domains inserted this run: ${domainsAdded}`);
    if (domainsSkippedMissingCollege > 0) {
      console.log(
        `WARNING: ${domainsSkippedMissingCollege} domain(s) skipped because their source college ID was not present in target (likely matched an existing row under a different ID).`,
      );
    }
    console.log(`Source counts (after) -> colleges: ${srcCollegesAfter}, college_domains: ${srcDomainsAfter}`);
    console.log(`Target counts (after) -> colleges: ${tgtCollegesAfter}, college_domains: ${tgtDomainsAfter}`);
  } finally {
    await Promise.all([source.$disconnect(), target.$disconnect()]);
  }
}

main().catch((error) => {
  console.error('Copy failed:', error instanceof Error ? error.message : 'Unknown error');
  process.exit(1);
});
