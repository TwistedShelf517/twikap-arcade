# Vidéo de TwikapMaster : python3 tm.py <dossier> [pas] ; à la racine du dépôt : python3 -m http.server 5473
import sys,os,base64; from playwright.sync_api import sync_playwright
d=sys.argv[1]; pas=int(sys.argv[2]) if len(sys.argv)>2 else 1; os.makedirs(d,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.goto('http://localhost:5473/site-src/video/tm.html'); pg.wait_for_function('window.__pret',timeout=30000)
    for n in range(0,pg.evaluate('__N'),pas):
        j=pg.evaluate("n=>{__img(n);return document.getElementById('c').toDataURL('image/jpeg',.96)}",n); open(f'{d}/{n:04d}.jpg','wb').write(base64.b64decode(j.split(',')[1]))
    b.close()
