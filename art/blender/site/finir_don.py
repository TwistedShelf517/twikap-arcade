# recadre, enregistre en webp, et compose des vues de contrôle dans lots/pince
import sys
from PIL import Image, ImageDraw
import numpy as np
T, O = '/home/claude/work/lots/pince/', '/home/claude/work/lots/don/'
def fond(w, h, a=(0x54, 0x18, 0x6c), b=(0x2b, 0x06, 0x36)):
    t = np.linspace(0, 1, h)[:, None, None]; return Image.fromarray(np.uint8(np.broadcast_to(np.array(a)*(1-t)+np.array(b)*t, (h, w, 3))).copy()).convert('RGBA')
def etend(i, n=10):
    # couleur des bords prolongée sous la transparence : pas de liseré après la compression webp
    v = np.asarray(i).astype(np.float32); c, a = v[..., :3].copy(), v[..., 3]; ok = a > 6
    for _ in range(n):
        S = np.zeros_like(c); K = np.zeros(ok.shape, np.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)): o = np.roll(ok, (dy, dx), (0, 1)); S += np.roll(c, (dy, dx), (0, 1))*o[..., None]; K += o
        z = ~ok & (K > 0); c[z] = S[z]/K[z][:, None]; ok |= z
    c[~ok] = c[a > 200].mean(0); return Image.fromarray(np.uint8(np.dstack([c, a]).round()), 'RGBA')
def ecrit(i, p): etend(i).save(p, quality=86, method=6, exact=True, alpha_quality=100)
q = sys.argv[1] if len(sys.argv) > 1 else 'tout'
if q in ('tout', 'trappe'):
    a, d = Image.open(T+'trappe.png').convert('RGBA'), Image.open(T+'trappe_dos.png').convert('RGBA'); assert a.size == d.size
    u = np.maximum(np.asarray(a)[..., 3], np.asarray(d)[..., 3]) > 6; ys, xs = np.where(u.any(1))[0], np.where(u.any(0))[0]; m = max(2, a.width//130); bx = (max(0, xs[0]-m), max(0, ys[0]-m), min(a.width, xs[-1]+1+m), min(a.height, ys[-1]+1+m)); L = 300; H = round(L*(bx[3]-bx[1])/(bx[2]-bx[0]))
    print('boite', bx, 'image', a.size, '->', (L, H), 'bords touchés', xs[0] == 0, ys[0] == 0, xs[-1] == a.width-1, ys[-1] == a.height-1)
    a, d = [i.convert('RGBa').resize((L, H), Image.LANCZOS, box=bx).convert('RGBA') for i in (a, d)]
    # raccord de l'anneau : au bord de la coupe, la couche avant reprend la couleur exacte du dos
    x, y = np.asarray(a).copy(), np.asarray(d); r = (x[..., 3] > 0) & (x[..., 3] < 252) & (y[..., 3] > 250); r[int(H*.27):] = False; x[r, :3] = y[r, :3]; a = Image.fromarray(x, 'RGBA'); ecrit(a, O+'trappe.webp'); ecrit(d, O+'trappe_dos.webp')
    a, d = Image.open(O+'trappe.webp').convert('RGBA'), Image.open(O+'trappe_dos.webp').convert('RGBA'); j = Image.open('/home/claude/work/lots/pince/monstre.png').convert('RGBA'); j.thumbnail((150, 150)); V = Image.new('RGBA', (L*5+60, H+130))
    f = Image.open('/home/claude/work/lots/pince/fond.png').convert('RGBA'); f = f.resize((int(f.width*V.height/f.height), V.height)); V.paste(f.crop((0, 0, V.width, V.height)), (0, 0))
    for i, (c, y) in enumerate(((('d',), 0), (('a',), 0), (('d', 'a'), 0), (('d', 'j', 'a'), 30), (('d', 'j', 'a'), 210))):
        x = 10+i*(L+10)
        for k in c: V.alpha_composite({'a': a, 'd': d, 'j': j}[k], (x, 120) if k != 'j' else (x+78, y))
    V.convert('RGB').save(T+'vue_trappe.png')
if q in ('tout', 'cochon'):
    c = Image.open(T+'cochon.png').convert('RGBA'); al = np.asarray(c)[..., 3] > 6; ys, xs = np.where(al.any(1))[0], np.where(al.any(0))[0]; print('cochon', c.size, 'occupe x', xs[0], xs[-1], 'y', ys[0], ys[-1])
    if c.size != (640, 640): c = c.convert('RGBa').resize((640, 640), Image.LANCZOS).convert('RGBA')
    ecrit(c, O+'cochon.webp'); c = Image.open(O+'cochon.webp').convert('RGBA'); V = fond(700, 700); V.alpha_composite(c, (30, 30)); V.convert('RGB').save(T+'vue_cochon.png')
