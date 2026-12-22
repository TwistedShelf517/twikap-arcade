# pack.py : fabrique un atlas webp + ses positions à partir des rendus (contour net ajouté à la taille finale)
import os, sys, json, math
import numpy as np
from PIL import Image
from scipy import ndimage
R = '/home/claude/work/lots/'
def lit(key, lots):
    for l in lots:
        p = R+l+'/'+key+'.png'
        if os.path.exists(p): return Image.open(p).convert('RGBA')
    raise FileNotFoundError(key)
def premul(im): a = np.asarray(im).astype(np.float32)/255; a = a.copy(); a[..., :3] *= a[..., 3:]; return a
def unmul(a): b = a.copy(); al = np.maximum(b[..., 3:], 1e-4); b[..., :3] = np.clip(b[..., :3]/al, 0, 1); return Image.fromarray((np.clip(b, 0, 1)*255+.5).astype(np.uint8), 'RGBA')
def redim(a, w, h):
    ch = [np.asarray(Image.fromarray(a[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)]; o = np.stack(ch, -1); o[..., 3] = np.clip(o[..., 3], 0, 1); o[..., :3] = np.clip(o[..., :3], 0, o[..., 3:]); return o
def sprite(key, lots, cadre, ppu, trait=0., coul=(43, 20, 32), rect=None, nettete=.35, ancre=(0, 0), sat=1., clair=1.):
    """cadre = (cx, cy, t) du rendu ; ppu = pixels finaux par unité Blender ; trait = contour ajouté (pixels finaux) ; rect = (x0, y0, x1, y1) en unités pour une découpe exacte (tuiles)
    renvoie (image, ancre x, ancre y) ; ancre = position du point « ancre » (unités, y vers le haut) dans l'image"""
    im = lit(key, lots); n = im.width; cx, cy, t = cadre; s = n/t; k = ppu/s; a = premul(im)
    X = lambda u: (u-cx)*s+n/2; Y = lambda v: n/2-(v-cy)*s
    if rect:
        x0, y0, x1, y1 = rect; w, h = round((x1-x0)*ppu), round((y1-y0)*ppu); L = [np.asarray(Image.fromarray(a[..., i]).resize((w, h), Image.LANCZOS, box=(max(0, X(x0)), max(0, Y(y1)), min(n, X(x1)), min(n, Y(y0))))) for i in range(4)]; o = np.stack(L, -1); o[..., 3] = np.clip(o[..., 3], 0, 1); o[..., :3] = np.clip(o[..., :3], 0, o[..., 3:]); ax, ay = (ancre[0]-x0)*ppu, (y1-ancre[1])*ppu
    else:
        if trait:
            m = int(trait/k)+3; a = np.pad(a, ((m, m), (m, m), (0, 0))); d = ndimage.distance_transform_edt(a[..., 3] < .5); r = trait/k; al = np.clip(r-d+.5, 0, 1)[..., None]; c = np.array(coul, np.float32)/255; a = a+np.concatenate([al*c, al], -1)*(1-a[..., 3:])
        else: m = 0
        W = int(math.ceil(a.shape[1]*k)); s2 = W/a.shape[1]; o = redim(a, W, W); ax, ay = (X(ancre[0])+m)*s2, (Y(ancre[1])+m)*s2
    if nettete: g = np.stack([ndimage.gaussian_filter(o[..., i], .8) for i in range(4)], -1); q = np.clip(o+(o-g)*nettete, 0, 1); q[..., 3] = o[..., 3]; q[..., :3] = np.minimum(q[..., :3], q[..., 3:]); o = q
    if sat != 1 or clair != 1: l = (o[..., :3]*np.array([.3, .59, .11])).sum(-1, keepdims=True); o[..., :3] = np.clip((l+(o[..., :3]-l)*sat)*clair, 0, o[..., 3:])
    im = unmul(o)
    if rect: im.info['bord'] = 1
    if not rect:
        b = Image.fromarray(((np.asarray(im)[..., 3] > 6)*255).astype(np.uint8)).getbbox(); im = im.crop(b); ax -= b[0]; ay -= b[1]
    return im, ax, ay
def atlas(S, nom, dossier, q=86, larg=1024, marge=4, e=3.):
    """S = {nom: (image, ax, ay, pixels par point de jeu)} → webp + positions"""
    L = sorted(S.items(), key=lambda kv: (-kv[1][0].height, -kv[1][0].width)); ligne = [(0, 0, larg)]; P = {}; H = 0
    for n, (im, ax, ay, ee) in L:   # placement au plus bas (ligne d'horizon)
        w, h = im.width+marge, im.height+marge; best = None
        for i, (x, y, lw) in enumerate(ligne):
            if x+w > larg: continue
            yy, r, j = 0, w, i
            while r > 0 and j < len(ligne): yy = max(yy, ligne[j][1]); r -= ligne[j][2]; j += 1
            if r > 0: continue
            if best is None or (yy+h, x) < best[:2]: best = (yy+h, x, yy)
        _, x, y = best; P[n] = (x, y); H = max(H, y+h); neuf = []
        for a, b, lw in ligne:
            if a+lw <= x or a >= x+w: neuf.append((a, b, lw)); continue
            if a < x: neuf.append((a, b, x-a))
            if a+lw > x+w: neuf.append((x+w, b, a+lw-x-w))
        neuf.append((x, y+h, w)); neuf.sort(); ligne = []
        for s in neuf:
            if ligne and ligne[-1][1] == s[1] and ligne[-1][0]+ligne[-1][2] == s[0]: ligne[-1] = (ligne[-1][0], s[1], ligne[-1][2]+s[2])
            else: ligne.append(s)
    A = Image.new('RGBA', (larg, H), (43, 20, 32, 0)); I = {}   # couleur du contour sous le transparent : pas de liseré à la compression
    f = lambda v: round(v, 1) if abs(v-round(v)) > .04 else int(round(v))
    for n, (im, ax, ay, ee) in S.items():
        x, y = P[n] = (P[n][0]+marge//2, P[n][1]+marge//2)
        if im.info.get('bord'): m = marge//2; A.paste(Image.fromarray(np.pad(np.asarray(im), ((m, m), (m, m), (0, 0)), 'edge'), 'RGBA'), (x-m, y-m))   # tuiles : bord prolongé, pas de trait entre les cases
        else: A.paste(im, (x, y), Image.fromarray(((np.asarray(im)[..., 3] > 0)*255).astype(np.uint8)))
        v = [x, y, im.width, im.height, f(ax), f(ay)]; I[n] = v+([ee] if ee != e else [])
    os.makedirs(dossier+'/public/g', exist_ok=True); p = dossier+'/public/g/'+nom+'.webp'; A.save(p, 'WEBP', quality=q, method=6, alpha_quality=92, exact=True); A.save('/tmp/atlas_%s.png' % nom)
    t = '{ "e": %g, "l": %d, "i": {\n' % (e, larg)+',\n'.join('"%s": %s' % (n, json.dumps(v, separators=(',', ':'))) for n, v in I.items())+'\n} }\n'; os.makedirs(dossier+'/src/games/img', exist_ok=True); open(dossier+'/src/games/img/'+nom+'.json', 'w').write(t)
    print(nom, A.size, len(S), 'images', os.path.getsize(p)//1024, 'Ko'); return A
