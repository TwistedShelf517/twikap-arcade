// CARNAGE — sons : vrais enregistrements (moteur, armes, chocs, CC0) + effets générés + musique rock
const BASE = (import.meta.env && import.meta.env.BASE_URL || './') + 'c3d/sfx/';
const FILES = ['engine_lo', 'engine_hi', 'mg', 'shotgun', 'blast', 'metal1', 'metal2', 'shell', 'glass', 'drone', 'win', 'lose'];

export function makeAudio(enabled) {
  const none = { quiet() {}, engine() {}, shot() {}, boom() {}, hit() {}, crash() {}, splat() {}, beep() {}, go() {}, skid() {}, boost() {}, flame() {}, ambient() {}, kill() {}, tick() {}, stop() {}, pause() {}, resume() {}, music() {}, win() {}, lose() {} };
  let ac = null; try { if (enabled) ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  if (!ac) return none;
  const now = () => ac.currentTime;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .25; comp.connect(ac.destination);
  const master = ac.createGain(); master.gain.value = .85; master.connect(comp);
  const sfx = ac.createGain(); sfx.gain.value = .55; sfx.connect(master);
  const musBus = ac.createGain(); musBus.gain.value = .9; musBus.connect(master);
  const rev = ac.createConvolver(), revG = ac.createGain(); revG.gain.value = .25; rev.connect(revG); revG.connect(master);
  { const len = ac.sampleRate * 2, b = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); } rev.buffer = b; }
  const white = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), wd = white.getChannelData(0); for (let i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1;
  const brown = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), bd = brown.getChannelData(0); { let l = 0; for (let i = 0; i < bd.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; bd[i] = l * 3.5; } }
  const B = {};
  FILES.forEach(n => fetch(BASE + n + '.mp3').then(r => r.arrayBuffer()).then(a => new Promise((ok, ko) => ac.decodeAudioData(a, ok, ko))).then(buf => { B[n] = buf; if (n === 'engine_lo' || n === 'engine_hi') startEngine(); if (n === 'drone') startDrone(); }).catch(() => {}));

  const env = (g, t, a, peak, d) => { peak = Math.max(.0002, peak || 0); g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  function noise(t, dur, type, f0, f1, vol, q = 1, wet = 0, out = sfx) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = white;
    fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); if (f1 !== f0) fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    env(g, t, .004, vol, dur); s.connect(fl); fl.connect(g); g.connect(out); if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(rev); }
    s.start(t, Math.random() * 1.5); s.stop(t + dur + .05);
  }
  function tone(t, f0, f1, dur, vol, type = 'sine', wet = 0, out = sfx) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(g, t, .003, vol, dur); o.connect(g); g.connect(out); if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(rev); } o.start(t); o.stop(t + dur + .05);
  }
  function play(name, vol = 1, rate = 1, wet = 0, when = 0) {
    const b = B[name]; if (!b) return false;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol;
    s.connect(g); g.connect(sfx); if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(rev); }
    s.start(now() + when); return true;
  }
  function loopNoise(type, f, q) { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = white; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(sfx); s.start(); return { g, fl }; }

  // ---------- moteur : deux enregistrements en boucle, mixés selon le régime ----------
  let eng = null;
  function startEngine() {
    if (eng || !B.engine_lo || !B.engine_hi) return;
    const mk = buf => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = true; s.loopStart = .06; s.loopEnd = buf.duration - .06; g.gain.value = 0; s.connect(g); g.connect(sfx); s.start(0, .06); return { s, g }; };
    eng = { lo: mk(B.engine_lo), hi: mk(B.engine_hi) };
  }
  const GEARS = [0, 8, 14, 21, 29, 38, 99]; let lastGear = 1, rpmS = 0;
  const skidL = loopNoise('bandpass', 1300, 3), jetL = loopNoise('bandpass', 700, 1.2), flameL = loopNoise('lowpass', 900, .7);
  const wind = ac.createBufferSource(), wf = ac.createBiquadFilter(), wg = ac.createGain(); wind.buffer = brown; wind.loop = true; wf.type = 'lowpass'; wf.frequency.value = 420; wg.gain.value = 0; wind.connect(wf); wf.connect(wg); wg.connect(sfx); wind.start();
  let droneG = null;
  function startDrone() { const s = ac.createBufferSource(); s.buffer = B.drone; s.loop = true; droneG = ac.createGain(); droneG.gain.value = 0; s.connect(droneG); droneG.connect(sfx); s.start(); }
  let ambOn = false, fireNear = 0, nextCrack = 0, nextRumble = 4 + Math.random() * 6, lastShot = 0;

  // ---------- musique : vrais morceaux (CC0), chargés depuis le site et gardés en cache ----------
  const MUSIC = 'https://twistedshelf517.github.io/twikap-arcade/music/';
  const musCache = {}; let mus = null, musWant = null;
  async function loadMusic(name) {
    if (musCache[name]) return musCache[name];
    const url = MUSIC + name + '.mp3';
    let res = null;
    try { const c = await caches.open('twk-music'); res = await c.match(url); if (!res) { const r = await fetch(url); if (r.ok) { await c.put(url, r.clone()); res = r; } } } catch (e) { try { res = await fetch(url); } catch (_) {} }
    if (!res || !res.ok) return null;
    const buf = await new Promise((ok, ko) => res.arrayBuffer().then(a => ac.decodeAudioData(a, ok, ko)).catch(ko));
    musCache[name] = buf; return buf;
  }
  function stopMus(fade = .6) { if (!mus) return; const m = mus; mus = null; try { m.g.gain.setTargetAtTime(0, now(), fade / 3); m.s.stop(now() + fade + .1); } catch (e) {} }
  async function startMus(name) {
    musWant = name; const buf = await loadMusic(name); if (!buf || musWant !== name) return;
    stopMus(.8);
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(musBus); s.start(); g.gain.setTargetAtTime(1, now(), .4);
    mus = { s, g, name };
  }
  const api = {
    engine(sp, thr, boost) {
      const t = now();
      let g = 1; while (g < GEARS.length - 1 && sp > GEARS[g]) g++;
      const lo = GEARS[g - 1], hi = GEARS[g], frac = Math.min(1, Math.max(0, (sp - lo) / (hi - lo)));
      const rpm = .12 + frac * .8 + thr * .08; rpmS += (rpm - rpmS) * .2;
      if (g !== lastGear) { if (g > lastGear && thr) noise(t, .06, 'bandpass', 700, 500, .06, 2); lastGear = g; }
      if (eng) {
        const x = Math.min(1, Math.max(0, (rpmS - .35) / .45));
        eng.lo.s.playbackRate.setTargetAtTime(.75 + rpmS * .7 + (boost ? .08 : 0), t, .05);
        eng.hi.s.playbackRate.setTargetAtTime(.7 + rpmS * .55 + (boost ? .1 : 0), t, .05);
        const vol = .2 + thr * .14;
        eng.lo.g.gain.setTargetAtTime(vol * (1 - x), t, .08); eng.hi.g.gain.setTargetAtTime(vol * x, t, .08);
      }
      if (!ambOn) { ambOn = true; wg.gain.setTargetAtTime(.045, t, 1.5); }
      if (droneG && droneG.gain.value < .01) droneG.gain.setTargetAtTime(.16, t, 3);
    },
    skid(v) { skidL.g.gain.setTargetAtTime(Math.min(.09, v * .1), now(), .06); skidL.fl.frequency.setTargetAtTime(1100 + v * 500, now(), .1); },
    boost(on) { const t = now(); jetL.g.gain.setTargetAtTime(on ? .08 : 0, t, on ? .05 : .15); jetL.fl.frequency.setTargetAtTime(on ? 900 : 500, t, .3); },
    flame(on) { flameL.g.gain.setTargetAtTime(on ? .14 : 0, now(), .05); },
    shot(kind, vol = 1) {
      const t = now();
      if (kind === 'mg') { if (t - lastShot < .05) return; lastShot = t; if (!play('mg', .4 * vol, .94 + Math.random() * .12, .15 * vol)) { noise(t, .05, 'highpass', 2200, 1500, .16 * vol, .8); tone(t, 160, 60, .05, .2 * vol, 'triangle'); } if (Math.random() < .25) play('shell', .12 * vol, .9 + Math.random() * .3, 0, .15); }
      else if (kind === 'shotgun') { if (!play('shotgun', .8 * vol, 1, .35 * vol)) noise(t, .28, 'lowpass', 5000, 600, .45 * vol, .7, .6 * vol); }
      else if (kind === 'rocket' || kind === 'homing') { play('blast', .35 * vol, 1.5); noise(t, .6, 'bandpass', 300, 2400, .2 * vol, 1.4, .3); if (kind === 'homing') tone(t + .05, 1400, 1800, .12, .05 * vol, 'square'); }
      else if (kind === 'mine') { tone(t, 260, 120, .12, .25 * vol, 'square'); play('metal1', .25 * vol, 1.6); }
    },
    boom(vol = 1) { const t = now(); play('blast', .9 * vol, .42, .7 * vol); play('blast', .5 * vol, .7, .3 * vol, .02); noise(t, 1.8, 'lowpass', 2400, 110, .7 * vol, .6, .8); tone(t, 70, 26, 1.2, .9 * vol, 'sine', .4); },
    crash(k) { const v = Math.min(1, k); if (!play(Math.random() < .5 ? 'metal1' : 'metal2', .7 * v, .85 + Math.random() * .3, .2)) noise(now(), .25, 'bandpass', 2600, 900, .25 * v, 4, .3); noise(now(), .12, 'lowpass', 600, 200, .3 * v, 1); },
    hit() { noise(now(), .06, 'bandpass', 3200, 2400, .1, 6); },
    tick() { tone(now(), 2200, 1800, .04, .05, 'square'); },
    kill() { const t = now(); play('glass', .4, .9); tone(t, 90, 40, .4, .5); [880, 1320].forEach((f, i) => tone(t + .08 + i * .07, f, f, .18, .06, 'triangle', .3)); },
    splat() { const t = now(); noise(t, .25, 'lowpass', 1400, 200, .35, 3); tone(t, 200, 60, .2, .25); },
    beep(f, d = .18) { tone(now(), f, f, d, .12, 'sine', .3); },
    go() { const t = now(); [523, 659, 784, 1047].forEach(f => tone(t, f, f, .5, .07, 'triangle', .4)); },
    ambient(near) {
      const t = now(); fireNear += (near - fireNear) * .1;
      if (t > nextCrack && fireNear > .05) { nextCrack = t + .03 + Math.random() * (.25 - fireNear * .2); noise(t, .02 + Math.random() * .03, 'highpass', 2000 + Math.random() * 3000, 1500, .04 * fireNear + Math.random() * .03 * fireNear, 1); }
      if (t > nextRumble) { nextRumble = t + 7 + Math.random() * 10; noise(t, 2.5, 'lowpass', 260, 90, .12, .5, .9); }
    },
    music(on, idx = 0) {
      const name = idx === 'menu' ? 'menu' : 'race' + (idx % 5);
      if (on) { if ((mus && mus.name === name) || musWant === name && !mus) return; startMus(name); }
      else { musWant = null; stopMus(); }
    },
    // coupe les boucles de course (moteur, crissement, boost, flamme) sans fermer le son
    quiet() { const t = now(); if (eng) { eng.lo.g.gain.setTargetAtTime(0, t, .1); eng.hi.g.gain.setTargetAtTime(0, t, .1); } skidL.g.gain.setTargetAtTime(0, t, .1); jetL.g.gain.setTargetAtTime(0, t, .1); flameL.g.gain.setTargetAtTime(0, t, .1); wg.gain.setTargetAtTime(0, t, .3); if (droneG) droneG.gain.setTargetAtTime(0, t, .3); ambOn = false; },
    win() { api.music(false); play('win', 1.4, 1, .3); },
    lose() { api.music(false); play('lose', 1.4, 1, .3); },
    pause() { try { ac.suspend(); } catch (e) {} },
    resume() { try { ac.resume(); } catch (e) {} },
    stop() { try { ac.close(); } catch (e) {} },
  };
  for (const k in api) { const f = api[k]; api[k] = (...a) => { try { return f(...a); } catch (e) {} }; }
  return api;
}
