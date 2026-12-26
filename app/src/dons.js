// Classement des donateurs et « Mon pays », dans TWIKAP Arcade et dans TwikapMaster. Points comptés par le serveur (worker/dons.js), pays donné par Cloudflare.
import { t as _T_ } from './i18n.js';
export const drapeau = c => (/^[A-Z]{2}$/.test(c || '') ? String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt())) : '');
export function donsMake(c) {
  const { esc, nfr, toast } = c, IDS = c.shop.dons || [], PTS = c.shop.pts || {}, NOMS = c.shop.donNoms || {}; let S = null, prix = null, charge = null;
  const triees = pays => { // moi compris, avec mes points à jour, si j'ai choisi d'apparaître
    if (!S) return []; const w = c.wal() || {}, l = S.l.map(x => ({ id: x.u, p: x.p, a: x.a, c: x.c, v: x.v, cc: (x.c && x.c.cc) || '' })); if (S.on && S.p > 0) l.push({ id: c.uid(), p: c.nom(), v: S.p, cc: w.cc || '' });
    return l.filter(x => !pays || (x.cc && x.cc === w.cc)).sort((a, b) => b.v - a.v).slice(0, 50);
  };
  async function maj(v) {
    if (!c.uid()) return null; const u = c.uid(), r = await c.api('don', v === undefined ? {} : { v }).catch(() => null); if (c.uid() !== u) return null;
    if (r && r.ok) S = { ...r, u, at: Date.now() }; else if (!S || S.u !== u) S = { l: [], p: 0, on: false, u, at: Date.now() - 50e3, ko: 1 }; c.change(); return r;
  }
  // appelé à chaque affichage : redemande au bout d'une minute, et charge les prix de Google une fois
  function besoin() {
    if (S && S.u !== c.uid()) S = null; if (!charge && c.uid() && (!S || Date.now() - S.at > 60e3)) charge = maj().finally(() => { charge = null; });
    if (prix === null) { prix = 0; c.produits(IDS).catch(() => []).then(l => { prix = l || []; if (!prix.length) setTimeout(() => { prix = null; }, 6e4); c.change(); }); } // rien reçu : redemandé une minute plus tard
  }
  // sous le classement : mes points, qui dépasser, les boutons de don, et le choix d'apparaître
  function pied() {
    const l = triees(false), p = S ? S.p : 0, i = l.findIndex(x => x.v <= p), k = (i < 0 ? l.length : i), but = l[Math.min(k - 1, 2)], B = (id, h) => '<button data-don="' + id + '"' + (NOMS[id] ? ' class="gd"><i>' + NOMS[id] + '</i>' : '>') + h + '</button>';
    const bt = !c.store ? B('kofi', '☕ ' + _T_('Faire un don sur Ko-fi')) : prix && prix.length ? prix.map(x => B(x.identifier, '<b>' + esc(x.priceString) + '</b><small>+' + nfr(PTS[x.identifier]) + ' ' + _T_('pts') + '</small>')).join('') : '<span>' + (prix ? _T_('Bientôt disponible') : '…') + '</span>';
    return '<div class="donp"><h4>💛 ' + _T_('Faire un don') + '</h4><div class="donb">' + bt + '</div>' + (c.store && !(prix && prix.length) ? '' : '<p>' + (c.store ? _T_('Chaque achat sur le Play Store donne des points : 1 € = 100 points.') : _T_('Les dons Ko-fi ne comptent pas dans ce classement.')) + '</p>') +
      (p ? '<p><b>' + _T_('Tes points : {0}', nfr(p)) + '</b></p>' : '') + (c.store && prix && prix.length && c.defi && but && but.id !== c.uid() ? '<p>' + _T_('Encore {0} points pour passer devant {1}.', nfr(but.v - p + 1), esc(but.p)) + '</p>' : '') +
      '<button class="donv" data-don="' + (S && S.on ? 'non' : 'oui') + '">' + (S && S.on ? _T_('Ne plus apparaître') : _T_('Apparaître dans ce classement')) + '</button>' + (S && S.on ? '' : '<small>' + _T_('Ton pseudo et tes points seront visibles par tous les joueurs.') + '</small>') + '</div>';
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-don]'); if (!b || b.disabled) return; const k = b.dataset.don; if (k === 'kofi') { c.kofi(); return; }
    b.disabled = true; if (k === 'oui' || k === 'non') { const r = await maj(k === 'oui' ? 1 : 0); if (!r || !r.ok) toast(_T_('Erreur, réessaie.')); } else await c.achete(k); b.disabled = false;
  });
  const vide = pays => (!S ? _T_('Chargement…') : S.ko ? _T_('Classement indisponible pour l’instant.') : pays && !(c.wal() || {}).cc ? caché() : pays ? _T_('Personne de ton pays pour l’instant.') : _T_('Personne pour l’instant : la première place est libre !'));
  const caché = () => _T_('Ton pays est caché : tu peux le montrer dans les Paramètres.');
  return { besoin, maj, liste: triees, pied, vide, caché, ids: IDS, merci() { S = null; toast('💛 ' + _T_('Merci pour ton don !')); besoin(); } };
}
