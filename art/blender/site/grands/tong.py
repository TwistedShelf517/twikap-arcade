# tong.py : la tong géante furieuse de Tongkitong → tong.glb
from grand import *
t0 = time.time(); PC.clear(); sm, sf, cl, br, bl, no = '#ff3d7f', '#c4215c', '#ffb3cf', '#00aef0', '#fffaf0', '#1a1224'; SOMBRE = '#3b0823'
def bez(a, b, c, d, n): return [tuple(sum(k*p[i] for k, p in zip(((1-t)**3, 3*t*(1-t)**2, 3*t*t*(1-t), t**3), (a, b, c, d))) for i in (0, 1)) for t in [j/n for j in range(n)]]
K = [(0, -.5), (.2, -.5), (.24, -.28), (.2, -.05), (.17, .12), (.3, .3), (.26, .42), (.22, .55), (-.22, .55), (-.26, .42), (-.3, .3), (-.17, .12), (-.2, -.05), (-.24, -.28), (-.2, -.5), (0, -.5)]
P = [Vector((x*5.46, y*5.25)) for i, n in ((0, 11), (3, 10), (6, 18), (9, 10), (12, 11)) for x, y in bez(*K[i:i+4], n)]
# contour adouci et points également espacés
def egal(P, n, liss=3):
    Q = np.array([tuple(p) for p in P])
    for _ in range(liss): Q = Q*.5+(np.roll(Q, 1, 0)+np.roll(Q, -1, 0))*.25
    R_ = np.vstack([Q, Q[:1]]); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(R_, axis=0), axis=1))]); u = np.linspace(0, s[-1], n, endpoint=False); return np.stack([np.interp(u, s, R_[:, i]) for i in (0, 1)], 1)
def poly2(p, C):
    # distance signée à un contour (négative dedans)
    d = np.full(len(p), 1e9); s = np.ones(len(p)); m = len(C)
    for i in range(m):
        a, b = C[i], C[i-1]; e = b-a; w = p-a; t = np.clip((w@e)/(e@e), 0, 1); q = w-t[:, None]*e; d = np.minimum(d, (q*q).sum(1)); c1 = p[:, 1] >= a[1]; c2 = p[:, 1] < b[1]; c3 = e[0]*w[:, 1] > e[1]*w[:, 0]; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    return s*np.sqrt(d)
C = egal(P, 76)
def dalle(y0, y1, r, dec=0.):
    # semelle entre y0 (devant) et y1 (derrière), bords arrondis ; dec : contour agrandi
    yc, h = (y0+y1)/2, (y1-y0)/2
    def f(p): a = poly2(p[:, [0, 2]], C)-dec+r; b = np.abs(p[:, 1]-yc)-h+r; return np.hypot(np.maximum(a, 0), np.maximum(b, 0))+np.minimum(np.maximum(a, b), 0)-r
    return f
# mousse : dalle, bourrelet, bouche creusée, lèvre du haut
S = Peau(.12); S.aj(dalle(-.36, .02, .16)); S.aj(lambda p: np.hypot(poly2(p[:, [0, 2]], C)+.21, p[:, 1]+.33)-.135, .16)
S.tube([(-1.0, -.30, -1.30), (-.84, -.42, -1.0), (-.42, -.47, -.87), (0, -.48, -.84), (.42, -.47, -.87), (.84, -.42, -1.0), (1.0, -.30, -1.30)], [.10, .15, .16, .16, .16, .15, .10], .14, 3); S.boite((0, -.56, -1.52), (1.62, 1.0, 1.16), .34, .10, creux=True); [S.tube([(s*.56, -.12, -2.05), (s*.60, -.08, -2.80)], [.30, .28], .14) for s in (-1, 1)]
bouche = lambda V: np.clip((V[:, 1]+.43)/.17, 0, 1)*(np.abs(V[:, 0]) < .86)*(V[:, 2] < -.90)*(V[:, 2] > -2.14)*(V[:, 1] < .12)
mousse = reduit(coupe_bas(peau(S, (-1.75, -.72, -3.2), (1.75, .3, 3.1), .08, sm, nom='mousse'), -2.66), 2550); mousse['C'] = melange(sm, SOMBRE, bouche(mousse['V']))
CN = np.roll(C, -1, 0)-np.roll(C, 1, 0); CN = np.stack([CN[:, 1], -CN[:, 0]], 1); CN /= np.linalg.norm(CN, axis=1, keepdims=True); CN *= -np.sign((CN*C).sum()); n = len(C)
def tranche(L, col, dos=False, nom=''):
    # bande nette le long du contour : L = [(retrait, y)…] de l'avant vers l'arrière
    V = [(x-a*k, y, z-b*k) for k, y in L for (x, z), (a, b) in zip(C, -CN)]; F = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(len(L)-1) for j in range(n)]
    if dos: F.append([(len(L)-1)*n+j for j in range(n)])
    X, N, T = coins(V, F, 50)
    if (N[:, [0, 2]]*(X[:, [0, 2]]-C.mean(0))).sum() < 0: N, T = -N, T[:, ::-1]
    return garde(X, N, T, col, nom=nom)
q = lambda r, k: (r*(1-sin(pi/2*k/3)), r*(1-cos(pi/2*k/3)))
tranche([(.10, -.04), (0, -.03), (-.035, .0), (-.045, .04), (-.045, .10), (-.035, .14), (0, .17), (.10, .18)], cl, nom='liseré')
tranche([(.10, .15), (.0, .15), (0, .36)]+[(.15*(1-cos(pi/2*k/4)), .36+.15*sin(pi/2*k/4)) for k in range(1, 5)]+[(.30, .51)], sf, True, nom='semelle')
# crampons arrondis au dos
for i in range(7):
    z = -2.02+i*.74; w = 2*min(abs(x) for x, y in C if abs(y-z) < .16); bloc((w*.72, .20, .30), (0, .52, z), '#ff5f98', .095, s=1, f=(3, 1, 1), nom='crampon')
# lanières gonflées et fleur
for s in (-1, 1): p = tube([(s*.03, -.42, 1.66), (s*.36, -.80, 1.34), (s*.86, -.88, .66), (s*1.20, -.62, .06), (s*1.33, -.12, -.26), (s*1.33, .12, -.36)], .25, br, [.86, 1.0, 1.12, 1.10, 1.0, .9], 16, 3, 2, nom='lanière')
S = Peau(.03)
for i in range(6): a = 2*pi*(i+.5)/6; S.boule((.30*cos(a), -.88, 1.66+.30*sin(a)), (.215, .125, .215))
reduit(peau(S, (-.62, -1.1, 1.0), (.62, -.66, 2.3), .056, bl, nom='fleur'), 640); boule(.20, (0, -.98, 1.66), '#ffc61a', (1, .55, 1), s=3, nom='coeur')
# paupières et sourcils
for s in (-1, 1):
    tour([(.50, .02), (.565, .03), (.595, .075), (.585, .15), (.53, .29), (.42, .425), (.25, .54), (0, .59)], sm, (s*.535, -.47, -.27), (.34, -s*.36, 0), 26, 70, nom='paupière')
    S = Peau(); S.tube([(s*.10, -1.07, -.02), (s*.50, -1.09, .17), (s*1.04, -.86, .46)], [.145, .165, .085]); peau(S, (-1.3 if s < 0 else -.1, -1.4, -.3), (.1 if s < 0 else 1.3, -.6, .75), .052, no, nom='sourcil'); reduit(PC[-1], 430)
# dents du haut
def dent(x, y, z, h, r, inc=0): tour([(r*.9, 0), (r, h*.12), (r*.90, h*.36), (r*.60, h*.68), (r*.24, h*.93), (0, h)], bl, (x, y, z), (pi+inc, 0, 0), 11, 80, nom='dent')
for x, h, r in ((-.70, .30, .115), (-.45, .44, .135), (-.155, .27, .115), (.155, .27, .115), (.45, .44, .135), (.70, .30, .115)): dent(x, -.43-.03*(1-abs(x)), -.90-.10*(abs(x)/.7)**2, h, r, -.06)
# jambes et pieds
for s in (-1, 1):
    S = Peau(.12); S.boule((s*.64, -.14, -2.78), (.44, .50, .35)); S.boule((s*.66, -.46, -2.86), (.46, .36, .26)); reduit(peau(S, (min(s*.1, s*1.25), -1.0, -3.2), (max(s*.1, s*1.25), .5, -2.3), .085, br, nom='pied'), 560)
    for x in (-1, 0, 1): boule(.15, (s*.66+x*.25, -.76+.05*abs(x), -2.90), bl, (1, .8, .92), s=2, nom='ongle')
CORPS = PC[:]; PC.clear()
# yeux
for s in (-1, 1):
    x = s*.535; boule(.545, (x, -.47, -.30), '#ffffff', (1, .80, 1.04), s=4, nom='blanc'); boule(.25, (x-s*.10, -.845, -.33), no, (1, .36, 1.12), (0, 0, s*.12), s=3, nom='pupille'); boule(.075, (x-s*.10-.085, -.925, -.36), '#ffffff', (1, .45, 1), s=1, clair=True, nom='reflet'); boule(.036, (x-s*.10+.08, -.915, -.50), '#ffffff', (1, .45, 1), s=1, clair=True, nom='reflet')
YEUX = PC[:]; PC.clear()
# mâchoire du bas : bol, lèvre, langue, crocs
S = Peau(.16); S.boule((0, -.50, -1.86), (1.0, .53, .47)); S.tube([(-.90, -.22, -1.52), (-.86, -.68, -1.55), (-.50, -.98, -1.60), (0, -1.06, -1.62), (.50, -.98, -1.60), (.86, -.68, -1.55), (.90, -.22, -1.52)], .135, .16, 3); S.boule((0, -.44, -1.42), (.74, .52, .34), .07, creux=True)
def fondm(V): k = np.linalg.norm((V-np.array((0, -.44, -1.42)))/np.array((.74, .52, .34)), axis=1); return melange(sm, '#7d0f3a', np.clip((1.12-k)/.14, 0, 1)*(V[:, 2] < -1.40))
m_ = reduit(peau(S, (-1.25, -1.35, -2.45), (1.25, .15, -1.25), .072, sm, nom='menton'), 1500); m_['C'] = fondm(m_['V'])
S = Peau(.14); [S.boule((s*.17, -.58, -1.60), (.27, .40, .15)) for s in (-1, 1)]; reduit(peau(S, (-.6, -1.1, -1.9), (.6, -.1, -1.3), .075, '#ff86ac', nom='langue'), 330)
for x, y, h, r in ((-.60, -.88, .50, .15), (-.21, -1.02, .24, .11), (.21, -1.02, .24, .11), (.60, -.88, .50, .15)): dent(x, y, -1.53, h, r, pi+.05)
MACH = PC[:]; PC.clear()
# bras costauds : épaule, biceps, avant-bras de marin, gros poing rond
def bras():
    E, Co, Po, F = (1.20, -.04, -.62), (1.86, .10, -1.18), (2.02, -.52, -.72), (2.06, -.78, -.30)
    S = Peau(.14); S.tube([E, (1.53, .05, -.90), Co], [.39, .40, .29], .1, 4); S.tube([Co, (1.98, -.16, -1.02), Po], [.31, .425, .275], .16, 4); S.cone(Po, F, .26, .32, .10); S.boule((F[0], F[1], F[2]+.03), (.47, .45, .45), .10)
    for k in range(4): e = abs(k-1.5)-.5; x = F[0]-.325+k*.217; S.tube([(x, F[1]-.24+.05*e, F[2]+.30-.04*e), (x, F[1]-.45+.05*e, F[2]+.10), (x, F[1]-.38+.05*e, F[2]-.13)], [.112, .138, .118], .03, 4)
    S.tube([(F[0]-.45, F[1]-.12, F[2]-.02), (F[0]-.33, F[1]-.43, F[2]-.25), (F[0]-.02, F[1]-.52, F[2]-.27)], [.15, .145, .13], .035, 4)
    reduit(peau(S, (.7, -1.55, -1.75), (2.75, .65, .5), .062, sm, nom='bras'), 2350)
    ax = (Vector(F)-Vector(Po)).normalized(); q = ax.to_track_quat('Z', 'Y').to_matrix().to_4x4(); M_ = Matrix.Translation(Vector(Po)+ax*.07) @ q
    with groupe(M_):
        tour([(.24, -.13), (.318, -.13), (.345, -.105), (.345, .105), (.318, .13), (.24, .13)], no, seg=26, ang=50, nom='bracelet')
        for k in range(8):
            a = 2*pi*k/8
            with groupe(Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((.335, 0, 0)) @ Matrix.Rotation(pi/2, 4, 'Y')): tour([(.078, 0), (.020, .165), (0, .18)], '#e2e6f0', seg=9, ang=60, fam='metal', nom='clou')
    L = PC[:]; PC.clear(); return L
BG = bras(); BD = copie(BG); bouge(BD, MIR); PC.clear()
if __name__ == '__main__':
    T = CORPS+YEUX+MACH+BG+BD; f = normalise(T); print('avant ombres', sum(len(p['T']) for p in T), round(time.time()-t0, 1), 's')
    ombres(T, .26, .82, 0., .45, passes=1, tol=.13, lmin=.022)
    if '-d' in sys.argv: bilan(T)
    ecrit_grand('tong', [('corps', (0, 0, 0), CORPS, None), ('bras_g', f((1.20, -.04, -.62)), BG, None), ('bras_d', f((-1.20, -.04, -.62)), BD, None), ('machoire', f((0, -.12, -1.40)), MACH, None), ('yeux', f((0, -.47, -.30)), YEUX, None)]); print(round(time.time()-t0, 1), 's'); fini()
