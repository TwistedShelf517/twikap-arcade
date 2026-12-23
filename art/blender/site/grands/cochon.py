# cochon.py : la tirelire cochon rose et sa pièce → cochon.glb
from grand import *
t0 = time.time(); PC.clear(); p, f, s, j = '#ff55b8', '#f03aa2', '#a3126b', '#ffcf14'; a, b, c = 1.29, 1.20, 1.27
def prends(): L = PC[:]; PC.clear(); return L
# corps : ventre, pattes et tête fondus en une seule peau ; tête tournée vers nous
TE = Matrix.Translation((-.98, -.70, -.12)) @ Matrix.Rotation(rad(-38), 4, 'Z') @ Matrix.Rotation(rad(-10), 4, 'X'); TI = np.array(TE.inverted().to_3x3()); TT = np.array(TE.translation); lo = lambda P: (P-TT)@TI.T
def ell(q, r): r = np.array(r); u = np.linalg.norm(q/r, axis=1); v = np.linalg.norm(q/r**2, axis=1); return u*(u-1)/np.maximum(v, 1e-9)
S = Peau(.12); S.boule((0, 0, 0), (a, b, c)); PATTES = [(x, y) for x in (-.62, .64) for y in (-.52, .52)]
for x, y in PATTES: S.tube([(x, y, -.62), (x*1.03, y*1.02, -1.42)], [.355, .34], .20, 2)
S.aj(lambda P: ell(lo(P), (.92, .80, .81)), .13)
for s_ in (-1, 1): S.aj(lambda P, s_=s_: ell(lo(P)-np.array((s_*.40, -.36, -.33)), (.40, .38, .32)), .22)
GR = (0, -.80, -.12)
def groin(P): q = lo(P)-np.array(GR); d = np.hypot(q[:, 0]/1.22, q[:, 2])*1.05-.285; h = np.abs(q[:, 1])-.20; return np.hypot(np.maximum(d+.09, 0), np.maximum(h+.09, 0))+np.minimum(np.maximum(d, h)+.09, 0)-.09
S.aj(groin, .07)
CORPS_S = S; reduit(peau(S, (-2.3, -2.3, -1.95), (1.6, 1.6, 1.5), .08, p, nom='corps'), 5600)
# sabots
for x, y in PATTES: tour([(0, -1.70), (.27, -1.70), (.345, -1.67), (.385, -1.60), (.392, -1.50), (.385, -1.44), (.355, -1.415), (.30, -1.41)], f, (x*1.03, y*1.02, 0), seg=30, ang=70, nom='sabot')
# visage
n0 = len(PC)
for x in (-1, 1): boule(.082, (x*.135, GR[1]-.195, GR[2]+.005), s, (.80, .36, 1.32), s=3, nom='narine')
for x in (-1, 1):
    boule(.285, (x*.375, -.585, .305), '#ffffff', s=5, nom='blanc'); d = Vector((-x*.05, -1, .06)).normalized(); q = Vector((x*.375, -.585, .305))+d*.172; boule(.158, q, '#1a0b26', (1, .86, 1.06), s=4, nom='pupille'); boule(.050, q+d*.112+Vector((-.048, 0, .056)), '#ffffff', s=2, clair=True, nom='reflet'); boule(.024, q+d*.135+Vector((.050, 0, -.050)), '#ffffff', s=1, clair=True, nom='reflet')
bouge(PC[n0:], TE); n0 = len(PC)
RT = np.array(TE.to_3x3())
def surface(x, z, dec=0.):
    # point de la peau vu de face, dans le repère de la tête
    P = np.array([[x, -2.4, z]]); mo = lambda P: P@RT.T+TT
    for _ in range(90): P[:, 1] += np.clip(CORPS_S.d(mo(P)), -.05, .3)*.8
    q = mo(P); g = CORPS_S.grad(q)[0]; return Vector(q[0])+Vector(g/np.linalg.norm(g))*dec
tube([tuple(surface(x, z, .004)) for x, z in ((-.50, -.36), (-.39, -.49), (-.21, -.585), (0, -.62), (.21, -.585), (.39, -.49), (.50, -.36))], .032, s, [.6, 1, 1, 1, 1, 1, .6], 10, 3, 2, nom='sourire')
for x in (-1, 1): boule(.040, surface(x*.512, -.345, .0), s, s=2, nom='fossette')
# joues
for x in (-1, 1):
    q = surface(x*.62, -.13, .0); g = CORPS_S.grad(np.array([q]))[0]; tour([(.145, -.010), (.135, .012), (.09, .020), (0, .024)], '#ff8fd2', tuple(q), tuple(Vector(g).to_track_quat('Z', 'Y').to_euler()), 24, 80, vec=(1, .78, 1), nom='joue')
# oreilles repliées
for x in (-1, 1):
    S = Peau(.08); M_ = TE @ Matrix.Translation((x*.57, -.10, .66)) @ Matrix.Rotation(x*rad(30), 4, 'Y') @ Matrix.Rotation(rad(12), 4, 'X'); I_ = np.array(M_.inverted().to_3x3()); D_ = np.array(M_.translation); T3 = np.array([(-.27, -.10), (.27, -.10), (x*.07, .40)])
    def tri(P, D_=D_, I_=I_, T3=T3):
        q = (P-D_)@I_.T; d = np.full(len(q), 1e9); sg = np.full(len(q), -1.); e_ = [T3[(i+1) % 3]-T3[i] for i in range(3)]; o = np.sign(e_[0][0]*e_[2][1]-e_[0][1]*e_[2][0])*-1; w2 = []
        for i in range(3): w = q[:, [0, 2]]-T3[i]; e = e_[i]; h = np.clip(w@e/(e@e), 0, 1); d = np.minimum(d, ((w-h[:, None]*e)**2).sum(1)); w2.append(o*(e[0]*w[:, 1]-e[1]*w[:, 0]) > 0)
        d2 = np.sqrt(d)*np.where(w2[0] & w2[1] & w2[2], -1, 1); return np.hypot(np.maximum(d2, 0), np.maximum(np.abs(q[:, 1]+.10*(q[:, 2]-.1)**2)-.025, 0))+np.minimum(np.maximum(d2, np.abs(q[:, 1])-.025), 0)-.075
    S.aj(tri); S.aj(lambda P, D_=D_, I_=I_, x=x: ell((P-D_)@I_.T-np.array((x*.012, -.135, .10)), (.155, .085, .21)), .05, True); q = Vector((x*.012, -.03, .10))
    e = reduit(peau(S, tuple(D_-.75), tuple(D_+.75), .045, p, nom='oreille'), 620); q_ = (e['V']-D_)@I_.T; k = np.linalg.norm((q_-np.array((x*.012, -.135, .10)))/np.array((.155, .085, .21)), axis=1); e['C'] = melange(f, p, (k-1.0)/.10)*np.where((k < 1.12)[:, None], .86, 1)
# queue en tire-bouchon
Q = [(1.12, -.10, .16), (1.32, -.10, .20)]+[(1.40+.40*i/20, -.10+.17*sin(2*pi*1.7*i/20), .31+.17*i/20-.17*cos(2*pi*1.7*i/20)) for i in range(21)]; tube(Q, .088, p, [1.25, 1.15]+[1-.40*i/20 for i in range(21)], 12, 2, 3, nom='queue')
# étoiles bombées sur les flancs
def etoile3d(c, n_, R, h, col, tour_=0., N1=5, N2=6):
    P = arrondi([((R if i % 2 == 0 else R*.54)*cos(pi/2+pi*i/5), (R if i % 2 == 0 else R*.54)*sin(pi/2+pi*i/5)) for i in range(10)], R*.20, 3); P = [Vector(q) for q in P]; m = len(P); V = [(0, 0, h)]; F = []
    for k in range(1, N2+1): t = k/N2; V += [(q.x*t, q.y*t, h*max(0, 1-t**2.6)**.62) for q in P]
    V += [(q.x*1.0, q.y*1.0, -.12) for q in P]; F = [(0, 1+i, 1+(i+1) % m) for i in range(m)]+[(1+(k-1)*m+i, 1+k*m+i, 1+k*m+(i+1) % m, 1+(k-1)*m+(i+1) % m) for k in range(1, N2+1) for i in range(m)]; X, N, T = coins(V, F, 80); return pose(garde(X, N, T, col, nom='étoile'), tuple(c), tuple((Vector(n_).to_track_quat('Z', 'Y').to_matrix() @ Matrix.Rotation(tour_, 3, 'Z')).to_euler()))
for y in (-1, 1): q = Vector((.40 if y < 0 else 0, 0, .06)); q.y = y*b*(1-(q.x/a)**2-(q.z/c)**2)**.5; g = Vector((q.x/a**2, q.y/b**2, q.z/c**2)); etoile3d(q-g.normalized()*.035, g, .50, .13, j, rad(-6) if y < 0 else 0)
# fente : cadre jaune, fond noir en retrait
FY = -.20; FZ = c*(1-(FY/b)**2)**.5; FENTE = Vector((.10, FY, FZ+.05)); inc = rad(24)    # cadre penché vers l'avant : l'ouverture se voit de face
def stade(l, r, n=10): A = [(l+cos(-pi/2+pi*i/n)*r, sin(-pi/2+pi*i/n)*r) for i in range(n+1)]; return A+[(-x, -y) for x, y in A]
with groupe(Matrix.Translation(FENTE) @ Matrix.Rotation(inc, 4, 'X')):
    ST = stade(.42, .20); tube([(x, y, 0) for x, y in ST], .088, j, None, 14, 1, 0, ferme=True, nom='cadre'); X = [(x*1.0, y*1.0) for x, y in stade(.42, .27)]; m = len(X); V = [(x, y, z) for z in (-.02, -.12, -.22, -.42) for x, y in X]; X_, N, T = coins(V, [(q*m+i, q*m+(i+1) % m, (q+1)*m+(i+1) % m, (q+1)*m+i) for q in range(3) for i in range(m)], 60)
    if (N[:, :2]*X_[:, :2]).sum() < 0: N, T = -N, T[:, ::-1]
    garde(X_, N, T, j, nom='jupe', entier=True); garde([(x, y, .012) for x, y in stade(.42, .16)], [(0, 0, 1)]*22, [(0, i, i+1) for i in range(1, 21)], '#12021a', 'mat', nom='trou')['ombre'] = False
CORPS = prends()
# pièce dorée à étoile, debout au-dessus de la fente
R = .50; EP = .072; n = 60; cr = lambda q, r: (.965 if q % 2 else 1.) if r > R*.985 else 1.
tour([(0, -EP*.72), (R*.70, -EP*.72), (R*.735, -EP*.80), (R*.77, -EP*1.12), (R*.80, -EP*1.2), (R*.93, -EP*1.2), (R*.975, -EP*1.05), (R, -EP*.72), (R, EP*.72), (R*.975, EP*1.05), (R*.93, EP*1.2), (R*.80, EP*1.2), (R*.77, EP*1.12), (R*.735, EP*.80), (R*.70, EP*.72), (0, EP*.72)], '#ffc21a', (0, 0, 0), (pi/2, 0, 0), n, 46, creux=cr, nom='pièce')
for x in (0, pi):
    with groupe(Matrix.Rotation(x, 4, 'Z')): forme(etoile(R*.52, .50, ar=.03, n=3), .02, '#fff0a8', (0, -EP*.72, 0), b=.045, s=3, dos=False, nom='étoile')
CP = FENTE+Vector((0, 0, .30)); PIECE = prends(); bouge(PIECE, Matrix.Translation(CP))
if __name__ == '__main__':
    T = CORPS+PIECE; f_ = normalise(T); print('avant ombres', sum(len(q['T']) for q in T), round(time.time()-t0, 1), 's', flush=True)
    ombres(T, .24, .80, 0., .5, passes=1, tol=.10, lmin=.02, seuls=(range(len(CORPS), len(T)),))
    if '-d' in sys.argv: bilan(T)
    ecrit_grand('cochon', [('corps', (0, 0, 0), CORPS, None), ('piece', f_(CP), PIECE, None)]); g_ = lambda v: [round(float(q), 3) for q in (v[0], v[2], -v[1])]
    ech = float(np.linalg.norm(f_((1, 0, 0))-f_((0, 0, 0)))); print('FENTE (three.js)', g_(f_(FENTE)), 'inclinaison rx', round(math.degrees(inc), 1), '° ; ouverture', round(.84*ech+.32*ech, 3), 'x', round(.32*ech, 3), '; pièce : diamètre', round(2*R*ech, 3), 'épaisseur', round(2.4*EP*ech, 3), 'centre', g_(f_(CP))); print(round(time.time()-t0, 1), 's'); fini()
