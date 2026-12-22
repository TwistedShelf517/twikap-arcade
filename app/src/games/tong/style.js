export const CSS = `
.tk{position:fixed;inset:0;z-index:300;background:#0b1020;display:flex;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none;font-family:Rubik,system-ui,sans-serif;color:#fff;overflow:hidden}
.tk button{font-family:inherit;color:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.tkstage{position:relative;flex:1;min-height:0;overflow:hidden}.tkstage canvas{position:absolute;left:0;top:0;display:block}
.tkhud{position:absolute;inset:0;pointer-events:none}
.tktop{position:absolute;left:8px;right:56px;top:calc(8px + env(safe-area-inset-top,0px));display:flex;justify-content:space-between;gap:6px}
.tktop div{background:rgba(10,15,35,.4);backdrop-filter:blur(3px);border-radius:10px;padding:2px 8px;text-align:center;min-width:48px}
.tktop b{display:block;font:900 15px/1.1 Impact,'Arial Black',sans-serif;letter-spacing:.5px;color:#fde047}.tktop small{font:800 9px Rubik,sans-serif;letter-spacing:1.5px;opacity:.75}
.tkli{color:#f43f5e!important}.tkbo.low{color:#f87171!important;animation:tkb .4s infinite alternate}@keyframes tkb{to{opacity:.4}}
.tkpause{position:absolute;right:8px;top:calc(8px + env(safe-area-inset-top,0px));width:42px;height:42px;border-radius:12px;background:rgba(10,15,35,.55)!important;pointer-events:auto;font-weight:900}
.tkban{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font:900 26px Impact,'Arial Black',sans-serif;letter-spacing:1px;text-align:center;color:#fff;text-shadow:0 3px 0 #be185d,0 0 18px rgba(0,0,0,.5);opacity:0;transition:opacity .25s;white-space:nowrap}
.tkpop{position:absolute;transform:translate(-50%,-50%);font:900 18px Impact,'Arial Black',sans-serif;color:#fde047;text-shadow:0 2px 0 #000}
.tkpad{flex:0 0 auto;height:min(31vh,240px);background:linear-gradient(180deg,#be185d,#831843);border-top:3px solid #f9a8d4;display:flex;align-items:center;justify-content:space-between;padding:10px 22px calc(10px + env(safe-area-inset-bottom,0px));position:relative}
.tk.inmenu .tkpad,.tk.inmenu .tkhud{display:none}
.tkdpad{position:relative;width:min(44vw,180px);aspect-ratio:1}
.tkdpad button{position:absolute;width:36%;height:36%;background:#1f2937!important;border-radius:12px;font-size:20px;box-shadow:0 5px 0 #0b0f19;transition:transform .05s}
.tkdpad button.on{transform:translateY(4px);box-shadow:0 1px 0 #0b0f19;background:#374151!important}
.tkdpad .u{left:32%;top:0}.tkdpad .d{left:32%;bottom:0}.tkdpad .l{left:0;top:32%}.tkdpad .r{right:0;top:32%}
.tkjump{width:min(30vw,128px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fde047,#f59e0b)!important;color:#7c2d12!important;font:900 20px Impact,'Arial Black',sans-serif;letter-spacing:1px;box-shadow:0 7px 0 #92400e;transition:transform .05s}
.tkkick{position:absolute;right:calc(22px + min(30vw,128px) - 8px);top:12px;width:min(17vw,68px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7dd3fc,#0284c7)!important;box-shadow:0 5px 0 #075985;padding:0;overflow:hidden;font-size:11px}
.tkkick[hidden]{display:none}.tkkick img{position:relative;width:78%;display:block;margin:auto;pointer-events:none}.tkkick i{position:absolute;inset:0;border-radius:50%;background:conic-gradient(rgba(2,6,23,.72) calc(var(--r,0)*360deg),transparent 0)}.tkkick.wait img{opacity:.55}.tkkick.on{transform:translateY(4px);box-shadow:0 1px 0 #075985}
.tkjump.on{transform:translateY(5px);box-shadow:0 2px 0 #92400e}
.tkmoney{position:absolute;left:50%;top:10px;transform:translateX(-50%);font:900 14px Impact,sans-serif;color:#fde047;background:rgba(0,0,0,.25);padding:3px 10px;border-radius:999px}
@media (orientation:landscape){.tkpad{position:absolute;inset:auto 0 0 0;height:auto;background:none;border:0;padding:10px 26px calc(14px + env(safe-area-inset-bottom,0px));pointer-events:none}.tkpad>*{pointer-events:auto}.tkdpad{width:150px;opacity:.85}.tkjump{width:104px;opacity:.9}.tkkick{right:138px;top:auto;bottom:22px;width:64px}.tkmoney{top:auto;bottom:16px}}
.tkui{position:absolute;inset:0;pointer-events:none}.tkui>*{pointer-events:auto}
.tkmenu{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(360px,88vw);display:flex;flex-direction:column;gap:9px;background:rgba(15,10,30,.5);backdrop-filter:blur(8px);padding:20px;border-radius:24px;border:1px solid rgba(255,255,255,.15)}
.tklogo{font:900 clamp(34px,10vw,52px)/.95 Impact,'Arial Black',sans-serif;text-align:center;letter-spacing:1px;background:linear-gradient(180deg,#fde047,#fb7185 60%,#be185d);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 rgba(0,0,0,.6))}
.tklogo small{display:block;font:800 11px Rubik,sans-serif;letter-spacing:3px;color:#fbcfe8;-webkit-text-fill-color:#fbcfe8;text-transform:uppercase;margin-top:6px}
.tkcoin{text-align:center;color:#fde047;font-weight:800;font-size:13px}
.tkbig{background:linear-gradient(180deg,#f472b6,#db2777)!important;border-radius:16px;padding:13px;font:900 17px Rubik,sans-serif!important;box-shadow:0 5px 0 #831843;text-align:center}
.tkbig:active{transform:translateY(3px);box-shadow:0 2px 0 #831843}.tkbig.dim{background:rgba(255,255,255,.12)!important;box-shadow:none}
.tkshop{top:50%;max-height:92vh;overflow-y:auto;width:min(440px,94vw)}.tkst{display:flex;align-items:center;gap:10px}.tkst b{flex:1;font:900 22px Impact,sans-serif}
.tkshop h4{margin:6px 0 0;font-size:13px;letter-spacing:1px;color:#f9a8d4;text-transform:uppercase}
.tkskins{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tkskin{background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px}
.tkskin.on{border-color:#fde047}.tkskin i{width:34px;height:52px;border-radius:9px}.tkskin img{height:84px;width:100%;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45))}.tkskin span{font-size:11px;color:#fde047;font-weight:800}
.tkb{background:rgba(255,255,255,.15)!important;border-radius:10px;padding:7px 10px;font-weight:800;font-size:12px}.tkb.buy{background:#facc15!important;color:#111!important}.tkb:disabled{opacity:.35}
.tkrow{display:flex;align-items:center;gap:10px;background:rgba(0,0,0,.3);border-radius:12px;padding:8px 10px}.tkrow div{flex:1}.tkrow b{display:block;font-size:14px}.tkrow small{font-size:11px;opacity:.7}
.tkover{position:absolute;inset:0;background:rgba(10,5,20,.75);backdrop-filter:blur(4px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:20px}
.tkover h2{margin:0;font:900 34px Impact,'Arial Black',sans-serif;color:#fde047;letter-spacing:1px}.tkover p{margin:0}
.tkgain{font:900 28px Impact,sans-serif;color:#4ade80}.tkgain small{display:block;font:600 11px Rubik,sans-serif;color:#d1d5db}
.tkrow2{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.tkrow2 .tkbig{padding:11px 16px}
`;
