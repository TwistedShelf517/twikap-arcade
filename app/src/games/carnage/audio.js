// CARNAGE — sons générés : moteur avec rapports, tirs, explosions, crissements, ambiance
export function makeAudio(enabled) {
  const none = { engine() {}, shot() {}, boom() {}, hit() {}, crash() {}, splat() {}, beep() {}, go() {}, skid() {}, boost() {}, flame() {}, ambient() {}, kill() {}, tick() {}, stop() {} };
  let ac = null; try { if (enabled) ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  if (!ac) return none;
  const now = () => ac.currentTime;
  // chaîne de sortie : compresseur + petite réverb
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2; comp.connect(ac.destination);
  const master = ac.createGain(); master.gain.value = .8; master.connect(comp);
  const rev = ac.createConvolver(), revG = ac.createGain(); revG.gain.value = .22; rev.connect(revG); revG.connect(master);
  { const len = ac.sampleRate * 1.8, b = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); } rev.buffer = b; }
  // bruits blanc et brun
  const white = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), wd = white.getChannelData(0); for (let i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1;
  const brown = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), bd = brown.getChannelData(0); let l = 0; for (let i = 0; i < bd.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; bd[i] = l * 3.5; }
  const src = (buf, loop) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = !!loop; return s; };
  const env = (g, t, a, peak, d) => { peak = Math.max(.0002, peak || 0); g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  // rafale de bruit filtrée
  function noise(t, dur, type, f0, f1, vol, q = 1, wet = 0) {
    const s = src(white), fl = ac.createBiquadFilter(), g = ac.createGain();
    fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); if (f1 !== f0) fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    env(g, t, .004, vol, dur); s.connect(fl); fl.connect(g); g.connect(master); if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(rev); }
    s.start(t, Math.random() * 1.5); s.stop(t + dur + .05);
  }
  function thump(t, f0, f1, dur, vol, type = 'sine', wet = 0) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(g, t, .003, vol, dur); o.connect(g); g.connect(master); if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(rev); } o.start(t); o.stop(t + dur + .05);
  }
  // boucle continue réglable (crissement, jet de boost, lance-flammes)
  function loopNoise(type, f, q) { const s = src(white, true), fl = ac.createBiquadFilter(), g = ac.createGain(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(master); s.start(); return { g, fl }; }

  // ---------- moteur ----------
  const eo1 = ac.createOscillator(), eo2 = ac.createOscillator(), eo3 = ac.createOscillator();
  eo1.type = 'sawtooth'; eo2.type = 'sawtooth'; eo3.type = 'sine';
  const elp = ac.createBiquadFilter(); elp.type = 'lowpass'; elp.Q.value = 2.2;
  const shaper = ac.createWaveShaper(); { const c = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 2.2); } shaper.curve = c; }
  const eg = ac.createGain(); eg.gain.value = 0;
  const am = ac.createGain(), lfo = ac.createOscillator(), lfoG = ac.createGain(); lfo.type = 'sine'; lfoG.gain.value = .35; am.gain.value = .65; lfo.connect(lfoG); lfoG.connect(am.gain);
  const o2g = ac.createGain(); o2g.gain.value = .6; const o3g = ac.createGain(); o3g.gain.value = .9;
  eo1.connect(elp); eo2.connect(o2g); o2g.connect(elp); eo3.connect(o3g); o3g.connect(am); elp.connect(shaper); shaper.connect(am); am.connect(eg); eg.connect(master);
  eo1.start(); eo2.start(); eo3.start(); lfo.start();
  const GEARS = [0, 9, 16, 24, 33, 43, 99]; let lastGear = 1, rpmS = 0;
  // ---------- boucles ----------
  const skidL = loopNoise('bandpass', 1300, 3), jetL = loopNoise('bandpass', 700, 1.2), flameL = loopNoise('lowpass', 900, .7);
  // ambiance : vent + grondement lointain
  const wind = src(brown, true), wf = ac.createBiquadFilter(), wg = ac.createGain(); wf.type = 'lowpass'; wf.frequency.value = 420; wg.gain.value = 0; wind.connect(wf); wf.connect(wg); wg.connect(master); wind.start();
  let ambOn = false, fireNear = 0, nextCrack = 0, nextRumble = 3 + Math.random() * 6, lastShot = 0;

  const api = {
    engine(sp, thr, boost) {
      const t = now();
      let g = 1; while (g < GEARS.length - 1 && sp > GEARS[g]) g++;
      const lo = GEARS[g - 1], hi = GEARS[g], frac = Math.min(1, Math.max(0, (sp - lo) / (hi - lo)));
      const rpm = .18 + frac * .78 + thr * .06; rpmS += (rpm - rpmS) * .25;
      if (g !== lastGear) { if (g > lastGear && thr) { noise(t, .05, 'bandpass', 900, 600, .05, 3); } lastGear = g; }
      const f = 34 + rpmS * 88 + (boost ? 12 : 0);
      eo1.frequency.setTargetAtTime(f, t, .04); eo2.frequency.setTargetAtTime(f * 1.007 * 2, t, .04); eo3.frequency.setTargetAtTime(f * .5, t, .04); lfo.frequency.setTargetAtTime(f * .25, t, .05);
      elp.frequency.setTargetAtTime(220 + rpmS * 900 + thr * 500 + (boost ? 600 : 0), t, .06);
      eg.gain.setTargetAtTime(.045 + thr * .05 + rpmS * .02, t, .1);
      if (!ambOn) { ambOn = true; wg.gain.setTargetAtTime(.05, t, 1.5); }
    },
    skid(v) { skidL.g.gain.setTargetAtTime(Math.min(.09, v * .1), now(), .06); skidL.fl.frequency.setTargetAtTime(1100 + v * 500, now(), .1); },
    boost(on) { const t = now(); jetL.g.gain.setTargetAtTime(on ? .08 : 0, t, on ? .05 : .15); jetL.fl.frequency.setTargetAtTime(on ? 900 : 500, t, .3); },
    flame(on) { flameL.g.gain.setTargetAtTime(on ? .14 : 0, now(), .05); },
    shot(kind, vol = 1) {
      const t = now();
      if (kind === 'mg') { if (t - lastShot < .055) return; lastShot = t; noise(t, .05, 'highpass', 2200, 1500, .16 * vol, .8); thump(t, 160, 60, .05, .2 * vol, 'triangle'); noise(t, .08, 'bandpass', 900, 500, .06 * vol, 2, .4 * vol); }
      else if (kind === 'shotgun') { noise(t, .28, 'lowpass', 5000, 600, .45 * vol, .7, .6 * vol); thump(t, 110, 40, .2, .45 * vol); }
      else if (kind === 'rocket' || kind === 'homing') { noise(t, .5, 'bandpass', 300, 2400, .22 * vol, 1.4, .3); thump(t, 90, 50, .12, .3 * vol); if (kind === 'homing') thump(t + .05, 1400, 1800, .12, .05 * vol, 'square'); }
      else if (kind === 'mine') { thump(t, 260, 120, .12, .25 * vol, 'square'); noise(t, .06, 'highpass', 3000, 3000, .1 * vol); }
    },
    boom(vol = 1) { const t = now(); noise(t, 1.6, 'lowpass', 2400, 120, .9 * vol, .6, .8); thump(t, 70, 26, 1.1, .9 * vol, 'sine', .4); noise(t + .02, .25, 'highpass', 2500, 1200, .25 * vol, .7); },
    crash(k) { const t = now(), v = Math.min(1, k); noise(t, .18 + v * .2, 'bandpass', 2600, 900, .25 * v, 4, .3); thump(t, 320, 120, .15, .2 * v, 'triangle'); noise(t, .1, 'lowpass', 600, 200, .3 * v, 1); },
    hit() { const t = now(); noise(t, .06, 'bandpass', 3200, 2400, .1, 6); },
    tick() { thump(now(), 2200, 1800, .04, .05, 'square'); },
    kill() { const t = now(); thump(t, 90, 40, .4, .5); [880, 1320].forEach((f, i) => thump(t + .08 + i * .07, f, f, .18, .06, 'triangle', .3)); },
    splat() { const t = now(); noise(t, .25, 'lowpass', 1400, 200, .35, 3); thump(t, 200, 60, .2, .25); },
    beep(f, d = .18) { thump(now(), f, f, d, .12, 'sine', .3); },
    go() { const t = now(); [523, 659, 784, 1047].forEach(f => thump(t, f, f, .5, .07, 'triangle', .4)); },
    ambient(near) { // near : 0..1, proximité d'un feu
      const t = now(); fireNear += (near - fireNear) * .1;
      if (t > nextCrack && fireNear > .05) { nextCrack = t + .03 + Math.random() * (.25 - fireNear * .2); noise(t, .02 + Math.random() * .03, 'highpass', 2000 + Math.random() * 3000, 1500, .04 * fireNear + Math.random() * .03 * fireNear, 1); if (Math.random() < .2) noise(t, .3, 'lowpass', 500, 300, .04 * fireNear, 1); }
      if (t > nextRumble) { nextRumble = t + 6 + Math.random() * 10; noise(t, 2.5, 'lowpass', 260, 90, .12, .5, .9); }
    },
    stop() { try { ac.close(); } catch (e) {} },
  };
  for (const k in api) { const f = api[k]; api[k] = (...a) => { try { return f(...a); } catch (e) {} }; }
  return api;
}
