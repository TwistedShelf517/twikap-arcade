# photo.py <modèle> <sortie.jpg> [vues en JSON] [échelle] [colonnes] : photos dans three.js (page essai/, port 5475)
# photo.py planche <sortie.jpg> : les cinq modèles de face, de trois quarts et de dos, sur fond prune puis rose
# vue : {az, el, f: fond, cadre: [x, y, z, rayon], tourne: {nœud: [rx, ry, rz] en degrés}, vue: fini|normales|envers|ombre|fil}
import sys, json, base64, io, time
from playwright.sync_api import sync_playwright
from PIL import Image
def prises(L, H=900):
    # L : [(modèle, réglages)…] ; rend les images et les infos
    out, infos = [], {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        pg = b.new_page(viewport={'width': 1000, 'height': 1000}); pg.set_default_timeout(120000); pg.on('console', lambda m: m.type in ('error',) and print('CONSOLE', m.text[:300])); pg.on('pageerror', lambda x: print('ERREUR', str(x)[:400])); pg.goto('http://127.0.0.1:5475/'); pg.wait_for_function("document.title=='pret'"); v = str(time.time())
        for m, o in L:
            if m not in infos: infos[m] = pg.evaluate('([m,v])=>charge(m,v)', [m, v])
            else: pg.evaluate('([m,v])=>charge(m,v)', [m, v])
            u = pg.evaluate('o=>photo(o)', dict(dict(h=H, w=H), **o)); out.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
        b.close()
    return out, infos
def assemble(I, col, chemin, ech=1., q=88):
    w, h = I[0].size; w, h = int(w*ech), int(h*ech); n = -(-len(I)//col); o = Image.new('RGB', (w*col, h*n))
    for i, im in enumerate(I): o.paste(im.resize((w, h), Image.LANCZOS) if ech != 1 else im, (i % col*w, i//col*h))
    o.save(chemin, quality=q); print(chemin, o.size)
def planche(chemin, ech=.4):
    V = [dict(az=0, el=8), dict(az=35, el=14), dict(az=180, el=8)]; Q = dict(cochon=-28)
    I, inf = prises([(m, dict(v, f=f, az=Q.get(m, v['az']) if v['az'] == 35 else v['az'])) for m in ('voiture', 'tong', 'ile', 'heros', 'cochon') for f in ('#2b0636', '#ff2eaa') for v in V]); assemble(I, 6, chemin, ech, 90)
if __name__ == '__main__':
    if sys.argv[1] == 'planche': planche(sys.argv[2]); sys.exit()
    m, s = sys.argv[1], sys.argv[2]; V = json.loads(sys.argv[3]) if len(sys.argv) > 3 else [dict(az=0), dict(az=38, el=12), dict(az=180)]; ech = float(sys.argv[4]) if len(sys.argv) > 4 else 1.; col = int(sys.argv[5]) if len(sys.argv) > 5 else 3; t = time.time()
    I, inf = prises([(o.pop('m', m), o) for o in V]); assemble(I, min(col, len(I)), s, ech)
    for k, v in inf.items(): print(k, 'min', v['min'], 'max', v['max'], 'maillages', v['maillages']); print('   ', ' | '.join('%s %s %d' % (n, p, t_) for n, p, t_ in v['noeuds']))
    print(round(time.time()-t, 1), 's')
