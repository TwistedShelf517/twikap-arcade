import { t as _T_, LANG } from '../../i18n.js';
// CARNAGE — course de combat 3D (plein écran paysage)
import * as THREE from 'three';
import { CARS, AI_MODELS, AI_NAMES, UPG, WEAPONS, wUpCost, REWARD, MAPS, LAPS, loadSave, writeSave, carStats } from './data.js';
import { buildWorld, loadModels, loadModel } from './world.js';
import { DECORS } from './maps3d.js';
import { charge } from './decor3d.js';
import { chargeZombies } from './zombies.js';
import { NOEL } from '../noel.js';
import { chargeArmes, monteArmes } from './armes3d.js';
import { monteAtelier } from './garage3d.js';
import { createRace } from './race.js';
import { makeFX } from './fx.js';
import { makeAudio } from './audio.js';
import { connectRoom, makeCode } from './net.js';
import { CSS } from './style.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Lensflare, LensflareElement } from 'three/examples/jsm/objects/Lensflare.js';
// bouton rond du frein à main : « À MAIN » est déjà traduit par le mot entier (HANDBRAKE), donc sans « FREIN » devant ; mots trop longs coupés en deux
const FREIN_MAIN = { fr: 'FREIN<br>À MAIN', en: 'HAND<br>BRAKE', de: 'HAND-<br>BREMSE', ta: 'ஹேண்ட்<br>பிரேக்', te: 'హ్యాండ్<br>బ్రేక్' };

const WP = Object.fromEntries(WEAPONS.map(w => [w.id, w]));
// images Blender (c3d/) : photo de la voiture, icône d'arme ou d'amélioration ; si l'image manque, le texte de secours s'affiche
const IMG = (import.meta.env && import.meta.env.BASE_URL || './') + 'c3d/';
const photo = (id, k = 'c3ph') => '<img class="' + k + '" src="' + IMG + 'v-' + id + '.webp" alt="" draggable="false">';
const icone = (id, sec = '') => '<img class="c3ic" src="' + IMG + 'i-' + id + '.webp" alt="' + sec + '" draggable="false">';
const fmt = n => Math.round(n).toLocaleString((window.__loc||'fr-FR'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const GRADE = {
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, sp: { value: 0 }, hit: { value: 0 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D tDiffuse;uniform float t,sp,hit;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 d0=vUv-vec2(.5,.55);float rr=length(d0);vec4 c=texture2D(tDiffuse,vUv);if(sp>.01){float k=sp*smoothstep(.12,.7,rr)*.045;vec3 acc=c.rgb;for(int i=1;i<6;i++){acc+=texture2D(tDiffuse,vUv-d0*k*float(i)/5.).rgb;}c.rgb=acc/6.;float ca=sp*rr*.006;c.r=mix(c.r,texture2D(tDiffuse,vUv+d0*ca).r,.7);c.b=mix(c.b,texture2D(tDiffuse,vUv-d0*ca).b,.7);}vec3 col=c.rgb;float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,1.12);col=(col-.5)*1.06+.5;col*=vec3(1.03,1.,.96);vec2 d=vUv-.5;col*=1.-dot(d,d)*.9;col=mix(col,vec3(.9,.05,.02),hit*smoothstep(.25,.75,rr)*.6);col+=(h(vUv*vec2(1920.,1080.)+t)-.5)*.025;gl_FragColor=vec4(col,c.a);}',
};
function flareTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(255,240,200,.5)'); g.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
// place dans la course : « 3e » en français, « #3 » ailleurs
const rang = n => (LANG === 'fr' ? n + (n === 1 ? 'er' : 'e') : '#' + n);
export function launch(ctx = {}) {
  const save = loadSave();
  const sound = ctx.sound !== false;
  const audio = makeAudio(sound);
  if (!save.maps) save.maps = { ruines: 1 };
  // ---------- DOM ----------
  if (!document.getElementById('c3d-css')) { const s = document.createElement('style'); s.id = 'c3d-css'; s.textContent = CSS; document.head.appendChild(s); }
  const root = document.createElement('div'); root.className = 'c3d'; root.innerHTML = '<div class="c3r"><canvas class="c3cv"></canvas><div class="c3ui"></div></div>';
  document.body.appendChild(root);
  // iPhone : la zone de la barre d'accueil peut rester hors de l'écran du jeu → fond noir au lieu de la couleur de l'appli
  const bg0 = [document.documentElement.style.background, document.body.style.background]; document.documentElement.style.background = '#000'; document.body.style.background = '#000';
  const rot = root.firstChild, cv = rot.querySelector('canvas'), ui = rot.querySelector('.c3ui');
  // iPhone : marge minimale côté encoche et barre d'accueil, même si le téléphone ne donne pas ses marges
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) rot.classList.add('ios');
  const $ = s => ui.querySelector(s);
  ui.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.replaceWith(e.target.alt); }, true);
  let alive = true;

  // ---------- rendu ----------
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const camera = new THREE.PerspectiveCamera(62, 16 / 9, .3, 1500);
  let VW = 800, VH = 400, rotated = false, composer = null, gradePass = null;
  function resize() {
    rotated = innerHeight > innerWidth; rot.classList.toggle('rot', rotated);
    VW = Math.max(innerWidth, innerHeight); VH = Math.min(innerWidth, innerHeight);
    rot.style.width = VW + 'px'; rot.style.height = VH + 'px';
    renderer.setPixelRatio(save.gfx === 'fluide' ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)); renderer.setSize(VW, VH, false);
    cv.style.width = VW + 'px'; cv.style.height = VH + 'px'; camera.aspect = VW / VH; camera.updateProjectionMatrix();
    if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(VW, VH); }
  }
  resize(); addEventListener('resize', resize);
  root.addEventListener('pointerdown', () => { if (!(race && paused) && !document.hidden) audio.resume(); }, { passive: true });
  if (screen.orientation) screen.orientation.addEventListener && screen.orientation.addEventListener('change', () => setTimeout(resize, 120));

  // ---------- scène garage (menus) ----------
  let scene = null, race = null, fx = null, world = null, mode = 'menu', models = {}, paused = false;
  const gScene = new THREE.Scene(); gScene.background = new THREE.Color('#0d0b10'); gScene.fog = new THREE.Fog('#0d0b10', 18, 45);
  let gSol = null;
  {
    gScene.add(new THREE.HemisphereLight('#b9a4ff', '#1a120c', .7));
    const key = new THREE.SpotLight('#ffd9a8', 260, 40, .5, .5, 1.4); key.position.set(6, 11, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); gScene.add(key);
    const rim = new THREE.SpotLight('#ff3d5a', 160, 40, .6, .6, 1.4); rim.position.set(-8, 6, -6); gScene.add(rim);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshStandardMaterial({ color: '#1b1820', roughness: .35, metalness: .4 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; gScene.add(fl); gSol = fl;
    const ring = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.5, 64), new THREE.MeshBasicMaterial({ color: '#facc15' })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; gScene.add(ring);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.3, .2, 48), new THREE.MeshStandardMaterial({ color: '#2a2630', roughness: .4, metalness: .6 })); plate.position.y = .1; plate.receiveShadow = true; gScene.add(plate);
  }
  let atelier = null; monteAtelier(gScene, gSol).then(f => { atelier = f; });
  const turn = new THREE.Group(); turn.position.y = .2; gScene.add(turn);
  let showCar = null, showArme = null, showNom = '';
  async function showModel(model = showNom) {
    showNom = model; const [m] = await Promise.all([loadModel(model), chargeArmes()]); if (!alive || model !== showNom) return;
    if (showCar) turn.remove(showCar); showCar = m.clone(true); showCar.scale.setScalar(1.8); showArme = monteArmes(showCar, m, save.wpn, true); turn.add(showCar);
  }

  // ---------- boucle ----------
  let last = performance.now(), raf = 0, hudT = 0;
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    let dt = Math.min(.05, (now - last) / 1000); last = now;
    if (mode === 'race' && race) {
      if (net) netTick(dt);
      if (!paused || net) { const ts = window.__c3dTS || 1, s = Math.ceil(dt * ts / (1 / 60)); for (let k = 0; k < s; k++) race.step(dt * ts / s); }
      if (gradePass) { const m = race.me(), u = gradePass.uniforms, r = m ? Math.abs(m.vF) / m.stats.top : 0, tg = m && !(m.dead > 0) ? Math.max(0, r - .7) * 1.5 + (m.boosting ? .8 : 0) : 0; u.sp.value += (tg - u.sp.value) * Math.min(1, dt * 4); u.hit.value = Math.max(0, u.hit.value - dt * 2.2); u.t.value = (now * .001) % 100; }
      if (composer) composer.render(); else renderer.render(scene, camera);
      hudT -= dt; if (hudT <= 0) { hudT = .08; hud(); }
      drawMini();
      if (race.state === 'done' && race.finishOrder.length && !resultsShown && endWait(dt)) showResults();
    } else {
      turn.rotation.y += dt * .45; if (showArme) showArme.maj(dt, 0); if (atelier) atelier(dt);
      camera.position.set(4.2, 3.4, 9.5); camera.lookAt(-2.6, 1, 0); camera.fov = 42; camera.updateProjectionMatrix();
      renderer.render(gScene, camera);
    }
  }
  let ew = 0; const endWait = dt => { ew += dt; if (!net) return ew > 1.6; const hum = race.cars.filter(c => !c.ai && !c.gone); return ew > 25 || (ew > 1.6 && hum.every(c => c.finished)); };
  raf = requestAnimationFrame(frame);

  // ---------- menus ----------
  const money = () => '<div class="c3money">' + fmt(save.money) + ' $</div>';
  const top = (title, back) => '<div class="c3top">' + (back ? '<button class="c3b c3back" data-a="' + back + '">◀</button>' : '') + '<h2>' + title + '</h2>' + money() + '</div>';
  function menu() {
    mode = 'menu'; showModel(carStats(save.car, save.cars[save.car]).model);
    audio.music(save.music !== false, 'menu');
    const chip = (a, t) => '<button class="c3chip" data-a="' + a + '">' + t + '</button>';
    ui.innerHTML = _T_('<div class="c3menu"><div class="c3head"><div class="c3logo">CARNAGE<small>combat · course · apocalypse</small></div>') + money() + '</div>' +
      _T_('<div class="c3grid"><button class="c3big c3hero" data-a="solo">🏁 Course solo</button><button class="c3big" data-a="online">🌐 En ligne</button><button class="c3big" data-a="garage">🔧 Garage</button><button class="c3big c3day" data-a="daily">📅 Course du jour</button></div>') +
      '<div class="c3chips2">' + chip('musq', '🎵 ' + (save.music === false ? _T_('Off') : 'On')) + chip('steer', '🎮 ' + STEER[save.steer || 'slide']) + (save.steer === 'tilt' ? chip('tiltinv', _T_('⇄ Inverser') + (save.tiltInv ? ' ✓' : '')) : '') + chip('gfx', '⚙ ' + (save.gfx === 'fluide' ? _T_('Fluide') : _T_('Beau'))) + chip('quit', _T_('✕ Quitter')) + '</div>' +
      '<div class="c3foot">' + photo(save.car, 'c3phm') + esc(CARS.find(c => c.id === save.car).name) + ' · ' + save.races + _T_(' courses · ') + save.wins + _T_(' victoires</div></div>');
  }
  const MAP_PRICE = [0, 1500, 3500, 6500, 10000];
  // ----- Course du jour : même carte pour tout le monde, classement au chrono -----
  const dayKey = () => { const d = new Date(); return '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); };
  const dayMap = () => { let h = 0; for (const ch of dayKey()) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % MAPS.length; };
  const fmtT = ms => { const s = ms / 1000, m = Math.floor(s / 60); return m + ':' + (s - m * 60).toFixed(1).padStart(4, '0'); };
  let dailyRun = false;
  async function dailyScreen() {
    mode = 'menu'; const mi = dayMap(), m = MAPS[mi], k = dayKey(), mine = (save.daily && save.daily.d === k) ? save.daily.t : 0;
    ui.innerHTML = top(_T_('📅 Course du jour'), 'menu') + '<div class="c3pane c3dayp"><div class="c3dayc" style="--a:' + m.sky[0] + ';--b:' + m.sky[1] + '"><b>' + m.name + _T_('</b><span>Même circuit pour tout le monde aujourd’hui. Le meilleur chrono gagne.</span><em>') + (mine ? _T_('Ton meilleur temps : ') + fmtT(mine) : _T_('Première course du jour : +400 $')) + _T_('</em></div><button class="c3big c3hero" data-a="dailygo">🏁 Partir</button><h4>Classement du jour</h4><div class="c3lb">') + (ctx.daily ? _T_('<p class="c3mut">Chargement…</p>') : _T_('<p class="c3mut">Connecte-toi dans Social pour voir le classement.</p>')) + '</div></div>';
    if (ctx.daily) { const L = await ctx.daily.get(k); const box = ui.querySelector('.c3lb'); if (!box) return; const meU = ctx.daily.me(); box.innerHTML = L && L.length ? L.slice(0, 10).map((r, i) => '<div class="' + (r.u === meU ? 'me' : '') + '"><i>' + (i + 1) + '</i><span>' + esc(r.n) + '</span><b>' + fmtT(r.t) + '</b></div>').join('') : '<p class="c3mut">' + (L ? _T_('Personne n’a encore couru aujourd’hui. À toi !') : _T_('Classement indisponible pour l’instant.')) + '</p>'; }
  }
  const thumbs = {};
  function trackThumb(m, w, h) {
    // tracé de la carte vu de dessus (Catmull-Rom fermé sur ses points)
    const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const x = c.getContext('2d'); x.scale(2, 2);
    const P = m.pts, n = P.length, S = [], cr = (a, b, c2, d, t) => .5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (-a + 3 * b - 3 * c2 + d) * t * t * t);
    for (let i = 0; i < n; i++) for (let k = 0; k < 10; k++) { const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n], t = k / 10; S.push([cr(p0[0], p1[0], p2[0], p3[0], t), cr(p0[1], p1[1], p2[1], p3[1], t)]); }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [a, b] of S) { x0 = Math.min(x0, a); x1 = Math.max(x1, a); z0 = Math.min(z0, b); z1 = Math.max(z1, b); }
    const sc = Math.min((w - 18) / (x1 - x0), (h - 18) / (z1 - z0)), ox = w / 2 - (x0 + x1) / 2 * sc, oz = h / 2 - (z0 + z1) / 2 * sc;
    x.lineJoin = x.lineCap = 'round'; x.beginPath(); S.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * sc + ox, b * sc + oz)); x.closePath();
    x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 9; x.stroke(); x.strokeStyle = '#f5f5f4'; x.lineWidth = 4; x.stroke();
    x.strokeStyle = '#ef4444'; x.lineWidth = 1.2; x.setLineDash([3, 4]); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#facc15'; x.beginPath(); x.arc(S[0][0] * sc + ox, S[0][1] * sc + oz, 4.5, 0, 7); x.fill();
    return c.toDataURL();
  }
  function maps() {
    mode = 'menu'; audio.music(save.music !== false, 'menu');
    ui.innerHTML = top(_T_('Choisis la carte'), 'menu') + '<div class="c3maps">' + MAPS.map((m, k) => {
      const own = !!save.maps[m.id], img = thumbs[m.id] || (thumbs[m.id] = trackThumb(m, 150, 92)), miss = MAP_PRICE[k] - save.money;
      return '<button class="c3map' + (own ? '' : ' lock') + '" data-a="' + (own ? 'go' : 'buymap') + '" data-v="' + k + '" style="--a:' + m.sky[0] + ';--b:' + m.sky[1] + '"><img src="' + img + '" alt=""><b>' + (k + 1) + '. ' + m.name + '</b><span>' + m.desc + '</span>' +
        (own ? _T_('<i>Gains ×') + m.mult + (save.best[m.id] ? ' · record ' + save.best[m.id] + 'e' : '') + '</i>' : '<em>🔒 ' + fmt(MAP_PRICE[k]) + ' $' + (miss > 0 ? _T_('<small>il manque ') + fmt(miss) + ' $</small>' : _T_('<small>touche pour débloquer</small>')) + '</em>') + '</button>';
    }).join('') + '</div>';
  }
  let gTab = 'cars';
  function garage() {
    mode = 'menu';
    const cur = save.car, up = save.cars[cur] || {};
    let body = '';
    if (gTab === 'cars') {
      body = '<div class="c3cars">' + CARS.map(c => {
        const own = !!save.cars[c.id], st = carStats(c.id, save.cars[c.id]);
        return '<div class="c3card' + (c.id === cur ? ' on' : '') + '" data-a="peek" data-v="' + c.id + '">' + photo(c.id) + '<b>' + c.name + '</b>' + bars(st) +
          (c.id === cur ? _T_('<span class="c3tag">Équipée</span>') : own ? '<button class="c3b" data-a="pick" data-v="' + c.id + _T_('">Choisir</button>') : '<button class="c3b c3buy" data-a="buycar" data-v="' + c.id + '"' + (save.money < c.price ? ' disabled' : '') + '>' + fmt(c.price) + ' $</button>') + '</div>';
      }).join('') + '</div>';
    } else if (gTab === 'up') {
      body = '<div class="c3ups"><p class="c3sub">' + esc(CARS.find(c => c.id === cur).name) + _T_(' : les améliorations restent sur cette voiture.</p>') + UPG.map(u => {
        const l = up[u.id] || 0, cost = u.cost[l];
        return '<div class="c3row"><div class="c3wi">' + icone(u.id) + '</div><div><b>' + u.name + '</b><small>' + u.desc + '</small></div><div class="c3pips">' + [0, 1, 2, 3, 4].map(k => '<i class="' + (k < l ? 'on' : '') + '"></i>').join('') + '</div>' +
          (l >= 5 ? _T_('<span class="c3tag">MAX</span>') : '<button class="c3b c3buy" data-a="up" data-v="' + u.id + '"' + (save.money < cost ? ' disabled' : '') + '>' + fmt(cost) + ' $</button>') + '</div>';
      }).join('') + '</div>';
    } else {
      body = _T_('<div class="c3ups"><p class="c3sub">Équipe 2 armes maximum. Le bouton ⇄ change d’arme en course.</p>') + WEAPONS.map(w => {
        const l = save.weapons[w.id] || 0, eq = save.wpn.includes(w.id);
        let act;
        if (!l) act = '<button class="c3b c3buy" data-a="buyw" data-v="' + w.id + '"' + (save.money < w.price ? ' disabled' : '') + '>' + fmt(w.price) + ' $</button>';
        else act = (l < 3 ? '<button class="c3b c3buy" data-a="upw" data-v="' + w.id + '"' + (save.money < wUpCost(w, l) ? ' disabled' : '') + _T_('>Niv ') + (l + 1) + ' · ' + fmt(wUpCost(w, l)) + ' $</button>' : _T_('<span class="c3tag">MAX</span>')) +
          '<button class="c3b' + (eq ? ' c3eq' : '') + '" data-a="eq" data-v="' + w.id + '">' + (eq ? _T_('✓ Équipée') : _T_('Équiper')) + '</button>';
        return '<div class="c3row"><div class="c3wi">' + icone(w.id, w.icon) + '</div><div><b>' + w.name + (l ? _T_(' <em>niv ') + l + '</em>' : '') + '</b><small>' + w.desc + '</small></div><div class="c3acts">' + act + '</div></div>';
      }).join('') + '</div>';
    }
    ui.innerHTML = top(_T_('Garage'), 'menu') + '<div class="c3tabs">' + [['cars', _T_('Voitures')], ['up', _T_('Améliorations')], ['w', _T_('Armes')]].map(([k, l]) => '<button class="' + (gTab === k ? 'on' : '') + '" data-a="gtab" data-v="' + k + '">' + l + '</button>').join('') + '</div><div class="c3pane">' + body + '</div>';
  }
  function bars(st) {
    const b = (l, v, mx) => '<div class="c3bar"><span>' + l + '</span><i><s style="width:' + Math.min(100, v / mx * 100) + '%"></s></i></div>';
    return b(_T_('Vitesse'), st.top, 75) + b(_T_('Accél.'), st.acc, 36) + b(_T_('Adhérence'), st.grip, 1.5) + b(_T_('Vie'), st.hp, 330);
  }

  // ---------- course ----------
  let resultsShown = false, curMap = 0, msgT = null, zKills = 0;
  async function startRace(mi, spec) {
    curMap = mi; const map = MAPS[mi];
    ui.innerHTML = '<div class="c3load"><b>' + map.name + _T_('</b><div class="c3prog"><s></s></div><small>Chargement…</small></div>');
    const need = new Set([...AI_MODELS, ...CARS.map(c => c.model)]); // que les voitures : le décor a ses propres fichiers
    const dec = DECORS[map.id], [neuf] = await Promise.all([dec ? charge(NOEL ? [...dec.lots, 'noel'] : dec.lots, dec.autos) : false, chargeZombies(), chargeArmes()]);
    models = await loadModels([...need], p => { const s = ui.querySelector('.c3prog s'); if (s) s.style.width = (p * 70) + '%'; });
    if (!alive) return;
    await new Promise(r => setTimeout(r, 30));
    disposeScene();
    scene = new THREE.Scene(); fx = makeFX(scene);
    world = buildWorld(scene, map, models, mi + 1, neuf);
    { const pm = new THREE.PMREMGenerator(renderer); refl = pm.fromScene(new RoomEnvironment(), .04); scene.environment = refl.texture; scene.environmentIntensity = map.night ? .25 : neuf && map.lune ? .42 : .6; pm.dispose(); }
    if (!map.night && !(neuf && map.lune) && save.gfx !== 'fluide') { const fl = new Lensflare(), ft = flareTex(); fl.addElement(new LensflareElement(ft, 420, 0, new THREE.Color(map.sun))); fl.addElement(new LensflareElement(ft, 60, .6)); fl.addElement(new LensflareElement(ft, 90, .75)); fl.addElement(new LensflareElement(ft, 40, 1)); const L = new THREE.PointLight(0xffffff, 0); L.add(fl); scene.add(L); scene.onBeforeRender = (R, S, cam) => { L.position.copy(world.sunDir).multiplyScalar(1000).add(cam.position); L.updateMatrixWorld(true); }; } // le reflet reste sur le soleil, qui suit la caméra
    { const s = ui.querySelector('.c3prog s'); if (s) s.style.width = '90%'; }
    // participants : moi + 6 IA
    const me = { id: 'me', name: ctx.name || _T_('Moi'), local: true, ai: !!window.__c3dAuto, skill: .8, stats: carStats(save.car, save.cars[save.car]), weapons: save.wpn.map(id => ({ id, lvl: save.weapons[id] || 1 })) };
    let roster = [];
    if (spec) roster = spec.map(p => Object.assign({}, p, { local: p.id === net.me, remote: p.id !== net.me && (!p.ai || !net.isHost), ai: !!p.ai, skill: p.skill || .5 }));
    const names = AI_NAMES.slice().sort(() => Math.random() - .5);
    const slot = Math.floor(Math.random() * 3) + 4; // le joueur part dans le peloton
    if (!spec) for (let k = 0; k < 7; k++) {
      if (k === slot) { roster.push(me); continue; }
      const sk = dailyRun ? .45 + k * .05 : Math.max(0, Math.min(1, save.skill + (Math.random() - .5) * .3)), base = CARS[Math.min(CARS.length - 1, Math.floor(sk * (CARS.length - 3) + Math.random() * 2.5))];
      const up = { engine: Math.round(sk * 4), turbo: Math.round(sk * 4), brakes: Math.round(sk * 3), armor: Math.round(sk * 3) };
      const st = carStats(base.id, up); st.model = Math.random() < .5 ? base.model : AI_MODELS[Math.random() * AI_MODELS.length | 0];
      const extra = ['rocket', 'mine', 'shotgun', 'homing', 'flame', 'oil', 'laser'][Math.random() * 7 | 0], lv = 1 + Math.round(sk * 2);
      roster.push({ id: 'ai' + k, name: names[k % names.length], ai: true, skill: sk, stats: st, weapons: [{ id: 'mg', lvl: lv }, { id: extra, lvl: lv }] });
    }
    resultsShown = false; ew = 0; zKills = 0; paused = false; audio.music(false); audio.resume();
    race = createRace({ scene, camera, world, models, fx, roster, opts: {
      sound, audio, net: !!net, hold: !!net, music: save.music !== false, song: mi,
      onNetDead: net ? (c, by) => net && net.send({ t: 'dead', v: c.id, by: by && by.id }) : null,
      onNetFin: net ? (c, ft) => net && net.send({ t: 'fin', id: c.id, ft }) : null,
      onCount: s => flash(s > 0 ? String(s) : 'GO !', s > 0 ? 'c3cnt' : 'c3go', 800),
      onLap: l => flash(l > LAPS ? '' : l === LAPS ? _T_('DERNIER TOUR') : _T_('TOUR ') + l + '/' + LAPS, 'c3lapm', 1600),
      onKill: v => { flash('💥 ' + esc(v.name) + _T_(' détruit · +80 $'), 'c3kill', 1600); buzz(60); },
      onDead: () => { flash(_T_('DÉTRUIT'), 'c3dead', 1800); buzz(200); },
      onZombie: () => { zKills++; flash('🧟 +25 $', 'c3kill', 900); },
      onHit: d => { if (gradePass) gradePass.uniforms.hit.value = Math.min(1, gradePass.uniforms.hit.value + d / 30); const e = $('.c3hit'); if (e) { e.style.opacity = Math.min(.7, d / 25); setTimeout(() => e.style.opacity = 0, 120); } },
      onFinish: () => {},
    } });
    // post-traitement : halo lumineux sur les feux et explosions
    if (save.gfx !== 'fluide') { composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(VW, VH, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(VW, VH); composer.addPass(new RenderPass(scene, camera)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(VW / 2, VH / 2), map.night || map.lune ? .5 : .32, .4, map.night || map.lune ? .86 : .93)); composer.addPass(new OutputPass()); gradePass = new ShaderPass(GRADE); composer.addPass(gradePass); }
    // pré-compile les shaders pendant le chargement
    renderer.compile(scene, camera);
    raceUI(); mode = 'race';
    miniBuild();
    // multijoueur : je préviens que j'ai fini de charger ; le décompte part quand tout le monde est prêt
    if (net) {
      if (pendingGo) { pendingGo = false; race.go(); }
      else {
        flash(_T_('EN ATTENTE DES AUTRES…'), 'c3wait', 60000); net.send({ t: 'ready' });
        if (net.isHost) { clearTimeout(goT); goT = setTimeout(sendGo, 25000); netReady(net.me); }
      }
    }
  }
  // rend la mémoire de la course finie : formes, matières, textures, ombres, reflets ; les modèles gardés d'une course à l'autre (keep, garde) restent
  let refl = null;
  const jette = m => { if (!m || m.userData.keep) return; const L = Object.values(m).concat(m.uniforms ? Object.values(m.uniforms).map(u => u && u.value) : []); for (const t of L) if (t && t.isTexture && !t.userData.garde) t.dispose(); m.dispose(); };
  function disposeScene() {
    if (race) { race.dispose(); race = null; }
    if (composer) { for (const p of composer.passes) if (p.dispose) p.dispose(); composer.dispose(); composer = null; gradePass = null; }
    if (scene) { scene.traverse(o => { if (o.isBatchedMesh || o.isInstancedMesh || o.isLight || o.isLensflare) o.dispose(); if (o.geometry && !o.isBatchedMesh) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(jette); }); scene = null; }
    if (refl) { refl.dispose(); refl = null; }
  }
  function flashMenu(t) { const e = document.createElement('div'); e.className = 'c3toast'; e.textContent = t; ui.appendChild(e); setTimeout(() => e.remove(), 1800); }
  function flash(text, cls, ms) {
    const e = $('.c3msg'); if (!e) return; if (!text) return;
    e.className = 'c3msg ' + cls; e.innerHTML = text; e.style.opacity = 1; clearTimeout(msgT); msgT = setTimeout(() => { e.style.opacity = 0; }, ms);
  }
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  function raceUI() {
    ui.innerHTML = '<div class="c3hit"></div>' +
      _T_('<div class="c3hud"><div class="c3pos"><b>-</b><span>/7</span></div><div class="c3lap">TOUR 1/') + LAPS + '</div><div class="c3time">0:00.0</div></div>' +
      '<div class="c3tr"><canvas class="c3mini" width="150" height="150"></canvas><div class="c3trb"><button class="c3sm" data-a="pause">❚❚</button><button class="c3sm" data-a="reset">↺</button></div></div>' +
      _T_('<div class="c3msg"></div><div class="c3wrong">MAUVAIS SENS</div>') +
      _T_('<div class="c3meters"><div class="c3m"><span>VIE</span><i class="hp"><s></s></i></div><div class="c3m"><span>BOOST</span><i class="bo"><s></s></i></div></div>') +
      '<div class="c3speed"><b>0</b><span>km/h</span></div>' +
      steerHTML() +
      '<div class="c3pad">' +
      _T_('<button class="c3c c3gas" data-k="gas">GAZ</button>') +
      _T_('<button class="c3c c3brk" data-k="brake">FREIN</button>') +
      '<button class="c3c c3hb" data-k="hand">' + (FREIN_MAIN[LANG] || _T_('À MAIN')) + '</button>' +
      _T_('<button class="c3c c3fire" data-k="fire"><b class="c3wic"></b>TIR</button>') +
      _T_('<button class="c3c c3boost" data-k="boost">🔥<br>BOOST</button>') +
      '<button class="c3c c3sw" data-a="sw">⇄</button>' +
      '<button class="c3lever" data-a="gear"><i></i><b>D</b><b>R</b></button>' +
      '</div>';
    bindControls(); setWIcon();
  }
  const STEER = { slide: _T_('Glisser'), arrows: _T_('Flèches'), wheel: _T_('Volant'), tilt: _T_('Inclinaison') };
  function steerHTML() {
    const m = save.steer || 'slide';
    if (m === 'arrows') return '<div class="c3arr"><button class="c3c c3al" data-st="-1">◀</button><button class="c3c c3ar" data-st="1">▶</button></div>';
    if (m === 'wheel') return '<div class="c3wheel"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="9"/><circle cx="50" cy="50" r="9" fill="rgba(255,255,255,.75)"/><path d="M50 50 L10 54 M50 50 L90 54 M50 50 L50 92" stroke="rgba(255,255,255,.75)" stroke-width="8" stroke-linecap="round"/><rect x="45" y="3" width="10" height="9" rx="2" fill="#f87171"/></svg></div>';
    if (m === 'tilt') return _T_('<div class="c3tilt"><div class="c3tbar"><i></i></div><span>PENCHE LE TÉLÉPHONE</span></div>');
    return _T_('<div class="c3steer"><div class="c3knob"></div><span>◀ DIRECTION ▶</span></div>');
  }
  function setWIcon() { const c = race && race.me(); if (!c) return; const w = c.weapons[c.wi]; const e = $('.c3wic'); if (e && w) e.innerHTML = icone(w.id, WP[w.id].icon); }

  // ---------- contrôles tactiles ----------
  function bindControls() {
    const I = race.input;
    ui.querySelectorAll('.c3c[data-k]').forEach(b => {
      const k = b.dataset.k;
      const down = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('on'); I[k] = 1; };
      const up = e => { b.classList.remove('on'); I[k] = 0; };
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); b.addEventListener('contextmenu', e => e.preventDefault());
    });
    bindSteerOnly();
  }
  function bindSteerOnly() {
    const I = race.input; I.steer = 0;
    const mode_ = save.steer || 'slide';
    stopTilt();
    if (mode_ === 'slide') {
      const sz = $('.c3steer'), knob = $('.c3knob'); let sid = null, s0 = 0;
      const pos = e => rotated ? e.clientY : e.clientX;
      sz.addEventListener('pointerdown', e => { e.preventDefault(); sid = e.pointerId; s0 = pos(e); try { sz.setPointerCapture(sid); } catch (_) {} sz.classList.add('on'); });
      sz.addEventListener('pointermove', e => { if (e.pointerId !== sid) return; const d = Math.max(-1, Math.min(1, (pos(e) - s0) / 55)); I.steer = d; knob.style.transform = 'translateX(' + d * 60 + 'px)'; });
      const end = e => { if (e.pointerId !== sid) return; sid = null; I.steer = 0; knob.style.transform = ''; sz.classList.remove('on'); };
      sz.addEventListener('pointerup', end); sz.addEventListener('pointercancel', end);
    } else if (mode_ === 'arrows') {
      const held = new Set();
      ui.querySelectorAll('[data-st]').forEach(b => {
        const v = +b.dataset.st;
        const dn = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('on'); held.add(v); I.steer = [...held].reduce((a, x) => a + x, 0); };
        const up = () => { b.classList.remove('on'); held.delete(v); I.steer = [...held].reduce((a, x) => a + x, 0); };
        b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
      });
    } else if (mode_ === 'wheel') {
      const wh = $('.c3wheel'), svg = wh.querySelector('svg'); let wid = null, a0 = 0, rot = 0;
      const ang = e => { const r = wh.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); };
      wh.addEventListener('pointerdown', e => { e.preventDefault(); wid = e.pointerId; a0 = ang(e) - rot; try { wh.setPointerCapture(wid); } catch (_) {} });
      wh.addEventListener('pointermove', e => { if (e.pointerId !== wid) return; let d = ang(e) - a0; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; rot = Math.max(-2, Math.min(2, d)); I.steer = Math.max(-1, Math.min(1, rot / 1.6)); svg.style.transform = 'rotate(' + rot + 'rad)'; });
      const end = e => { if (e.pointerId !== wid) return; wid = null; rot = 0; I.steer = 0; svg.style.transition = 'transform .25s'; svg.style.transform = ''; setTimeout(() => svg.style.transition = '', 260); };
      wh.addEventListener('pointerup', end); wh.addEventListener('pointercancel', end);
    } else startTilt();
  }
  // inclinaison du téléphone (accéléromètre)
  let tiltOn = false;
  function onMotion(e) {
    const g = e.accelerationIncludingGravity; if (!g || !race) return;
    // en paysage, l'inclinaison « volant » fait passer la gravité vers l'axe long (y) du téléphone
    const side = Math.abs(g.x || 0) > .5 ? Math.sign(g.x) : (screen.orientation && screen.orientation.angle === 270 ? -1 : 1);
    let v = (g.y || 0) * side / 4.2; if (save.tiltInv) v = -v;
    if (Math.abs(v) < .07) v = 0;
    race.input.steer = Math.max(-1, Math.min(1, v));
    const bar = $('.c3tbar i'); if (bar) bar.style.transform = 'translateX(' + race.input.steer * 46 + 'px)';
  }
  function startTilt() {
    const go = () => { if (!tiltOn) { addEventListener('devicemotion', onMotion); tiltOn = true; } };
    try { if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) DeviceMotionEvent.requestPermission().then(r => { if (r === 'granted') go(); }).catch(() => {}); else go(); } catch (e) { go(); }
  }
  function stopTilt() { if (tiltOn) { removeEventListener('devicemotion', onMotion); tiltOn = false; } }
  // clavier (tests / PC)
  const keys = {};
  const kd = e => {
    if (mode !== 'race' || !race) return; const k = e.key.toLowerCase(); if (keys[k]) return; keys[k] = 1; const I = race.input;
    if (k === 'arrowup' || k === 'z' || k === 'w') I.gas = 1; if (k === 'arrowdown' || k === 's') I.brake = 1; if (k === ' ') I.hand = 1; if (k === 'shift') I.boost = 1; if (k === 'f' || k === 'control') I.fire = 1;
    if (k === 'r') ui.querySelector('[data-a="gear"]').click(); if (k === 'e') { race.switchWeapon(); setWIcon(); }
    updSteerKeys(); e.preventDefault();
  };
  const ku = e => {
    if (!race) return; const k = e.key.toLowerCase(); keys[k] = 0; const I = race.input;
    if (k === 'arrowup' || k === 'z' || k === 'w') I.gas = 0; if (k === 'arrowdown' || k === 's') I.brake = 0; if (k === ' ') I.hand = 0; if (k === 'shift') I.boost = 0; if (k === 'f' || k === 'control') I.fire = 0; updSteerKeys();
  };
  const updSteerKeys = () => { const I = race.input; I.steer = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.q || keys.a ? 1 : 0); };
  addEventListener('keydown', kd); addEventListener('keyup', ku);

  // ---------- HUD ----------
  function hud() {
    const c = race.me(); if (!c) return;
    const p = $('.c3pos b'); if (!p) return;
    p.textContent = rang(c.place);
    $('.c3lap').textContent = _T_('TOUR ') + Math.max(1, Math.min(LAPS, c.lap)) + '/' + LAPS;
    const t = race.state === 'count' ? 0 : race.time - 3.2; $('.c3time').textContent = Math.floor(Math.max(0, t) / 60) + ':' + (Math.max(0, t) % 60).toFixed(1).padStart(4, '0');
    $('.hp s').style.width = Math.max(0, c.hp / c.stats.hp * 100) + '%'; $('.hp').classList.toggle('low', c.hp < c.stats.hp * .3);
    $('.bo s').style.width = (c.boost / c.stats.boostCap * 100) + '%';
    $('.c3speed b').textContent = Math.round(Math.abs(c.vF) * 3.6);
    $('.c3wrong').style.opacity = c.wrong > 1.2 ? 1 : 0;
    const lv = $('.c3lever'); if (lv) lv.classList.toggle('rev', c.gear < 0);
    const f = $('.c3fire'); if (f) f.classList.toggle('cd', c.cd > .25);
  }
  let miniBG = null, mm = null;
  function miniBuild() {
    const T = world.T; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < T.n; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    const s = 130 / Math.max(x1 - x0, z1 - z0); mm = { s, ox: 75 - (x0 + x1) / 2 * s, oz: 75 - (z0 + z1) / 2 * s };
    miniBG = document.createElement('canvas'); miniBG.width = miniBG.height = 150; const x = miniBG.getContext('2d');
    x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i <= T.n; i++) { const k = i % T.n; x[i ? 'lineTo' : 'moveTo'](T.px[k] * s + mm.ox, T.pz[k] * s + mm.oz); }
    x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 9; x.stroke(); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 4; x.stroke();
  }
  function drawMini() {
    const c = $('.c3mini'); if (!c || !miniBG) return; const x = c.getContext('2d'); x.clearRect(0, 0, 150, 150); x.drawImage(miniBG, 0, 0);
    for (const car of race.cars) { if (car.dead > 0) continue; x.fillStyle = car.local ? '#facc15' : car.remote ? '#22d3ee' : '#ef4444'; x.beginPath(); x.arc(car.x * mm.s + mm.ox, car.z * mm.s + mm.oz, car.local ? 5 : 3.6, 0, 7); x.fill(); if (car.local) { x.strokeStyle = '#000'; x.lineWidth = 1.5; x.stroke(); } }
  }

  // ---------- résultats ----------
  function showResults() {
    resultsShown = true; window.__ptsFin && window.__ptsFin();
    const res = race.results(), map = MAPS[curMap], meC = race.me(), place = res.indexOf(meC) + 1;
    if (place <= 3) audio.win(); else audio.lose();
    const gain = Math.round((REWARD[place - 1] + meC.kills * 80 + zKills * 25) * map.mult);
    save.money += gain; save.races++; if (place === 1) save.wins++;
    if (!save.best[map.id] || place < save.best[map.id]) save.best[map.id] = place;
    // l'IA s'adapte au niveau du joueur
    const d = place === 1 ? .07 : place === 2 ? .035 : place === 3 ? .01 : place <= 5 ? -.03 : -.06;
    save.skill = Math.max(0, Math.min(1, save.skill + d)); writeSave(save);
    ctx.onScore && ctx.onScore(save.wins, save.money);
    let dayHtml = '';
    if (dailyRun && meC.finished) {
      const k = dayKey(), ms = Math.round(meC.fT * 1000), first = !save.daily || save.daily.d !== k, better = first || ms < save.daily.t;
      if (first) { save.money += 400; }
      if (better) { save.daily = { d: k, t: ms }; if (ctx.daily) ctx.daily.put(k, ms).catch(() => {}); }
      writeSave(save);
      dayHtml = '<div class="c3gain c3dayr">📅 ' + fmtT(ms) + (better ? _T_(' · nouveau record du jour !') : ' · record : ' + fmtT(save.daily.t)) + (first ? _T_('<small>+400 $ première course du jour</small>') : '') + '</div>';
    }
    ui.insertAdjacentHTML('beforeend', '<div class="c3res"><h2>' + (place === 1 ? '🏆 ' + _T_('VICTOIRE !') : _T_('{0} place', rang(place))) + '</h2><table>' + res.map((c, k) => '<tr class="' + (c.local ? 'me' : '') + '"><td>' + (k + 1) + '</td><td>' + esc(c.name) + '</td><td>💥 ' + c.kills + '</td></tr>').join('') + '</table>' +
      dayHtml + '<div class="c3gain">+ ' + fmt(gain) + ' $<small>' + fmt(REWARD[place - 1]) + ' place · ' + meC.kills + ' destructions · ' + zKills + _T_(' zombies · ×') + map.mult + '</small></div>' +
      '<div class="c3row2">' + (net ? _T_('<button class="c3big" data-a="lobby">↩ Retour au salon</button>') : dailyRun ? _T_('<button class="c3big" data-a="daily">📅 Classement</button>') : _T_('<button class="c3big" data-a="again">↻ Rejouer</button>')) + _T_('<button class="c3big" data-a="garage">🔧 Garage</button><button class="c3big c3dim" data-a="menu">Menu</button></div></div>'));
    if (place === 1 && ctx.fin) ctx.fin(ui.querySelector('.c3res .c3row2'), save.wins);
  }
  function pauseUI() {
    if (race && !net) audio.pause();
    if (net) { ui.insertAdjacentHTML('beforeend', _T_('<div class="c3res c3pause"><h2>En ligne</h2><p style="color:#a8a29e;margin:0">La course continue pendant ce menu.</p><div class="c3row2"><button class="c3big" data-a="resume">▶ Reprendre</button><button class="c3big c3dim" data-a="lobby">Quitter la course</button></div></div>')); paused = true; return; }
    paused = true; race.input.gas = race.input.brake = race.input.fire = race.input.boost = race.input.hand = 0;
    ui.insertAdjacentHTML('beforeend', _T_('<div class="c3res c3pause"><h2>Pause</h2><button class="c3b" data-a="steer">🎮 Direction : ') + STEER[save.steer || 'slide'] + _T_('</button><div class="c3row2"><button class="c3big" data-a="resume">▶ Reprendre</button><button class="c3big" data-a="again">↻ Recommencer</button><button class="c3big c3dim" data-a="menu">Abandonner</button></div></div>'));
  }

  // ---------- actions ----------
  ui.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'menu') { disposeScene(); menu(); }
    else if (a === 'solo') { dailyRun = false; maps(); }
    else if (a === 'daily') dailyScreen();
    else if (a === 'dailygo') { dailyRun = true; startRace(dayMap()); }
    else if (a === 'online') online();
    else if (a === 'garage') { disposeScene(); gTab = 'cars'; garage(); }
    else if (a === 'quit') close();
    else if (a === 'go') { dailyRun = false; startRace(+v); }
    else if (a === 'buymap') { const k = +v, m = MAPS[k]; if (save.money >= MAP_PRICE[k]) { save.money -= MAP_PRICE[k]; save.maps[m.id] = 1; writeSave(save); maps(); flashMenu('🔓 ' + m.name + _T_(' débloquée !')); } else { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); } }
    else if (a === 'again') startRace(curMap);
    else if (a === 'gtab') { gTab = v; garage(); }
    else if (a === 'peek') { const c = CARS.find(x => x.id === v); if (c) showModel(c.model); }
    else if (a === 'pick') { save.car = v; writeSave(save); showModel(carStats(v).model); garage(); }
    else if (a === 'buycar') { const c = CARS.find(x => x.id === v); if (save.money >= c.price) { save.money -= c.price; save.cars[v] = { engine: 0, turbo: 0, brakes: 0, armor: 0 }; save.car = v; writeSave(save); showModel(c.model); garage(); } }
    else if (a === 'up') { const u = UPG.find(x => x.id === v), up = save.cars[save.car], l = up[v] || 0; if (l < 5 && save.money >= u.cost[l]) { save.money -= u.cost[l]; up[v] = l + 1; writeSave(save); garage(); } }
    else if (a === 'buyw') { const w = WP[v]; if (save.money >= w.price) { save.money -= w.price; save.weapons[v] = 1; if (save.wpn.length < 2) save.wpn.push(v); writeSave(save); showModel(); garage(); } }
    else if (a === 'upw') { const w = WP[v], l = save.weapons[v]; const c = wUpCost(w, l); if (l < 3 && save.money >= c) { save.money -= c; save.weapons[v] = l + 1; writeSave(save); garage(); } }
    else if (a === 'eq') { const i = save.wpn.indexOf(v); if (i >= 0) { if (save.wpn.length > 1) save.wpn.splice(i, 1); } else { save.wpn.push(v); if (save.wpn.length > 2) save.wpn.shift(); } writeSave(save); showModel(); garage(); }
    else if (a === 'pause') pauseUI();
    else if (a === 'resume') { paused = false; const p = $('.c3pause'); if (p) p.remove(); if (race) audio.resume(); }
    else if (a === 'reset') race.respawnMe();
    else if (a === 'sw') { race.switchWeapon(); setWIcon(); }
    else if (a === 'gear') race.toggleGear();
    else if (a === 'steer') { const ks = Object.keys(STEER); save.steer = ks[(ks.indexOf(save.steer || 'slide') + 1) % ks.length]; writeSave(save); if (mode === 'race' && race) { const p = $('.c3pause'); const old = $('.c3steer,.c3arr,.c3wheel,.c3tilt'); if (old) old.outerHTML = steerHTML(); bindSteerOnly(); if (p) p.querySelector('[data-a=steer]').textContent = _T_('🎮 Direction : ') + STEER[save.steer]; } else menu(); }
    else if (a === 'musq') { save.music = save.music === false; writeSave(save); if (save.music === false) audio.music(false); menu(); }
    else if (a === 'tiltinv') { save.tiltInv = !save.tiltInv; writeSave(save); menu(); }
    else if (a === 'gfx') { save.gfx = save.gfx === 'fluide' ? 'beau' : 'fluide'; writeSave(save); resize(); menu(); }
    else if (a === 'create') joinRoom(makeCode());
    else if (a === 'join') { const c = (ui.querySelector('#c3code').value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length >= 4) joinRoom(c); }
    else if (a === 'leave') { if (net) net.close(); net = null; online(); }
    else if (a === 'lmap') { if (net && net.isHost) { lobbyMap = +v; net.send({ t: 'map', map: lobbyMap }); lobby(); } }
    else if (a === 'lstart') hostStart();
    else if (a === 'lobby') { if (net && net.isHost) net.send({ t: 'end' }); disposeScene(); if (net) lobby(); else menu(); }
    else if (a === 'invite') inviteUI();
    else if (a === 'inv1') { ctx.invite && ctx.invite(v, net.code); b.textContent = _T_('Envoyé ✓'); b.disabled = true; }
    else if (a === 'invclose') { const o = ui.querySelector('.c3inv'); if (o) o.remove(); }
    else if (a === 'copy') { try { navigator.clipboard.writeText(net.code); b.textContent = _T_('Copié ✓'); } catch (e) {} }
  });
  // ---------- en ligne ----------
  let net = null, lobbyMap = 0, netT = 0;
  // départ synchronisé : l'hôte attend le « prêt » de chaque joueur (25 s max) puis donne le top départ à tous
  let readyIds = null, raceHumans = [], goT = null, pendingGo = false;
  function sendGo() { clearTimeout(goT); if (!net || !readyIds) return; readyIds = null; net.send({ t: 'go' }); if (race) race.go(); }
  function netReady(u) {
    if (!net || !net.isHost || !readyIds) return;
    if (u) readyIds.add(u);
    if (!race || !readyIds.has(net.me)) return;
    const here = new Set(net.members.map(m => m.u));
    if (raceHumans.every(id => id === net.me || !here.has(id) || readyIds.has(id))) sendGo();
  }
  function online(err) {
    mode = 'menu';
    if (!ctx.net) { ui.innerHTML = top(_T_('En ligne'), 'menu') + _T_('<div class="c3pane c3center"><p>Connecte-toi dans Social pour jouer en ligne avec tes amis.</p></div>'); return; }
    ui.innerHTML = top(_T_('En ligne'), 'menu') + '<div class="c3pane"><div class="c3on">' + (err ? '<p class="c3err">' + esc(err) + '</p>' : '') +
      _T_('<button class="c3big" data-a="create">➕ Créer un salon</button>') +
      _T_('<div class="c3join"><input id="c3code" maxlength="5" placeholder="CODE" autocomplete="off" autocapitalize="characters"><button class="c3big" data-a="join">Rejoindre</button></div>') +
      _T_('<p class="c3sub">Jusqu’à 7 joueurs. Tes amis entrent avec le code du salon ou depuis ton invitation. Les places libres sont prises par des IA.</p></div></div>');
  }
  async function joinRoom(code) {
    ui.innerHTML = _T_('<div class="c3load"><b>Salon ') + esc(code) + _T_('</b><small>Connexion…</small></div>');
    try {
      const token = await ctx.net.token(), url = await ctx.net.url();
      if (!token || !url) throw new Error(_T_('Connecte-toi dans Social d’abord'));
      const st = carStats(save.car, save.cars[save.car]);
      net = await connectRoom({ url, token, code, hello: { name: ctx.name || _T_('Joueur'), car: st, wpn: save.wpn.map(id => ({ id, lvl: save.weapons[id] || 1 })) }, onMsg, onClose: () => { net = null; if (mode !== 'race') online(_T_('Déconnecté du salon.')); else flash(_T_('Connexion perdue'), 'c3dead', 2500); } });
      lobbyMap = net.map || 0; lobby();
    } catch (e) { net = null; online(e && e.message || _T_('Connexion impossible')); }
  }
  function lobby() {
    if (!net) return online();
    mode = 'lobby';
    const mem = net.members, slots = [];
    for (let k = 0; k < 7; k++) { const m = mem[k]; slots.push(m ? '<div class="c3pl' + (m.u === net.me ? ' me' : '') + '">' + (m.u === net.host ? '👑 ' : '') + esc(m.name) + '<small>' + esc(m.car && m.car.name || '') + '</small></div>' : '<div class="c3pl ai">IA</div>'); }
    const mp = MAPS[lobbyMap];
    ui.innerHTML = top(_T_('Salon <span class="c3code">') + esc(net.code) + '</span>', 'leave') + '<div class="c3pane"><div class="c3lob"><div class="c3pls">' + slots.join('') + '</div>' +
      (net.isHost ? '<div class="c3chips">' + MAPS.map((m, k) => save.maps[m.id] ? '<button class="' + (k === lobbyMap ? 'on' : '') + '" data-a="lmap" data-v="' + k + '">' + m.name + '</button>' : '<button disabled>🔒 ' + m.name + '</button>').join('') + _T_('</div><button class="c3big c3go" data-a="lstart">▶ Lancer la course · ') + mp.name + '</button>'
        : _T_('<p class="c3sub">Carte : <b>') + mp.name + _T_('</b><br>En attente de l’hôte…</p>')) +
      _T_('<div class="c3row2"><button class="c3b" data-a="invite">📨 Inviter des amis</button><button class="c3b" data-a="copy">📋 Copier le code</button></div></div></div>');
  }
  function inviteUI() {
    const fr = (ctx.friends && ctx.friends()) || [];
    ui.insertAdjacentHTML('beforeend', _T_('<div class="c3res c3inv"><h2>Inviter</h2><div class="c3invl">') + (fr.length ? fr.map(f => '<div class="c3row"><div><b>' + esc(f.name) + '</b></div><button class="c3b c3buy" data-a="inv1" data-v="' + esc(f.id) + _T_('">Inviter</button></div>')).join('') : _T_('<p class="c3sub">Ajoute des amis dans Social pour les inviter.</p>')) + _T_('</div><button class="c3big c3dim" data-a="invclose">Fermer</button></div>'));
  }
  function hostStart() {
    if (!net || !net.isHost) return;
    const roster = net.members.slice(0, 7).map(m => ({ id: m.u, name: m.name, stats: Object.assign({ id: 'x' }, m.car), weapons: m.wpn && m.wpn.length ? m.wpn : [{ id: 'mg', lvl: 1 }] }));
    const names = AI_NAMES.slice().sort(() => Math.random() - .5);
    for (let k = roster.length; k < 7; k++) {
      const sk = Math.max(0, Math.min(1, save.skill + (Math.random() - .5) * .3)), base = CARS[Math.min(CARS.length - 1, Math.floor(sk * (CARS.length - 3) + Math.random() * 2.5))];
      const st = carStats(base.id, { engine: Math.round(sk * 4), turbo: Math.round(sk * 4), brakes: Math.round(sk * 3), armor: Math.round(sk * 3) }); st.model = Math.random() < .5 ? base.model : AI_MODELS[Math.random() * AI_MODELS.length | 0];
      const lv = 1 + Math.round(sk * 2);
      roster.push({ id: 'ai' + k, name: names[k], ai: true, skill: sk, stats: st, weapons: [{ id: 'mg', lvl: lv }, { id: ['rocket', 'mine', 'shotgun', 'homing', 'flame', 'oil', 'laser'][Math.random() * 7 | 0], lvl: lv }] });
    }
    // mélange la grille
    roster.sort(() => Math.random() - .5);
    readyIds = new Set(); raceHumans = roster.filter(p => !p.ai).map(p => p.id); pendingGo = false;
    net.send({ t: 'start', map: lobbyMap, roster });
    startRace(lobbyMap, roster);
  }
  function onMsg(d) {
    if (d.t === 'join' || d.t === 'leave') {
      if (race && mode === 'race' && d.t === 'leave') {
        race.netLeave(d.u); if (d.host === net.me) race.takeAI();
        // quelqu'un part pendant l'attente : si je deviens l'hôte, je lance le départ ; sinon l'hôte revérifie
        if (race.held && net.isHost) { if (readyIds) netReady(null); else { readyIds = new Set(); sendGo(); } }
      }
      if (mode === 'lobby') lobby();
    } else if (d.t === 'map') { lobbyMap = d.map | 0; if (mode === 'lobby') lobby(); }
    else if (d.t === 'start') { pendingGo = false; if (mode !== 'race') startRace(d.map | 0, d.roster); }
    else if (d.t === 'ready') netReady(d.u);
    else if (d.t === 'go') { if (d.u !== net.host) return; if (race && race.held) race.go(); else if (!race || mode !== 'race') pendingGo = true; }
    else if (!race) return;
    else if (d.t === 's') { if (!d.gone) race.netRecv(d.u, d); if (d.ai && d.u === net.host) for (const o of d.ai) race.netRecv(o.id, o); }
    else if (d.t === 'ai') { for (const o of d.l || []) race.netRecv(o.id, o); }
    else if (d.t === 'dead') race.netDead(d.v, d.by);
    else if (d.t === 'fin') race.netFin(d.id, d.ft);
  }
  function netTick(dt) {
    if (!race || !net) return; netT -= dt; if (netT > 0) return; netT = 1 / 9;
    const m = race.me(), o = Object.assign({ t: 's' }, m && !m.gone ? race.netState(m) : { gone: 1 });
    if (net.isHost) o.ai = race.cars.filter(c => c.ai && !c.remote).map(c => Object.assign({ id: c.id }, race.netState(c)));
    net.send(o);
  }

  // ---------- fermeture / retour ----------
  function back() {
    if (mode === 'race') { if (resultsShown) { disposeScene(); menu(); } else if (paused) { paused = false; const p = $('.c3pause'); if (p) p.remove(); if (race) audio.resume(); } else pauseUI(); return true; }
    if (mode === 'lobby') { if (net) net.close(); net = null; online(); return true; }
    if (!ui.querySelector('.c3menu')) { menu(); return true; }
    close(); return true;
  }
  function close() {
    clearTimeout(goT); document.removeEventListener('visibilitychange', onVis); alive = false; stopTilt(); cancelAnimationFrame(raf); disposeScene(); if (net) { net.close(); net = null; }
    removeEventListener('resize', resize); removeEventListener('keydown', kd); removeEventListener('keyup', ku);
    audio.stop(); renderer.dispose(); renderer.forceContextLoss(); root.remove(); document.documentElement.style.background = bg0[0]; document.body.style.background = bg0[1]; window.__c3dBack = null; window.__c3d = null; ctx.onExit && ctx.onExit();
  }
  window.__c3dBack = back; window.__c3d = { race: () => race, save, close };
  const onVis = () => { if (document.hidden) { if (race && mode === 'race' && !paused && !resultsShown) pauseUI(); audio.pause(); } else if (!race || !paused || net) audio.resume(); };
  document.addEventListener('visibilitychange', onVis);
  menu();
  if (ctx.join) joinRoom(String(ctx.join).toUpperCase());
  return { close, back };
}
