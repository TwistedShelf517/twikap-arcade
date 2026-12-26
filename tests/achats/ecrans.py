# Écrans d'achat de l'appli Android du Play Store, avec et sans le module de paiement (retiré en 3.1). À relancer le jour où les paiements reviennent.
# npx vite -c scripts/ui-preview/vite.config.js --port 5490, puis : python3 tests/achats/ecrans.py [dossier pour les photos]
import asyncio, json, re, sys
from playwright.async_api import async_playwright
URL='http://localhost:5490/'
FAUX='''(()=>{const PAIE=%s;window.CapacitorCustomPlatform={name:'android'};window.__appels=[];
 const H=['App','Browser','CapacitorUpdater','PushNotifications','Share','TwikapNative','FirebaseAuthentication','AdMob','UnityAds'].concat(PAIE?['NativePurchases']:[]);
 const R={
  'App.getInfo':()=>PAIE?{version:'3.0',build:'25'}:{version:'3.1',build:'26'},'TwikapNative.installer':()=>({pkg:'com.android.vending'}),'CapacitorUpdater.list':()=>({bundles:[]}),
  'NativePurchases.isBillingSupported':()=>({isBillingSupported:true}),'NativePurchases.getPurchases':()=>({purchases:[]}),
  'NativePurchases.getProducts':o=>({products:(o.productType==='subs'?['hebdo','mensuel']:o.productIdentifiers).map((id,i)=>({identifier:id,price:i+1,priceString:(i+1)+',00 €'}))}),
  'NativePurchases.purchaseProduct':()=>({purchaseToken:'jeton',purchaseState:'1'})};
 window.Capacitor={PluginHeaders:H.map(name=>({name,methods:{find:()=>({rtype:'promise'})}})),nativeCallback:()=>Promise.resolve('1'),
  nativePromise:(p,m,o)=>{window.__appels.push([p+'.'+m,o]);const f=R[p+'.'+m];return Promise.resolve(f?f(o):{})}};
 for(const [k,v] of Object.entries(%s))localStorage.setItem(k,v)})()'''
ko=[]; D=sys.argv[1] if len(sys.argv)>1 else ''
async def photo(pg,nom):
    if D: await pg.screenshot(path=f'{D}/{nom}.png')
def dit(ok,quoi): print(('ok    ' if ok else 'RATÉ  ')+quoi); ko.append(quoi) if not ok else None
async def ouvre(b,paie,ls={},taille=(384,832)):
    c=await b.new_context(viewport={'width':taille[0],'height':taille[1]},locale='fr-FR',has_touch=True)
    await c.route(re.compile(r'https?://(?!localhost)'),lambda r:r.abort())
    async def faux(r):  # l'aperçu n'a pas de réponse pour la saison du mois : on l'ajoute
        q=await r.fetch(); t=(await q.text()).replace("if (op === 'week')","if (op === 'saison') return { ok: true, m: new Date().toISOString().slice(0, 7), ms: 120, mr: 1, dn: 20, cap: 100 };\n  if (op === 'week')"); await r.fulfill(response=q,body=t)
    await c.route(re.compile(r'online-mock\.js'),faux)
    await c.add_init_script(FAUX%(json.dumps(paie),json.dumps({'twk_lang':'fr','arc_lang':'fr',**ls})))
    pg=await c.new_page(); err=[]; pg.on('pageerror',lambda e:None if 'ApkUpdater' in str(e) else err.append(str(e))); await pg.goto(URL); await pg.wait_for_timeout(3500)
    await pg.evaluate("()=>{for(const s of document.querySelectorAll('#splash,.news,#notif'))s.remove()}"); pg.err=err; return pg
txt=lambda pg,s: pg.evaluate("s=>[...document.querySelectorAll(s)].map(e=>e.textContent).join('\\n')",s)
async def ecrans(pg,nom):
    o={}
    await pg.evaluate("()=>window.__bubOpen()"); await pg.wait_for_timeout(1200); o['bulle']=await txt(pg,'.bubov .bubb')
    await pg.evaluate("()=>{const h=[...document.querySelectorAll('.bubov h4')].find(x=>/Acheter/.test(x.textContent));h&&h.scrollIntoView()}"); await pg.wait_for_timeout(200); await photo(pg,nom+'_bulle'); await pg.evaluate("()=>window.__bubClose()")
    await pg.evaluate("()=>window.__open('settings')"); await pg.wait_for_timeout(500); o['reglages']=await txt(pg,'.setp'); await photo(pg,nom+'_reglages')
    await pg.evaluate("()=>window.__open('social')"); await pg.wait_for_timeout(700)
    for s in ('[data-act="tab"][data-v="rank"]','[data-act="rg"][data-v="dons"]'): await pg.evaluate("s=>{const b=document.querySelector(s);if(!b)throw Error('absent : '+s);b.click()}",s); await pg.wait_for_timeout(900)
    o['dons']=await txt(pg,'.donp'); await pg.evaluate("()=>document.querySelector('.donp').scrollIntoView()"); await photo(pg,nom+'_dons')
    await pg.evaluate("()=>window.__tmOpen()"); await pg.wait_for_timeout(2500); await pg.evaluate("()=>{const b=[...document.querySelectorAll('[data-tab],[data-a]')].find(x=>x.dataset.tab==='shop'||x.dataset.a==='toshop'||x.dataset.a==='shop');if(!b)throw Error('boutique TwikapMaster introuvable');b.click()}"); await pg.wait_for_timeout(900); o['tm']=await txt(pg,'.t2pane'); await photo(pg,nom+'_tm')
    return o
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        print('— Appli 3.1, sans module de paiement'); pg=await ouvre(b,False); o=await ecrans(pg,'sans')
        dit('Bientôt disponible' in o['bulle'],"TWIKAP+ : « Bientôt disponible » à la place des packs")
        dit('Mets à jour' not in o['bulle'],"TWIKAP+ : ne demande plus de mettre l'appli à jour")
        dit('Sans pub' not in o['bulle'],"TWIKAP+ : pas d'abonnement proposé")
        dit('ouverture' not in o['reglages'],"Réglages : l'achat « Écran d'ouverture » est caché")
        dit('Bientôt disponible' in o['dons'] and 'Play Store' not in o['dons'],"Dons : « Bientôt disponible », sans parler d'achat sur le Play Store")
        dit('Encore' not in o['dons'],"Dons : ne pousse plus à dépasser quelqu'un quand on ne peut pas donner")
        dit('Coffres' in o['tm'] and 'Acheter des Éclats' not in o['tm'],"TwikapMaster : plus de bouton « Acheter des Éclats »")
        dit(not any('€' in t for t in o.values()),"Aucun prix en euros sur ces écrans")
        dit(not any('NativePurchases' in a[0] for a in await pg.evaluate('()=>window.__appels')),"Aucun appel au paiement Google")
        dit(not pg.err,"Aucune erreur dans la page "+str(pg.err[:2] or ''))
        print("— Appli 3.1, joueur qui a encore un changement d'écran offert"); pg=await ouvre(b,False,{'mock_sc':'1'}); await pg.evaluate("()=>window.__open('settings')"); await pg.wait_for_timeout(500); r=await txt(pg,'.setp')
        dit('ouverture' in r and '€' not in r,"Réglages : il peut toujours s'en servir, sans prix")
        print('— Appli 3.0, avec module de paiement'); pg=await ouvre(b,True); o=await ecrans(pg,'avec')
        dit('1,00 €' in o['bulle'] and 'Sans pub' in o['bulle'],"TWIKAP+ : packs et abonnement affichés avec leurs prix")
        dit('ouverture' in o['reglages'],"Réglages : « Écran d'ouverture » toujours là")
        dit('€' in o['dons'] and 'Play Store' in o['dons'],"Dons : les prix sont affichés")
        dit('Encore' in o['dons'],"Dons : le défi de dépasser quelqu'un est toujours là")
        dit('Acheter des Éclats' in o['tm'],"TwikapMaster : bouton « Acheter des Éclats » toujours là")
        await pg.evaluate("()=>{document.querySelector('.t2wbtn[data-a=eclats]').click()}"); await pg.wait_for_timeout(1200); await pg.evaluate("()=>document.querySelector('.bubov [data-b=iap]').click()"); await pg.wait_for_timeout(1500)
        A=[a for a in await pg.evaluate('()=>window.__appels') if a[0]=='NativePurchases.purchaseProduct']; dit(len(A)==1 and A[0][1].get('productType')=='inapp' and A[0][1].get('isConsumable') is True,"Un achat part bien vers Google "+json.dumps(A[:1]))
        dit(not pg.err,"Aucune erreur dans la page "+str(pg.err[:2] or ''))
        await b.close()
    print(f'\n{len(ko)} raté(s)' if ko else '\nTout passe'); sys.exit(1 if ko else 0)
asyncio.run(main())
