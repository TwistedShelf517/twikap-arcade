// Musique de fond partagée : pistes servies par le site (non incluses dans la mise à jour OTA),
// gardées en cache sur le téléphone après le premier chargement.
const BASE = 'https://twistedshelf517.github.io/twikap-arcade/music/';
const mem = {};

async function load(ac, name) {
  if (mem[name]) return mem[name];
  const url = BASE + name + '.mp3';
  let buf = null;
  try {
    let res = null, cache = null;
    try { cache = await caches.open('twk-music'); res = await cache.match(url); } catch (e) {}
    if (!res) { res = await fetch(url); if (res.ok && cache) try { await cache.put(url, res.clone()); } catch (e) {} }
    if (res && res.ok) buf = await ac.decodeAudioData(await res.arrayBuffer());
  } catch (e) {}
  if (buf) mem[name] = buf;
  return buf;
}

export function makeMusic(ac, dest, vol = .5) {
  if (!ac) return { play() {}, stop() {}, volume() {} };
  const bus = ac.createGain(); bus.gain.value = vol; bus.connect(dest || ac.destination);
  let cur = null, want = null;
  const now = () => ac.currentTime;
  function stopCur(fade = .6) {
    if (!cur) return; const c = cur; cur = null;
    try { c.g.gain.setTargetAtTime(0, now(), fade / 3); c.s.stop(now() + fade + .1); } catch (e) {}
  }
  return {
    async play(name) {
      if ((cur && cur.name === name) || (want === name && !cur)) return;
      want = name; const buf = await load(ac, name);
      if (!buf || want !== name) return;
      stopCur(.8);
      try {
        const s = ac.createBufferSource(), g = ac.createGain();
        s.buffer = buf; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(bus); s.start();
        g.gain.setTargetAtTime(1, now(), .35); cur = { s, g, name };
      } catch (e) {}
    },
    stop() { want = null; stopCur(); },
    volume(v) { try { bus.gain.setTargetAtTime(v, now(), .1); } catch (e) {} },
  };
}
