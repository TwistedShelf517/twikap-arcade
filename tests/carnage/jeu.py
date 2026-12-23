# jeu.py <préfixe> <map:secondes,…> : le vrai jeu (caméra, HUD, effets), boucle avancée à la main
import asyncio, sys, os; from playwright.async_api import async_playwright; import car
from PIL import Image
async def main():
    pre=sys.argv[1]; I=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=car.ARGS); pg=await b.new_page(viewport={'width':844,'height':390}, device_scale_factor=1.5); pg.on('pageerror', lambda e: print('ERR',str(e)[:300]))
        await pg.add_init_script('window.__q=[];window.requestAnimationFrame=f=>{window.__q.push(f);return window.__q.length};window.__T=1000;window.__tic=()=>{const L=window.__q;window.__q=[];window.__T+=16.7;for(const f of L)f(window.__T)}')
        await pg.goto(f'http://localhost:{os.environ.get("PORT","5400")}/banc.html?jeu=carnage'); 
        for _ in range(200):
            await pg.evaluate('()=>{__tic();0}'); await pg.wait_for_timeout(50)
            if await pg.evaluate('()=>!!(window.__c3d&&window.__c3d.go)'): break
        await pg.evaluate('()=>{window.__c3dAuto=true;0}'); last=None
        for k,a in enumerate(sys.argv[2].split(',')):
            m,s=a.split(':'); 
            if m!=last: await pg.evaluate('m=>{window.__pret=0;__c3d.go(m).then(()=>window.__pret=1);0}',int(m))
            if m!=last:
                for _ in range(400):
                    await pg.wait_for_timeout(50)
                    if await pg.evaluate('()=>window.__pret'): break
                t0=0
            last=m
            await pg.evaluate('s=>{const R=__c3d.race();for(let k=0;k<60*s;k++)R.step(1/60);0}',float(s)-t0); t0=float(s)
            for _ in range(5): await pg.evaluate('()=>{__tic();0}')
            await pg.screenshot(path=f'{pre}{k}.png'); I.append(f'{pre}{k}.png')
        await b.close()
    w,h=760,351; o=Image.new('RGB',(w*2,h*(-(-len(I)//2))))
    for k,i in enumerate(I): o.paste(Image.open(i).convert('RGB').resize((w,h)),((k%2)*w,(k//2)*h))
    o.save('t.jpg',quality=88)
asyncio.run(main())
