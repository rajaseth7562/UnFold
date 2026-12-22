const https = require('https');

function fetchJson(url) {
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

async function analyze() {
  console.log('Fetching Hipolabs domains list...');
  const hipo = await fetchJson(
    'https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json',
  );
  if (hipo) {
    const indianHipo = hipo.filter((u) => u.country === 'India');
    console.log(`Hipolabs Indian Institutions Count: ${indianHipo.length}`);
    console.log('Sample Hipolabs record:', indianHipo[0]);
    const nitJsr = indianHipo.find(
      (u) => u.name.includes('Jamshedpur') || (u.domains && u.domains.includes('nitjsr.ac.in')),
    );
    console.log('NIT Jamshedpur in Hipolabs:', nitJsr || 'NOT FOUND');
  }

  console.log('\nFetching AISHE sample from data/institutions.json...');
  const aishe = await fetchJson(
    'https://raw.githubusercontent.com/BrahmjotSingh0/aishe-institutions-list/main/data/institutions.json',
  );
  if (aishe && Array.isArray(aishe)) {
    console.log(`AISHE Institutions Count: ${aishe.length}`);
    console.log('Sample AISHE record:', aishe[0]);
    const nitJsr = aishe.find(
      (u) => u.name && u.name.includes('Jamshedpur') && u.name.includes('Technology'),
    );
    console.log('NIT Jamshedpur in AISHE:', nitJsr || 'NOT FOUND');
  } else {
    console.log('Failed to parse AISHE institutions array.');
  }
}

analyze();
