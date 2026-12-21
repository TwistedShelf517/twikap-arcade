# images finales des villages 2 à 40 : ombre douce au sol, 384 px, noms NN-i-k[x].webp
from PIL import Image, ImageDraw, ImageFilter
import os, re, sys
from concurrent.futures import ProcessPoolExecutor
S = os.environ.get('TWK_BL', './'); D = sys.argv[1]; Q = int(sys.argv[2])  # S : dossier qui contient v/ (images 512 px) et src/ (scripts); R = 512; U = R/2.8; os.makedirs(D, exist_ok=True)
def ombre(s, f=105):
    sh = Image.new('L', (R, R), 0); d = ImageDraw.Draw(sh); cx, cy = R*.5+U*.09, R*.7857+U*.02; rx, ry = U*.98*s, U*.45*s; d.ellipse((cx-rx, cy-ry, cx+rx, cy+ry), fill=f); o = Image.new('RGBA', (R, R), (52, 34, 24, 0)); o.putalpha(sh.filter(ImageFilter.GaussianBlur(8))); return o
OM = OB = {'1': ombre(.86), '2': ombre(.95), '3': ombre(1.)}
OL = {k: ombre(.80, 38) for k in '123'}  # nuages : ombre très légère
def un(a):
    n, k, x, p = a; global OM
    if n.startswith('v39') and OM is not OL: OM = OL
    if not n.startswith('v39') and OM is OL: OM = OB
    if os.path.exists(p): return os.path.getsize(p)
    im = Image.open(f'{S}v/{n}{k}{x}.png').convert('RGBA'); o = OM[k].copy(); o.alpha_composite(im); o.resize((384, 384), Image.LANCZOS).save(p, quality=Q, method=4); return os.path.getsize(p)
if __name__ == '__main__':
    L = []
    for v in range(2, 41):
        s = open(f'{S}src/twk_v{v:02d}.py', encoding='utf-8').read(); e = {}; exec(re.search(r'^VIL = .*$', s, re.M).group(0), e); assert len(e['VIL'][v]) == 5, v
        for i, n in enumerate(e['VIL'][v]): L += [(n, k, x, f'{D}/{v-1:02d}-{i}-{k}{x}.webp') for k in '123' for x in ('', 'x')]
    with ProcessPoolExecutor(2) as ex: T = list(ex.map(un, L, chunksize=20))
    print(len(T), 'images', round(sum(T)/1e6, 1), 'Mo, moyenne', round(sum(T)/len(T)/1024, 1), 'Ko, max', round(max(T)/1024, 1), 'Ko')
