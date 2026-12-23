// Apples timkvot (delas av alla spel): skriver ut user-hour-rem. Exitkod 1 om mindre än <gräns> är kvar.  node app/tools/kvot.mjs [1500]
import fs from 'fs'; import crypto from 'crypto';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8'), b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), n = Math.floor(Date.now() / 1000);
const t = `${b({ alg: 'ES256', kid: '94H7H2CY53', typ: 'JWT' })}.${b({ iss: '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', iat: n - 60, exp: n + 600, aud: 'appstoreconnect-v1' })}`;
const r = await fetch('https://api.appstoreconnect.apple.com/v1/apps?limit=1', { headers: { Authorization: `Bearer ${t}.${crypto.sign('sha256', Buffer.from(t), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}` } });
const kvar = r.status === 429 ? 0 : +(/user-hour-rem:(\d+)/.exec(r.headers.get('x-rate-limit') || '')?.[1] ?? -1);
console.log(`${r.status} kvar den här timmen: ${kvar}`); process.exitCode = kvar >= +(process.argv[2] || 1500) ? 0 : 1;
