// Image de record à partager : dessinée ici, sur le téléphone, puis envoyée par le menu de partage. Elle ne montre que le jeu, le score, le pseudo et le code ami.
import { t as _T_ } from './i18n.js';
export const SITE = 'twistedshelf517.github.io/twikap-arcade';
const W = 1080, H = 1350, CY = '#62f3ff', RO = '#ff6fb8', OR = '#ffd23f';
const img = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const police = (n, px) => (n === 'L' ? '400 ' + px + 'px "Lilita One",Rubik,sans-serif' : n + ' ' + px + 'px Rubik,"Noto Sans",sans-serif');
// écrit au centre ; la taille baisse jusqu'à tenir dans la largeur « max »
function texte(x, s, cx, cy, n, px, max) { x.font = police(n, px); const l = x.measureText(s).width; if (l > max) x.font = police(n, Math.floor(px * max / l)); x.fillText(s, cx, cy); return Math.min(l, max); }
const boite = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); };
const degrade = (x, a, b, c, d, l) => { const g = x.createLinearGradient(a, b, c, d); l.forEach((k, i) => g.addColorStop(i / (l.length - 1), k)); return g; };
// monogramme T+M de l'icône, sans son fond sombre
function mono(i) { const c = document.createElement('canvas'); c.width = 350; c.height = 216; const x = c.getContext('2d'); x.drawImage(i, 84, 150, 350, 216, 0, 0, 350, 216); const d = x.getImageData(0, 0, 350, 216), p = d.data; for (let k = 0; k < p.length; k += 4) p[k + 3] = Math.max(0, Math.min(255, (Math.max(p[k], p[k + 1], p[k + 2]) - 78) * 2)); x.putImageData(d, 0, 0); return c; }
const lueur = (x, a, b, r, l) => { const g = x.createRadialGradient(a, b, 0, a, b, r); l.forEach((k, i) => g.addColorStop(i / (l.length - 1), k)); x.fillStyle = g; x.fillRect(0, 0, W, H); };

// o = { ic : icône (ui/ic-*.webp), jeu, titre : ruban, score, unite, pseudo, code } ; pseudo et code vides sans compte
export async function carte(o) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const [ic, tm] = await Promise.all([img('ui/ic-' + o.ic + '.webp'), img('icon-512.png'), ...['400 100px "Lilita One"', '900 60px Rubik', '700 40px Rubik'].map(f => document.fonts.load(f, 'Aé0 ').catch(() => {}))]);
  // fond : nuit violette, rayons derrière l'icône, sol quadrillé, pixels
  x.fillStyle = '#0a0a14'; x.fillRect(0, 0, W, H); lueur(x, W / 2, 470, 820, ['#4a1a92', '#2a1059', '#120a26', 'rgba(10,10,20,0)']);
  x.save(); x.translate(W / 2, 470); for (let i = 0; i < 20; i++) { x.rotate(Math.PI / 10); const g = x.createLinearGradient(0, 0, 0, -760); g.addColorStop(0, i % 2 ? 'rgba(255,111,184,.20)' : 'rgba(98,243,255,.17)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(-62, -760); x.lineTo(62, -760); x.fill(); } x.restore();
  x.save(); x.beginPath(); x.rect(0, 1010, W, H - 1010); x.clip(); x.lineWidth = 3;
  for (let i = -14; i <= 14; i++) { x.strokeStyle = degrade(x, 0, 1010, 0, H, ['rgba(168,85,247,0)', 'rgba(168,85,247,.42)']); x.beginPath(); x.moveTo(W / 2 + i * 46, 1010); x.lineTo(W / 2 + i * 190, H); x.stroke(); }
  for (let i = 1; i < 9; i++) { const y = 1010 + 340 * Math.pow(i / 9, 2); x.strokeStyle = 'rgba(168,85,247,' + (.08 + i * .04) + ')'; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.restore();
  let g = 11; const h = () => (g = (g * 16807) % 2147483647) / 2147483647, K = [CY, RO, OR, '#a855f7'];
  for (let i = 0; i < 54; i++) { const a = h() * W, b = 206 + h() * 800, s = 6 + Math.floor(h() * 3) * 5; if (a < 64 || a > W - 80 || Math.hypot(a - W / 2, b - 440) < 270 || (b > 540 && Math.abs(a - W / 2) < 400)) { h(); continue; } x.globalAlpha = .25 + h() * .55; x.fillStyle = K[i % 4]; x.fillRect(a, b, s, s); } x.globalAlpha = 1;
  // cadre néon
  x.lineWidth = 7; x.strokeStyle = degrade(x, 0, 0, W, H, [CY, '#a855f7', RO]); x.shadowBlur = 38; x.shadowColor = '#a855f7'; boite(x, 34, 34, W - 68, H - 68, 62); x.stroke(); x.stroke(); x.shadowBlur = 0;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  // en-tête : monogramme et nom de l'appli
  if (tm) try { const m = mono(tm); x.shadowBlur = 20; x.shadowColor = '#b04bff'; x.drawImage(m, 172, 72, 184, 114); x.shadowBlur = 0; x.drawImage(m, 172, 72, 184, 114); } catch (e) {}
  x.textAlign = 'left'; x.font = police(900, 68); x.shadowBlur = 24; x.shadowColor = CY; x.fillStyle = CY; x.fillText('TWIKAP', 374, 132); const lt = x.measureText('TWIKAP ').width; x.shadowColor = RO; x.fillStyle = RO; x.fillText('Arcade', 374 + lt, 132); x.shadowBlur = 0; x.textAlign = 'center';
  // icône du jeu
  const S = 380, ix = (W - S) / 2, iy = 238; x.shadowBlur = 90; x.shadowColor = 'rgba(255,111,184,.75)'; x.fillStyle = '#1b0f38'; boite(x, ix, iy, S, S, 86); x.fill(); x.shadowBlur = 0;
  if (ic) { x.save(); boite(x, ix, iy, S, S, 86); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(ic, ix, iy, S, S); x.restore(); } x.lineWidth = 7; x.strokeStyle = 'rgba(255,255,255,.9)'; boite(x, ix, iy, S, S, 86); x.stroke();
  // ruban
  const ti = o.titre.toUpperCase(); x.font = police(900, 40); const lr = Math.min(760, Math.max(300, x.measureText(ti).width + 88)); x.shadowBlur = 26; x.shadowColor = 'rgba(0,0,0,.6)'; x.fillStyle = degrade(x, W / 2 - lr / 2, 0, W / 2 + lr / 2, 0, ['#ff3d95', '#b13bff']); boite(x, W / 2 - lr / 2, 584, lr, 78, 39); x.fill(); x.shadowBlur = 0; x.fillStyle = '#fff'; texte(x, ti, W / 2, 625, 900, 40, lr - 70);
  // jeu et score
  x.fillStyle = '#dcd2ff'; texte(x, o.jeu, W / 2, 730, 800, 62, 880);
  // le nombre en grand, son unité plus petite sur la même ligne
  const larg = n => { x.font = police('L', n); const a = x.measureText(o.score).width; x.font = police('L', n * .46); return [a, o.unite ? x.measureText(o.unite).width + n * .13 : 0]; }; let px = 232, [a, u] = larg(px); if (a + u > 890) { px = Math.floor(px * 890 / (a + u)); [a, u] = larg(px); }
  const y0 = 888 + px * .33, x0 = W / 2 - (a + u) / 2; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.strokeStyle = '#2a0f52'; x.shadowColor = 'rgba(255,190,40,.5)';
  for (const [s, n, b] of [[o.score, px, x0], [o.unite, px * .46, x0 + a + px * .13]]) if (s) { x.font = police('L', n); x.lineWidth = Math.max(12, n * .12); x.shadowBlur = 56; x.strokeText(s, b, y0); x.shadowBlur = 0; }
  for (const [s, n, b] of [[o.score, px, x0], [o.unite, px * .46, x0 + a + px * .13]]) if (s) { x.font = police('L', n); x.fillStyle = degrade(x, 0, y0 - n * .74, 0, y0, ['#fffbe0', '#ffdf5e', '#ff9d1c']); x.fillText(s, b, y0); }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#ffffff'; texte(x, _T_('Tu fais mieux ?'), W / 2, 1030, 700, 44, 820);
  // joueur
  if (o.pseudo) {
    x.fillStyle = 'rgba(18,8,40,.82)'; boite(x, 96, 1078, W - 192, 122, 34); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(98,243,255,.45)'; x.stroke();
    x.fillStyle = '#fff'; if (o.code) { texte(x, o.pseudo, 324, 1141, 900, 56, 400); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(W / 2 - 1, 1100, 3, 78); x.fillStyle = '#b9aee6'; texte(x, _T_('Code ami'), 768, 1113, 600, 30, 380); x.fillStyle = CY; texte(x, '#' + o.code, 768, 1159, 900, 50, 380); } else texte(x, o.pseudo, W / 2, 1141, 900, 56, 780);
  }
  x.fillStyle = '#efe9ff'; texte(x, SITE, W / 2, 1256, 700, 37, 900);
  return c;
}

// image prête à partir : faite avant l'appui sur « Partager » (l'iPhone n'ouvre le partage que tout de suite après l'appui)
export async function prepare(c, nom) {
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .92)), b64 = c.toDataURL('image/jpeg', .92).split(',')[1], n = 'twikap-' + nom + '.jpg';
  let file = null; try { file = new File([blob], n, { type: 'image/jpeg' }); } catch (e) {} return { c, blob, b64, file, nom: n };
}
async function copier(p) { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Promise(ok => p.c.toBlob(ok, 'image/png')) })]); return true; } catch (e) { return false; } }
// Renvoie : ok (partagé), colle (texte partagé, image dans le presse-papiers), texte (texte seul), annule, image (enregistrée)
export async function partager(p, { texte: t, url, titre, plat, TN, Share, copie = copier }) {
  const rate = e => (/cancel|abort/i.test(e ? e.name + ' ' + e.message : '') ? 'annule' : '');
  if (plat === 'android' || plat === 'ios') {
    if (TN) try { await TN.shareImage({ data: p.b64, text: t + ' ' + url, title: titre }); return 'ok'; } catch (e) { if (!/not implemented|UNIMPLEMENTED/i.test(String((e && e.code) || '') + ' ' + String((e && e.message) || e))) return 'annule'; }
    if (!(plat === 'ios' && p.file && navigator.canShare && navigator.canShare({ files: [p.file] }))) {
      const c = await copie(p); try { await Share.share({ title: titre, text: t, url, dialogTitle: titre }); return c ? 'colle' : 'texte'; } catch (e) { return rate(e) || 'texte'; }
    }
  }
  if (p.file && navigator.canShare && navigator.canShare({ files: [p.file] })) try { await navigator.share({ files: [p.file], text: t + ' ' + url }); return 'ok'; } catch (e) { if (rate(e)) return 'annule'; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(p.blob); a.download = p.nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20e3); return 'image';
}
