import { t as _T_ } from './i18n.js';
// Appels audio et vidéo entre amis (WebRTC, connexion directe, serveurs STUN gratuits de Google)
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] }] };

// le serveur fournit un relais (Cloudflare) quand il est configuré : les appels passent alors même sur les réseaux qui bloquent le direct
const iceCfg = async on => { try { const r = await Promise.race([on.api('ice'), new Promise(f => setTimeout(f, 2500))]); if (r && r.ice && r.ice.length) return { iceServers: r.ice }; } catch (_) {} return ICE; };

export function createCalls({ notify, snd, buzz, nameOf, avOf, nat, tone }) {
  let on = null, me = null, unsubIn = null, cur = null, ringT = null, el = null, timerT = null;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function ui(html) {
    if (!el) { el = document.createElement('div'); el.className = 'callv'; document.body.appendChild(el); el.addEventListener('click', onClick); }
    el.innerHTML = html;
  }
  function closeUi() { if (el) { el.remove(); el = null; } }
  function ring(on_) {
    clearInterval(ringT); ringT = null; if (tone) tone.stop();
    if (on_) (tone ? tone.start() : Promise.resolve(false)).then(custom => {
      if (!cur || cur.phase !== 'incoming') { if (tone) tone.stop(); return; }
      const r = () => { if (!custom) { snd(880, .25, 'sine', .06); setTimeout(() => snd(660, .3, 'sine', .06), 300); } buzz([300, 200, 300]); };
      r(); ringT = setInterval(r, 2000);
    });
  }
  const icon = {
    mic: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0012 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    cam: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 11l6-3v8l-6-3z"/></svg>',
    end: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M3 15c5-5 13-5 18 0l-2.5 2.5-3.5-1.5v-3a10 10 0 00-6 0v3L5.5 17.5z"/></svg>',
    ok: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11 11 0 003.5.56 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11 11 0 00.56 3.5 1 1 0 01-.25 1z"/></svg>',
    flip: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9a8 8 0 0114-3l2 2M20 15a8 8 0 01-14 3l-2-2"/><path d="M20 4v4h-4M4 20v-4h4"/></svg>'
  };
  function render() {
    if (!cur) { closeUi(); return; }
    const who = cur.peer, v = cur.video;
    if (cur.phase === 'incoming') {
      ui('<div class="cv-bg"></div><div class="cv-top">' + avOf(who, 110) + '<h3>' + esc(nameOf(who)) + '</h3><p>' + (v ? _T_('Appel vidéo entrant…') : _T_('Appel audio entrant…')) + '</p></div>' +
        _T_('<div class="cv-acts"><button class="cv-b no" data-c="decline" aria-label="Refuser">') + icon.end + _T_('</button><button class="cv-b ok" data-c="accept" aria-label="Décrocher">') + icon.ok + '</button></div>');
      return;
    }
    const status = cur.phase === 'calling' ? _T_('Ça sonne…') : cur.phase === 'connecting' ? _T_('Connexion…') : '<span id="cv-time">' + fmt() + '</span>';
    const live = v && cur.phase === 'active';
    ui('<video id="cv-remote" autoplay playsinline' + (live ? '' : ' class="hide"') + '></video>' + (live ? '' : '<div class="cv-bg"></div>') + (v ? '<video id="cv-local" autoplay playsinline muted></video>' : '') +
      '<div class="cv-top' + (v && cur.phase === 'active' ? ' small' : '') + '">' + (v && cur.phase === 'active' ? '' : avOf(who, 110)) + '<h3>' + esc(nameOf(who)) + '</h3><p>' + status + '</p></div>' +
      '<div class="cv-acts"><button class="cv-b' + (cur.micOff ? ' off' : '') + '" data-c="mic" aria-label="Micro">' + icon.mic + '</button>' +
      (v ? '<button class="cv-b' + (cur.camOff ? ' off' : '') + '" data-c="cam" aria-label="Caméra">' + icon.cam + _T_('</button><button class="cv-b" data-c="flip" aria-label="Changer de caméra">') + icon.flip + '</button>' : '') +
      _T_('<button class="cv-b no" data-c="hang" aria-label="Raccrocher">') + icon.end + '</button></div>');
    attach();
  }
  function attach() {
    const r = document.getElementById('cv-remote'), l = document.getElementById('cv-local');
    if (r && cur.remote && r.srcObject !== cur.remote) { r.srcObject = cur.remote; r.play().catch(() => {}); }
    if (l && cur.local && l.srcObject !== cur.local) { l.srcObject = cur.local; l.play().catch(() => {}); }
  }
  const fmt = () => { if (!cur || !cur.since) return '00:00'; const s = Math.floor((Date.now() - cur.since) / 1000); return String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  async function media(video, facing = 'user') {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nomedia');
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: video ? { facingMode: facing, width: { ideal: 640 }, height: { ideal: 480 } } : false });
  }
  function mediaErr(e) {
    const n = e && (e.name || e.message);
    if (n === 'nomedia') notify(_T_('Appels indisponibles'), _T_('Ton appareil ne permet pas les appels ici. Mets à jour l’appli Android.'));
    else if (n === 'NotAllowedError' || n === 'SecurityError') notify(_T_('Autorisation refusée'), _T_('Autorise le micro (et la caméra) pour TWIKAP Arcade dans les paramètres du téléphone. Si l’option n’existe pas, installe la dernière version de l’appli.'));
    else notify(_T_('Appel impossible'), _T_('Micro ou caméra indisponible (') + esc(n || 'erreur') + ').');
  }
  function makePc(cfg) {
    const pc = new RTCPeerConnection(cfg);
    cur.remote = new MediaStream();
    pc.ontrack = e => { e.streams[0] ? e.streams[0].getTracks().forEach(t => { if (!cur.remote.getTracks().includes(t)) cur.remote.addTrack(t); }) : cur.remote.addTrack(e.track); attach(); };
    pc.onicecandidate = e => { if (e.candidate && cur && cur.id) on.callCand(cur.id, me, e.candidate.toJSON()).catch(() => {}); else if (e.candidate) cur.pendingCands.push(e.candidate.toJSON()); };
    pc.onconnectionstatechange = () => {
      if (!cur) return; const s = pc.connectionState;
      if (s === 'connected') { if (cur.phase !== 'active') { cur.phase = 'active'; cur.since = Date.now(); render(); clearInterval(timerT); timerT = setInterval(() => { const t = document.getElementById('cv-time'); if (t) t.textContent = fmt(); }, 1000); } }
      else if (s === 'failed') { notify(_T_('Appel coupé'), _T_('La connexion n’a pas pu s’établir (réseau trop restrictif). Essaie en Wi-Fi.')); end(true); }
      else if (s === 'disconnected') { setTimeout(() => { if (cur && cur.pc === pc && pc.connectionState === 'disconnected') { notify(_T_('Appel terminé'), _T_('La connexion a été perdue.')); end(true); } }, 6000); }
    };
    cur.local.getTracks().forEach(t => pc.addTrack(t, cur.local));
    return pc;
  }
  function listenCands() {
    const call = cur; call.rq = [];
    call.unsubC = on.callCands(call.id, me, c => { if (!call.pc.remoteDescription) call.rq.push(c); else call.pc.addIceCandidate(c).catch(() => {}); });
  }
  function flushCands(call) { (call.rq || []).forEach(c => call.pc.addIceCandidate(c).catch(() => {})); call.rq = []; }

  async function start(peer, video) {
    if (!on || !me) return notify(_T_('Connexion requise'), _T_('Connecte-toi dans Social pour appeler tes amis.'));
    if (cur) return;
    cur = { peer, video, phase: 'calling', pendingCands: [], micOff: false, camOff: false, facing: 'user' };
    render(); const cfg = iceCfg(on);
    try { cur.local = await media(video); } catch (e) { cur = null; closeUi(); return mediaErr(e); }
    if (!cur) { return; }
    render();
    try {
      const c = await cfg; if (!cur) return; cur.pc = makePc(c);
      const offer = await cur.pc.createOffer(); await cur.pc.setLocalDescription(offer);
      cur.id = await on.callCreate(me, peer, video, { type: offer.type, sdp: offer.sdp });
      if (on.push) on.push('call', peer, { callId: cur.id, video: !!video }).then(r => { if (r && r.notoken) notify(_T_('Pas de sonnerie'), nameOf(peer) + _T_(' n’a pas encore activé les notifications (appli 1.6 + autorisation). Il ne sonnera que s’il a l’appli ouverte.')); else if (r && r.error) notify(_T_('Sonnerie non envoyée'), _T_('Raison : ') + r.error); });
      cur.pendingCands.forEach(c => on.callCand(cur.id, me, c).catch(() => {})); cur.pendingCands = [];
      listenCands();
      cur.unsubD = on.callWatch(cur.id, async d => {
        if (!cur) return;
        if (!d || d.state === 'ended' || d.state === 'declined' || d.state === 'missed') {
          cur.result = d ? d.state : 'ended';
          if (d && d.state === 'declined') notify(_T_('Appel refusé'), nameOf(peer) + _T_(' ne peut pas répondre pour le moment.'));
          end(false); return;
        }
        if (d.answer && !cur.pc.currentRemoteDescription) { cur.phase = 'connecting'; render(); await cur.pc.setRemoteDescription(d.answer).catch(() => {}); if (cur) flushCands(cur); }
      });
      ringT2 = setTimeout(() => { if (cur && cur.phase === 'calling') { cur.result = 'missed'; notify(_T_('Pas de réponse'), nameOf(peer) + _T_(' n’a pas décroché.')); on.callUpdate(cur.id, { state: 'missed' }).catch(() => {}); if (on.push) on.push('callend', peer, { callId: cur.id }).catch(() => {}); end(false); } }, 45000);
      const tone = () => { if (cur && cur.phase === 'calling') { snd(440, .4, 'sine', .03); setTimeout(tone, 3000); } }; tone();
    } catch (e) {
      notify(_T_('Appel impossible'), e && e.code === 'permission-denied' ? _T_('Le serveur a refusé l’appel (règles Firebase à mettre à jour, ou vous n’êtes pas amis).') : _T_('Erreur : ') + esc((e && (e.code || e.message)) || e));
      end(false);
    }
  }
  let ringT2 = null;
  async function accept() {
    const call = cur; if (!call || call.phase !== 'incoming') return;
    ring(false); if (nat) nat.cancel(call.id); call.phase = 'connecting'; render(); const cfg = iceCfg(on);
    try { call.local = await media(call.video); } catch (e) { mediaErr(e); on.callUpdate(call.id, { state: 'declined' }).catch(() => {}); end(false); return; }
    if (cur !== call) return;
    try {
      const c = await cfg; if (cur !== call) return; call.pc = makePc(c); render();
      await call.pc.setRemoteDescription(call.offer);
      const ans = await call.pc.createAnswer(); await call.pc.setLocalDescription(ans);
      await on.callUpdate(call.id, { answer: { type: ans.type, sdp: ans.sdp }, state: 'active' });
      listenCands();
      call.unsubD = on.callWatch(call.id, d => { if (cur === call && (!d || d.state === 'ended')) end(false); });
    } catch (e) { notify(_T_('Appel impossible'), _T_('Erreur : ') + esc((e && (e.code || e.message)) || e)); end(true); }
  }
  function end(tellPeer) {
    const c = cur; if (!c) return; cur = null;
    if (nat && c.id) { nat.cancel(c.id); nat.unlock(); }
    // Journal d'appel dans la discussion (écrit par celui qui appelle)
    if (c.id && !c.offer && on && on.sendCallLog) { const st = c.since ? 'done' : (c.result === 'declined' ? 'declined' : c.result === 'missed' ? 'missed' : 'cancel'); on.sendCallLog(me, c.peer, st, c.since ? Math.round((Date.now() - c.since) / 1000) : 0, !!c.video).catch(() => {}); }
    if (c.id && on && on.push && !c.offer && (c.phase === 'calling')) on.push('callend', c.peer, { callId: c.id }).catch(() => {});
    ring(false); clearTimeout(ringT2); clearInterval(timerT);
    try { c.unsubD && c.unsubD(); c.unsubC && c.unsubC(); } catch (e) {}
    try { c.pc && c.pc.close(); } catch (e) {}
    try { c.local && c.local.getTracks().forEach(t => t.stop()); } catch (e) {}
    if (tellPeer !== false && c.id && on) on.callUpdate(c.id, { state: 'ended' }).catch(() => {});
    if (c.id && on && on.api) { const o = on; setTimeout(() => o.api('calldel', { id: c.id }), 10000); }
    closeUi(); snd(300, .15, 'sine', .04, -100);
  }
  async function flip() {
    if (!cur || !cur.video || !cur.pc) return;
    cur.facing = cur.facing === 'user' ? 'environment' : 'user';
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: cur.facing } }), nt = s.getVideoTracks()[0];
      const sender = cur.pc.getSenders().find(x => x.track && x.track.kind === 'video'); if (sender) await sender.replaceTrack(nt);
      cur.local.getVideoTracks().forEach(t => { cur.local.removeTrack(t); t.stop(); }); cur.local.addTrack(nt);
      const l = document.getElementById('cv-local'); if (l) { l.srcObject = null; l.srcObject = cur.local; }
    } catch (e) { notify(_T_('Caméra'), _T_('Impossible de changer de caméra.')); }
  }
  function onClick(e) {
    const b = e.target.closest('[data-c]'); if (!b || !cur) return; const a = b.dataset.c;
    if (a === 'accept') accept();
    else if (a === 'decline') { on.callUpdate(cur.id, { state: 'declined' }).catch(() => {}); end(false); }
    else if (a === 'hang') { if (cur.phase === 'calling') cur.result = 'cancel'; if (cur.phase === 'calling' && cur.id) on.callUpdate(cur.id, { state: 'ended' }).catch(() => {}); end(true); }
    else if (a === 'mic') { cur.micOff = !cur.micOff; cur.local && cur.local.getAudioTracks().forEach(t => t.enabled = !cur.micOff); render(); }
    else if (a === 'cam') { cur.camOff = !cur.camOff; cur.local && cur.local.getVideoTracks().forEach(t => t.enabled = !cur.camOff); render(); }
    else if (a === 'flip') flip();
  }
  function setUser(online, uid, isFriend) {
    if (unsubIn) { unsubIn(); unsubIn = null; }
    if (cur) end(true);
    on = online; me = uid;
    if (!on || !me) return;
    unsubIn = on.callIncoming(me, list => {
      // (les règles Firebase garantissent déjà que seul un ami peut appeler)
      const fresh = list.filter(c => c.ct && Date.now() - c.ct < 50000);
      if (cur) { fresh.forEach(c => { if (c.id !== cur.id) on.callUpdate(c.id, { state: 'declined' }).catch(() => {}); }); return; }
      const c = fresh[0]; if (!c) return;
      cur = { id: c.id, peer: c.from, video: !!c.video, offer: c.offer, phase: 'incoming', pendingCands: [], micOff: false, camOff: false, facing: 'user' };
      render(); ring(true);
      cur.unsubD = on.callWatch(c.id, d => { if (cur && cur.id === c.id && cur.phase === 'incoming' && (!d || d.state !== 'ringing')) { if (d && d.state !== 'active') notify(_T_('Appel manqué'), _T_('Tu as manqué un appel de ') + nameOf(c.from) + '.'); end(false); } });
      setTimeout(() => { if (cur && cur.id === c.id && cur.phase === 'incoming') { notify(_T_('Appel manqué'), _T_('Tu as manqué un appel de ') + nameOf(c.from) + '.'); end(false); } }, 46000);
    }, e => notify(_T_('Appels'), _T_('Impossible de recevoir les appels : ') + esc((e && (e.code || e.message)) || e) + _T_('. Les règles Firebase sont peut-être à republier.')));
  }
  // Ouverture depuis la notif native : afficher l'appel (et décrocher directement si « Décrocher »)
  let pendingAns = null;
  function answerById(callId, auto) {
    if (!callId) return;
    if (!on || !me) { pendingAns = { callId, auto }; return; }
    if (cur && cur.id === callId) { if (auto && cur.phase === 'incoming') accept(); return; }
    if (cur) return;
    let first = true; const un = on.callWatch(callId, d => {
      if (!first) return; first = false; setTimeout(() => un && un(), 0);
      if (cur && cur.id === callId) { if (auto && cur.phase === 'incoming') accept(); return; }
      if (!d || d.state !== 'ringing' || cur) { if (nat) { nat.cancel(callId); nat.unlock(); } notify(_T_('Appel terminé'), _T_('L’appel') + (d && d.from ? ' de ' + nameOf(d.from) : '') + _T_(' est déjà terminé.')); return; }
      cur = { id: callId, peer: d.from, video: !!d.video, offer: d.offer, phase: 'incoming', pendingCands: [], micOff: false, camOff: false, facing: 'user' };
      render();
      cur.unsubD = on.callWatch(callId, x => { if (cur && cur.id === callId && cur.phase === 'incoming' && (!x || x.state !== 'ringing')) end(false); });
      if (auto) accept(); else ring(true);
    });
  }
  function flushPending() { if (pendingAns && on && me) { const p = pendingAns; pendingAns = null; answerById(p.callId, p.auto); } }
  return { start, setUser: (a, b, c) => { setUser(a, b, c); setTimeout(flushPending, 500); }, answerById, busy: () => !!cur };
}
