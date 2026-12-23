// Démo jouable de Tongkitong : le vrai jeu, avec un premier niveau très simple. Contrat : lance({ hote, score, progres, son }) → { go, pause, son, stop }
import { launch } from '../../app/src/games/tong/index.js';

const CSS = `
.tk.demo{position:absolute;z-index:1}
.tk.demo .tkpause,.tk.demo .tkmoney{display:none}
.tk.demo .tktop{right:8px}
.tk.demo .tkpad{height:clamp(188px,31vh,350px);padding-left:clamp(12px,4vw,44px);padding-right:clamp(12px,4vw,44px)}
.tk.demo .tkdpad{width:min(46vw,27vh,290px);min-width:168px}.tk.demo .tkdpad button{font-size:clamp(20px,4vw,32px);width:37%;height:37%}
.tk.demo .tkjump{width:clamp(108px,min(32vw,20vh),200px);font-size:clamp(20px,4vw,32px)}
.tk.demo .tkkick{width:clamp(58px,min(17vw,10vh),104px);right:50%;margin-right:clamp(-76px,-10vw,-36px);top:12px}
.tkaide{position:absolute;left:50%;top:clamp(64px,11%,120px);transform:translateX(-50%);width:max-content;max-width:94%;padding:clamp(7px,1.4vw,11px) clamp(10px,2.4vw,18px);border-radius:16px;background:rgba(10,15,35,.82);color:#fff;font:800 clamp(14px,3vw,24px)/1.25 Rubik,system-ui,sans-serif;text-align:center;transition:opacity .3s;pointer-events:none}
/* message sur deux lignes plutôt que coupé sur un petit écran */
.tk.demo .tkban{width:94%;white-space:normal;font-size:clamp(20px,4.4vw,34px);line-height:1.15}
@media (orientation:landscape){.tk.demo .tkpad{height:auto}.tk.demo .tkdpad{width:min(210px,42vh);min-width:150px}.tk.demo .tkjump{width:min(140px,30vh);font-size:22px}.tk.demo .tkkick{right:190px;margin:0;top:auto;bottom:26px;width:76px}}
`;

// niveau 1 : trois étages, échelles bien placées, basket tout de suite, tonneaux rares et lents. Ensuite : la grande plage, à peine plus dure.
function niveau(genLevel, n, yAt) {
  const L = genLevel(n, { type: 'plage', tier: (n - 1) % 4, seed: n }), dur = Math.min(3, n - 1);
  L.ladders = L.ladders.filter(l => !l.broken); L.bossV = 0; L.wildP = 0; L.ladderP = 0; L.bucket = null; L.crabs = 0;
  L.throwT = 6.5 - dur * .5; L.barrelSpeed = 2.7 + dur * .25;
  if (n === 1) {
    const G = L.girders = [
      { x0: 0, x1: 26, yL: 0, yR: .8 }, { x0: 0, x1: 24, yL: 5.9, yR: 5.1 }, { x0: 2, x1: 26, yL: 10.3, yR: 11.1 },
      { x0: 0, x1: 20, yL: 16.3, yR: 15.6 }, { x0: 8.5, x1: 15.5, yL: 21, yR: 21, kind: 'goal' }];
    L.ladders = [[14.5, 0], [5, 1], [17, 2], [12, 3]].map(([x, i]) => ({ x, yb: yAt(G[i], x), yt: yAt(G[i + 1], x), broken: false }));
    L.boss = { x: 3.2, y: yAt(G[3], 3.2) }; L.goal = { x: 12, y: 21 }; L.start = { x: 6, y: yAt(G[0], 6) };
    L.items = [['basket', 10, 0], ['coin', 12.4, 0], ['coin', 11, 1], ['coin', 8, 1], ['coin', 9, 2], ['coin', 12.5, 2], ['bonus', 21.5, 2]].map(([k, x, i]) => ({ k, x, y: yAt(G[i], x) + 1.1 }));
  }
  return L;
}

export async function lance({ hote, score = () => {}, progres = () => {} }) {
  if (!document.getElementById('tk-demo')) { const s = document.createElement('style'); s.id = 'tk-demo'; s.textContent = CSS; document.head.appendChild(s); }
  let dernier = 0, veutSon = false, fini = false, jeu; progres(.1);
  await new Promise((ok, ko) => { jeu = launch({ hote, niveau, pret: ok, rate: ko, image: s => { if (s !== dernier) score(dernier = s); } }); });
  progres(1);
  const T = window.__tk, root = hote.querySelector('.tk');
  const aide = document.createElement('div'); aide.className = 'tkaide'; aide.textContent = 'Avance, grimpe aux échelles, saute les tonneaux !'; root.querySelector('.tkstage').appendChild(aide);
  const vu = e => { if (!jeuParti || (e.type === 'keydown' && !/^(Arrow|[a-z ]$)/i.test(e.key))) return; aide.style.opacity = 0; oublie(); setTimeout(() => aide.remove(), 350); };
  const oublie = () => { root.removeEventListener('pointerdown', vu); removeEventListener('keydown', vu); };
  let jeuParti = false; root.addEventListener('pointerdown', vu); addEventListener('keydown', vu);
  const obs = new ResizeObserver(() => { if (!fini) T.taille(); }); obs.observe(root.querySelector('.tkstage'));
  return {
    go() { if (fini || jeuParti) return; jeuParti = true; T.taille(); T.gele(false); if (veutSon) T.son(true); },
    pause(b) { if (!fini && jeuParti) T.gele(!!b); },
    son(b) { veutSon = !!b; if (!fini && (jeuParti || !b)) T.son(veutSon); },
    stop() { if (fini) return; fini = true; oublie(); obs.disconnect(); T.son(false); jeu.close(); },
  };
}
