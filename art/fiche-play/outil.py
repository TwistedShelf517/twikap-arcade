import asyncio, sys, json, datetime
from playwright.async_api import async_playwright
from PIL import Image
U='http://127.0.0.1:5399/'; J=datetime.date.today().isoformat(); B='/home/claude/fiche/brut/'
INIT="try{localStorage.setItem('arc_nodeco','1');localStorage.setItem('arc_onb','done');localStorage.setItem('twk_lang','%s');localStorage.setItem('arc_daily',JSON.stringify({d:'%s',s:4,sm:9,b:2900}));localStorage.setItem('arc_news','n6');localStorage.setItem('arc_lvl','99');const S=%s;for(const k in S)localStorage.setItem(k,S[k])}catch(e){}"
ARGS=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
CLIC="l=>{const e=[...document.querySelectorAll('button,a,[role=button],nav *,.tabs *')].filter(x=>x.offsetParent&&x.textContent.trim().replace(/^\\d+/,'')===l).pop();if(!e)return 'absent '+l;(e.closest('button,a,[role=button]')||e).click();return 'ok'}"
async def nav(p): return await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=ARGS)
async def page(b,w=384,h=720,dpr=1,lang='fr',store={},url=U,attente=4200,routes=None):
    c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,is_mobile=True,has_touch=True,locale='fr-FR' if lang=='fr' else 'en-US',timezone_id='Europe/Paris')
    await c.add_init_script(INIT%(lang,J,json.dumps(store))); g=await c.new_page(); g.on('pageerror',lambda e: print('PE',str(e)[:200]))
    if routes: await routes(g)
    await g.goto(url,wait_until='load'); await g.wait_for_timeout(attente)
    await g.evaluate("()=>{const e=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&/^(Refuser|Decline|Refuse|Reject|No thanks)$/.test(x.textContent.trim())).pop();e&&e.click()}")
    return g
def planche(noms,cols,out,w=384,h=720,ech=1):
    W,H=int(w*ech),int(h*ech); S=Image.new('RGB',((W+8)*cols,(H+8)*(-(-len(noms)//cols))),(70,70,70))
    for i,n in enumerate(noms): S.paste(Image.open(B+n+'.png').convert('RGB').resize((W,H)),((i%cols)*(W+8),(i//cols)*(H+8)))
    S.save(out)

async def traduit(g): # les jeux 3D chargés seuls ne prennent pas les traductions : on les charge avant
    async def r(x):
        q=await x.fetch(); await x.fulfill(response=q,body=(await q.text()).replace("const m = jeu","await (await import('/src/i18n.js')).initI18n(); const m = jeu"))
    await g.route('**/banc.html*',r)
