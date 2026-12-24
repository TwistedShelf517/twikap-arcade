// CARNAGE — moteur des décors Blender, commun aux cinq maps (modèles faits au 1/10, agrandis ici)
// Le décor fixe tient dans quelques BatchedMesh : très peu d'appels de dessin, et ce qui est hors champ n'est pas dessiné.
import * as THREE from 'three';
import { glb, lis, forme, vc } from '../glb3d.js';
import { autoFixe } from './cars3d.js';
import { NOEL } from '../noel.js';
import { noelCarnage } from '../noel3d.js';

export const K = 10;
const V = {}, faits = {}, PI = Math.PI; // V : nœud → { mat, lum } (géométries), gardées d'une course à l'autre
// réunit les matières d'un objet : tout en couleurs de sommets, sauf ce qui brille (lum)
function reunit(sac) {
  const g = {}; for (const q of ['mat', 'lum']) {
    const o = { p: [], n: [], c: [], u: [], i: [] }; for (const k in sac) { if ((k === 'lum') !== (q === 'lum') || k === 'decal') continue; const b = sac[k], d = o.p.length / 3; for (const a of ['p', 'n', 'c']) for (const x of b[a]) o[a].push(x); for (const x of b.i) o.i.push(x + d); }
    if (o.i.length) g[q] = forme(o);
  } return g;
}
const range = sc => { for (const n of sc.children.slice()) V[n.name] = reunit(lis(n, {})); };
const auto = nom => glb(nom).then(sc => { const g = V['v_' + nom] = reunit(autoFixe(nom, sc)); for (const q in g) g[q].scale(1.8 / K, 1.8 / K, 1.8 / K); });
// lots : fichiers c3d/<nom>.glb ; autos : voitures immobiles d'une seule pièce (épaves). Faux si un fichier manque → ancien décor.
export const charge = (lots, autos = []) => Promise.all([...lots, ...autos.map(a => 'auto:' + a)].map(k => faits[k] || (faits[k] = (k.startsWith('auto:') ? auto(k.slice(5)) : glb(k).then(range)).catch(e => { delete faits[k]; throw e; })))).then(() => true).catch(() => false);

// ---------- petits shaders ----------
const BRUIT = 'float h_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1.,0.)),f.x),mix(h_(i+vec2(0.,1.)),h_(i+vec2(1.,1.)),f.x),f.y);}';
const FUMEE = 'uniform float t;uniform vec3 c;varying vec2 u;' + BRUIT + 'void main(){float w=.07+u.y*.34,x=(u.x-.5-(u.y*u.y)*.16+sin(u.y*7.-t*.25)*.03*u.y)/w;float d=n_(vec2(u.x*7.,u.y*9.-t*.22))*.6+n_(vec2(u.x*17.,u.y*21.-t*.38))*.4;float a=smoothstep(1.,.15,abs(x)+d*.55)*smoothstep(1.,.55,u.y)*smoothstep(0.,.04,u.y);gl_FragColor=vec4(mix(c*.45,c*1.05,d*.7+u.y*.4),a*.82);}';
// voiles dressés face à la caméra : flammes (addition) ou vapeur et poussière (mélange), tous en un seul appel
const VOILE_V = 'attribute vec4 a;attribute vec4 b;uniform float t,br;varying vec2 u;varying float p,z,f;void main(){u=uv;p=a.w;z=b.z;vec3 d=cameraPosition-a.xyz;d.y=0.;vec3 r=normalize(vec3(d.z,0.,-d.x));vec3 w=a.xyz+r*position.x*b.x+vec3(0.,position.y*b.y,0.);vec4 m=viewMatrix*vec4(w,1.);float q=m.z*br;f=exp(-q*q)*b.w;gl_Position=projectionMatrix*m;}';
const FLAMME = 'uniform float t;varying vec2 u;varying float p,z,f;' + BRUIT + 'void main(){float x=u.x*2.-1.,y=u.y;float n=n_(vec2(x*1.9+p*7.,y*2.1-t*1.5+p*13.))*.6+n_(vec2(x*4.7-p*3.,y*4.9-t*2.9))*.4;float X=x+(n-.5)*1.1*y+sin(t*2.3+p*6.+y*4.)*.10*y;float w=.86*smoothstep(-.12,.2,y)*(1.-y*.62);float e=1.-abs(X)/w-(1.-n)*y*1.7;float a=smoothstep(0.,.42,e)*smoothstep(0.,.07,y)*smoothstep(1.,.72,y);if(a<.02)discard;vec3 c=mix(vec3(.78,.09,.02),vec3(1.,.42,.07),smoothstep(.05,.5,e));c=mix(c,vec3(1.,.78,.34),smoothstep(.45,1.,e-y*.25));gl_FragColor=vec4(c*a*f*.95,a*f);}';
const VAPEUR = 'uniform float t;uniform vec3 c;varying vec2 u;varying float p,z,f;' + BRUIT + 'void main(){float x=u.x*2.-1.,y=u.y;float n=n_(vec2(x*1.7+p*9.,y*2.1-t*.7*z+p*5.))*.6+n_(vec2(x*4.1-p,y*4.7-t*1.2*z))*.4;float w=.16+y*.8;float a=smoothstep(1.,.1,abs(x+(n-.5)*.5*y)/w+(1.-n)*.7)*smoothstep(1.,.35,y+(1.-n)*.3)*smoothstep(0.,.06,y)*f;if(a<.01)discard;gl_FragColor=vec4(c*(.75+n*.45),a);}';
const TOURBILLON = 'uniform float t;uniform vec3 c;varying vec2 u;varying float p,z,f;' + BRUIT + 'void main(){float x=u.x*2.-1.,y=u.y;float s=sin(y*9.-t*2.2+p*6.)*.10+sin(y*3.7+t*1.1+p)*.12;float w=.13+y*y*.62;float X=(x-s*(.4+y))/w;float n=n_(vec2(X*1.3+t*2.4+p*3.,y*11.-t*1.4))*.65+n_(vec2(X*3.1+t*4.,y*26.))*.35;float a=smoothstep(1.,.35,abs(X))*(.25+n)*smoothstep(1.,.5,y)*smoothstep(0.,.03,y)*f*.62;if(a<.01)discard;gl_FragColor=vec4(c*(.7+n*.5),a);}';

export function creeDecor({ scene, map, T, W, r, spot, take, free, fires, lamps, sunDir }, { gros = {}, vent = [], loin = {} } = {}) {
  const { n, px, pz, tx, tz, curv } = T, vit = [], file = [], VENT = new Set(vent), D = { V, vit, W, T, r, scene, map, spot, take, free, fires, lamps, n };
  const uT = { value: 0 }, brume = { value: map.fogD * .85 };
  // ---------- repères le long de la piste ----------
  D.at = (i, off) => { i = ((Math.round(i) % n) + n) % n; return [px[i] + tz[i] * off, pz[i] - tx[i] * off, i]; };
  D.versRue = (i, s) => Math.atan2(-tz[i] * s, tx[i] * s); // la façade (+z) regarde la piste
  D.cap = i => Math.atan2(tx[i], tz[i]);
  D.droit = (i, k = 8, lim = .006) => { let m = 0; for (let q = -k; q <= k; q++) m = Math.max(m, Math.abs(curv[(i + q + n) % n])); return m < lim; };
  D.teinte = (a = .72, b = .3) => { const v = a + r() * b; return new THREE.Color(v * (.96 + r() * .1), v * (.95 + r() * .06), v * (.9 + r() * .12)); };
  D.entre = (a, b) => a + (b - a) * r();
  D.un = L => L[r() * L.length | 0];
  // premier endroit bien droit à partir d'une fraction du tour
  D.cherche = (f, k = 7) => { for (const lim of [.006, .01, .016]) for (let q = 0; q < 60; q++) { const i = (Math.round(f * n) + q) % n; if (D.droit(i, k, lim)) return i; } return -1; };
  let mx0 = 0, mz0 = 0; for (let i = 0; i < n; i++) { mx0 += px[i] / n; mz0 += pz[i] / n; } D.centre = [mx0, mz0];

  // ---------- objets fixes ----------
  D.pose = (nom, x, y, z, ry = 0, s = 1, c = null, rx = 0, rz = 0) => { const e = { n: nom, x, y, z, ry, s, c, rx, rz }; if (V[nom]) file.push(e); return e; };
  D.piece = (nom, ombre = true) => { const g = new THREE.Group(); for (const q in V[nom] || {}) { const m = new THREE.Mesh(V[nom][q], q === 'lum' ? vc('MeshBasicMaterial', {}) : vc('MeshStandardMaterial', { roughness: .8 })); m.castShadow = ombre && q === 'mat'; g.add(m); } g.scale.setScalar(K); return g; };
  // semés au hasard dans une bande (a → b mètres du bord), ou tout près de la piste
  D.seme = (nom, nb, a, b, rad, { ry = null, s = [.9, 1.15], teinte = true, y = 0, penche = 0 } = {}) => { const L = []; for (let k = 0; k < nb; k++) { const p = spot(a, b, rad); if (p) L.push(D.pose(Array.isArray(nom) ? D.un(nom) : nom, p.x, y, p.z, ry == null ? r() * 6.28 : p.face + ry + (r() - .5) * .4, D.entre(s[0], s[1]), teinte ? D.teinte(.8, .3) : null, (r() - .5) * penche, (r() - .5) * penche)); } return L; };
  D.pres = (nom, nb, off, { ry = 0, s = [.9, 1.1], jeu = .4, large = 1.6, teinte = false, y = null, garde = null } = {}) => { const L = []; for (let k = 0; k < nb; k++) { const i = r() * n | 0, q = r() < .5 ? -1 : 1, o = q * (W / 2 + off + r() * large), [x, z] = D.at(i, o); if (T.dist(x, z) < W / 2 + off - .6 || (garde && !garde(i))) continue; L.push(Object.assign(D.pose(Array.isArray(nom) ? D.un(nom) : nom, x, y != null ? y : map.style !== 'town' && off > 4 && off < 8 ? .14 : 0, z, D.versRue(i, q) + ry + (r() - .5) * jeu, D.entre(s[0], s[1]), teinte ? D.teinte(.75, .35) : null), { i, q })); } return L; };
  // rangée d'immeubles le long de la piste, des deux côtés
  D.front = (choix, { recul = 9.4, vide = .1, jeu = 1.5, ecart = [1.2, 3.7], taille = [.94, 1.1], debut = 6, y = -.05, penche = .12, sur = null } = {}) => {
    const noms = [...new Set(choix)];
    for (const s of [-1, 1]) { let d = debut + r() * 6, av = ''; while (d < T.L - 6) {
      let nm = D.un(choix); if (nm === av) nm = noms[(noms.indexOf(nm) + 1 + (r() * (noms.length - 1) | 0)) % noms.length]; const [lw, ld, lh] = gros[nm], k = D.entre(taille[0], taille[1]), i = Math.min(n - 1, Math.round((d + lw * k / 2) / T.L * n)), off = s * (W / 2 + recul + ld * k / 2 + r() * jeu), [x, z] = D.at(i, off);
      if (r() < vide) { d += 11; continue; }
      if (T.dist(x, z) < W / 2 + recul - 2.2 + ld * k * .5 || !free(x, z, Math.min(lw, ld) * k * .46)) { d += 7; continue; }
      take(x, z, Math.min(lw, ld) * k * .5); const e = D.pose(nm, x, y, z, D.versRue(i, s), k, D.teinte(), 0, r() < penche ? (r() - .5) * .05 : 0); if (sur) sur(e, lh * k, i, s); av = nm; d += lw * k + D.entre(ecart[0], ecart[1]);
    } }
  };
  // poteaux et câbles d'un côté de la piste ; certains câbles sont arrachés et font des étincelles
  D.cables = (nom, { pas = 17, off = 7.2, haut = 9.95, bras = [-1.5, .8], casse = .12, creux = 1.7, cote = 1, couleur = '#191513', tourne = PI / 2, prend = 0 } = {}) => {
    const cab = [], et = []; let pr = null;
    for (let i = 3; i < n - 2; i += pas) { const [x, z, j] = D.at(i, cote * (W / 2 + off)); if (T.dist(x, z) < W / 2 + off - 2.2) { pr = null; continue; } if (prend) take(x, z, prend); D.pose(nom, x, 0, z, D.cap(j) + tourne, 1, null, 0, prend ? 0 : (r() - .5) * .08); const nv = {};
      for (const w of bras) { const p = [x + tz[j] * w, haut, z - tx[j] * w]; if (pr) { const q = pr[w], ko = r() < casse; let a0 = q; for (let m = 1; m <= 7; m++) { if (ko && m > 3) break; const f = m / 7, b = [q[0] + (p[0] - q[0]) * f * (ko ? .35 : 1), ko ? q[1] - f * 14 : q[1] + (p[1] - q[1]) * f - Math.sin(f * PI) * creux, q[2] + (p[2] - q[2]) * f * (ko ? .35 : 1)]; cab.push(...a0, ...b); a0 = b; } if (ko) et.push(a0); } nv[w] = p; } pr = nv; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(cab, 3)); scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: couleur })));
    let h = 0; vit.push((dt, t, mx, mz, fx) => { h -= dt; if (h > 0 || !fx) return; h = .09; for (const e of et) if (Math.abs(e[0] - mx) + Math.abs(e[2] - mz) < 110 && Math.random() < .08) fx.sparks(e[0], e[1], e[2], 0, 0, 7); });
  };
  // épaves : voitures d'une seule pièce, brûlées, parfois sur le toit ou sur le flanc
  D.epaves = (noms, nb, { a = 1.5, b = 14, feu = .45, sombre = [.2, .16], droites = .4 } = {}) => { for (let k = 0; k < nb; k++) { const p = spot(a, b, 3); if (!p) continue; const v = D.entre(sombre[0], sombre[0] + sombre[1]), q = r(), c = new THREE.Color(v * 1.05, v, v * .95); q < droites ? D.pose('v_' + D.un(noms), p.x, 0, p.z, r() * 6.28, 1, c) : q < .7 ? D.pose('v_' + D.un(noms), p.x, 2.1, p.z, r() * 6.28, 1, c, 0, PI) : D.pose('v_' + D.un(noms), p.x, 1.3, p.z, r() * 6.28, 1, c, 0, PI / 2 * (r() < .5 ? 1 : -1)); if (r() < feu) fires.push([p.x, 1.4, p.z, 1.4]); } };

  // ---------- lumières qui clignotent, objets fixes : à appeler une fois tout posé ----------
  const clign = []; D.clign = (e, f) => { clign.push({ e, f }); return e; }; // f(t) → allumé ou non
  D.fini = () => {
    if (NOEL) noelCarnage(D);
    const o = new THREE.Object3D(); o.rotation.order = 'YXZ'; const B = {}, estGros = e => !!gros[e.n];
    for (const lot of ['gros', 'mat', 'vent', 'lum']) {
      const q = lot === 'lum' ? 'lum' : 'mat', F = file.filter(e => V[e.n][q] && (lot === 'lum' || lot === (estGros(e) ? 'gros' : VENT.has(e.n) ? 'vent' : 'mat'))); if (!F.length) continue;
      const noms = [...new Set(F.flatMap(e => V[e.n + '_l'] && V[e.n + '_l'][q] ? [e.n, e.n + '_l'] : [e.n]))]; let nv = 0, ni = 0; for (const k of noms) { nv += V[k][q].attributes.position.count; ni += V[k][q].index.count; }
      const m = q === 'lum' ? vc('MeshBasicMaterial', {}) : vc('MeshLambertMaterial', {});
      if (lot === 'vent') m.onBeforeCompile = s => { s.uniforms.tv = uT; s.vertexShader = 'uniform float tv;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_BATCHING\n{float hv=max(0.,transformed.y),ph=batchingMatrix[3][0]*.21+batchingMatrix[3][2]*.17;transformed.xz+=vec2(sin(tv*1.5+ph)+sin(tv*3.7+ph*2.)*.3,cos(tv*1.1+ph*1.3))*hv*hv*.07;}\n#endif'); };
      const b = new THREE.BatchedMesh(F.length, nv, ni, m), id = {}; for (const k of noms) id[k] = b.addGeometry(V[k][q]);
      for (const e of F) { const i = b.addInstance(id[e.n]); o.position.set(e.x, e.y, e.z); o.rotation.set(e.rx, e.ry, e.rz); o.scale.setScalar(K * e.s); o.updateMatrix(); b.setMatrixAt(i, o.matrix); if (e.c) b.setColorAt(i, e.c); (e.id = e.id || {})[lot] = i; (e.g = e.g || {})[lot] = [id[e.n], id[e.n + '_l'] ?? id[e.n]]; }
      b.castShadow = lot === 'mat' || lot === 'vent'; b.receiveShadow = q === 'mat'; b.frustumCulled = false; b.matrixAutoUpdate = false; scene.add(b); B[lot] = b;
    }
    // ombre des immeubles : une boîte invisible chacun, au lieu de milliers de triangles
    const I = file.filter(estGros); if (I.length) { const om = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), I.length); I.forEach((e, k) => { const [w, d, h] = gros[e.n]; o.position.set(e.x, e.y + h * e.s / 2, e.z); o.rotation.set(e.rx, e.ry, e.rz); o.scale.set((w - 1.6) * e.s, h * e.s, (d - 1.6) * e.s); o.updateMatrix(); om.setMatrixAt(k, o.matrix); }); om.castShadow = true; om.frustumCulled = false; scene.add(om); }
    // de loin : version légère des immeubles, petits objets cachés
    const S = file.map(e => ({ e, gros: estGros(e) && !!V[e.n + '_l'], max: loin[e.n] || (estGros(e) ? 0 : loin['*'] || 0), etat: -1 })).filter(q => q.gros || q.max); let ls = -1, hs = 0;
    const voir = (e, on) => { for (const l in e.id) B[l].setVisibleAt(e.id[l], on); };
    vit.push((dt, t, mx, mz) => {
      if (t > ls || t < ls - 1) { ls = t + .25; for (const q of S) { const d = Math.hypot(q.e.x - mx, q.e.z - mz), l = q.gros ? (d > (q.etat ? 88 : 102) ? 1 : 0) : d > q.max ? 1 : 0; if (l === q.etat) continue; q.etat = l; if (q.gros) for (const k in q.e.id) B[k].setGeometryIdAt(q.e.id[k], q.e.g[k][l]); else { q.e.cache = !!l; voir(q.e, !l); } } }
      hs -= dt; if (hs <= 0) { hs = .09; for (const c of clign) if (c.e.id && c.e.id.lum != null && !c.e.cache) B.lum.setVisibleAt(c.e.id.lum, !!c.f(t)); }
    });
    D.B = B; return B;
  };

  // ---------- ce qui vit ----------
  const rot = new THREE.Object3D(), q0 = new THREE.Object3D(); rot.rotation.order = q0.rotation.order = 'YXZ';
  // oiseaux qui tournent en rond et battent des ailes ; vols = [[x, y, z, rayon]…]
  D.oiseaux = (corps, aile, nb, vols, { taille = 1.3, plane = .3 } = {}) => {
    if (!V[corps]) return; const cc = new THREE.InstancedMesh(V[corps].mat, vc('MeshStandardMaterial', { roughness: .9 }), nb), ca = new THREE.InstancedMesh(V[aile].mat, vc('MeshStandardMaterial', { roughness: .9, side: THREE.DoubleSide }), nb * 2); cc.frustumCulled = ca.frustumCulled = false; scene.add(cc, ca);
    const L = Array.from({ length: nb }, (_, k) => ({ v: vols[k % vols.length], a: r() * 6.28, d: .7 + r() * .6, h: r() * 9, s: .16 + r() * .07, f: 8 + r() * 4 }));
    vit.push((dt, t) => { for (let k = 0; k < nb; k++) { const b = L[k], w = b.a + t * b.s * (26 / b.v[3] + .5), R = b.v[3] * b.d; rot.position.set(b.v[0] + Math.cos(w) * R, b.v[1] + b.h + Math.sin(t * .7 + k) * 1.5, b.v[2] + Math.sin(w) * R); rot.rotation.set(0, Math.atan2(-Math.sin(w), Math.cos(w)), -.3); rot.scale.setScalar(K * taille); rot.updateMatrix(); cc.setMatrixAt(k, rot.matrix);
      const bat = Math.sin(t * b.f + k) * .7 * (Math.sin(t * .4 + k * 2) > plane ? 1 : .1) + .12; for (const s of [0, 1]) { q0.rotation.set(0, s * PI, bat); q0.position.set(0, .008, 0); q0.updateMatrix(); ca.setMatrixAt(k * 2 + s, q0.matrix.premultiply(rot.matrix)); } } cc.instanceMatrix.needsUpdate = ca.instanceMatrix.needsUpdate = true; });
  };
  // papiers, feuilles ou cendres portés par le vent autour du joueur
  D.envol = (nb, couleur, { taille = [.42, .56], haut = 7, vent: ve = 1, lum = false } = {}) => {
    const M = lum ? new THREE.MeshBasicMaterial({ color: couleur, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ color: couleur, roughness: 1, side: THREE.DoubleSide }), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(taille[0], taille[1]), M, nb), L = Array.from({ length: nb }, () => ({ x: (r() - .5) * 80, y: r() * haut * .7, z: (r() - .5) * 80, a: r() * 6, v: (3 + r() * 4) * ve })); im.frustumCulled = false; scene.add(im); const w = v => ((v % 80) + 120) % 80 - 40;
    vit.push((dt, t, mx, mz, fx, oeil) => { for (let k = 0; k < nb; k++) { const p = L[k]; p.x += p.v * dt; p.z += p.v * .5 * dt; p.y = Math.min(haut, Math.max(.1, p.y + Math.sin(t * 1.3 + k * 1.7) * dt * 1.6)); rot.position.set(mx + w(p.x - mx), p.y, mz + w(p.z - mz)); rot.rotation.set(t * 2.3 + k, t * 1.1 + p.a, k); rot.scale.setScalar(oeil ? Math.min(1, Math.max(0, (rot.position.distanceTo(oeil) - 2.5) / 3)) : 1); /* sinon une feuille contre la caméra cache la route */ rot.updateMatrix(); im.setMatrixAt(k, rot.matrix); } im.instanceMatrix.needsUpdate = true; });
  };
  // colonnes de fumée à l'horizon
  D.colonnes = (nb, couleur, { rayon = [330, 160], taille = [190, 260] } = {}) => { const u = { t: uT, c: { value: new THREE.Color(couleur) } }, L = []; for (let k = 0; k < nb; k++) { const a = k / nb * 6.283 + r() * .6, d = rayon[0] + r() * rayon[1], m = new THREE.Mesh(new THREE.PlaneGeometry(taille[0], taille[1]).translate(0, taille[1] / 2 - 2, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: FUMEE })); m.position.set(mx0 + Math.cos(a) * d, 0, mz0 + Math.sin(a) * d); m.renderOrder = -.5; scene.add(m); L.push(m); } vit.push((dt, t, mx, mz) => { for (const m of L) m.rotation.y = Math.atan2(mx - m.position.x, mz - m.position.z); }); };
  // voiles : L = [[x, y, z, largeur, hauteur, vitesse, force]…] ; rend de quoi les déplacer
  D.voiles = (genre, L, couleur = '#dfe6ea') => {
    if (NOEL && genre === 'tourbillon') couleur = '#eef5ff'; // le sable devient de la poudreuse
    if (!L.length) return null; const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv; g.instanceCount = L.length;
    const a = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 4), 4); L.forEach((e, k) => { a.setXYZW(k, e[0], e[1], e[2], r() * 7); b.setXYZW(k, e[3], e[4], e[5] ?? 1, e[6] ?? 1); }); g.setAttribute('a', a); g.setAttribute('b', b);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: genre === 'flamme' ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { t: uT, br: brume, c: { value: new THREE.Color(couleur) } }, vertexShader: VOILE_V, fragmentShader: genre === 'flamme' ? FLAMME : genre === 'tourbillon' ? TOURBILLON : VAPEUR })); m.frustumCulled = false; m.renderOrder = 1; scene.add(m); return { m, a, b };
  };
  // faisceau lumineux (projecteur, lampe) : pointe à l'origine, vers le bas
  const matCone = (h, couleur, force) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, uniforms: { c: { value: new THREE.Color(couleur) } }, vertexShader: 'varying float y;varying vec3 n,v;void main(){y=-position.y/' + h.toFixed(1) + ';vec4 q=vec4(position,1.);vec3 N=normal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;N=mat3(instanceMatrix)*N;\n#endif\nn=normalize(normalMatrix*N);vec4 p=modelViewMatrix*q;v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;varying float y;varying vec3 n,v;void main(){gl_FragColor=vec4(c,' + force.toFixed(3) + '*(1.-y)*(1.-y*.3)*(.04+.96*pow(abs(dot(n,v)),2.2)));}' });
  D.cone = (h, ray, couleur, force = .16) => new THREE.Mesh(new THREE.ConeGeometry(ray, h, 20, 1, true).translate(0, -h / 2, 0), matCone(h, couleur, force));
  // les mêmes en série, un seul appel : L = [[x, y, z, cap, inclinaison]…]
  D.cones = (L, h, ray, couleur, force = .12) => { if (!L.length) return; const im = new THREE.InstancedMesh(new THREE.ConeGeometry(ray, h, 14, 1, true).translate(0, -h / 2, 0), matCone(h, couleur, force), L.length), o = new THREE.Object3D(); o.rotation.order = 'YXZ'; L.forEach((e, k) => { o.position.set(e[0], e[1], e[2]); o.rotation.set(-(e[4] || 0), e[3] || 0, 0); o.updateMatrix(); im.setMatrixAt(k, o.matrix); }); im.frustumCulled = false; im.renderOrder = 1; scene.add(im); };
  // hélicoptère avec projecteur
  D.helico = ({ rayon = [120, 105], haut = 52, vitesse = .13, couleur = '#ffebb3' } = {}) => {
    if (!V.helico) return; const h = D.piece('helico', false), p = D.piece('pale', false); p.scale.setScalar(1); h.add(p); scene.add(h); h.rotation.order = 'YXZ'; const c = D.cone(60, 9, couleur); scene.add(c);
    vit.push((dt, t) => { const a = t * vitesse; h.position.set(mx0 + Math.cos(a) * rayon[0], haut + Math.sin(t * .5) * 3, mz0 + Math.sin(a) * rayon[1]); h.rotation.set(.16, Math.atan2(-Math.sin(a) * rayon[0], Math.cos(a) * rayon[1]), -.12); p.rotation.y += dt * 26; c.position.set(h.position.x, h.position.y - 1.6, h.position.z); c.rotation.set(Math.sin(t * .6) * .32, 0, Math.cos(t * .43) * .32); });
  };
  // flaques de lumière au sol sous les lampes : L = [[x, y, z, rayon, couleur]…]
  let rond = null; const degrade = () => { if (rond) return rond; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return rond = new THREE.CanvasTexture(c); };
  D.halos = (L, force = .5) => { if (!L.length) return null; const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: degrade(), transparent: true, opacity: force, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), L.length), o = new THREE.Object3D(), c = new THREE.Color(); L.forEach((e, k) => { o.position.set(e[0], e[1], e[2]); o.scale.set(e[3], 1, e[3]); o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k, c.set(e[4])); }); im.frustumCulled = false; im.renderOrder = .5; scene.add(im); return im; };
  // pleine lune, là d'où vient la lumière
  D.lune = (taille = 100, couleur = '#cfdcae') => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.beginPath(); x.arc(128, 128, 140, 0, 7); x.clip(); const g = x.createRadialGradient(100, 96, 20, 128, 128, 130); g.addColorStop(0, '#ffffff'); g.addColorStop(.75, '#d8dccb'); g.addColorStop(1, '#a9b09c'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); let q = 5; const h = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 34; k++) { const R = 5 + h() * h() * 34, X = h() * 256, Y = h() * 256; x.fillStyle = `rgba(92,104,84,${.14 + h() * .30})`; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,240,.18)'; x.lineWidth = 2; x.beginPath(); x.arc(X + 1, Y + 1, R, .4, 2.6); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.CircleGeometry(taille, 40), new THREE.MeshBasicMaterial({ map: t, color: couleur, fog: false, depthWrite: false })), a = new THREE.Sprite(new THREE.SpriteMaterial({ map: degrade(), color: couleur, opacity: .24, blending: THREE.AdditiveBlending, fog: false, depthWrite: false })); a.scale.setScalar(taille * 5.5); m.renderOrder = a.renderOrder = -.8; scene.add(m, a);
    vit.push((dt, tt, mx, mz) => { m.position.copy(sunDir).multiplyScalar(900); m.position.x += mx; m.position.z += mz; a.position.copy(m.position); m.lookAt(mx, 0, mz); });
  };
  // une seule fonction à appeler à chaque image
  D.anime = (dt, t, mx, mz, fx, oeil) => { uT.value = t; for (const f of vit) f(dt, t, mx, mz, fx, oeil); };
  return D;
}
