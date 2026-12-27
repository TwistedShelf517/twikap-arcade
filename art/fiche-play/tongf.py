import asyncio, sys, json; sys.path.insert(0,'/home/claude/fiche'); from outil import *
async def main(niv='',dpr='1',lang='fr'):
    async with async_playwright() as p:
        b=await nav(p); c=await b.new_context(viewport={'width':393,'height':610},device_scale_factor=float(dpr),is_mobile=True,has_touch=True)
        await c.add_init_script("try{localStorage.setItem('arc_nodeco','1');localStorage.setItem('twk_lang','%s')}catch(e){}"%lang)
        g=await c.new_page(); g.on('pageerror',lambda e: print('PE',str(e)[:200])); await traduit(g); await g.goto('http://127.0.0.1:5400/banc.html?jeu=tong'); await g.wait_for_function('window.__tk',timeout=60000); await g.wait_for_timeout(2500); N=[]
        await g.evaluate("()=>[...document.querySelectorAll('button')].find(b=>/Jouer|Play/.test(b.textContent)).click()"); await g.wait_for_timeout(2000)
        print(await g.evaluate("()=>JSON.stringify({g:__tk.L.girders.map(q=>Array.isArray(q)?q.slice(0,5):Object.fromEntries(Object.entries(q).filter(([k,v])=>typeof v==='number'))).slice(0,9),boss:__tk.L.boss,goal:__tk.L.goal,lad:__tk.L.ladders.slice(0,8).map(q=>Object.fromEntries(Object.entries(q).filter(([k,v])=>typeof v==='number')))})"))
        await g.wait_for_timeout(14000)
        for i,(x,y) in enumerate(((10,21.6),(11,21.6),(9,21.6))):
            await g.evaluate("([x,y])=>{const H=__tk.H;H.x=x;H.y=y;H.vy=0;H.mode='jump';H.inv=.4;return 1}",[x,y]); await g.wait_for_timeout(5200)
            await g.evaluate("([x,y])=>{const H=__tk.H;H.x=x;H.y=y;H.vy=0;H.mode='jump';H.inv=0;return 1}",[x,y+(1.1 if i==1 else 0)]); await g.wait_for_timeout(260 if i==1 else 900); await g.screenshot(path=B+f'tf{i}-{lang}.png',timeout=60000); N.append(f'tf{i}-{lang}')
        await b.close(); planche(N,3,f'/tmp/tf-{lang}.png',w=393,h=610)
asyncio.run(main(*sys.argv[1:]))
