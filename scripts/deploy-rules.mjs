// Publie firestore.rules sur Firebase (seulement s'il a changé), avec le compte de service FIREBASE_SA de la CI
import fs from 'fs';
import crypto from 'crypto';

const sa = JSON.parse(process.env.FIREBASE_SA || '{}');
if (!sa.private_key) { console.log('FIREBASE_SA absent : règles non publiées'); process.exit(0); }
const project = sa.project_id || 'twikap-arcade';
const content = fs.readFileSync('firestore.rules', 'utf8');

const b64u = b => Buffer.from(b).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64u(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/cloud-platform', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
const jwt = unsigned + '.' + b64u(crypto.sign('RSA-SHA256', Buffer.from(unsigned), sa.private_key));
const tk = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + jwt })).json();
if (!tk.access_token) { console.log('Jeton Google refusé :', JSON.stringify(tk).slice(0, 200)); process.exit(1); }
const H = { Authorization: 'Bearer ' + tk.access_token, 'Content-Type': 'application/json' };
const base = 'https://firebaserules.googleapis.com/v1/projects/' + project;

// règles actuelles : rien à faire si elles sont identiques
const rel = await fetch(base + '/releases/cloud.firestore', { headers: H });
if (rel.ok) {
  const cur = await (await fetch('https://firebaserules.googleapis.com/v1/' + (await rel.json()).rulesetName, { headers: H })).json();
  const files = (cur.source && cur.source.files) || [];
  if (files.length === 1 && files[0].content === content) { console.log('Règles Firestore déjà à jour'); process.exit(0); }
} else console.log('Lecture des règles actuelles :', rel.status, (await rel.text()).slice(0, 300));

const r1 = await fetch(base + '/rulesets', { method: 'POST', headers: H, body: JSON.stringify({ source: { files: [{ name: 'firestore.rules', content }] } }) });
const t1 = await r1.text();
if (!r1.ok) { console.log('Règles refusées :', r1.status, t1.slice(0, 1500)); process.exit(1); }
const name = JSON.parse(t1).name;
const r2 = await fetch(base + '/releases/cloud.firestore', { method: 'PATCH', headers: H, body: JSON.stringify({ release: { name: 'projects/' + project + '/releases/cloud.firestore', rulesetName: name } }) });
if (!r2.ok) { console.log('Publication refusée :', r2.status, (await r2.text()).slice(0, 600)); process.exit(1); }
console.log('Règles Firestore publiées :', name);
