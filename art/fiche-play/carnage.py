# carnage.py <langue> <dpr> <préfixe> <carte:secondes,…> : la vraie course (caméra, HUD, effets), avancée image par image
import asyncio, sys; sys.path.insert(0,'/home/claude/fiche'); from outil import *
async def main(lang,dpr,pre,plans):
    async with async_playwright() as p:
        b=await nav(p); c=await b.new_context(viewport={'width':844,'height':390},device_scale_factor=float(dpr),is_mobile=True,has_touch=True); N=[]
        await c.add_init_script("window.__q=[];window.requestAnimationFrame=f=>{window.__q.push(f);return window.__q.length};window.__T=1000;window.__tic=()=>{const L=window.__q;window.__q=[];window.__T+=16.7;for(const f of L)f(window.__T)};try{localStorage.setItem('arc_nodeco','1');localStorage.setItem('twk_lang','%s')}catch(e){}"%lang)
        g=await c.new_page(); g.on('pageerror',lambda e: print('PE',str(e)[:200])); await traduit(g); await g.goto('http://127.0.0.1:5400/banc.html?jeu=carnage')
        for _ in range(300):
            await g.evaluate('()=>{__tic();0}'); await g.wait_for_timeout(50)
            if await g.evaluate('()=>!!(window.__c3d&&window.__c3d.go)'): break
        await g.evaluate('()=>{window.__c3dAuto=true;0}'); last=None; t0=0
        for k,a in enumerate(plans.split(',')):
            m,s=a.split(':')
            if m!=last:
                await g.evaluate('m=>{window.__pret=0;__c3d.go(m).then(()=>window.__pret=1);0}',int(m))
                for _ in range(600):
                    await g.wait_for_timeout(50)
                    if await g.evaluate('()=>window.__pret'): break
                t0=0
            last=m; await g.evaluate('s=>{const R=__c3d.race();for(let k=0;k<60*s;k++)R.step(1/60);0}',float(s)-t0); t0=float(s)
            for _ in range(6): await g.evaluate('()=>{__tic();0}')
            n=f'{pre}{m}-{s}'; await g.screenshot(path=B+n+'.png',timeout=90000); N.append(n)
        await b.close(); planche(N,3,'/tmp/carn.png',w=844,h=390,ech=.62)
asyncio.run(main(*sys.argv[1:]))
