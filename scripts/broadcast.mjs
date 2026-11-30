// Envoie la notif « mise à jour » à tous les joueurs (appelé par GitHub Actions quand app/src/news.json change d'identifiant)
import fs from 'fs';
import crypto from 'crypto';

const url = process.env.PUSH_URL, sa = process.env.FIREBASE_SA;
if (!url || !sa) { console.log('Pas de serveur de notifs ou de clé : annonce ignorée'); process.exit(0); }
const news = JSON.parse(fs.readFileSync('app/src/news.json', 'utf8'));
if (!news.push || !news.push.body) { console.log('news.json sans texte de notif : annonce ignorée'); process.exit(0); }
const key = crypto.createHmac('sha256', 'twikap-broadcast:' + JSON.parse(sa).private_key).update('broadcast').digest('base64url');

let page = null, total = 0, fail = 0, n = 0;
do {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'broadcast', key, id: news.id, title: news.push.title, body: news.push.body, page }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { console.log('::warning::Annonce : ' + (d.error || r.status)); break; }
  if (d.already) { console.log('Annonce « ' + news.id + ' » déjà envoyée'); break; }
  total += d.sent || 0; fail += d.failed || 0; page = d.next; n++;
} while (page && n < 50);
console.log('Annonce « ' + news.id + ' » : ' + total + ' notif(s) envoyée(s), ' + fail + ' échec(s)');
fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY || '/dev/null', '\nAnnonce ' + news.id + ' : ' + total + ' notif(s) envoyée(s)\n');
