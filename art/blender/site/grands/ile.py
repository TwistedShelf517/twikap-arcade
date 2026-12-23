# ile.py : l'île flottante de TwikapMaster (village 1, la plage) → ile.glb
from grand import *
import random
G0 = .52; t0 = time.time(); PC.clear(); rnd = random.Random(5); AX, AY = 3.55, 2.85
BOIS, BOISC, BAMB, PAILLE = '#a9632f', '#d99a55', '#f0c866', '#f6bf45'
def prends(): L = PC[:]; PC.clear(); return L
def cyl(r, z0, z1, col, c=(0, 0, 0), rot=(0, 0, 0), seg=10, r2=None, b=None, fam='plastique', nom=''):
    r2 = r if r2 is None else r2; b = min(r, r2)*.35 if b is None else b; return tour([(0, z0), (r-b, z0), (r, z0+b), (r2, z1-b), (r2-b, z1), (0, z1)], col, c, rot, seg, 50, fam, nom=nom)
def pave(t, c, col, b=.05, rot=(0, 0, 0), s=1, f=1, nom='', fam='plastique'):
    # boîte à arêtes adoucies : 44 triangles, normales des faces aux sommets (s et f ignorés : mêmes arguments que bloc)
    h = np.array(t, float)/2; b = min(b, h.min()*.9); V, N, I = [], [], {}
    for x in (-1, 1):
        for y in (-1, 1):
            for z in (-1, 1):
                for a in range(3): g = np.array((x, y, z), float); p = g*(h-b); p[a] = g[a]*h[a]; n_ = np.zeros(3); n_[a] = g[a]; I[(x, y, z, a)] = len(V); V.append(p); N.append(n_)
    Q = []
    for a in range(3):
        u, v = (a+1) % 3, (a+2) % 3
        for g in (-1, 1):
            q = []
            for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1)): k = [0]*3; k[a] = g; k[u] = i; k[v] = j; q.append(I[(*k, a)])
            Q.append(q)
        for i in (-1, 1):
            for j in (-1, 1):    # arête parallèle à l'axe a
                k0 = [0]*3; k0[u] = i; k0[v] = j; k1 = k0[:]; k0[a] = -1; k1[a] = 1; Q.append([I[(*k0, u)], I[(*k1, u)], I[(*k1, v)], I[(*k0, v)]])
    T = [t_ for q in Q for t_ in ((q[0], q[1], q[2]), (q[0], q[2], q[3]))]+[tuple(I[(x, y, z, a)] for a in range(3)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    return pose(garde(V, N, T, col, fam, nom=nom), c, rot)
def tige(a, b, r, col, seg=7, nom='', r2=None):
    # tube droit ouvert, bouts cachés dans d'autres pièces
    a, b = Vector(a), Vector(b); d = b-a; r2 = r if r2 is None else r2; return tour([(r, 0), (r2, d.length)], col, tuple(a), tuple(d.to_track_quat('Z', 'Y').to_euler()), seg, 70, nom=nom)
def baton(a, b, r, col, seg=8, nom=''):
    a, b = Vector(a), Vector(b); d = b-a; return cyl(r, 0, d.length, col, tuple(a), tuple(d.to_track_quat('Z', 'Y').to_euler()), seg, nom=nom)
def ruban(P, l, e, col, seg=12, n=3, larg=None, nom=''):
    # ruban épais et arrondi le long d'un chemin dans le plan y-z, largeur l selon x
    P = lisse(P, n); m = len(P); V, F, L = [], [], []; bt = [(sin(pi/2*k/2), cos(pi/2*k/2)) for k in range(2)]; tg = [(Vector(P[min(i+1, m-1)])-Vector(P[max(i-1, 0)])).normalized() for i in range(m)]; w = larg or (lambda t: 1)
    C = [(Vector(P[0])-tg[0]*e*c, tg[0], s, 0) for s, c in bt]+[(Vector(p), t, 1, i/(m-1)) for i, (p, t) in enumerate(zip(P, tg))]+[(Vector(P[-1])+tg[-1]*e*c, tg[-1], s, 1) for s, c in bt[::-1]]
    for p, t, s, u in C:
        x = Vector((1, 0, 0)); x = (x-t*x.dot(t)).normalized(); y = t.cross(x); L.append(len(V)); V += [p+x*l/2*w(u)*s*np.sign(cos(a))*abs(cos(a))**.45+y*e/2*s*np.sign(sin(a))*abs(sin(a))**.7 for a in (2*pi*(k+.5)/seg for k in range(seg))]
    F = [[k for k in range(seg)][::-1]]+[(a+k, a+(k+1) % seg, b+(k+1) % seg, b+k) for a, b in zip(L, L[1:]) for k in range(seg)]+[[L[-1]+k for k in range(seg)]]; X, N, T = coins(V, F, 75)
    g = np.cross(X[T[:, 1]]-X[T[:, 0]], X[T[:, 2]]-X[T[:, 0]]); c = X[T].mean(1); q = c-np.array([np.array(P)[np.argmin(((np.array(P)-z)**2).sum(1))] for z in c])
    if (g*q).sum() < 0: N, T = -N, T[:, ::-1]
    return garde(X, N, T, col, nom=nom)

# ---------- socle ----------
def onde(a, g=1.): return 1+g*(.045*np.cos(3*a+1.)+.035*np.cos(5*a-.4)+.02*np.cos(8*a+2.))
def rive(p, dx=0., g=1.): a = np.arctan2(p[:, 1]/AY, p[:, 0]/AX); return (np.hypot(p[:, 0]/AX, p[:, 1]/AY)/onde(a, g)-1)*2.9+dx
def plaque_(f2, z0, z1, r): return lambda p: (lambda a, b: np.hypot(np.maximum(a, 0), np.maximum(b, 0))+np.minimum(np.maximum(a, b), 0)-r)(f2(p)+r, np.abs(p[:, 2]-(z0+z1)/2)-(z1-z0)/2+r)
S = Peau(.10); S.boule((0, 0, -1.0), (2.75, 2.15, 1.25)); S.boule((0, 0, -2.3), (1.2, 1.0, 1.0))
for n, rx, ry, z, q, d in ((10, 2.62, 2.0, -.74, .80, 0), (8, 1.95, 1.5, -1.55, .76, .3), (5, 1.12, .92, -2.32, .70, .1), (3, .42, .36, -2.98, .52, .5)):
    for i in range(n): a = 2*pi*(i+d)/n+rnd.uniform(-.08, .08); e = rnd.uniform(.88, 1.14); S.boite((rx*cos(a), ry*sin(a), z+rnd.uniform(-.14, .14)), (q*1.75*e, q*1.7, q*1.75/e), q*.42, .06, (rnd.uniform(-.38, .38), rnd.uniform(-.38, .38), a+rnd.uniform(-.3, .3)))
S.boule((.08, 0, -3.42), (.34, .32, .42), .08)
roche = lambda V: melange('#7b4468', '#c47d4a', (V[:, 2]+3.4)/2.7)*(1+.10*np.sin(V[:, :1]*1.7+V[:, 1:2]*2.3))
reduit(peau(S, (-3.9, -3.3, -4.1), (3.9, 3.3, .1), .115, roche, nom='roche', fam='mat'), 1950)
S = Peau(.1); S.aj(plaque_(lambda p: rive(p), -.46, 0, .20)); reduit(peau(S, (-4.1, -3.5, -.7), (4.1, 3.5, .3), .11, lambda V: melange('#f0b762', '#ffdf95', (V[:, 2]+.35)/.35), nom='sable', fam='mat'), 620)
def pre(p):
    b = -(p[:, 1]+.42-.22*np.sin(1.5*p[:, 0]+.7)-.10*np.cos(3.1*p[:, 0])); return smin(-rive(p, -.07), -b, .5)*-1
S = Peau(.14); S.aj(plaque_(pre, -.30, G0, .20))
for i in range(15):
    a = rad(-4+188*i/14); k = float(onde(np.array([a]))[0]); e = rnd.uniform(.8, 1.2); S.boule((AX*k*cos(a)*.985, AY*k*sin(a)*.985, -.26-.05*e), (.27*e, .24*e, .30*e), .10)
reduit(peau(S, (-4.2, -1.4, -.95), (4.2, 3.6, .8), .10, lambda V: melange('#3a9f2c', '#8ce33e', (V[:, 2]+.35)/.85), nom='herbe'), 1300)
# lagon, écume, cascade
def lagon(p, dx=0.): a = np.arctan2(p[:, 1]+1.62, p[:, 0]-1.62); return np.hypot((p[:, 0]-1.62)/1.34, (p[:, 1]+1.62)/.92)/(1+.05*np.cos(3*a)+.04*np.cos(5*a+1))*1.05-1.05+dx
S = Peau(.12); S.aj(plaque_(lambda p: lagon(p, -.11), -.14, .035, .05)); reduit(peau(S, (.1, -3.1, -.3), (3.5, -.3, .2), .075, '#f2feff', nom='écume'), 260)
S = Peau(.12); S.aj(plaque_(lambda p: lagon(p), -.10, .062, .05)); S.aj(plaque_(lambda p: np.maximum(np.abs(p[:, 0]-1.75)-.36, np.maximum(p[:, 1]+1.9, -(p[:, 1]+2.72))), -.10, .062, .05), .3); reduit(peau(S, (.1, -3.1, -.3), (3.5, -.3, .25), .075, lambda V: melange('#17c3ee', '#4fe0f7', np.hypot((V[:, 0]-1.62)/1.3, (V[:, 1]+1.62)/.9)**2), nom='eau'), 220)
ruban([(1.75, -2.45, .0), (1.75, -2.78, -.03), (1.76, -2.97, -.24), (1.77, -3.02, -.70), (1.78, -3.0, -1.25), (1.78, -2.96, -1.85)], .74, .17, lambda V: melange('#baf4ff', '#23c8f0', (V[:, 2]+2.0)/1.9), 10, 2, lambda t: 1-.16*t, nom='cascade')
for x, z, w in ((1.62, -.35, .13), (1.93, -.6, .09)): ruban([(x, -2.99, z), (x, -3.09, z-.35), (x+.01, -3.06, z-.95)], w, .07, '#eafcff', 6, 2, lambda t: 1-.5*t, nom='filet')
for x, y, z, r in ((1.5, -2.98, -1.95, .19), (1.80, -3.07, -2.0, .23), (2.07, -2.98, -1.93, .17)): boule(r, (x, y, z), '#f2feff', (1, .9, .85), s=2 if r > .2 else 1, nom='écume')
# palmiers
def palmier(x, y, h, inc, az, s=1., base=.1):
    with groupe(Matrix.Translation((x, y, base)) @ Matrix.Rotation(az, 4, 'Z') @ Matrix.Scale(s, 4)):
        P = [(0, 0, -.12), (inc*.10, 0, h*.28), (inc*.38, 0, h*.62), (inc, 0, h)]; Q = lisse(P, 3); m = len(Q)
        tube([tuple(q) for q in Q], .13, '#c98a4b', [(1.35-.55*i/(m-1))*(1.10 if i % 2 else .92) for i in range(m)], 8, 1, 1, nom='tronc'); T = Vector(P[-1])
        for i in range(6):
            a = 2*pi*i/6+.3; d = Vector((cos(a), sin(a), 0)); L = 1.02+.12*sin(i*2.4); lat = Vector((-sin(a), cos(a), 0)); prof = [(0, .03, .10), (.18, .16, .21), (.42, .20, .20), (.66, .10, .16), (.86, -.12, .09), (1.0, -.36, .012)]; V, F = [], []
            for t, z, w in prof:
                c = T+d*L*t+Vector((0, 0, z)); V += [c-lat*w-Vector((0, 0, w*.55)), c-lat*w*.5-Vector((0, 0, w*.02)), c+Vector((0, 0, w*.10)), c+lat*w*.5-Vector((0, 0, w*.02)), c+lat*w-Vector((0, 0, w*.55)), c-Vector((0, 0, w*.42+.015))]
            n = 6
            for j in range(len(prof)-1):
                for k in range(n): F.append((j*n+k, j*n+(k+1) % n, (j+1)*n+(k+1) % n, (j+1)*n+k))
            F += [[k for k in range(n)][::-1], [(len(prof)-1)*n+k for k in range(n)]]; X, N, Tt = coins(V, F, 50); g = np.cross(X[Tt[:, 1]]-X[Tt[:, 0]], X[Tt[:, 2]]-X[Tt[:, 0]]); haut = (g*(X[Tt].mean(1)-np.array(T+d*L*.45+Vector((0, 0, -.12))))).sum()
            if haut < 0: N, Tt = -N, Tt[:, ::-1]
            garde(X, N, Tt, (lambda V, T=T: melange('#2f9e35', '#7ddb3f', np.linalg.norm(V-np.array(T), axis=1)/1.05)), nom='palme')
        for a in (.5, 2.6, 4.6): boule(.12, (T.x+.13*cos(a), T.y+.13*sin(a), T.z-.10), '#7a4526', s=1, nom='coco')
palmier(-2.92, -.02, 1.9, -.30, .10, 1.0, G0); palmier(2.98, -.10, 1.75, .32, -.15, .97, G0); palmier(-1.02, 2.0, 2.5, -.40, -.5, .97, G0); palmier(1.20, 2.05, 2.3, .42, .55, .92, G0)
# buissons, galets
for x, y, r in ((-3.05, -.36, .26), (3.05, -.48, .24), (.98, .02, .19)): S = Peau(.05); S.boule((x, y, G0+r*.45), (r, r*.9, r*.85)); S.boule((x-r*.85, y-.02, G0+r*.2), r*.62); S.boule((x+r*.8, y-.05, G0+r*.25), r*.68); reduit(coupe_bas(peau(S, (x-2*r, y-2*r, G0-r), (x+2*r, y+2*r, G0+2*r), r*.22, lambda V: melange('#2f8f2a', '#6fd13b', (V[:, 2]-G0)/.35), nom='buisson'), G0-.03), 170)
for x, y, r, c in ((-3.02, -1.0, .21, '#b79a9c'), (-2.78, -1.24, .13, '#cbb3b0'), (.10, -2.45, .20, '#b79a9c'), (.42, -2.52, .13, '#cbb3b0')): boule(r, (x, y, r*.35), c, (1.2, 1, .75), s=2 if r > .15 else 1, nom='galet')
for x, y, z, c in ((-2.98, -.62, G0+.16, '#ff5fae'), (3.0, -.72, G0+.16, '#ffd60a'), (.95, -.17, G0+.13, '#ffffff')): tour([(.115, 0), (.10, .035), (0, .055)], c, (x, y, z), (.9, 0, 0), 10, 70, creux=lambda j, r: 1 if j % 2 else .62, nom='fleur'); boule(.04, (x, y-.03, z+.04), '#ffb800', s=1, nom='coeur')
SOCLE = prends()

# ---------- toits de chaume : contour arrondi, brins en relief ----------
def chaume(E, n=36, col=PAILLE, nom='chaume', cote=2.):
    # E : étages (demi-largeur, demi-profondeur, hauteur) du bas vers le haut ; un brin sur deux en creux ; cote > 2 : plus carré
    V, F, C_ = [], [], []; L = [(E[0][0]*.80, E[0][1]*.80, E[0][2]+.05), (E[0][0]*.97, E[0][1]*.97, E[0][2]-.02)]+list(E); m = len(L)
    for i, (a, b, z) in enumerate(L):
        for j in range(n):
            t = 2*pi*j/n; c, s = cos(t), sin(t); k = (abs(c)**cote+abs(s)**cote)**(-1/cote); f = 1 if j % 2 else .93; V.append((a*k*c*f, b*k*s*f, z-(.06 if j % 2 and i in (1, 2) else 0))); C_.append(lin(col)*(1.05 if j % 2 else .72))
    F = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(m-1) for j in range(n)]+[[(m-1)*n+j for j in range(n)]]; X, N, T = coins(V, F, 62); p = garde(X, N, T, col, nom=nom); D = {tuple(np.round(v, 5)): c for v, c in zip(np.array(V), C_)}; p['C'] = np.array([D.get(tuple(np.round(v, 5)), lin(col)) for v in p['V']]); return p
def etage(r0, z0, r1, z1, q=1., n=3): return [((r0+(r1-r0)*(t/n)), (r0+(r1-r0)*(t/n))*q, z0+(z1-z0)*(t/n)**.86) for t in range(n+1)]

# ---------- 0 : paillote ----------
def paillote():
    for i in range(5): x = -.80+i*.40; w = 2*math.sqrt(max(.1, 1.06**2-(abs(x)+.10)**2)); pave((w, .385, .15), (0, x, .075), BOIS if i % 2 else '#bd7439', .05, s=1, nom='plancher')
    tour([(.66, .12), (.66, .95)], '#f58b3b', seg=24, nom='mur')
    for i in range(9):
        a = 2*pi*i/9+rad(-90+20)
        tige((.69*cos(a), .69*sin(a), .12), (.67*cos(a), .67*sin(a), .95), .062, BAMB, 7, 'bambou')
    forme(arrondi([(-.22, 0), (.22, 0), (.22, .50), (.13, .62), (-.13, .62), (-.22, .50)], .10, 2), .02, '#7a3f1d', (0, -.66, .13), b=.05, s=1, dos=False, nom='cadre'); forme(arrondi([(-.16, 0), (.16, 0), (.16, .47), (.09, .56), (-.09, .56), (-.16, .47)], .08, 2), .03, '#c9793a', (0, -.70, .15), b=.03, s=1, dos=False, nom='porte'); boule(.035, (.09, -.77, .40), '#ffd23c', s=1, nom='bouton')
    with groupe(Matrix.Rotation(rad(52), 4, 'Z')): pave((.30, .08, .28), (0, -.68, .56), '#ffffff', .03, s=1, nom='fenêtre'); pave((.21, .05, .19), (0, -.715, .56), '#4a2140', .02, s=1); [pave((.13, .05, .30), (s*.23, -.70, .56), '#12bfc4', .025, s=1, nom='volet') for s in (-1, 1)]
    with groupe(Matrix.Rotation(rad(-52), 4, 'Z')): pave((.30, .08, .28), (0, -.68, .56), '#ffffff', .03, s=1, nom='fenêtre'); pave((.21, .05, .19), (0, -.715, .56), '#4a2140', .02, s=1); [pave((.13, .05, .30), (s*.23, -.70, .56), '#12bfc4', .025, s=1, nom='volet') for s in (-1, 1)]
    chaume(etage(1.20, .80, .52, 1.42), 36); chaume(etage(.76, 1.36, .10, 1.98), 26)
    baton((0, 0, 1.9), (0, 0, 2.55), .035, BAMB, 7); boule(.06, (0, 0, 2.57), '#ffd23c', s=1); forme([(0, 0), (.26, .04), (.52, 0), (.42, .15), (.52, .30), (.26, .33), (0, .29)], .008, '#ff3b46', (.02, 0, 2.21), b=.022, s=1, nom='drapeau')
    with groupe(Matrix.Translation((.98, -.42, .72)) @ Matrix.Rotation(rad(50), 4, 'Z') @ Matrix.Rotation(rad(-13), 4, 'X')): P = [(.19*sin(pi*i/9)**.8, -.62+1.24*i/9) for i in range(10)]; forme(P+[(-x, y) for x, y in P[-2:0:-1]], .012, '#ff2eaa', b=.03, s=1, nom='surf'); forme([(-.035, -.5), (.035, -.5), (.035, .5), (-.035, .5)], .003, '#ffffff', (0, -.04, 0), b=.008, s=1, dos=False)
# ---------- 1 : bar ----------
def bar():
    for i in range(4): pave((2.25-.12*(i % 2), .39, .15), (0, -.60+i*.40, .075), BOIS if i % 2 else '#bd7439', .05, s=1, nom='plancher')
    pave((1.70, .10, .95), (0, .50, .60), '#f58b3b', .04, s=1, nom='mur')
    for x in (-.88, .88):
        for y in (-.48, .50): tige((x, y, .12), (x, y, 1.28), .078, BAMB, 8, 'poteau')
    for i in range(9): tige((-.76+i*.19, -.42, .14), (-.76+i*.19, -.42, .62), .092, '#8fd13f' if i % 2 else '#6cbb34', 7, 'comptoir')
    pave((2.0, .38, .11), (0, -.46, .66), BOISC, .045, s=1, nom='comptoir')
    chaume([(1.38, 1.02, 1.10), (1.22, .82, 1.32), (1.0, .56, 1.52), (.78, .30, 1.70), (.70, .16, 1.76)], 44, cote=3.2)
    for x in (-.45, .45): cyl(.17, .50, .60, '#ff3b46', (x, -.98, 0), seg=14, nom='tabouret'); [tige((x+.12*cos(a), -.98+.12*sin(a), .0), (x+.06*cos(a), -.98+.06*sin(a), .52), .036, BOIS, 5) for a in (.5, 2.6, 4.7)]
    # cocktail géant sur le toit
    with groupe(Matrix.Translation((0, -.05, 1.70)) @ Matrix.Rotation(rad(6), 4, 'Y')):
        tour([(0, 0), (.17, 0), (.20, .04), (.24, .30), (.30, .56), (.31, .60), (.28, .62), (0, .62)], lambda V: melange('#ff4d1f', '#ffc928', V[:, 2]/.55), seg=20, nom='verre'); tour([(.295, .55), (.325, .57), (.33, .62), (.31, .655), (.28, .64)], '#ffffff', seg=20, ang=80, nom='bord')
        tube([(.10, .02, .45), (.16, .02, .90), (.20, .02, 1.02), (.36, .02, 1.08)], .036, '#ff3b46', seg=7, n=2, bouts=1, nom='paille'); tour([(0, -.03), (.17, -.03), (.185, 0), (.17, .03), (0, .03)], '#ff9d1c', (-.27, -.02, .72), (pi/2, 0, .3), 16, 50, nom='orange'); tour([(0, 0), (.13, 0)], '#ffd25e', (-.278, -.053, .72), (pi/2, 0, .3), 12, 50)
        tour([(.23, 0), (.13, .08), (0, .13)], '#ff5fae', (-.02, .10, .92), (.25, -.35, 0), 8, 20, nom='ombrelle'); tige((.03, .12, .55), (-.04, .09, 1.0), .018, BOISC, 5)
    for i in range(6): t = i/5; boule(.066, (-.98+1.96*t, -.86, 1.02-.16*sin(pi*t)), ('#ffd60a', '#ff2eaa', '#25d9f5')[i % 3], s=1, fam='emis', nom='lampion')
    tube([(-.98, -.86, 1.06), (-.5, -.86, .94), (0, -.86, .90), (.5, -.86, .94), (.98, -.86, 1.06)], .014, '#4a2140', seg=4, n=2, bouts=0, nom='fil')
# ---------- 2 : plage ----------
def parasol(c, h, r, cols, inc=(0, 0), q=8):
    with groupe(Matrix.Translation(c) @ Matrix.Rotation(inc[0], 4, 'X') @ Matrix.Rotation(inc[1], 4, 'Y')):
        tige((0, 0, -.05), (0, 0, h), .046, '#ffffff', 7, 'mât'); m, k = 2, 5; prof = [(r*sin(pi/2*t/k), h-.42*r+.52*r*cos(pi/2*t/k)) for t in range(k+1)]
        for i in range(q):
            for dedans in (0, 1):
                V, N, T = [], [], []; R0 = r*(1-.035*dedans)
                for a, (x, z) in enumerate(prof):
                    for j in range(m+1): t = 2*pi*(i+j/m)/q; e = 1+(.035*sin(pi*j/m) if a else 0)*a/k; V.append((x*cos(t)*e*R0/r, x*sin(t)*e*R0/r, z-(.05*r*sin(pi*j/m) if a == k else 0)*-1-.03*r*dedans)); u = pi/2*a/k; n_ = Vector((cos(t)*sin(u)*.52, sin(t)*sin(u)*.52, cos(u)+.02)).normalized(); N.append(-n_ if dedans else n_)
                for a in range(k):
                    for j in range(m): b = a*(m+1)+j; T += [(b, b+m+1, b+m+2), (b, b+m+2, b+1)]
                garde(V, N, T, cols[i % len(cols)] if not dedans else '#e8c9d8' if i % 2 else '#c9546a', nom='toile')
        boule(.08, (0, 0, h+.11*r), '#ffd23c', s=1)
def tongs(c, s, col, br, rot):
    P = [(-.10, -.30), (-.02, -.335), (.07, -.31), (.115, -.22), (.10, -.08), (.115, .06), (.15, .19), (.13, .29), (.05, .345), (-.05, .335), (-.125, .26), (-.14, .12), (-.12, -.04), (-.135, -.2)]
    with groupe(Matrix.Translation(c) @ Matrix.Rotation(rot[1], 4, 'Z') @ Matrix.Rotation(rot[0], 4, 'X')):
        P = arrondi([(x*s, y*s) for x, y in P], .05*s, 1); forme(P, .012*s, '#ffffff', (0, .035*s, 0), b=.03*s, s=1, nom='semelle'); forme([(x*.95, y*.95) for x, y in P], .012*s, col, (0, -.025*s, 0), b=.03*s, s=1, dos=False, nom='tong')
        for q in (-1, 1): tube([(q*.115*s, -.05*s, -.03*s), (q*.085*s, -.14*s, .07*s), (q*.03*s, -.13*s, .16*s), (0, -.05*s, .215*s)], .028*s, br, seg=7, n=2, bouts=1, nom='bride')
def plage():
    S = Peau(.1); S.boule((0, 0, -.10), (1.12, .86, .24)); coupe_bas(reduit(peau(S, (-1.3, -1.1, -.05), (1.3, 1.1, .25), .11, '#ffe6a6', nom='butte'), 180), -.02)
    parasol((-.45, .30, .08), 1.42, .88, ('#ff3b46', '#ffffff'), (.08, -.10)); parasol((.66, .40, .06), 1.06, .62, ('#12bfc4', '#ffffff'), (.05, .16))
    tongs((-.60, -.42, .52), 1.30, '#ff2eaa', '#ffd60a', (-.16, .22)); tongs((-.20, -.50, .52), 1.30, '#ff2eaa', '#ffd60a', (-.16, .02))
    # ballon à quartiers
    with groupe(Matrix.Translation((.18, -.72, .23)) @ Matrix.Rotation(.5, 4, 'X') @ Matrix.Rotation(.5, 4, 'Y')):
        for i in range(6):
            V, N, T = [], [], []
            for a in range(7):
                for j in range(3): t = 2*pi*(i+j/2)/6; u = pi*a/6; n_ = (sin(u)*cos(t), sin(u)*sin(t), cos(u)); N.append(n_); V.append(tuple(.22*x for x in n_))
            for a in range(6):
                for j in range(2): b = a*3+j; T += [(b, b+3, b+4), (b, b+4, b+1)]
            garde(V, N, T, ('#ff3b46', '#ffffff', '#2f8bff', '#ffffff', '#ffd60a', '#ffffff')[i], nom='ballon')
    # château de sable
    sb = '#f2bd62'
    with groupe(Matrix.Translation((.68, -.32, .08))):
        pave((.56, .50, .24), (0, 0, .12), sb, .05, s=1, f=2, nom='château')
        for x, y, h, r in ((-.27, -.22, .36, .12), (.27, -.22, .36, .12), (0, .04, .56, .15)): tour([(r*1.1, 0), (r, .06), (r*.94, h-.05), (r*1.16, h-.03), (r*1.16, h+.06), (r*.8, h+.06), (r*.8, h), (0, h)], sb, (x, y, 0), seg=10, ang=45, nom='tour')
        tige((0, .04, .5), (0, .04, .90), .02, BOISC, 5); forme([(0, 0), (.20, .07), (0, .15)], .006, '#ff3b46', (.01, .04, .74), b=.012, s=1, nom='fanion')
# ---------- 3 : statue ----------
def statue():
    g = '#b9b0b4'; tour([(0, 0), (.98, 0), (1.03, .06), (1.0, .17), (.93, .21), (0, .21)], '#a39aa2', seg=26, ang=50, nom='socle'); tour([(.80, .20), (.865, .20), (.885, .24), (.865, .28), (.80, .28)], '#ffc61a', seg=24, ang=70, nom='anneau')
    S = Peau(.12); S.boite((0, .02, .98), (1.0, .84, 1.58), .26); S.boite((0, -.30, 1.42), (1.04, .34, .22), .09, .10); S.boite((0, -.44, 1.06), (.27, .34, .60), .10, .10, (.12, 0, 0)); S.boule((0, -.52, .84), (.21, .17, .12), .06); S.boite((0, -.40, .60), (.52, .24, .10), .05, .06); S.boite((0, -.38, .47), (.46, .22, .09), .045, .05); S.boite((0, -.34, .30), (.70, .30, .26), .12, .12)
    for s in (-1, 1): S.boite((s*.53, .02, 1.05), (.15, .26, .72), .07, .08)
    reduit(peau(S, (-.9, -.95, .1), (.9, .75, 2.0), .062, lambda V: melange('#8d8490', '#cfc7c6', (V[:, 2]-.1)/1.5), nom='moai'), 900)
    tour([(0, 1.66), (.50, 1.66), (.56, 1.72), (.56, 1.92), (.50, 1.99), (.29, 2.0), (.27, 2.12), (.21, 2.17), (0, 2.17)], '#e8493c', (0, .02, 0), seg=24, ang=48, nom='chapeau')
    for s in (-1, 1): forme(arrondi([(-.20, -.13), (.17, -.13), (.21, .12), (-.21, .12)], .06, 2), .03, '#ffc61a', (s*.255, -.515, 1.33), b=.035, s=1, nom='monture'); forme(arrondi([(-.165, -.095), (.14, -.095), (.17, .09), (-.17, .09)], .05, 2), .012, '#1a1224', (s*.255, -.57, 1.33), b=.022, s=1, dos=False, nom='verre'); forme([(-.05, -.06), (0, -.06), (.06, .05), (.01, .05)], .002, '#ffffff', (s*.255-.05, -.60, 1.335), b=.006, s=1, dos=False); pave((.05, .60, .05), (s*.535, -.24, 1.40), '#ffc61a', .015, s=1)
    pave((.14, .05, .05), (0, -.545, 1.38), '#ffc61a', .015, s=1)
    for i in range(12):
        a = 2*pi*i/12+.13; c = ('#ff2eaa', '#ffffff', '#ff8a1f', '#ffd60a')[i % 4]
        with groupe(Matrix.Translation((.66*cos(a), .58*sin(a), .34)) @ Matrix.Rotation(a+pi/2, 4, 'Z') @ Matrix.Rotation(rad(58), 4, 'X')): tour([(.165, -.02), (.15, .05), (.05, .075), (0, .075)], c, seg=10, ang=70, creux=lambda j, r: 1 if j % 2 else .66, nom='fleur'); tour([(.055, .06), (0, .11)], '#ffb800' if c != '#ffd60a' else '#ff5a1f', seg=6, ang=80)
    for s in (-1, 1): x, y = s*1.02, -.42; tige((x, y, 0), (x, y, 1.12), .065, BAMB, 8, 'torche'); tour([(.05, 1.06), (.15, 1.22), (.155, 1.28), (.10, 1.27), (0, 1.24)], '#7a3f1d', (x, y, 0), seg=12, ang=50); tour([(.10, 1.24), (.125, 1.34), (.085, 1.50), (.03, 1.64), (0, 1.70)], lambda V: melange('#ff6a12', '#ffe45a', 1-(V[:, 2]-1.24)/.46), (x, y, 0), seg=10, ang=90, fam='emis', nom='flamme')
# ---------- 4 : bateau ----------
def bateau():
    # coque : sections du tableau arrière (x < 0) à l'étrave
    ns, k = 11, 8; V, C_ = [], []
    def sec(u):
        w = .47*(1-max(0, (u-.42)/.58)**2.3)+.004; b = .02+.20*max(0, (u-.5)/.5)**2; h = .50+.17*u**2; x = -1.0+2.12*u; return x, w, b, h
    for i in range(ns):
        x, w, b, h = sec(i/(ns-1))
        for j in range(k+1): t = j/k; V.append((x+(.10*(t-.5) if i == ns-1 else 0), -w*(sin(pi/2*min(1, t*1.25))**.8 if t else 0)*(1+.10*t), b+(h-b)*t**1.5))
    n = k+1; bandes = (('#ff3b46', 0, 5), ('#ffffff', 5, k))
    for s in (1, -1):
        W = [(x, y*s, z) for x, y, z in V]; Xf, Nf, Tf = coins(W, [((i*n+j, (i+1)*n+j, (i+1)*n+j+1, i*n+j+1) if s > 0 else (i*n+j+1, (i+1)*n+j+1, (i+1)*n+j, i*n+j)) for i in range(ns-1) for j in range(k)], 60)
        if (Nf[:, 1]*-s).sum() < 0: Nf, Tf = -Nf, Tf[:, ::-1]
        nor = {tuple(np.round(v, 4)): q for v, q in zip(Xf, Nf)}
        for col, j0, j1 in bandes:    # deux bandes de couleur, séparation nette
            X, N, T = coins(W, [(i*n+j, (i+1)*n+j, (i+1)*n+j+1, i*n+j+1) for i in range(ns-1) for j in range(j0, j1)], 60); garde(X, np.array([nor[tuple(np.round(v, 4))] for v in X]), T, col, nom='coque')
        i0 = [(i*n+j, i*n+j+1, (i+1)*n+j+1, (i+1)*n+j) for i in range(0, 7) for j in range(4, k)]; X, N, T = coins([(x, y*s*.93, z) for x, y, z in V], i0, 60)
        if (N[:, 1]*s).sum() < 0: N, T = -N, T[:, ::-1]
        garde(X, N, T, '#e9dccb', nom='intérieur')
    # bourrelet, pont avant, fond et sièges
    bord = [(sec(i/12)[0], -sec(i/12)[1]*1.10, sec(i/12)[3]) for i in range(13)]; tube(bord+[(x, -y, z) for x, y, z in bord[-2::-1]], .045, '#ffc61a', seg=6, n=1, bouts=1, nom='liston')
    P = [(x, y) for x, y, z in bord if x > .22]; L_ = P+[(x, -y) for x, y in P[::-1]]; m = len(L_); X, N, T = coins([(x, y*.98, .515+.17*((x+1)/2.12)**2+.02) for x, y in L_], [list(range(m))], 50); garde(X, np.tile((0, 0, 1.), (len(X), 1)), T, '#fff6e6', nom='pont')
    pave((1.30, .84, .04), (-.38, 0, .30), BOISC, .01, s=1, nom='fond'); pave((.05, .98, .48), (-.98, 0, .30), '#ffffff', .02, s=1, nom='tableau')
    for x in (-.70, -.08): pave((.26, .72, .16), (x, 0, .42), '#12bfc4', .05, s=1, nom='siège'); pave((.09, .72, .30), (x-.13, 0, .56), '#12bfc4', .04, s=1)
    pave((.03, .78, .26), (.30, 0, .72), '#9be9ff', .012, (0, -.42, 0), s=1, nom='pare-brise'); pave((.05, .84, .05), (.36, 0, .60), '#ffffff', .02, s=1)
    pave((.24, .30, .30), (-1.12, 0, .74), '#2a1b36', .08, s=2, nom='moteur'); pave((.25, .31, .06), (-1.12, 0, .70), '#ff3b46', .02, s=1); pave((.10, .12, .52), (-1.12, 0, .36), '#2a1b36', .03, s=1)
    # ponton derrière
    for i in range(6): pave((.27, .62, .08), (-.72+i*.30, .86, .30), BOIS if i % 2 else '#bd7439', .03, s=1, nom='ponton')
    for x, y, h in ((-.80, .60, .62), (-.80, 1.12, .95), (.86, .60, .62), (.86, 1.12, .95)): baton((x, y, -.12), (x, y, h), .075, '#8a4c25', 8, 'pieu')
    tige((-.80, 1.12, .9), (-.80, 1.12, 1.50), .038, BAMB, 6); tige((.86, 1.12, .9), (.86, 1.12, 1.50), .038, BAMB, 6)
    G = [(-.80+1.66*t, 1.10, 1.46-.62*t*(1-t)) for t in [i/8 for i in range(9)]]; tube(G, .012, '#ffffff', seg=4, n=1, bouts=0)
    for i in range(8): x, y, z = [(a+b)/2 for a, b in zip(G[i], G[i+1])]; forme([(-.075, 0), (.075, 0), (0, -.17)], .004, ('#ff2eaa', '#ffd60a', '#12bfc4', '#ff3b46')[i % 4], (x, y, z), b=.008, s=1, nom='fanion')
    with groupe(Matrix.Translation((.30, .52, .38)) @ Matrix.Rotation(rad(82), 4, 'X')):
        for q in range(8): a0 = 2*pi*q/8; tube([(.17*cos(a0+pi/4*t/2), .17*sin(a0+pi/4*t/2), 0) for t in range(3)], .058, '#ff3b46' if q % 2 else '#ffffff', seg=6, n=1, bouts=0, nom='bouée')
BAT = []
for f, (x, y, z, rz, s) in ((paillote, (-1.95, .80, G0-.02, 8, .98)), (bar, (1.98, .80, G0-.02, -10, .93)), (plage, (-1.52, -1.55, -.01, 4, 1.0)), (statue, (.02, .95, G0-.02, 0, 1.0)), (bateau, (1.55, -1.72, .0, -14, .95))):
    f(); L = prends(); bouge(L, Matrix.Translation((x, y, z)) @ Matrix.Rotation(rad(rz), 4, 'Z') @ Matrix.Scale(s, 4)); BAT.append((L, (x, y, z)))
if __name__ == '__main__':
    T = SOCLE+[p for L, _ in BAT for p in L]; f = normalise(T); print('avant ombres', sum(len(p['T']) for p in T), '| socle', sum(len(p['T']) for p in SOCLE), [sum(len(p['T']) for p in L) for L, _ in BAT], round(time.time()-t0, 1), 's', flush=True)
    ombres(T, .16, .82, None, passes=1, tol=.30, lmin=.03, n=56)
    if '-d' in sys.argv: bilan(T)
    ecrit_grand('ile', [('socle', (0, 0, 0), SOCLE, None)]+[('batiment%d' % i, f(p), L, None) for i, (L, p) in enumerate(BAT)], vn=8, vc=8); print(round(time.time()-t0, 1), 's'); fini()
