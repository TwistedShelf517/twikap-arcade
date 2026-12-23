# heros.py : les deux héros, bras levés (le garçon au bob, la fille à la crête) → heros.glb
from grand import *
t0 = time.time(); PC.clear(); NOIR = '#17131d'
def prends(): L = PC[:]; PC.clear(); return L
def bandes(prof, cols, c=(0, 0, 0), rot=(0, 0, 0), seg=36, vec=(1, 1, 1), nom='', n=2):
    # forme tournée lisse à bandes de couleur nettes : prof = [(rayon, hauteur)…], cols = une couleur par intervalle
    Q = lisse(prof, n); m = len(Q); t = np.gradient(Q, axis=0); nr = np.stack([t[:, 1], -t[:, 0]], 1); nr /= np.maximum(np.linalg.norm(nr, axis=1, keepdims=True), 1e-9); L = []
    if (nr[:, 0]*Q[:, 0]).sum() < 0: nr = -nr
    a = 2*pi*np.arange(seg)/seg; ca, sa = np.cos(a), np.sin(a); i = 0
    while i < len(cols):
        j = i
        while j+1 < len(cols) and cols[j+1] == cols[i]: j += 1
        R_ = range(i*n, (j+1)*n+1); V = np.vstack([np.stack([Q[r, 0]*ca, Q[r, 0]*sa, np.full(seg, Q[r, 1])], 1) for r in R_]); N = np.vstack([np.stack([nr[r, 0]*ca, nr[r, 0]*sa, np.full(seg, nr[r, 1])], 1) for r in R_]); T = []
        for r in range(len(R_)-1):
            for k in range(seg): b, d = r*seg+k, r*seg+(k+1) % seg; T += [(b, d, d+seg), (b, d+seg, b+seg)]
        L.append(pose(garde(V*np.array(vec), N/np.array(vec), T, cols[i], nom=nom), c, rot)); i = j+1
    return L
def axe(d): return tuple(Vector(d).to_track_quat('Z', 'Y').to_euler())
def balai(P, L, H, col, seg=12, fam='plastique', ex=.55, nom=''):
    # section arrondie (demi-épaisseur L, demi-hauteur H) le long d'un chemin horizontal, bouts arrondis
    P = np.array(P, float); m = len(P); C = [(P[0], .55, 0), (P[0], .86, 0)]+[(P[i], 1, i) for i in range(m)]+[(P[-1], .86, m-1), (P[-1], .55, m-1)]; V, F, o = [], [], []
    tg = [(Vector(P[min(i+1, m-1)])-Vector(P[max(i-1, 0)])).normalized() for i in range(m)]; av = [-L, -L*.45]+[0]*m+[L*.45, L]
    for (p, s, i), d in zip(C, av):
        n_ = Vector((tg[i].y, -tg[i].x, 0)); V += [Vector(p)+tg[i]*d+n_*L*s*np.sign(cos(a))*abs(cos(a))**ex+Vector((0, 0, H*s*np.sign(sin(a))*abs(sin(a))**ex)) for a in (2*pi*(k+.5)/seg for k in range(seg))]
    q = len(C); F = [[k for k in range(seg)][::-1]]+[(a*seg+k, a*seg+(k+1) % seg, (a+1)*seg+(k+1) % seg, (a+1)*seg+k) for a in range(q-1) for k in range(seg)]+[[(q-1)*seg+k for k in range(seg)]]; X, N, T = coins(V, F, 60); g = np.cross(X[T[:, 1]]-X[T[:, 0]], X[T[:, 2]]-X[T[:, 0]]); M_ = X[T].mean(1); z = np.array([P[np.argmin(((P-x)**2).sum(1))] for x in M_])
    if (g*(M_-z)).sum() < 0: N, T = -N, T[:, ::-1]
    return garde(X, N, T, col, fam, nom=nom)
def colle(S, C, dec, col, r=3, nom=''):
    # motif posé sur la peau : contour (x, z) projeté depuis l'avant
    C = np.array(C); c = C.mean(0); n = len(C); G = np.vstack([c[None]]+[c+(C-c)*k/r for k in range(1, r+1)]); P = np.stack([G[:, 0], np.full(len(G), -.75), G[:, 1]], 1)
    for _ in range(60): P[:, 1] += np.clip(S.d(P), -.05, .2)*.8
    N = S.grad(P); N /= np.linalg.norm(N, axis=1, keepdims=True); T = [(0, 1+k, 1+(k+1) % n) for k in range(n)]+[t for q in range(r-1) for k in range(n) for t in ((1+q*n+k, 1+(q+1)*n+k, 1+(q+1)*n+(k+1) % n), (1+q*n+k, 1+(q+1)*n+(k+1) % n, 1+q*n+(k+1) % n))]; return garde(P+N*dec, N, T, col, nom=nom, passes=0)
def colle_bande(S, A, B, dec, col, nom=''):
    # bande posée entre deux lignes (x, z) de même longueur
    n = len(A); G = np.vstack([A, (np.array(A)+np.array(B))/2, B]); P = np.stack([G[:, 0], np.full(len(G), -.75), G[:, 1]], 1)
    for _ in range(60): P[:, 1] += np.clip(S.d(P), -.05, .2)*.8
    N = S.grad(P); N /= np.linalg.norm(N, axis=1, keepdims=True); T = [t for q in (0, 1) for k in range(n-1) for t in ((q*n+k, q*n+k+1, (q+1)*n+k+1), (q*n+k, (q+1)*n+k+1, (q+1)*n+k))]; return garde(P+N*dec, N, T, col, nom=nom, passes=0)
def tongue(c, s, col, br, rz=0):
    P = [(-.10, -.30), (-.02, -.335), (.07, -.31), (.115, -.22), (.10, -.08), (.115, .06), (.15, .19), (.13, .29), (.05, .345), (-.05, .335), (-.125, .26), (-.14, .12), (-.12, -.04), (-.135, -.2)]
    Q = lisse([(x*s, y*s) for x, y in P], 2, True)
    with groupe(Matrix.Translation(c) @ Matrix.Rotation(pi+rz, 4, 'Z')):
        forme([tuple(q) for q in Q], .018, '#ffffff', (0, 0, .032), (0, 0, 0), .014, 1, True, nom='semelle'); forme([tuple(q*.985) for q in Q], .014, col, (0, 0, .070), (0, 0, 0), .016, 1, False, nom='tong')
        for q in (-1, 1): tube([(q*.108, -.045, .070), (q*.100, .035, .150), (q*.055, .100, .208), (q*.008, .140, .186), (0, .146, .11)], .025, br, seg=7, n=2, bouts=0, nom='bride')
def tete(peau_):
    S = Peau(.10); S.boule((0, 0, 1.565), (.432, .41, .405)); [S.boule((s*.17, -.15, 1.42), .235, .20) for s in (-1, 1)]; [S.boule((s*.425, .02, 1.525), (.070, .090, .115), .05) for s in (-1, 1)]; S.boule((0, -.418, 1.482), (.072, .062, .064), .035)
    reduit(peau(S, (-.6, -.6, 1.05), (.6, .55, 2.05), .034, peau_, nom='tête'), 1050); t = np.linspace(-1, 1, 15); W = .205; haut = [(x*W, 1.408-.034*(1-x*x)) for x in t]; bas = [(x*W, 1.408-.170*(1-abs(x)**2.4)**.62) for x in t[::-1][1:-1]]
    colle(S, haut+bas, .004, '#7a1230', 3, 'bouche'); x = .150; a_ = np.linspace(-1, 1, 11); colle_bande(S, [(a*x, 1.407-.034*(1-(a*x/W)**2)) for a in a_], [(a*x*.93, 1.407-.034*(1-(a*x/W)**2)-.044*(1-.55*abs(a)**6)) for a in a_], .0075, '#ffffff', 'dents'); colle(S, [(.105*cos(a), 1.272+.038*sin(a)*(1 if sin(a) > 0 else .72)) for a in np.linspace(0, 2*pi, 16, endpoint=False)], .0075, '#ff6f8e', 1, 'langue')
def jambes(short, ourlet, peau_, col, br):
    S = Peau(.05); S.boule((0, 0, .69), (.238, .205, .16)); [S.tube([(s*.112, 0, .62), (s*.165, -.005, .36)], [.128, .172], .06) for s in (-1, 1)]; S.aj(lambda p: p[:, 2]-.372, .035, True); reduit(peau(S, (-.42, -.35, .3), (.42, .35, .95), .034, short, nom='short'), 620)
    if ourlet: [bandes([(.12, .362), (.178, .360), (.190, .378), (.188, .412), (.15, .426)], [ourlet]*4, (s*.1655, -.003, 0), seg=24, n=1, nom='ourlet') for s in (-1, 1)]
    for s in (-1, 1):
        S = Peau(.05); S.tube([(s*.166, 0, .42), (s*.168, 0, .25), (s*.170, .005, .13)], [.086, .080, .076]); S.boule((s*.172, -.055, .137), (.088, .135, .064), .06); S.boule((s*.150, -.178, .133), (.046, .048, .044), .02); [S.boule((s*(.200+.034*k), -.176+.022*k, .124), (.027, .036, .033), .012) for k in (0, 1)]; reduit(peau(S, (min(s*.03, s*.33), -.3, .04), (max(s*.03, s*.33), .15, .42), .020, peau_, nom='jambe'), 400); tongue((s*.175, -.055, 0), .62, col, br, -s*.06)
def bras(s, manche, bord, peau_, K, H):
    # épaule, coude K, main H (côté gauche du personnage : s = 1)
    E = Vector((.225, 0, 1.03)); K, H = Vector(K), Vector(H); d = (K-E).normalized(); L = (K-E).length*.92; q = axe(d); bandes([(.0, -.105), (.055, -.095), (.098, -.05), (.115, .02), (.120, L*.55), (.127, L*.80), (.131, L*.94), (.128, L), (.105, L+.008), (.06, L-.012)], [manche]*5+[bord]*4, tuple(E), q, 24, nom='manche', n=1)
    a = (H-K).normalized(); ex = Vector((1, 0, 0)); ex = (ex-a*ex.dot(a)).normalized(); av = a.cross(ex)*1.; av = av if av.y < 0 else -av; f = lambda x, y, z: tuple(H+ex*x+av*y+a*z)
    tube([tuple(E+d*.20), tuple(K.lerp(E, .10)+a*.01), tuple(K.lerp(H, .22)), tuple(K.lerp(H, .55)), tuple(K.lerp(H, .93))], .076, peau_, [1.05, 1.04, .98, .90, .84], 14, 3, 0, nom='avant-bras')
    # poing : paume ronde, quatre doigts repliés, pouce par-dessus
    S = Peau(.04); S.boule(f(0, .004, .022), (.121, .112, .118)); [S.tube([f(-.057+.057*k, .050, .134), f(-.057+.057*k, .106, .078), f(-.057+.057*k, .120, .012), f(-.057+.057*k, .116, -.03)], [.014, .014, .013, .010], .052, 4, True) for k in range(3)]
    S.tube([f(-.118, .030, -.022), f(-.098, .100, -.050), f(-.010, .126, -.046)], [.041, .042, .037], .034, 4)
    lo, hi = np.array(H)-.24, np.array(H)+.24; reduit(peau(S, lo, hi, .0175, peau_, nom='poing'), 780); L_ = prends(); return L_ if s > 0 else bouge(L_, MIR)
# ---------- garçon ----------
PG, PF = '#f6bd90', '#d58f5e'; BLEU, BLEUF = '#2486ff', '#1f3fc0'
def garcon():
    tete(PG); R_ = '#ff3b3b'
    with groupe(Matrix.Translation((0, .02, 1.705)) @ Matrix.Rotation(-.07, 4, 'X')):
        bandes([(0, .425), (.17, .421), (.285, .392), (.338, .325), (.368, .205), (.392, .130), (.425, .078), (.52, .016), (.592, -.046), (.580, -.064), (.44, .000), (.38, .03)], [R_]*4+['#ffffff']+[R_]*6, seg=42, nom='bob', n=2)
        bandes([(0, .043), (.052, .042), (.062, .032), (.064, 0)], [R_]*3, (0, -.408, .172), (pi/2-.16, 0, 0), 20, nom='écusson', n=1); bandes([(.05, .030), (.085, .030), (.098, .018), (.100, -.02)], ['#ffffff']*3, (0, -.402, .171), (pi/2-.16, 0, 0), 26, nom='écusson', n=1)
    S = Peau(.06); [S.boule((x, y, 1.60), (.115, .11, .13)) for x, y in ((-.36, .16), (.36, .16), (-.22, .30), (.22, .30), (0, .36))]; reduit(peau(S, (-.6, -.05, 1.35), (.6, .6, 1.8), .034, '#5b3218', nom='cheveux'), 200)
    # lunettes : deux verres épais, pont, branches
    for s in (-1, 1):
        M_ = Matrix.Translation((s*.172, -.392, 1.600)) @ Matrix.Rotation(s*.30, 4, 'Z') @ Matrix.Rotation(-.05, 4, 'X'); G = arrondi([(-.135, -.080), (.120, -.080), (.140, .072), (-.140, .072)] if s > 0 else [(-.120, -.080), (.135, -.080), (.140, .072), (-.140, .072)], .055, 4)
        with groupe(M_): forme(G, .030, NOIR, b=.024, s=3, nom='monture'); forme([(x*.86, y*.80) for x, y in G], .004, '#3c2a78', (0, -.050, 0), b=.009, s=2, dos=False, nom='verre'); forme([(-.075, -.045), (-.035, -.045), (.012, .042), (-.028, .042)], .001, '#9be7ff', (0, -.0615, 0), b=.003, s=1, dos=False, nom='reflet'); forme([(-.012, -.045), (.004, -.045), (.050, .042), (.034, .042)], .001, '#9be7ff', (0, -.0615, 0), b=.003, s=1, dos=False, nom='reflet')
        tube([(s*.285, -.345, 1.615), (s*.405, -.20, 1.62), (s*.452, .02, 1.605)], .026, NOIR, seg=8, n=3, bouts=1, nom='branche')
    tube([(-.055, -.432, 1.622), (0, -.452, 1.632), (.055, -.432, 1.622)], .026, NOIR, seg=8, n=2, bouts=1, nom='pont')
    bandes([(.13, .60), (.250, .63), (.281, .705), (.281, .780), (.272, .855), (.262, .910), (.244, .982), (.190, 1.09), (.085, 1.155), (0, 1.16)], [BLEU]*2+['#ffffff']+[BLEU]+['#ffffff']+[BLEU]*4, seg=28, vec=(1, .90, 1), nom='maillot')
    jambes(BLEUF, '#3f6bff', PG, '#ffd21f', '#ff4b3e'); return prends()
# ---------- fille ----------
ROSE, TURQ, VIO = '#ff3fa6', '#1fd6cf', '#8a35ff'
def fille():
    tete(PF); S = Peau(.03); S.boule((0, .045, 1.625), (.452, .435, .425)); S.boule((0, -.47, 1.43), (.50, .42, .44), .02, creux=True)
    cr = reduit(peau(S, (-.6, -.55, 1.12), (.6, .6, 2.15), .030, '#6420c9', nom='crâne'), 580)
    S = Peau(.055); n = 6
    for i in range(n):
        a = rad(58+25*i); c = Vector((0, .045, 1.625)); d = Vector((0, -cos(a), sin(a))); L = (.24, .33, .39, .37, .30, .22)[i]; b = c+d*.40; e = c+d*(.42+L)+Vector((0, .13*L/.4, 0)); S.tube([b-d*.08, b+d*L*.45, e], [.128, .098, .020], n=5)
    S2 = S; F_ = Peau(); F_.aj(lambda p: S2.d(p*np.array((1.28, 1, 1)))/1.28); reduit(peau(F_, (-.25, -.75, 1.4), (.25, 1.15, 2.65), .028, lambda V: melange('#7a22f0', '#e07bff', (np.linalg.norm(V-np.array((0, .045, 1.625)), axis=1)-.44)/.34), nom='crête'), 760)
    # visière lumineuse
    A = [rad(-90+t) for t in np.linspace(-74, 74, 17)]; balai([(.455*cos(a), .02+.452*sin(a), 1.602) for a in A], .034, .094, NOIR, 12, nom='visière'); A = [rad(-90+t) for t in np.linspace(-56, 56, 15)]; balai([(.482*cos(a), .02+.479*sin(a), 1.606) for a in A], .012, .036, '#c9fbff', 6, 'emis', nom='lumière')
    for s in (-1, 1): bandes([(0, .075), (.055, .072), (.082, .05), (.088, .02), (.088, -.05)], ['#ff4fd0', '#ffffff', '#ffffff', '#ffffff'], (s*.44, .06, 1.585), (0, s*pi/2, 0), 20, nom='écouteur', n=1)
    bandes([(.13, .595), (.262, .612), (.292, .668), (.290, .730), (.280, .800), (.262, .910), (.236, 1.005), (.175, 1.105), (.085, 1.155), (0, 1.16)], ['#ffffff']*3+[ROSE]*6, seg=28, vec=(1, .90, 1), nom='sweat')
    S = Peau(.05); S.tube([(-.17, -.13, 1.115), (-.235, .02, 1.125), (-.15, .19, 1.13), (0, .245, 1.12), (.15, .19, 1.13), (.235, .02, 1.125), (.17, -.13, 1.115)], [.040, .062, .082, .092, .082, .062, .040], n=4); reduit(peau(S, (-.4, -.3, .95), (.4, .42, 1.3), .03, ROSE, nom='capuche'), 320)
    for s in (-1, 1): tube([(s*.085, -.190, 1.075), (s*.095, -.238, .985), (s*.088, -.254, .915)], .014, '#ffffff', seg=7, n=2, bouts=1, nom='cordon'); boule(.024, (s*.087, -.256, .905), '#ffffff', s=1, nom='cordon')
    forme(etoile(.075, .5, ar=.012, n=2), .004, '#ffd60a', (0, -.254, .845), (pi/2+.06, 0, 0), .014, 1, False, nom='étoile'); jambes(TURQ, '#ffffff', PF, '#ffd21f', '#ff3fa6'); return prends()
def place(L, x, y, rz): return bouge(L, Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rad(rz), 4, 'Z'))
P = {}; EP = (.225, 0, 1.03)
for nom, f, x, y, rz, man, bo, pe, (Kg, Hg), (Kd, Hd) in (('garcon', garcon, -.85, -.02, 7, BLEU, '#ffffff', PG, ((.585, .0, 1.255), (.735, -.05, 1.80)), ((.600, .0, 1.225), (.790, -.06, 1.74))), ('fille', fille, .815, .02, -7, ROSE, '#ffffff', PF, ((.555, .0, 1.270), (.665, -.05, 1.83)), ((.560, .0, 1.27), (.700, -.05, 1.80)))):
    M_ = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rad(rz), 4, 'Z'); P[nom] = (place(f(), x, y, rz), (0, 0, 0)); P[nom+'_bras_g'] = (place(bras(1, man, bo, pe, Kg, Hg), x, y, rz), tuple(M_ @ Vector(EP))); P[nom+'_bras_d'] = (place(bras(-1, man, bo, pe, Kd, Hd), x, y, rz), tuple(M_ @ Vector((-EP[0], EP[1], EP[2]))))
P['garcon'] = (P['garcon'][0], (-.85, -.02, 0)); P['fille'] = (P['fille'][0], (.815, .02, 0))
if __name__ == '__main__':
    T = [p for L, _ in P.values() for p in L]; f = normalise(T); print('avant ombres', sum(len(p['T']) for p in T), {k: sum(len(p['T']) for p in L) for k, (L, _) in P.items()}, round(time.time()-t0, 1), 's', flush=True)
    ombres(T, .20, .78, 0., .4, passes=1, tol=.24, lmin=.022)
    if '-d' in sys.argv: bilan(T)
    ecrit_grand('heros', [(k, f(p), L, k.split('_')[0] if '_' in k else None) for k, (L, p) in P.items()]); print(round(time.time()-t0, 1), 's'); fini()
