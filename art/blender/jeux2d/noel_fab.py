# noel_fab.py [jeux…] : planches de Noël = dessins d'origine découpés dans l'atlas du jeu + dessins refaits sous Blender (lot « noel »).
# Mêmes noms, mêmes tailles et mêmes ancres que l'original : le jeu ne voit pas la différence. Sortie : public/g/noel/<jeu>.webp et src/games/img/noel/<jeu>.json
import sys, os, json; sys.path.insert(0, '/home/claude/work/j2/m')
from pack import *
APP = os.environ.get('APP', '/home/claude/twikap-arcade/app'); TMP = '/home/claude/work/j2/sortie'; L = ['noel']; ENC = np.array((43, 20, 32), np.float32)/255
def origine(jeu):
    P = json.load(open(f'{APP}/src/games/img/{jeu}.json')); A = Image.open(f'{APP}/public/g/{jeu}.webp').convert('RGBA'); S = {}
    for n, v in P['i'].items(): S[n] = (A.crop((v[0], v[1], v[0]+v[2], v[1]+v[3])), v[4], v[5], v[6] if len(v) > 6 else P['e'])
    return S, P
def fini(S, jeu, q, larg, e):
    atlas(S, jeu, TMP, q=q, larg=larg, e=e); os.makedirs(APP+'/public/g/noel', exist_ok=True); os.makedirs(APP+'/src/games/img/noel', exist_ok=True)
    os.replace(f'{TMP}/public/g/{jeu}.webp', f'{APP}/public/g/noel/{jeu}.webp'); os.replace(f'{TMP}/src/games/img/{jeu}.json', f'{APP}/src/games/img/noel/{jeu}.json')
F = lambda im: np.asarray(im.convert('RGBA')).astype(np.float32)/255
def I(a, bord=0):
    im = Image.fromarray((np.clip(a, 0, 1)*255+.5).astype(np.uint8), 'RGBA')
    if bord: im.info['bord'] = 1
    return im
def pose(b, h):  # h par-dessus b
    a = h[..., 3:]+b[..., 3:]*(1-h[..., 3:]); return np.concatenate([(h[..., :3]*h[..., 3:]+b[..., :3]*b[..., 3:]*(1-h[..., 3:]))/np.maximum(a, 1e-4), a], -1)
def manteau(sol):  # la couche de neige d'une tuile de la Banquise, avec son ombre portée
    a = F(sol); l = a[..., :3].mean(-1); s = 1-a[..., :3].min(-1)/np.maximum(a[..., :3].max(-1), 1e-3); n = (a[..., 3] > .5) & (s < .20) & (l > .74); n[:27] = a[:27, :, 3] > .4
    lab, k = ndimage.label(n); t = np.unique(lab[24:36]); m = np.isin(lab, t[t > 0]); m = ndimage.binary_fill_holes(ndimage.binary_closing(m, np.ones((3, 3)), border_value=0) | m); d = ndimage.gaussian_filter(m.astype(np.float32), .7); d[:26] = a[:26, :, 3]
    o = np.roll(ndimage.gaussian_filter(m.astype(np.float32), 2.2), 5, 0)*.42; o[:26] = 0; c = a.copy(); c[27:, :, :3] = np.where(m[27:, :, None], c[27:, :, :3], np.array((.90, .95, 1.))); c[..., 3] = d
    fond = np.concatenate([np.broadcast_to(np.array((.16, .08, .16)), a[..., :3].shape), o[..., None]], -1); return pose(fond, c)
def neige_haut(im, ep, trait=3, bord=.30):  # neige sur tous les bords tournés vers le haut (toits, rochers)
    a = F(im); al = a[..., 3] > .5; h, w = al.shape; r = np.random.default_rng(5); e = ep*(1+.35*np.sin(np.arange(w)*.42)+.25*np.sin(np.arange(w)*.17+1)); d = np.zeros((h, w), np.float32); c = np.full(w, 1e3)
    haut = np.zeros(w) + 1e3
    for y in range(h): c = np.where(al[y], np.where(al[y-1] if y else False, c+1, 0), 1e3); d[y] = c
    m = (d >= trait) & (d < trait+e[None]); m = ndimage.binary_opening(m, np.ones((2, 3))); k = ndimage.gaussian_filter(m.astype(np.float32), .6); t = np.clip((d-trait)/np.maximum(e, 1), 0, 1)[..., None]
    n = np.concatenate([np.array((1., 1., 1.))*(1-t)+np.array((.80, .89, .98))*t, k[..., None]], -1); o = np.roll(k, 3, 0)*.35*(1-k)*al
    return I(pose(pose(a, np.concatenate([np.broadcast_to(np.array((.12, .10, .28)), a[..., :3].shape), o[..., None]], -1)), n))
def teinte(im, L0, bord=0, enc=.20):  # carte de dégradé selon la luminosité ; les traits d'encre restent
    a = F(im); l = (a[..., :3]*np.array((.3, .59, .11))).sum(-1); x = np.linspace(0, 1, len(L0)); g = np.stack([np.interp(l, x, [c[i] for c in L0]) for i in range(3)], -1); k = np.clip((l-enc)/.12, 0, 1)[..., None]; a[..., :3] = a[..., :3]*(1-k)+g*k; return I(a, bord)
def multi(im, c, bord=0): a = F(im); a[..., :3] = a[..., :3]*np.array(c); return I(a, bord)
def neuf(S, n, key, cadre, g, e, lots=L, **k): im, ax, ay = sprite(key, lots, cadre, g*e, **k); S[n] = (im, ax, ay, e)

def plat():
    S, P = origine('plat'); E = P['e']; a = lambda n, key, cadre, g, e=E, **k: neuf(S, n, key, cadre, g, e, **k)
    for n in ('r1', 'r2', 'rf', 'saut', 'chute', 'coup', 'v1', 'v2', *('c%d' % i for i in range(8))): a('kap_'+n, 'kap_'+n, (0, 1., 3.), 20, trait=1.6)
    for m in range(4):
        for i in (0, 1, 2, 3, 'x'): a('glu%d%s' % (m, i), 'glu%d%s' % (m, i), (0, .75, 2.4), 18.5, trait=1.5)
    for i in range(4): a('lumi%d' % i, 'lumi%d' % i, CL, 20.5, trait=1.5)
    for n in ('dec00', 'dec01', 'dec10', 'dec11', 'dec30', 'dec31'): a(n, n, C[n], 24, trait=1.1)
    for q in ('bq', 'p0', 'p1'): a(q, q, C[q], 24, rect=(-.5, 0, .5, 1), ancre=(-.5, 1))
    # sols : terre, pain d'épices et pierre sous un manteau de neige
    M = {v: manteau(S['sol2'+v][0]) for v in '01gd'}
    for m in (0, 1, 3):
        for v in '01gd':
            t = S['ter%d%s' % (m, v if v in 'gd' else '0' if v == '1' else '0')]; b = np.zeros((96, S['sol2'+v][0].width, 4), np.float32); x = round(S['sol2'+v][1]-t[1]); f = F(t[0]); b[24:96, x:x+f.shape[1]] = f; S['sol%d%s' % (m, v)] = (I(pose(b, M[v]), 1), *S['sol2'+v][1:])
        if m == 1:
            for v in ('sol10', 'sol11', 'sol1g', 'sol1d', 'ter10', 'ter11', 'ter12', 'ter1g', 'ter1d', 'b1'): S[v] = (epices(S[v][0]), *S[v][1:])
    for v, c in (('b0', (.98, .55, .62)),): S[v] = (multi(S[v][0], c, 1), *S[v][1:])
    for v in ('b0', 'b1', 'b2', 'b3', 'bq', 'bu', 'p0', 'p1', 'p2', 'p3', 'pics', *['sol2'+k for k in '01gd'], *['ter%d%s' % (m, k) for m in range(4) for k in '012gd']): S[v][0].info['bord'] = 1
    n = M['0']; S['neige'] = (I(n[16:60]), 36, 8, E)  # bonnet de neige posé sur les blocs : ancre au milieu du bord haut
    S['chateau'] = (neige_haut(S['chateau'][0], 11), *S['chateau'][1:])
    fini(S, 'plat', 86, 1024, E)
def epices(im):  # pain d'épices : brun chaud, sans toucher à la neige du dessus
    a = F(im); s = 1-a[..., :3].min(-1)/np.maximum(a[..., :3].max(-1), 1e-3); k = np.clip((s-.22)/.15, 0, 1)[..., None]; a[..., :3] = a[..., :3]*(1-k+k*np.array((.80, .66, .58))); return I(a, 1)
J = {}
for f in ('n1', 'n2', 'n3', 'n4', 'n5'):
    p = f'/home/claude/work/j2/{f}.json'
    if os.path.exists(p):
        for j in json.load(open(p)): J[j['key']] = j
C = {k: tuple(j['cadre']) for k, j in J.items()}; CL = C.get('lumi0')
def vert(jeu):
    S, P = origine(jeu); E = P['e']; a = lambda n, key, g, e=E, **k: neuf(S, n, key, C[key], g, e, **k)
    if jeu == 'snake':
        a('peau', 'sna_peau', 20, rect=(-.5, -.5, .5, .5)); a('tete', 'sna_tete', 20.5, trait=.6); a('mort', 'sna_mort', 20.5, trait=.6)
        for i in (0, 1): a('pom%d' % i, 'pom%d' % i, 17, trait=.8)
        for k in ('touffe', 'fb', 'fl', 'trefle'): a('d_'+k, 'd_'+k, 13.5 if k == 'touffe' else 12.5)
        return fini(S, 'snake', 86, 256, E)
    R = 56; a('tete', 'liz_tete', R); a('tete2', 'liz_tete2', R)
    for i in range(3): a('mou%d' % i, 'mou%d' % i, R*.56, trait=.6)
    for i in range(4): a('hroc%d' % i, 'hroc%d' % i, R*1.02, trait=.6)
    for k in 'of': a('ter_'+k, 'ter_'+k, R*.93, trait=.6)
    for k in ('touffe', 'fb', 'fr', 'fl', 'trefle', 'champi', 'caillou'): a('d_'+k, 'd_'+k, {'touffe': 23, 'champi': 21, 'caillou': 17}.get(k, 19))
    fini(S, 'lezard', 86, 512, E)
def astro():
    S, P = origine('astro'); E = P['e']; a = lambda n, key, g, e=E, **k: neuf(S, n, key, C[key], g, e, **k)
    for i, g in enumerate((18, 16, 17.9)): a('nav%d' % i, 'nav%d' % i, g, trait=1.2)
    for t, g in (('drone', 12.4), ('fighter', 9.8), ('diver', 13.5), ('shooter', 14), ('cruiser', 24)): a('e_'+t, 'e_'+t, g, trait=1.2)
    for i in range(3): a('boss%d' % i, 'boss%d' % i, 35, 2.4, trait=1.2)
    for i in range(6): a('bon%d' % i, 'bon%d' % i, 12.6, trait=.8)
    for i in range(5): im, *r = S['roc%d' % i]; S['roc%d' % i] = (teinte(im, ((.20, .27, .50), (.45, .60, .84), (.80, .90, 1.), (1., 1., 1.))), *r)  # rochers de glace et de neige
    for i, g in enumerate((90, 52, 70)): a('pla%d' % i, 'pla%d' % i, g, 1.8, clair=.94)
    fini(S, 'astro', 86, 512, E)
def p4():
    S, P = origine('p4'); E = P['e']; neuf(S, 'plateau', 'p4_plateau', C['p4_plateau'], 46, 2, trait=1.)
    for k in (0, 1): neuf(S, 'j%d' % k, 'p4_j%d' % k, C['p4_j%d' % k], 36.6, E, trait=.6)
    fini(S, 'p4', 86, 744, E)
def fioles(): S, P = origine('fioles'); neuf(S, 'etagere', 'fi_etagere', C['fi_etagere'], 34.6, 2, trait=.8); fini(S, 'fioles', 86, 744, P['e'])
def cube():
    S, P = origine('cube'); W = 180
    for p, n in (('c', 'cube1'), ('p', 'cubp1')):
        r = np.asarray(lit(n, L).resize((W, W), Image.LANCZOS)).astype(np.float32)/255; i = np.clip((r[..., :3].max(-1)*r[..., 3]-.02)*1.15, 0, .96); o = np.ones((W, W, 4), np.float32); o[..., 3] = i; S[p+'1'] = (I(o), 0, 0, 3)
    fini(S, 'cube', 88, 400, 3)
if __name__ == '__main__':
    for n in sys.argv[1:] or ('plat', 'snake', 'lezard', 'astro', 'p4', 'fioles', 'cube'): {'plat': plat, 'astro': astro, 'p4': p4, 'fioles': fioles, 'cube': cube}.get(n, lambda: vert(n))()
