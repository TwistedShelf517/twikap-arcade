import { t as _T_ } from '../../i18n.js';
// CARNAGE — connexion au salon temps réel (WebSocket via le serveur Cloudflare)
export function makeCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++) s += A[Math.random() * A.length | 0]; return s; }

export function connectRoom({ url, token, code, hello, onMsg, onClose }) {
  return new Promise((ok, ko) => {
    // le jeton de connexion part dans l'en-tête du protocole, pas dans l'adresse
    const u = url.replace(/^http/, 'ws').replace(/\/$/, '') + '/room/' + code;
    let ws; try { ws = new WebSocket(u, ['twk', token]); } catch (e) { ko(e); return; }
    let opened = false, closedByMe = false;
    const api = {
      code, me: '', host: '', members: [],
      send(o) { if (ws.readyState === 1) ws.send(JSON.stringify(o)); },
      close() { closedByMe = true; try { ws.close(1000, 'bye'); } catch (e) {} },
      get isHost() { return api.host === api.me; },
    };
    const to = setTimeout(() => { if (!opened) { try { ws.close(); } catch (e) {} ko(new Error(_T_('Le serveur ne répond pas'))); } }, 9000);
    ws.onopen = () => { ws.send(JSON.stringify(Object.assign({ t: 'hello' }, hello))); };
    ws.onmessage = e => {
      let d; try { d = JSON.parse(e.data); } catch (_) { return; }
      if (d.t === 'welcome') { opened = true; clearTimeout(to); api.me = d.you; api.host = d.host; api.members = d.members; api.map = d.map; api.racing = d.racing; ok(api); }
      else if (d.t === 'busy' || d.t === 'full') { clearTimeout(to); ko(new Error(d.t === 'busy' ? _T_('Une course est déjà en cours dans ce salon') : _T_('Salon complet (7 joueurs)'))); }
      else {
        if (d.t === 'join') { api.members = api.members.filter(m => m.u !== d.m.u).concat([d.m]); api.host = d.host || api.host; }
        if (d.t === 'leave') { api.members = api.members.filter(m => m.u !== d.u); api.host = d.host; }
        onMsg && onMsg(d);
      }
    };
    ws.onclose = e => { clearTimeout(to); if (!opened) ko(new Error(_T_('Connexion refusée (') + e.code + ')')); else if (!closedByMe) onClose && onClose(e); };
    ws.onerror = () => {};
  });
}
