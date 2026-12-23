export const CSS = `
.c3d{position:fixed;inset:0;z-index:300;background:#000;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:Rubik,system-ui,sans-serif;color:#fff}
.c3r{position:absolute;left:0;top:0;width:100%;height:100%;--sl:env(safe-area-inset-left,0px);--sr:env(safe-area-inset-right,0px);--st:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px)}
/* téléphone tenu en portrait : l'écran est tourné de 90°, donc l'encoche et la barre d'état (haut du téléphone) sont à gauche, la barre d'accueil à droite */
.c3r.rot{transform-origin:top left;transform:rotate(90deg) translateY(-100%);--sl:env(safe-area-inset-top,0px);--sr:env(safe-area-inset-bottom,0px);--st:env(safe-area-inset-right,0px);--sb:env(safe-area-inset-left,0px)}
.c3r.rot.ios{--sl:max(env(safe-area-inset-top,0px),48px);--sr:max(env(safe-area-inset-bottom,0px),20px)}
.c3cv{position:absolute;left:0;top:0;display:block}
.c3ui{position:absolute;inset:0;display:flex;flex-direction:column;box-sizing:border-box;padding:calc(10px + var(--st)) calc(14px + var(--sr)) calc(10px + var(--sb)) calc(14px + var(--sl))}
.c3ui button{font-family:inherit;color:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
/* menus */
.c3menu{margin:auto 0;width:min(420px,48%);display:flex;flex-direction:column;gap:clamp(6px,1.8vh,12px);max-height:100%}.c3head{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap}.c3head .c3money{margin:0 0 4px}.c3grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.c3grid .c3day{grid-column:1/3;background:linear-gradient(180deg,#2563eb,#1e3a8a);border-color:#93c5fd!important}.c3dayp{display:flex;flex-direction:column;gap:10px}.c3dayc{border-radius:16px;padding:14px;background:linear-gradient(135deg,var(--a),var(--b));display:flex;flex-direction:column;gap:4px;box-shadow:inset 0 -60px 60px rgba(0,0,0,.45)}.c3dayc b{font:900 22px Impact,'Arial Black',sans-serif}.c3dayc span{font-size:12px;opacity:.9}.c3dayc em{font-style:normal;color:#fde047;font-weight:800;font-size:13px}.c3dayp h4{margin:6px 0 0;font-size:13px;color:#a8a29e;text-transform:uppercase;letter-spacing:1px}.c3lb{display:flex;flex-direction:column;gap:4px}.c3lb div{display:flex;align-items:center;gap:10px;background:rgba(20,18,24,.8);border-radius:10px;padding:7px 10px}.c3lb div.me{outline:2px solid #facc15}.c3lb i{font-style:normal;font-weight:900;width:20px;color:#facc15}.c3lb span{flex:1}.c3lb b{font-variant-numeric:tabular-nums}.c3mut{color:#a8a29e;font-size:13px;margin:0}.c3dayr{color:#93c5fd}.c3grid .c3hero{grid-column:1/3;font-size:19px;padding:clamp(10px,2.6vh,16px) 16px;background:linear-gradient(180deg,#f97316,#b91c1c);border-color:#fdba74!important;box-shadow:0 6px 24px rgba(249,115,22,.35)}.c3chips2{display:flex;flex-wrap:wrap;gap:6px}.c3chip{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14)!important;border-radius:999px;padding:6px 11px;font-size:12px;font-weight:700}.c3chip:active{background:rgba(250,204,21,.3)}.c3toast{position:absolute;left:50%;top:18%;transform:translateX(-50%);background:#facc15;color:#111;font-weight:900;padding:10px 18px;border-radius:999px;z-index:9;animation:c3pop .3s}@keyframes c3pop{from{transform:translateX(-50%) scale(.6);opacity:0}}.shake{animation:c3shake .35s}@keyframes c3shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.c3logo{font:900 clamp(34px,9vh,60px)/.9 Impact,'Arial Black',Rubik,sans-serif;letter-spacing:3px;background:linear-gradient(180deg,#fde047,#f97316 55%,#b91c1c);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #000)}
.c3logo small{display:block;font:700 12px Rubik,sans-serif;letter-spacing:4px;color:#fca5a5;-webkit-text-fill-color:#fca5a5;margin-top:8px;text-transform:uppercase}
.c3money{display:inline-block;background:rgba(250,204,21,.14);border:1px solid rgba(250,204,21,.5);color:#fde047;font-weight:800;padding:5px 12px;border-radius:999px;margin:10px 0}
.c3list{display:flex;flex-direction:column;gap:8px}
.c3big{color:#fff;background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.18)!important;backdrop-filter:blur(6px);padding:clamp(8px,2vh,12px) 14px;border-radius:14px;font-weight:800;font-size:15px;text-align:left;transition:transform .1s}
.c3big:active{transform:scale(.97);background:rgba(250,204,21,.25)}
.c3dim{opacity:.6}
.c3gfx{margin-top:10px}.c3foot{margin-top:12px;font-size:12px;color:#a8a29e}
.c3top{display:flex;align-items:center;gap:12px}.c3top h2{margin:0;font:900 24px Impact,'Arial Black',sans-serif;letter-spacing:1px;flex:1}.c3top .c3money{margin:0}
.c3b{background:rgba(255,255,255,.12);padding:8px 12px;border-radius:10px;font-weight:700;font-size:13px}
.c3b:disabled{opacity:.35}.c3buy{background:#ca8a04;color:#111!important}.c3eq{background:#16a34a}
.c3back{width:40px;height:40px;padding:0;font-size:16px}
.c3maps{display:flex;gap:10px;overflow-x:auto;margin-top:10px;padding-bottom:4px;flex:1;min-height:0}
.c3map{position:relative;flex:0 0 min(220px,30%);border-radius:16px;padding:10px 12px;text-align:left;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;overflow:hidden;background:linear-gradient(180deg,var(--a),var(--b));border:2px solid rgba(255,255,255,.15)!important;box-shadow:inset 0 -80px 60px rgba(0,0,0,.55)}
.c3map b{font:900 20px Impact,'Arial Black',sans-serif;letter-spacing:.5px}.c3map span{font-size:12px;opacity:.85}.c3map i{font-style:normal;font-size:11px;color:#fde047;font-weight:700}
.c3map:active{transform:scale(.97)}.c3map img{width:100%;flex:1;min-height:0;object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,.6))}.c3map.lock img{opacity:.45;filter:grayscale(1)}.c3map.lock b,.c3map.lock span{opacity:.6}.c3map em{font-style:normal;font-weight:900;color:#fde047;font-size:15px}.c3map em small{display:block;font-size:10px;font-weight:600;color:#fca5a5}.c3map b{font-size:17px!important}.c3map span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:11px!important}
.c3tabs{display:flex;gap:6px;margin:10px 0 8px}.c3tabs button{background:rgba(20,18,24,.82);padding:8px 14px;border-radius:999px;font-weight:700;font-size:13px}.c3tabs button.on{background:#facc15;color:#111}
.c3pane{flex:1;min-height:0;width:min(520px,52%);overflow-y:auto;-webkit-overflow-scrolling:touch;padding-right:4px}.c3top{flex:none}.c3tabs{flex:none}
.c3center{width:auto!important;display:flex;align-items:center;justify-content:center;text-align:center;color:#d6d3d1}
.c3cars{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.c3cars .c3card{padding:8px}
.c3card{background:rgba(20,18,24,.88);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:4px}
.c3card.on{border-color:#facc15;box-shadow:0 0 0 1px #facc15}
.c3ph{display:block;width:100%;aspect-ratio:8/5;object-fit:contain;margin:-2px 0 -4px;filter:drop-shadow(0 3px 5px rgba(0,0,0,.55))}.c3phm{height:44px;aspect-ratio:8/5;object-fit:contain;vertical-align:middle;margin:-8px 8px -8px -4px}.c3ic{display:block;width:100%;height:100%;object-fit:contain}
.c3card b{font-size:14px}.c3card .c3b{margin-top:4px}
.c3bar{display:flex;align-items:center;gap:6px;font-size:10px;color:#a8a29e}.c3bar span{width:54px}.c3bar i{flex:1;height:5px;background:rgba(255,255,255,.1);border-radius:3px;overflow:hidden}.c3bar s{display:block;height:100%;background:linear-gradient(90deg,#f97316,#facc15)}
.c3tag{display:inline-block;margin-top:4px;font-size:11px;font-weight:800;color:#facc15}
.c3sub{text-shadow:0 1px 4px #000,0 0 10px #000}.c3ups{display:flex;flex-direction:column;gap:6px}.c3sub{margin:0 0 4px;font-size:12px;color:#a8a29e}
.c3row{display:flex;align-items:center;gap:10px;background:rgba(20,18,24,.88);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:8px 10px}
.c3row>div:nth-child(1),.c3row>div:nth-child(2){min-width:0}.c3row b{display:block;font-size:14px}.c3row b em{font-style:normal;color:#facc15;font-size:11px}.c3row small{display:block;font-size:11px;color:#a8a29e}
.c3row>div:first-child{flex:1}.c3wi+div{flex:1}
.c3wi{flex:none!important;width:40px;height:40px;padding:2px;box-sizing:border-box;border-radius:10px;background:rgba(250,204,21,.15);display:grid;place-items:center;font-size:20px;color:#fde047}
.c3acts{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.c3pips{display:flex;gap:3px}.c3pips i{width:12px;height:12px;border-radius:3px;background:rgba(255,255,255,.12)}.c3pips i.on{background:#facc15}
.c3load{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:radial-gradient(#1c1917,#000)}
.c3load b{font:900 30px Impact,'Arial Black',sans-serif;letter-spacing:2px}.c3prog{width:min(360px,60%);height:8px;background:rgba(255,255,255,.1);border-radius:4px;overflow:hidden}.c3prog s{display:block;height:100%;width:0;background:linear-gradient(90deg,#b91c1c,#facc15);transition:width .2s}.c3load small{color:#a8a29e}
/* HUD */
.c3hud{position:absolute;left:calc(12px + var(--sl));top:10px;padding:5px 13px 8px 11px;border-radius:14px;background:rgba(0,0,0,.45);text-shadow:0 2px 4px #000;pointer-events:none}
.c3pos b{font:900 46px/1 Impact,'Arial Black',sans-serif;color:#fde047}.c3pos span{font:900 20px Impact,sans-serif;opacity:.8;margin-left:2px}
.c3lap{font:800 14px Rubik,sans-serif;letter-spacing:1px;margin-top:2px}.c3time{font:600 13px ui-monospace,monospace;opacity:.85}
.c3tr{position:absolute;right:calc(14px + var(--sr));top:10px;display:flex;gap:6px;align-items:flex-start}
.c3mini{width:110px;height:110px;background:rgba(0,0,0,.35);border-radius:14px}
.c3trb{display:flex;flex-direction:column;gap:6px}.c3sm{width:38px;height:38px;border-radius:12px;background:rgba(0,0,0,.45)!important;font-size:14px;font-weight:900}
.c3msg{position:absolute;left:50%;top:28%;transform:translate(-50%,-50%);font:900 30px Impact,'Arial Black',sans-serif;letter-spacing:2px;text-shadow:0 3px 0 #000,0 0 20px rgba(0,0,0,.6);opacity:0;transition:opacity .25s;pointer-events:none;white-space:nowrap;text-align:center}
.c3msg.c3wait{font-size:22px;color:#e2e8f0}.c3msg.c3cnt{font-size:90px;color:#fde047}.c3msg.c3go{font-size:90px;color:#4ade80}.c3msg.c3kill{color:#fb923c;font-size:24px}.c3msg.c3dead{color:#ef4444;font-size:56px}.c3msg.c3lapm{color:#fff}
.c3wrong{position:absolute;left:50%;top:44%;transform:translateX(-50%);background:#b91c1c;padding:6px 16px;border-radius:10px;font:900 20px Impact,sans-serif;letter-spacing:2px;opacity:0;transition:opacity .2s;pointer-events:none}
.c3hit{position:absolute;inset:0;background:radial-gradient(transparent 50%,rgba(220,0,0,.9));opacity:0;transition:opacity .15s;pointer-events:none}
.c3meters{position:absolute;left:calc(16px + var(--sl));bottom:172px;width:170px;display:flex;flex-direction:column;gap:6px;pointer-events:none}
.c3m{display:flex;align-items:center;gap:6px;font:800 10px Rubik,sans-serif;letter-spacing:1px;text-shadow:0 1px 2px #000}.c3m span{width:44px}.c3m i{flex:1;height:9px;background:rgba(0,0,0,.5);border-radius:5px;overflow:hidden;border:1px solid rgba(255,255,255,.2)}
.c3m i s{display:block;height:100%;transition:width .1s}.c3m .hp s{background:linear-gradient(90deg,#16a34a,#4ade80)}.c3m .hp.low s{background:#ef4444;animation:c3bl .4s infinite alternate}.c3m .bo s{background:linear-gradient(90deg,#2563eb,#22d3ee)}
@keyframes c3bl{to{opacity:.4}}
.c3speed{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);text-align:center;text-shadow:0 2px 4px #000;pointer-events:none}.c3speed b{font:900 34px/1 Impact,'Arial Black',sans-serif;display:block}.c3speed span{font-size:11px;font-weight:700;opacity:.8}
.c3steer{position:absolute;left:calc(10px + var(--sl));bottom:14px;width:min(250px,30%);height:120px;border-radius:24px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.15);display:flex;align-items:center;justify-content:center}
.c3steer span{position:absolute;bottom:8px;font:800 10px Rubik,sans-serif;letter-spacing:2px;opacity:.5}
.c3knob{width:62px;height:62px;border-radius:50%;background:rgba(255,255,255,.22);border:2px solid rgba(255,255,255,.5);box-shadow:0 4px 14px rgba(0,0,0,.4)}
.c3steer.on{background:rgba(255,255,255,.1)}
.c3pad{position:absolute;inset:0;pointer-events:none}
.c3c{position:absolute;pointer-events:auto;border-radius:50%;background:rgba(255,255,255,.12)!important;border:2px solid rgba(255,255,255,.35)!important;font:900 12px Rubik,sans-serif!important;letter-spacing:1px;line-height:1.1;text-shadow:0 1px 2px #000;backdrop-filter:blur(2px);transition:transform .06s,background .06s}
.c3c.on{transform:scale(.92);background:rgba(255,255,255,.32)!important}
.c3gas{right:calc(18px + var(--sr));bottom:18px;width:104px;height:104px;font-size:16px!important;border-color:rgba(74,222,128,.7)!important}
.c3brk{right:calc(132px + var(--sr));bottom:14px;width:78px;height:78px;border-color:rgba(248,113,113,.7)!important}
.c3hb{right:calc(208px + var(--sr));bottom:24px;width:66px;height:66px;font-size:9px!important}
.c3fire{right:calc(22px + var(--sr));bottom:134px;width:86px;height:86px;border-color:rgba(251,146,60,.8)!important}.c3fire b{display:block;font-size:22px;color:#fdba74}.c3fire .c3ic{width:40px;height:40px;margin:-8px auto -2px}.c3fire.cd{opacity:.55}
.c3boost{right:calc(132px + var(--sr));bottom:100px;width:66px;height:66px;font-size:9px!important;border-color:rgba(34,211,238,.8)!important}
.c3sw{right:calc(114px + var(--sr));bottom:178px;width:44px;height:44px;font-size:18px!important}
.c3lever{position:absolute;pointer-events:auto;right:calc(206px + var(--sr));bottom:100px;width:46px;height:80px;border-radius:14px;background:rgba(0,0,0,.4)!important;border:2px solid rgba(255,255,255,.3)!important;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:6px 0}
.c3lever b{font:900 13px Rubik,sans-serif;opacity:.45;position:relative;z-index:1}.c3lever b:first-of-type{opacity:1;color:#4ade80}
.c3lever i{position:absolute;left:6px;right:6px;top:6px;height:30px;border-radius:9px;background:rgba(74,222,128,.25);transition:top .15s}
.c3lever.rev i{top:40px;background:rgba(248,113,113,.35)}.c3lever.rev b:first-of-type{opacity:.45;color:inherit}.c3lever.rev b:last-of-type{opacity:1;color:#f87171}
.c3res{position:absolute;inset:0;background:rgba(0,0,0,.72);backdrop-filter:blur(4px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;z-index:5}
.c3res h2{margin:0;font:900 40px Impact,'Arial Black',sans-serif;letter-spacing:2px;color:#fde047}
.c3res table{border-collapse:collapse;min-width:280px;font-size:14px}.c3res td{padding:3px 10px}.c3res tr.me{background:rgba(250,204,21,.2);color:#fde047;font-weight:800}
.c3gain{font:900 28px Impact,sans-serif;color:#4ade80;text-align:center}.c3gain small{display:block;font:600 11px Rubik,sans-serif;color:#a8a29e}
.c3row2{display:flex;gap:8px}.c3row2 .c3big{text-align:center}
.c3on{display:flex;flex-direction:column;gap:10px;max-width:420px}.c3join{display:flex;gap:8px}.c3join input{flex:1;min-width:0;background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.25);border-radius:14px;color:#fff;font:900 22px Impact,'Arial Black',sans-serif;letter-spacing:6px;text-align:center;text-transform:uppercase;padding:8px}
.c3err{background:rgba(185,28,28,.35);border:1px solid #ef4444;border-radius:12px;padding:8px 12px;margin:0;font-size:13px}
.c3code{font-family:Impact,'Arial Black',sans-serif;letter-spacing:4px;color:#fde047}
.c3lob{display:flex;flex-direction:column;gap:10px;max-width:520px}.c3pls{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px}
.c3pl{background:rgba(20,18,24,.8);border:1px solid rgba(255,255,255,.15);border-radius:12px;padding:8px 10px;font-weight:800;font-size:13px}.c3pl small{display:block;font-weight:500;font-size:10px;color:#a8a29e}.c3pl.me{border-color:#facc15}.c3pl.ai{opacity:.45;font-weight:600}
.c3chips{display:flex;gap:6px;flex-wrap:wrap}.c3chips button{background:rgba(255,255,255,.1);border-radius:999px;padding:7px 12px;font-weight:700;font-size:12px}.c3chips button.on{background:#facc15;color:#111}
.c3go{text-align:center!important;background:linear-gradient(180deg,#16a34a,#15803d)!important}
.c3invl{display:flex;flex-direction:column;gap:6px;width:min(420px,80%);max-height:55%;overflow-y:auto}
.c3arr{position:absolute;left:calc(14px + var(--sl));bottom:16px;display:flex;gap:14px}.c3arr .c3c{position:static;width:96px;height:96px;font-size:30px!important}
.c3wheel{position:absolute;left:calc(14px + var(--sl));bottom:12px;width:150px;height:150px;touch-action:none}.c3wheel svg{width:100%;height:100%;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))}
.c3tilt{position:absolute;left:calc(14px + var(--sl));bottom:20px;width:180px;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none}.c3tilt span{font:800 10px Rubik,sans-serif;letter-spacing:2px;opacity:.6}
.c3tbar{width:140px;height:14px;border-radius:7px;background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.3);position:relative}.c3tbar i{position:absolute;left:62px;top:-4px;width:16px;height:20px;border-radius:6px;background:#facc15}
.c3pause .c3b{margin-bottom:4px}
`;
