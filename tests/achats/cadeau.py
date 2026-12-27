# Essai à l'écran du cadeau de préinscription : appli Android du Play Store simulée, Google rend un achat offert au démarrage.
# Avant : npx vite -c scripts/ui-preview/vite.config.js --port 5490    Puis : python3 tests/achats/cadeau.py [dossier des captures]
import asyncio, json, re, sys
from playwright.async_api import async_playwright
URL, VUES = 'http://localhost:5490/', sys.argv[1] if len(sys.argv) > 1 else ''
FAUX = '''(()=>{const {packs,etat,lang}=%s;window.CapacitorCustomPlatform={name:'android'};window.__appels=[];localStorage.setItem('twk_lang',lang);
 const H=['App','Browser','CapacitorUpdater','PushNotifications','Share','TwikapNative','FirebaseAuthentication','AdMob','UnityAds','NativePurchases'];
 const R={'App.getInfo':()=>({version:'3.2',build:'27'}),'TwikapNative.installer':()=>({pkg:'com.android.vending'}),'CapacitorUpdater.list':()=>({bundles:[]}),'NativePurchases.isBillingSupported':()=>({isBillingSupported:true}),
  'NativePurchases.getPurchases':o=>({purchases:o.productType==='inapp'&&etat?[{productIdentifier:'cadeau_preinscription',purchaseToken:'jeton-du-cadeau',purchaseState:etat}]:[]}),
  'NativePurchases.getProducts':o=>{if(!packs)throw Error('Product not found');return {products:(o.productType==='subs'?['mensuel']:o.productIdentifiers).map((id,i)=>({identifier:id,price:i+1,priceString:(i+1)+',00 €'}))}}};
 window.Capacitor={PluginHeaders:H.map(name=>({name,methods:{find:()=>({rtype:'promise'})}})),nativeCallback:()=>Promise.resolve('1'),
  nativePromise:async(p,m,o)=>{window.__appels.push([p+'.'+m,o]);const f=R[p+'.'+m];return f?f(o):{}}}})()'''
ko = []
def dit(ok, quoi): print(('ok    ' if ok else 'RATÉ  ') + quoi); ok or ko.append(quoi)
async def ouvre(b, nom, packs=True, etat='1', lang='fr'):
    c = await b.new_context(viewport={'width': 384, 'height': 832}, device_scale_factor=2, has_touch=True)
    await c.route(re.compile(r'https?://(?!localhost)'), lambda r: r.abort())
    async def serveur(r):  # réponse du serveur, comme dans tests/serveur/preinscription.mjs
        q = await r.fetch(); t = (await q.text()).replace("if (op === 'wheel')", "if (op === 'iap') { (window.__iap ||= []).push(b); return { ok: true, got: 2000, consumed: true, w: { ...W, e: W.e + 2000 } }; }\n  if (op === 'saison') return { ok: true, m: new Date().toISOString().slice(0, 7), ms: 120, mr: 1, dn: 20, cap: 100 };\n  if (op === 'wheel')", 1); await r.fulfill(response=q, body=t)
    await c.route(re.compile(r'online-mock\.js'), serveur)
    await c.add_init_script(FAUX % json.dumps({'packs': packs, 'etat': etat, 'lang': lang}))
    p = await c.new_page(); p.err = []; p.on('pageerror', lambda e: 'ApkUpdater' in str(e) or p.err.append(str(e))); await p.goto(URL)
    await p.wait_for_selector('.dly button', timeout=20000); await p.wait_for_timeout(2500); p.avant = await message(p)
    await p.evaluate("()=>document.querySelector('.dly button').click()")
    try: await p.wait_for_selector('.notif', timeout=6000 if etat == '1' else 2500)
    except Exception: pass
    await p.wait_for_timeout(2000)
    if VUES: await p.screenshot(path=f'{VUES}/{nom}.png')
    return p
envois = lambda p: p.evaluate('()=>window.__iap||[]')
message = lambda p: p.evaluate('()=>[...document.querySelectorAll(".notif")].map(e=>e.textContent).join("|").replace(/[\\u00a0\\u202f]/g," ")')
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        p = await ouvre(b, 'cadeau-fr'); e = await envois(p); m = await message(p)
        dit([(x.get('product'), x.get('token')) for x in e] == [('cadeau_preinscription', 'jeton-du-cadeau')], 'au démarrage, le cadeau part une fois au serveur ' + json.dumps(e))
        dit('préinscription' not in p.avant, 'le message attend que la récompense du jour soit fermée')
        dit('Merci pour ta préinscription' in m and '+2 000 Éclats offerts' in m, 'message affiché : ' + m)
        await p.evaluate('()=>window.__bubOpen()'); await p.wait_for_timeout(1200); t = await p.evaluate('()=>document.querySelector(".bubov").textContent'); n = await p.evaluate('()=>[...document.querySelectorAll(".bubov [data-b=iap]")].map(x=>x.dataset.p)')
        dit(n == ['eclats_500', 'eclats_1200', 'eclats_3500', 'eclats_8000'] and 'préinscription' not in t, 'boutique : les 4 packs, le cadeau n’y est pas en vente ' + json.dumps(n)); dit(not p.err, 'aucune erreur ' + str(p.err[:2] or ''))
        p = await ouvre(b, 'sans-packs', packs=False); dit(len(await envois(p)) == 1 and '2 000' in await message(p), 'aucun pack actif dans la Play Console : le cadeau arrive quand même')
        p = await ouvre(b, 'en-attente', etat='2'); dit(await envois(p) == [], 'achat pas encore validé par Google : rien n’est envoyé')
        p = await ouvre(b, 'cadeau-en', lang='en'); m = await message(p); dit('Thanks for pre-registering' in m and '+2,000 Shards' in m, 'en anglais : ' + m)
        await b.close()
    print(f'\n{len(ko)} raté(s)' if ko else '\nTout passe'); sys.exit(1 if ko else 0)
asyncio.run(main())
