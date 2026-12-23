# voiture.py : la voiture rouge de Carnage (coupé « sedan-sports » de trois_autos.py, version fine) → voiture.glb
from grand import *
lire = lambda n: open(next(d+n for d in (ART+'/', ART+'/jeux3d/') if os.path.exists(d+n)), encoding='utf-8').read(); ns = {}; t0 = time.time()
for x in ('twk_lib.py', 'twk_b1.py', 'twk_b2.py', 'twk_b3.py', 'twk_b4.py', 'twk_b5.py', 'twk_b6.py', 'twk_b7.py', 'twk_b8.py'): exec(compile(lire(x), x, 'exec'), ns)
ns['setup'](); ns['poser'](); ns['lib'] = lambda q, g=ns: exec(compile(lire(q), q, 'exec'), g); ns['lib']('trois_voitures.py'); ns['begin']('s_x', (0, 0, 0), 0)
# carrosserie : deux niveaux de lissage au lieu de trois ; pare-chocs, plaque et reflets peints refaits ou retirés ici
fin0 = ns['lisse3']; ns['lisse3'] = lambda bm, niv, m=3: fin0(bm, min(niv, 2), m)
SURF = {}; c0 = ns['coque3']; k0 = ns['cabine']; p0 = ns['plaque']
def coque(*a, **k): SURF['c'] = c0(*a, **k); return SURF['c']
def cabine(*a, **k): SURF['k'] = k0(*a, **dict(k, refl=False)); return SURF['k']
def plaque(S, coins, col='acier', ep=.018, nu=3, nv=2, *a, **k): return p0(S, coins, col, ep, min(nu, 3), min(nv, 3), *a, **k)
a0 = ns['ailes']; ns['ailes'] = lambda S, ws, wr, ar, **k: a0(S, ws, wr, ar, **dict(k, larg=.034 if wr < .31 else .058))
ns.update(coque3=coque, cabine=cabine, plaque=plaque, bande=lambda *a, **k: None, immat=lambda *a, **k: None, roue3=lambda *a, **k: None)
f, peint, o = ns['VOIT']['sedan-sports']; ns['ETAT']['hd'] = True; ns['debut3'](peint); info = f(); S = SURF['c']
ROUGE = '#cc0f1c'; FAM = {'peint': 'laque', 'laque': 'laque', 'verre': 'laque', 'metal': 'metal', 'mat': 'mat', 'lum': 'emis', 'stop': 'emis', 'decal': 'mat'}
TEINTE = {'verre': '#0b1722', 'noir': '#1f1b27', 'nuit': '#0d0a12', 'noirl': '#17131d', 'acier': '#7d848d', 'fer': '#3d4149', 'stop': '#ff2a1a', 'phare': '#fff8e6', 'pharef': '#ffe39a', 'orm': '#f5b83c'}
PC.clear()
for (no, sym), P in ns['P3'].items():
    for V, F, NN, C, U in P:
        for k in sorted(set(C)):
            D, X, N, T = {}, [], [], []
            for f_, nn, c in zip(F, NN, C):
                if c != k: continue
                ids = []
                for i, n in zip(f_, nn):
                    q = (i, round(n[0], 2), round(n[1], 2), round(n[2], 2))
                    if q not in D: D[q] = len(X); X.append(V[i]); N.append(n)
                    ids.append(D[q])
                T += [(ids[0], ids[i], ids[i+1]) for i in range(1, len(ids)-1)]
            fam, hx = ns['COUL'][k]; p = garde(X, N, T, ROUGE if k == 'peint' else TEINTE.get(k, hx), FAM[fam], nom=k)
            if k == 'peint' and len(p['T']) > 700:
                reduit(p, .53*len(p['T'])); m = np.abs(p['V'][:, 0]) < .012; p['V'][m, 0] = 0; p['N'][m, 0] = 0; p['N'] /= np.linalg.norm(p['N'], axis=1, keepdims=True)
            if sym: bouge(copie([p]), MIR)
# pare-chocs en boudin noir, posés contre le nez et l'arrière
def boudin(P, rx, rz, col='#1f1b27', fam='mat', seg=10):
    P = lisse(P, 2); V, F, L = [], [], []; m = len(P); C = []
    for i in range(m): t = P[min(i+1, m-1)]-P[max(i-1, 0)]; C.append((P[i], Vector((t[1], -t[0], 0)).normalized(), 1.))
    e0, e1 = (Vector(P[0])-Vector(P[1])).normalized(), (Vector(P[-1])-Vector(P[-2])).normalized(); b = [(sin(pi/2*k/4), cos(pi/2*k/4)) for k in range(5)]
    C = [(Vector(P[0])+e0*rx*c, C[0][1], s) for s, c in b[:-1]]+C+[(Vector(P[-1])+e1*rx*c, C[-1][1], s) for s, c in b[:-1][::-1]]
    for p, n, s in C:
        L.append(len(V)); V += [Vector(p)+n*rx*s*cos(2*pi*k/seg)+Vector((0, 0, rz*s*np.sign(sin(2*pi*k/seg))*abs(sin(2*pi*k/seg))**.7)) for k in range(seg)]
    for a, b_ in zip(L, L[1:]):
        for k in range(seg): F.append((b_+k, b_+(k+1) % seg, a+(k+1) % seg, a+k))
    X, N, T = coins(V, F, 75); return garde(X, N, T, col, fam, nom='pare-chocs')
sv = ns['suit']; boudin([(x, -1.392+.235*abs(x/.735)**2.6, .235) for x in (-.735, -.62, -.42, -.2, 0, .2, .42, .62, .735)], .070, .062)
ar = [(x, y-.004, .33) for x, y, z in sv(S, [-.60, -.3, 0, .3, .60], .34, .02, 'ar')]; boudin([(-.745, 1.17, .33)]+ar+[(.745, 1.17, .33)], .060, .085)
# plaque jaune à étoile
q = S.ar(0, .50)[0]; bloc((.30, .03, .10), (0, q.y+.006, .50), '#ffd60a', .014, s=1, fam='plastique'); forme(etoile(.036, .48, ar=.006, n=1), .003, '#2b0636', (0, q.y+.021, .498), (pi/2, 0, pi), .003, 1, False)
CORPS = PC[:]; PC.clear()
def roue(r, w):
    # roue gauche, axe x, face vers +x
    h = w/2; ri = r*.655; n = 42; ax = (0, pi/2, 0); G = '#1c1822'
    P = [(ri*.97, -h*.80), (r*.86, -h*1.0), (r*.955, -h*.86), (r, -h*.50), (r, -h*.13), (r*.965, -h*.08), (r*.965, h*.08), (r, h*.13), (r, h*.50), (r*.955, h*.86), (r*.86, h*1.02), (ri*1.03, h*1.0)]
    tour(P, G, (0, 0, 0), ax, n, 38, 'mat', nom='pneu')
    tour([(r*.785, h*1.024), (r*.755, h*1.024)], '#ffffff', (0, 0, 0), ax, n, 80, 'mat', nom='liseré')
    tour([(ri*.985, h*.78), (ri*1.05, h*.98), (ri*1.0, h*1.04), (ri*.93, h*.95), (ri*.885, h*.62), (ri*.88, h*.10)], '#e6e9f2', (0, 0, 0), ax, n, 48, 'metal', nom='jante')
    tour([(ri*.885, h*.36), (ri*.885, h*.06), (ri*.30, h*.06), (0, h*.06)], '#0f0c14', (0, 0, 0), ax, 24, 40, 'mat', nom='fond', dedans=True)
    tour([(ri*.66, h*.07), (ri*.66, h*.20), (ri*.64, h*.22), (ri*.30, h*.22)], '#7d848d', (0, 0, 0), ax, 32, 40, 'metal', nom='disque')
    for i in range(5):
        a = 2*pi*i/5; i0 = len(PC); W0, W1 = ri*.155, ri*.125; C = arrondi([(ri*.10, -W0), (ri*.52, -W1*.80), (ri*.93, -W1*1.55), (ri*.93, W1*1.55), (ri*.52, W1*.80), (ri*.10, W0)], ri*.10, 1); forme(C, .0001, '#d3d8e4', (0, 0, 0), (0, 0, 0), ri*.05, 2, False, 'metal', 50, nom='branche')
        for p in PC[i0:]:
            # le rayon suit une pente : plus haut au moyeu
            u = np.clip(p['V'][:, 0]/ri, 0, 1); p['V'][:, 2] += h*(.86-.16*u); bas = p['V'][:, 2] < h*(.86-.16*u)+ri*.012; p['V'][bas, 2] = h*.10
            X, N, T = coins(p['V'].tolist(), p['T'].tolist(), 42); p.update(V=X, N=N, T=T, C=np.tile(lin('#d3d8e4'), (len(X), 1)))
        bouge(PC[i0:], Matrix.Rotation(pi/2, 4, 'Y') @ Matrix.Rotation(a, 4, 'Z'))
    tour([(ri*.27, h*.40), (ri*.27, h*.96), (ri*.245, h*1.02), (ri*.16, h*1.04)], '#e6e9f2', (0, 0, 0), ax, 20, 48, 'metal', nom='moyeu'); tour([(ri*.165, h*1.02), (ri*.16, h*1.10), (ri*.12, h*1.17), (0, h*1.20)], ROUGE, (0, 0, 0), ax, 16, 60, 'laque', nom='cabochon')
    for i in range(5): a = 2*pi*(i+.5)/5; tour([(ri*.045, h*.62), (ri*.045, h*.80), (0, h*.86)], '#e6e9f2', (0, ri*.40*sin(a), ri*.40*cos(a)), ax, 8, 50, 'metal', nom='écrou')
    for p in PC: p['passes'] = int(p['nom'] == 'branche')
    L = PC[:]; PC.clear(); return L
R = []
for i, (y, r, x) in enumerate(((info['ws'][0], info['wr'], info['x']), (info['ws'][1], info['wrb'], info['xb']))):
    for g in (1, -1): L = roue(r, .25); bouge(L, Matrix.Translation((x*g, y, r)) @ (Matrix.Identity(4) if g > 0 else Matrix.Rotation(pi, 4, 'Z'))); R.append((L, (x*g, y, r)))
if __name__ == '__main__':
    T = CORPS+[p for L, _ in R for p in L]; f = normalise(T); PV = [tuple(f(p)) for _, p in R]
    # corps : ombres calculées avec les roues en place ; chaque roue : calculée seule, pour que son ombre tourne avec elle
    ombres(CORPS+[dict(p) for L, _ in R for p in L], .26, .85, 0., .6, passes=1, tol=.24, lmin=.03)
    for L, _ in R: ombres(L, .10, .8, None, passes=1, tol=.2, lmin=.02)
    if '-d' in sys.argv: bilan(CORPS); bilan(R[0][0])
    ecrit_grand('voiture', [('corps', (0, 0, 0), CORPS, None)]+[('roue%d' % i, PV[i], L, None) for i, (L, _) in enumerate(R)]); print(round(time.time()-t0, 1), 's'); fini()
