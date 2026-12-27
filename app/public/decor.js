// Écran de base du jour (Noël, Halloween, saisons, anniversaires…). Chargé par <script> dans <head>, AVANT la première image : l'appli et le site naissent
// directement avec le bon écran, rien n'est posé par-dessus après coup. Images : ui/fetes/<thème>/, faites par art/blender/decors*.py.
// Écrans d'origine : branche GitHub « ecrans-origine » ; dans l'appli, ils ne reviennent que si le joueur coupe « Décors de fête » (nodeco).
// Le même fichier sert au site (<script data-site>), à app/src/fetes.js et aux tests.
(() => {
  // jour de Pâques, compté en mars (28 = 28 mars, 47 = 16 avril)
  const paques = y => { const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7; return h + l - 7 * ((a + 11 * h + 22 * l) / 451 | 0) + 22; };
  // le 29 février se fête le 28 les autres années (même règle que anniv-regles.js, comparée par tests/serveur/anniv.mjs)
  const annivDe = (d, y) => y + '-' + (d === '02-29' && !((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? '02-28' : d);
  const APPLI = '11-29'; // anniversaire de l'appli : le premier jour du projet (2026)
  // pays où les saisons sont inversées, d'après le fuseau horaire du téléphone
  const SUD = /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Fiji|Noumea|Port_Moresby|Tongatapu|Apia|Tahiti)|^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Araguaina|Maceio|Santarem|Argentina|Buenos_Aires|Santiago|Punta_Arenas|Montevideo|Asuncion|La_Paz|Lima)|^Africa\/(Johannesburg|Harare|Lusaka|Maputo|Windhoek|Gaborone|Maseru|Mbabane|Luanda|Blantyre)|^Indian\/(Mauritius|Reunion|Antananarivo|Mayotte|Comoro)/;
  function themeDe(j, moi, tz) {
    const m = j.slice(5), appli = m === APPLI, jour = !!moi && annivDe(moi, j.slice(0, 4)) === j;
    if (appli || jour) return appli && jour ? 'deux' : jour ? 'joueur' : 'appli';
    if (m === '12-31' || m <= '01-02') return 'nouvelan';
    if (m >= '12-01' && m <= '12-26') return 'noel';
    if (m >= '10-20' && m <= '11-01') return 'halloween';
    if (m >= '02-10' && m <= '02-15') return 'valentin';
    const p = (m.slice(0, 2) - 3) * 31 + +m.slice(3) - paques(+j.slice(0, 4)); if (p >= -7 && p <= 1) return 'paques'; // du dimanche d'avant au lundi de Pâques
    const s = m >= '03-20' && m < '06-21' ? 0 : m >= '06-21' && m < '09-22' ? 1 : m >= '09-22' && m < '12-01' ? 2 : 3;
    return ['printemps', 'ete', 'automne', 'hiver'][(s + (SUD.test(tz || '') ? 2 : 0)) % 4];
  }
  // o : les deux objets de la machine TwikapMaster ; h : largeur / hauteur du personnage qui vole (vol.webp, 6 images côte à côte) ; r : ce qui tombe monte (bulles)
  // a : arche de la machine ; u : couleurs de l'appli (fond, cartes, appuyé, bouton, texte du bouton, accent) ; w : parts de la roue ; q : paysage en miniature, affiché dès la première image
  const T = {
    noel: { o: ['sapin', 'cadeau'], h: 2, a: '#1f8a4d', u: ['#0b1a45', '#142a63', '#24468f', '#d3203a', '#ffffff', '#ffd166'], w: ['#d11f38', '#137a41', '#f0a91b', '#8e1230', '#1c7ed6'],
      q: 'UklGRvQAAABXRUJQVlA4IOgAAAAQBwCdASoUACsAPt1gqE2opaQiMBqoARAbiWgAnTlBVT448KAp9yk6fIocO+XC2vvviIoydZkGaZQWdOU2B/q+iAD+9CXdqZhdiscK1tLM1PvWHqGPy4ydOM/bCayTwafe1vcgE3lO5YSxQ28BCXjyCPkutHIktEEw9oidQ3GYqSVXOoTD5VrRIbpoBB2k7sGzsncr7yUXRU1cTJsh9keq2GFqxTcePXqKIX1dCkN5/9h4FFAcpM5op8JGr0a//xPMKS4igvx0YflTqGj6OQLNw3h9bAirinhkSlIez7J7Q+ms0xLOVQQA' },
    nouvelan: { o: ['etoile2', 'etoile'], h: 1.7, a: '#3f33a8', u: ['#0a0a24', '#1b1646', '#3a2a7c', '#e0a51b', '#2a1600', '#ffe08a'], w: ['#d9971a', '#2b2a8a', '#d63a7a', '#1a1450', '#1c8fc9'],
      q: 'UklGRh4BAABXRUJQVlA4IBIBAAAwBwCdASoUACsAPt1kqU+opaOwqqgCEBuJYgC7M0dGZfqngBjGKVfycr3jgHSfBEBhF5TTYXV6mJXC1CFNv8dqigAA/vMxjKHu1fNvPTz2NH42zG5J0568KH3YnHIGjrve2rTVrjrv6Guat0GbjehmV8CGEUXy66FOwoGohQbQYR7ECqTDlx5tWe2XuTxnd1VjqDHIK1uR8uNt4gP6/Qvm03NzsN48oINsCjO5/loJ6mp22us4/LZMDPFpQvZYpuGFPqXq/n/WbeSLQVaUTROMG3n1yq3Wh44HwNJeR/qCYLlhCr7/H6A2S5alNg3X5bZ27kTxdE8vSZLmayyqwYmIjDNRx2JRCm+Q09g3n0e9AAAA' },
    valentin: { o: ['coeur', 'coeur2'], h: 1.6, a: '#c42a68', u: ['#3a0d33', '#5d1a4d', '#8c2a6b', '#e8326e', '#ffffff', '#ffc2d6'], w: ['#e8326e', '#a3216b', '#f0719b', '#6b1040', '#e0912a'],
      q: 'UklGRvgAAABXRUJQVlA4IOwAAABQBgCdASoUACsAPt1cpk4opKMiMBVaqRAbiWYAsR8EvO0gAiMQ4pTGR7psGouvWKY27LJZqwKuU+cPAAD+8tWu1z7DOV9k3hqLj9jCk9F6RvnhFgzn2q5ZGyEXk00L92YGyc4z5yDDSNomYM7ThBq51a3xUH+KsLosmxb5riMqWTR7pyWr+FWtgWjB6KWIGrq7V0ypApegBUasOWRnLWcQTTABMUp9XoTGyap+uOLis8F7KWGPqZaWsL+4LpAl5fvqGGvh/z9aOd1dtLqt/xuSN9Pye7xvlDPqZsL/1quj6BH+Zr1psdu4pgAAAA==' },
    paques: { o: ['oeuf', 'oeuf2'], h: .74, a: '#7a52d0', u: ['#2b1f5c', '#43328a', '#6a4fbf', '#f0568f', '#ffffff', '#ffe08a'], w: ['#ee6fa3', '#6a4fd0', '#e8a01b', '#432a9a', '#27a3b8'],
      q: 'UklGRhwBAABXRUJQVlA4IBABAADwBgCdASoUACsAPt1gpU2opaMiMBqoARAbiWwAnTKAL3E0ET6TRG8V6W+OyNcN9KE7k1qPJaoIigsuC/KD1XUAAPv9+XPoNhwsmJEio1NSO0rfIMGNRMC62RacAMzJ65E+jUK2b8W5hKU/JnV77UTRpZosbPuwwgDtu6+3nkgz30PRkEAs/ftaNG6WMkMLPyl3i1h7xKA9BCZmGp79LGZvIufPZM5++YIZTzForUYBj2r2ur7gvmcUj8y7xn8J8RrYSCYE/NTBE00CUWixjSDk9avuYDQuRk+BA7s45XKBKTXToHasCzv4hqFdydyFoRLHPhnWx4D8AGt7zD3hZcOaMEk4drjLUlGxuxksBLf4AA==' },
    halloween: { o: ['citrouille', 'fantome'], h: 1.55, a: '#5a24a8', u: ['#170a2b', '#2b1450', '#47207f', '#ff7a1a', '#2a0f00', '#ffb14a'], w: ['#f06a10', '#6a2fc0', '#5aa314', '#2f1259', '#cf3575'],
      q: 'UklGRgoBAABXRUJQVlA4IP4AAAAwBgCdASoUACsAPt1mr1EopSQipWmZEBuJagCdMscBgdEm1E9/Kysk9jH2UUJAFTgLv8GYT1Ezd6AAAP76X+oswVkjq33yf+CPvx8Fy7HItTQCgQPdgpieKFg4UMd/PWLT3XCa0QoL2zbH8n2SrMWDpSgAz3/pmsExFzHsW955XT3O+/0rgj405jhPtRqMqdXkUAWgk1UrqFYyEnOPXsYmxYEV7AzyvaP/c38QRYcjQV+W5e7H+1i4G2gAr5AHke/pjqAnQIGVTH0Gu/6VVZZryhYK6pfDINnlE7GdaAu4AiYlpkuRLUeQqGzI3V5Qn7Xa3QtG4wqfER1FyZwAAA==' },
    printemps: { o: ['papillon', 'fleur'], h: 1.4, a: '#2f9a4f', u: ['#0d3b3a', '#14564f', '#1f7d6c', '#e8568e', '#ffffff', '#ffe27a'], w: ['#e8649a', '#3fa64b', '#e0a01b', '#14665a', '#3a8fd8'],
      q: 'UklGRkIBAABXRUJQVlA4IDYBAACwBwCdASoUACsAPt1mrFAopSQipWsxEBuJbACsM0dBd+PLwd/u24BbT8ykmHBJCzZNd1kTF3pbiRvTWHEvzRlgA1HEPcw8AP7sPkB+LajerBmdyc3J7e8hTl3wYI3j2oNvHNLJBQn8aD9mIn2EPO8bbBDQlz8H+YxekWCiSnVlk529fIq8fOiELroqCWkI/D1GqdlZDuMDr+X1ewbLtt3YRMwC0SNk49N4i/7LVcbH/1z0kYpTGaM1cWxgB3IDPIvUhlyTdF+sXXDbl5oEL6dz/Gz9SKzsm5sCXMXc4syItu1/h3dj4OjAH9VC8w0hMPqmxqoroC6DtD8EbURyKrwhvl9I+yAY6VJcjh2wohqLkWM0VHPjZ+YCSDoQiThE5MOc6DBHes20DmBvVqESGZBzXms4nwAA' },
    ete: { o: ['glace', 'soleil'], h: 3, r: 1, a: '#1593b0', u: ['#0b2e4f', '#0f4a73', '#1877a5', '#f2583a', '#ffffff', '#ffd75e'], w: ['#f2603f', '#129bb0', '#e89f22', '#0d5c8a', '#d63f82'],
      q: 'UklGRg4BAABXRUJQVlA4IAIBAAAQBwCdASoUACsAPt1mq1CopSOipWsxEBuJbACdMsJBsQ4wy5+MCmODi4lBwRT3QmyP2RCnK2SiWypW1pmsdjtFgAD+8tWmJ0brUOwsY29OhBODB+pT6l3rEBoCE8C727SD7MX5bTRzfywR0qwSYeGJ0T+FXBDQroXSG11w5C78ys5pkjQb7F2D6gnB1OV4NCtHdLxfG2Oxpv13SWg6pTM8YTvC+mZufUCXxCEVoNMMk37pd8y7GDdkiVIbhhpYm60Mfyam68/Uvu4i1H4tT+saDyo6Ajci50CdTIxnTxiSX7IHjDdZZEpU6xrzhZtebDtRfMyCR0J6tGvd2zPNI3nAAAA=' },
    automne: { o: ['champignon', 'feuille'], h: 1.4, a: '#a8481c', u: ['#3a1a12', '#5a2a18', '#8a4322', '#d9661a', '#ffffff', '#ffd36b'], w: ['#d9691a', '#a83218', '#d99a1e', '#6b2a12', '#76872a'],
      q: 'UklGRgABAABXRUJQVlA4IPQAAADQBgCdASoUACsAPt1kqU+opSOiJWzJEBuJagC1Gz3Gctx/fzPeLdolG7r9TNDDuU/Crqk4On/0XUYBEba04IAA/vWUSHINoMLu0xd6R334rdz/JZRskFADrT0Q+82tmtzcKogVB7LsGLHxmo/5fiBdm/qbNTMMIjIeE+79CfMUBEHbdU2Yd5Pzzr+jl2JMTK+xeGqgLHd4RKomeCenBVK6gsVCpgvtL0c3Gc9YQf9GRWOyhDhJ+Pvp6nTKtgOdEF6ssLsvhFXe5woXqT30Gpxxvg/cmRgts+G8XaENdoLAojdoFtrz91VDsJ3SeLlbdxcZkAAA' },
    hiver: { o: ['bonhomme', 'flocon'], h: 1.3, a: '#2f7fd0', u: ['#101f4d', '#1d3272', '#34519f', '#1f86d8', '#ffffff', '#bfe6ff'], w: ['#2f7fe0', '#0f93ae', '#7c5fe0', '#16418f', '#d64f78'],
      q: 'UklGRgYBAABXRUJQVlA4IPoAAAAQBwCdASoUACsAPt1kq1CopSOipWsxEBuJagCxH1lP/vI9/QTpEVcQX+d662uuvGs31s7MerphGd0N/m9yxe+SAAD+9E1K9AaQncvXWWKW0xmEP5uFPxqyxObnbWehdQNbZ+77sRuBxktMWDEcz0fEzKM0x77Vqd94K+fwQHZILNujfi7rL7qwhzeIgam/6oUESxHFUpBPhxNwJ2DelvyEOdLFY7Q8tKmB9Yb5gBf7chr3Wg7Cj6vvY3aP/qIRIcn6q8I1x2DcaArILJj3K09t/q7jzINmyxThJuu7LxnpU2PO6AOjglFZjeVJkVXWK4xeGzLwQ623p3AA' },
    joueur: { o: ['gateau1', 'cadeau'], h: .72, a: '#8a2fd0', u: ['#22104f', '#3b1a7a', '#5f2bb0', '#f02a85', '#ffffff', '#ffe066'], w: ['#f03a8c', '#1fa5c4', '#e0a51b', '#5a22b0', '#2aa85c'],
      q: 'UklGRugAAABXRUJQVlA4INwAAABwBgCdASoUACsAPt1iqU+opSOiJWzJEBuJbACdMyZFtRKwVTuPaZmVgXtpVbStmpW8jg5r1vUuOX2pJUAA/vQxMmuVezoB1yYc3DH81vuGret3qDA99MwpTu0MAW0ylr1AF1SPchMFVigL8Lh79fS2X8l1Cbfffq699NLksWCwDEWPpZBzy070uSF9dZGFfuzEofa9mv6N9ZuIUormKfzPlkQGIO/E7ETLLVpd4DrSc/TqODiSzdz/+N2FC4qxQsZoveR6UWbSFRVopksIiLrnXho2pid1NKt0DygA' },
    appli: { o: ['gateau2', 'cadeau2'], h: 1.6, a: '#2a3fd0', u: ['#0a0b2a', '#161a52', '#2a2f8c', '#ee1f9a', '#ffffff', '#8ff2ff'], w: ['#ee2a9c', '#0098bd', '#6a4dff', '#1c2080', '#12a08a'],
      q: 'UklGRhgBAABXRUJQVlA4IAwBAAAQBgCdASoUACsAPt1epU2opSMiKqwBEBuJaACxH2J+Q0mNJ/FQwSuELPEZQtu3LsIEsw8GiGufoAAA/vDclFuJkl5n4Nw/sS4dGwyvC9i65i5MuXNrO42fPmOyi9t+Qv11LXWyCzNmyVlaYjzUYaDEbj6FIWf/wQ+NppAqx+KrRLkYZkLJfUazsol/8vH4G9YYvZl3PuFqYxvBZwsdKrRGLkl+9Q07ytKvmzq6y7VA+1PI6a46l676VG2g1zh/GF3kN39ecySQQ7a3tffIae22I1Jo9DoHebXlNumt7ag9HOP/AIemQp/tzYy/an0GrTxbUwvTHNee5Yyy8k6t012N+EcGkz0D+YSAAAAA' },
    deux: { o: ['gateau1', 'gateau2'], h: .72, a: '#6a2fd0', u: ['#1b0b3f', '#36176b', '#5a27a3', '#ee1f9a', '#ffffff', '#ffe066'], w: ['#d9a022', '#ee2a9c', '#0098bd', '#45209a', '#8455f0'],
      q: 'UklGRkYBAABXRUJQVlA4IDoBAABQBwCdASoUACsAPt1mqk+opaOiKqgBEBuJbACsMz3AIEHhti2lUonoLW6XaE7YIOyF1tF/lwD49gy0Xdu37qYOXAgAAP7unjSWz5nkpchIX/Tisozl5ebbdqRC667kN3YqxWxMHYQ62K1gl+/I6LIEHlktJGvbv2Yahqzso3ewbh2UQsm9BoPyGosQkYYmpA8uw3e9pEqX1wOMygscw19C2aW5/Scl2hVEdoPg/mI4tvPWvGHp8UojXAfnWElcTwQQDExwhmbReAU2yBMA8Wty961kXMSFFOwAqtpFR8YIAftQ2Ig1YU1iO7Yx9Pftigp/kADsSqy7Kj+eWVbTfllVHoDmrVJn5R1JpeOjA4ih3KIzFZzXPUVsFqfcLVXPwf54ik/h4/H0+B/cOhA7RoagxvG+Avo+tXYwAA==' },
  };
  const lire = (z, k) => { try { return globalThis[z].getItem(k) || ''; } catch (e) { return ''; } }, deux = n => String(n).padStart(2, '0');
  const AUTO = false; // décors selon la date coupés le 27/12/2026 (Luca : « mes lapli dorigine ») ; true les remet, avec leur réglage dans Paramètres
  // écran à montrer maintenant ; site : pas de réglage ni d'anniversaire, mais ?fete=halloween pour en essayer un et ?fete=non pour l'écran d'origine
  const choix = site => {
    const q = site ? new URLSearchParams(location.search).get('fete') : lire('sessionStorage', 'twk_fete'); if (Object.keys(T).includes(q)) return q; if (!AUTO || (site ? q === 'non' : lire('localStorage', 'arc_nodeco') === '1')) return '';
    let moi = '', tz = ''; if (!site) try { moi = JSON.parse(lire('localStorage', 'twk_anniv')).d || ''; } catch (e) {} try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    const d = new Date(); return themeDe(d.getFullYear() + '-' + deux(d.getMonth() + 1) + '-' + deux(d.getDate()), moi, tz);
  };
  globalThis.__decor = { paques, annivDe, themeDe, T, NOMS: Object.keys(T), choix, AUTO };
  if (typeof document === 'undefined') return; // tests
  const s = document.currentScript, k = choix('site' in s.dataset), t = T[k]; if (!t) return;
  const H = document.documentElement, dos = s.src.replace(/[^/]*$/, '') + 'ui/fetes/', V = {};
  ['u0', 'u3', 'u2', 'u1', 'u1t', 'u4'].forEach((n, i) => { V[n] = t.u[i]; }); t.w.forEach((c, i) => { V['fw' + i] = c; });
  Object.assign(V, { fa: t.a, ra: t.h, k: (t.h / 2) ** .7, kv: Math.min(1, (t.h / 2) ** .8), vb: t.h > 1.9 ? .17 : .07, sens: t.r ? 'reverse' : 'normal', lq: 'url(data:image/webp;base64,' + t.q + ')', 'f-tr': 'url("' + dos + 'trainee.webp")' });
  for (const n of ['fond', 'haut', 'carte', 'barre', 'roue', 'n1', 'n2', 'n3', 'vol']) V['f-' + n] = 'url("' + dos + k + '/' + n + '.webp")';
  for (const n in V) H.style.setProperty('--' + n, V[n]);
  H.dataset.fete = k; H.classList.add('fe', 'fnuit', 'uion'); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t.u[0];
  for (const n of ['fond', 'vol', 'carte', 'n1', 'n2', 'n3']) { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'image'; l.href = dos + k + '/' + n + '.webp'; document.head.append(l); }
})();
