// Vérifie (et complète si besoin) les empreintes SHA de l'appli Android dans Firebase, avec le compte de service FIREBASE_SA de la CI.
// ADD_SHA : liste d'empreintes à ajouter, séparées par des virgules (SHA-1 ou SHA-256, avec ou sans « : »).
// APPLI=master : même chose pour l'appli TwikapMaster ; la première fois, l'enregistre dans le projet Firebase. Son google-services-master.json est écrit à la fin.
import crypto from 'crypto';
import fs from 'fs';

const sa = JSON.parse(process.env.FIREBASE_SA || '{}');
if (!sa.private_key) { console.log('FIREBASE_SA absent'); process.exit(1); }
const project = sa.project_id || 'twikap-arcade';
const b64u = b => Buffer.from(b).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64u(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/cloud-platform', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
const jwt = unsigned + '.' + b64u(crypto.sign('RSA-SHA256', Buffer.from(unsigned), sa.private_key));
const tk = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + jwt })).json();
if (!tk.access_token) { console.log('Jeton refusé :', JSON.stringify(tk).slice(0, 200)); process.exit(1); }
const H = { Authorization: 'Bearer ' + tk.access_token, 'Content-Type': 'application/json', 'x-goog-user-project': project };
const api = 'https://firebase.googleapis.com/v1beta1/projects/' + project;

const apps = await (await fetch(api + '/androidApps', { headers: H })).json();
if (!apps.apps) { console.log('Liste des applis Android refusée :', JSON.stringify(apps).slice(0, 400)); process.exit(1); }
const MASTER = process.env.APPLI === 'master', ID = 'com.twikap.' + (MASTER ? 'master' : 'arcade');
let app = apps.apps.find(a => a.packageName === ID);
if (!app && MASTER) {
  const op = await (await fetch(api + '/androidApps', { method: 'POST', headers: H, body: JSON.stringify({ packageName: ID, displayName: 'TwikapMaster' }) })).json();
  if (!op.name) { console.log('Création refusée :', JSON.stringify(op).slice(0, 400)); process.exit(1); }
  for (let i = 0; i < 20 && !app; i++) { await new Promise(r => setTimeout(r, 3000)); const o = await (await fetch('https://firebase.googleapis.com/v1beta1/' + op.name, { headers: H })).json(); if (o.error) { console.log('Création ratée :', JSON.stringify(o.error)); process.exit(1); } if (o.done) app = o.response; }
}
if (!app) { console.log('Appli ' + ID + ' introuvable'); process.exit(1); }
console.log('Appli :', app.appId);

const list = async () => ((await (await fetch(api + '/androidApps/' + app.appId + '/sha', { headers: H })).json()).certificates) || [];
const norm = s => s.replace(/[^0-9a-f]/gi, '').toLowerCase();
let certs = await list();
console.log('Empreintes enregistrées :');
for (const c of certs) console.log('  ', c.certType, c.shaHash);

for (const raw of (process.env.ADD_SHA || '').split(',').map(norm).filter(Boolean)) {
  if (certs.some(c => norm(c.shaHash) === raw)) { console.log('Déjà présente :', raw); continue; }
  const certType = raw.length === 40 ? 'SHA_1' : raw.length === 64 ? 'SHA_256' : null;
  if (!certType) { console.log('Empreinte invalide ignorée :', raw); continue; }
  const r = await fetch(api + '/androidApps/' + app.appId + '/sha', { method: 'POST', headers: H, body: JSON.stringify({ shaHash: raw, certType }) });
  console.log(r.ok ? 'Ajoutée : ' + certType + ' ' + raw : 'Ajout refusé (' + r.status + ') : ' + (await r.text()).slice(0, 300));
}

// Fichier de config : montre quels clients OAuth Android existent vraiment (un par empreinte SHA-1 reconnue par Google)
const cfg = await (await fetch(api + '/androidApps/' + app.appId + '/config', { headers: H })).json();
if (cfg.configFileContents) {
  const txt = Buffer.from(cfg.configFileContents, 'base64').toString(), j = JSON.parse(txt);
  // seulement TwikapMaster : la connexion Google a besoin de son client et du client web, pas des autres applis
  if (MASTER) { j.client = (j.client || []).filter(c => c.client_info.android_client_info.package_name === ID); fs.writeFileSync('google-services-master.json', JSON.stringify(j, null, 2) + '\n'); console.log('google-services-master.json écrit'); }
  for (const c of j.client || []) for (const o of c.oauth_client || []) console.log('Client OAuth type', o.client_type, (o.android_info && o.android_info.certificate_hash) || '(web)');
} else console.log('Config refusée :', JSON.stringify(cfg).slice(0, 300));
