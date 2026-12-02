const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const KEY_PATH = path.join(__dirname, '..', 'service_account.json');

async function getToken() {
  const parsed = JSON.parse(fs.readFileSync(KEY_PATH, 'utf8'));
  const now = Math.floor(Date.now() / 1000);
  const h = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const c = Buffer.from(
    JSON.stringify({
      iss: parsed.client_email,
      scope: 'https://www.googleapis.com/auth/webmasters.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    })
  ).toString('base64url');
  const s = crypto.createSign('RSA-SHA256').update(h + '.' + c).sign(parsed.private_key, 'base64url');
  const body =
    'grant_type=' +
    encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') +
    '&assertion=' +
    encodeURIComponent(h + '.' + c + '.' + s);
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const j = await res.json();
  if (!j.access_token) throw new Error('Token error: ' + JSON.stringify(j));
  return j.access_token;
}

async function main() {
  const token = await getToken();
  const end = new Date().toISOString().slice(0, 10);
  const startD = new Date();
  startD.setMonth(startD.getMonth() - 12);
  const start = startD.toISOString().slice(0, 10);

  const res = await fetch(
    'https://www.googleapis.com/webmasters/v3/sites/' +
      encodeURIComponent('https://baruipur.online/') +
      '/searchAnalytics/query',
    {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ startDate: start, endDate: end, dimensions: ['query'], rowLimit: 2500 }),
    }
  );
  const data = await res.json();
  const rows = data.rows || [];
  console.log('Date range:', start, 'to', end, '| Total unique queries:', rows.length);

  const totalClicks = rows.reduce((s, r) => s + r.clicks, 0);
  const totalImpr = rows.reduce((s, r) => s + r.impressions, 0);
  console.log('Total Clicks:', totalClicks, '| Total Impressions:', totalImpr);

  const byImpr = [...rows].sort((a, b) => b.impressions - a.impressions);
  console.log('\n=== TOP 45 QUERIES BY IMPRESSIONS ===');
  byImpr.slice(0, 45).forEach((r, i) => {
    console.log(
      `${i + 1}. [${r.keys[0]}] impr=${r.impressions} clicks=${r.clicks} ctr=${(r.ctr * 100).toFixed(
        1
      )}% pos=${r.position.toFixed(1)}`
    );
  });

  // Striking distance / high-impr low-ctr (pos 5-45, impr >= 25, ctr < 6%)
  const opps = byImpr.filter((r) => r.impressions >= 25 && r.position >= 5 && r.ctr < 0.06);
  console.log('\n=== TOP 45 STRIKING-DISTANCE / LOW-CTR QUERIES (impr>=25, pos>=5, ctr<6%) ===');
  opps.slice(0, 45).forEach((r, i) => {
    console.log(
      `${i + 1}. [${r.keys[0]}] impr=${r.impressions} clicks=${r.clicks} ctr=${(r.ctr * 100).toFixed(
        1
      )}% pos=${r.position.toFixed(1)}`
    );
  });

  fs.writeFileSync(
    path.join(__dirname, '..', 'gsc_12months_queries.json'),
    JSON.stringify({ start, end, totalClicks, totalImpr, rows: byImpr }, null, 2),
    'utf8'
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
