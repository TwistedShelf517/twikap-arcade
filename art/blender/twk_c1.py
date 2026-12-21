
# accessoires en plus, communs aux villages 22 a 40
def ret_(ob):
    # surface ouverte : normales vers l'exterieur / le haut
    p = max(ob.data.polygons, key=lambda q: q.center.z)
    if p.normal.z < 0: ob.data.flip_normals()
    return ob
def bague(p, t, r, e, c, n=20, out=0, seg=6):
    t = Vector(t).normalized(); u = t.orthogonal().normalized(); v = t.cross(u); return tube([Vector(p)+u*r*cos(2*pi*i/n)+v*r*sin(2*pi*i/n) for i in range(n)], e, c, closed=True, seg=seg, out=out)
def colonne(x, y, h, r=.09, c='marbre', z=0., cap=None):
    d = cap or c; box((r*2.9, r*2.9, .05), (x, y, z+.025), c, bev=.008, out=.010); cyl(r*1.25, r*1.10, .05, (x, y, z+.05), d, seg=18, bev=.01, out=.009)
    raye([(0, 0), (r*1.02, 0), (r*.86, h-.20), (0, h-.20)], (c,), 9, (x, y, z+.10), sub=2, gonfle=-.12, out=.010); cyl(r*.90, r*1.35, .05, (x, y, z+h-.10), d, seg=18, bev=.01, out=.009); box((r*3.0, r*3.0, .05), (x, y, z+h-.025), d, bev=.008, out=.010)
def laurier(loc, r=.4, c='feuil', rot=(pi/2, 0, 0), n=8, ouv=.40, noeud='i_rouge'):
    L = Vector(loc); m = Euler(rot).to_matrix()
    for s in (-1, 1):
        A = [-pi/2+s*(pi-ouv)*i/n for i in range(n+1)]; tube([L+m@Vector((r*cos(a), r*sin(a), 0)) for a in A], r*.035, 'feuilf' if c == 'feuil' else c, seg=6, out=.006)
        for a in A[1:]:
            t = a+s*pi/2
            for q in (-.62, .62): b = t+q; ball(r*.20, L+m@Vector((r*cos(a)+r*.15*cos(b), r*sin(a)+r*.15*sin(b), .012)), c, sq=(1, .42, .30), rot=(m@Euler((0, 0, b)).to_matrix()).to_euler(), out=.008, u=10, v=6)
    if noeud:
        for s in (-1, 1): poly([(0, 0), (s*r*.34, r*.14), (s*r*.34, -r*.16)][::s], .03, noeud, L+m@Vector((0, -r, .02)), rot, out=.008)
        ball(r*.09, L+m@Vector((0, -r, .05)), noeud, out=.007, u=10, v=8)
def coeur(loc, s=.2, c='i_rouge', d=.06, rot=(pi/2, 0, 0), out=None):
    return poly([(s*16*sin(t)**3/17, s*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/17) for t in [-2*pi*i/28 for i in range(28)]], d, c, loc, rot, bev=.010, out=out)
def confettis(n=18, r=.8, z0=.5, z1=1.7, cols=('i_rose', 'i_jaune', 'i_cyan', 'i_vert', 'i_violet'), x=0, y=0, t=1.):
    for i in range(n): a, q = R.uniform(0, 2*pi), math.sqrt(R.random())*r; box((.085*t, .055*t, .014), (x+q*cos(a), y+q*sin(a)*.6, R.uniform(z0, z1)), R.choice(cols), rot=(R.uniform(0, 3), R.uniform(0, 3), R.uniform(0, 3)), bev=0, out=.006)
def marches(w, d, n, h, c, y=0., z=0., ret=.10):
    for i in range(n): box((w-2*ret*i, d-2*ret*i, h), (0, y, z+h*(i+.5)), c, bev=.015)
    return z+h*n
def feuille(p, a, L=.6, w=.12, c='feuil', e=.9, t=.22, nerv=None):
    # grande feuille arquee : p base, a angle au sol, e montee de depart, t retombee
    q = Vector(p); d = Vector((cos(a), sin(a), 0)); s = Vector((-sin(a), cos(a), 0)); Z = Vector((0, 0, 1)); bm = bmesh.new(); C = []; g = e
    for i in range(8): C.append(q.copy()); q = q+(d*cos(g)+Z*sin(g))*(L/7); g -= t
    W = (.22, .66, .95, 1., .90, .68, .38, .03); K = [(bm.verts.new(b-s*w*k), bm.verts.new(b-Z*w*.30*k), bm.verts.new(b+s*w*k)) for b, k in zip(C, W)]
    for a_, b_ in zip(K, K[1:]):
        for j in (0, 1): bm.faces.new((a_[j], a_[j+1], b_[j+1], b_[j]))
    g_ = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[v for v in g_['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, .024)); fin('poly', bm, c, out=.010, angle=45); return C
def brins(x, y, z=.08, s=1., c=('pailleu', 'poilr')):
    for i in range(6): a = 2*pi*i/6+x*9; tube([(x, y, z), (x+.03*s*cos(a), y+.03*s*sin(a), z+.13*s), (x+.10*s*cos(a), y+.10*s*sin(a), z+.20*s)], [.022*s, .018*s, .003], c[i % 2], seg=5, out=.007)
def bulles(P, c='verre2'):
    for x, y, z, r in P: ball(r, (x, y, z), c, out=.009, u=14, v=10); ball(r*.24, (x-r*.34, y-r*.82, z+r*.38), 'i_blanc', out=0, u=8, v=6)
def hautforme(loc, r=.3, h=.5, c='nuit', rb='i_rouge', rot=(0, 0, 0)):
    L = Vector(loc); m = Euler(rot).to_matrix(); lathe([(0, 0), (r*1.58, 0), (r*1.68, r*.06), (r*1.58, r*.12), (r*1.02, r*.14), (r*.95, h*.5), (r*1.08, h*.97), (r*1.03, h), (0, h)], c, loc, rot, seg=32); cyl(r*1.06, r*1.0, h*.22, L+m@Vector((0, 0, r*.12)), rb, rot=rot, seg=32, bev=0, out=.010)
def feu_camp(x, y, z=.08, s=1.):
    for i in range(7): a = 2*pi*i/7; roc((x+.19*s*cos(a), y+.19*s*sin(a), z+.02), .055*s, 'pierre')
    for a in (.3, 1.35, 2.4): d = Vector((cos(a), sin(a), 0))*.17*s; tube([Vector((x, y, z+.05))-d, Vector((x, y, z+.05))+d], .032*s, 'boisf', seg=8, out=.009)
    flamme((x, y, z+.05), .62*s)
def bougie(x, y, z, h=.25, r=.05, c='creme'): cyl(r, r, h, (x, y, z), c, seg=14, bev=.01, out=.010); flamme((x, y, z+h), r*3.6)
def corde_(a, b, r=.012, creux=.10, c='corde'):
    a, b = Vector(a), Vector(b); return tube([a.lerp(b, i/12)-Vector((0, 0, creux*4*(i/12)*(1-i/12))) for i in range(13)], r, c, seg=6, out=.005)

# --- animaux et personnages : les etoiles tournent autour de LEUR tete, et le decor du fond ne penche pas
_beg1 = begin
def begin(name, pos, yaw=0., s=1.): CUR['fond'] = []; CUR['tete'] = None; return _beg1(name, pos, yaw, s)
def decor(n0): CUR.setdefault('fond', []).extend(CUR['list'][n0:])
def _tete(f, g):
    def w(*a, **k):
        r = f(*a, **k)
        if CUR.get('tete') is None: CUR['tete'] = Vector(g(r))
        return r
    return w
quad = _tete(quad, lambda r: r['h']); perso = _tete(perso, lambda r: r[0]); oiseau = _tete(oiseau, lambda r: r[0]); robot = _tete(robot, lambda r: r)
def sonner(cote=1, pen=11, mats_=None, bas=None):
    b0 = .17 if bas is None else bas; F = set(CUR.get('fond') or []); base = [o for o in CUR['list'] if o in F or zminmax(o)[1] <= b0+.02]; L = [o for o in CUR['list'] if o not in set(base)]; rx = R.uniform(-3, 3); T = CUR.get('tete')
    tourne(L, (-cote*.30, 0, b0), (rx, cote*pen, 0), (0, 0, -.03))
    if T is None: m = max(L, key=lambda o: zminmax(o)[1]); M = _M(m); T = sum(((M@v.co) for v in m.data.vertices), Vector())/len(m.data.vertices); T.z = hauteur()-.20
    else: p = Vector((-cote*.30, 0, b0)); T = Matrix.Translation(p+Vector((0, 0, -.03)))@Euler((rad(rx), rad(cote*pen), 0)).to_matrix().to_4x4()@Matrix.Translation(-p)@Vector(T)
    for o in base:
        if o not in F: coupe(o, (cote*.50, -.34, .05), (cote*.80, -.56, .22), 'pierref')
    for o in L:
        if R.random() < .35 and max(o.dimensions) > .15: suie([o], R.uniform(.70, .84))
    dg = bpy.context.evaluated_depsgraph_get(); A = []
    for o in L:
        if len(o.data.polygons) > 20: bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(_M(o)); A.append(BVHTree.FromBMesh(bm)); bm.free()
    n = 0
    for t in range(40):
        r = surf(T.x+R.uniform(-.55, .30)*(1 if T.x > .1 else .6), T.z*R.uniform(.38, .80), A)
        if r and r[1].y < -.55 and n < 2 and (r[0]-T).length > .24: pansement(r[0]+r[1]*.012, r[1], 1. if n == 0 else .8); n += 1
    for i in range(5): a = 2*pi*i/5+.4; etoile((T.x+.36*cos(a), T.y+.20*sin(a)-.08, T.z+.34+.05*sin(a)), .085 if i % 2 else .068, 'i_jaune', .03, out=.009)
    debris(6, mats_ or ('pierre', 'pierref', 'boisc'), roc_=6); fumee((-cote*.62, .30, .30), .95, 5, (-cote*.05, .03))
def secteur(r0, r1, z0, z1, a0, a1, c, n=30, out=.010, z2=None):
    # anneau partiel (tribune) ; z2 = hauteur au bord interieur
    bm = bmesh.new(); z2 = z1 if z2 is None else z2; K = []
    for i in range(n+1): a = rad(a0+(a1-a0)*i/n); d = Vector((cos(a), sin(a), 0)); K.append([bm.verts.new(d*r0+Vector((0, 0, z0))), bm.verts.new(d*r1+Vector((0, 0, z0))), bm.verts.new(d*r1+Vector((0, 0, z1))), bm.verts.new(d*r0+Vector((0, 0, z2)))])
    for p, q in zip(K, K[1:]):
        for j in range(4): bm.faces.new((p[j], p[(j+1) % 4], q[(j+1) % 4], q[j]))
    bm.faces.new(K[0][::-1]); bm.faces.new(K[-1]); return fin('lathe', bm, c, out=out, angle=40)
def ligne_(P, r, c, closed=False): return tube(P, r, c, seg=6, closed=closed, out=0)
def bbasket(loc, r):
    L = Vector(loc); ball(r, loc, 'i_orange', u=26, v=16)
    for t in ((0, 0, 0), (pi/2, 0, .5), (pi/2, 0, .5+pi/2)): m = Euler(t).to_matrix(); ligne_([L+m@Vector((r*1.004*cos(a), r*1.004*sin(a), 0)) for a in [2*pi*i/32 for i in range(32)]], r*.045, 'charb', True)
def bfoot(loc, r):
    L = Vector(loc); ball(r, loc, 'i_blanc', u=32, v=20); f = (1+5**.5)/2; V = [Vector(v).normalized() for a in (-1, 1) for b in (-f, f) for v in ((0, a, b), (a, b, 0), (b, 0, a))]; m = Euler((.35, .2, .3)).to_matrix(); V = [m@v for v in V]; bm = bmesh.new(); E = 1.108
    for v in V:
        nb = [w for w in V if w is not v and (w-v).length < 1.2]; u = (nb[0]-v*nb[0].dot(v)).normalized(); w = v.cross(u); c = bm.verts.new(v*r*1.012); pr = None; K = []
        for k in (1, 2, 3):
            rg = []
            for j in range(20): t = 2*pi*j/20; q = .37*cos(rad(36))/cos((t % rad(72))-rad(36))*k/3; rg.append(bm.verts.new((v+u*q*cos(t)+w*q*sin(t)).normalized()*r*1.012))
            K.append(rg)
        for j in range(20):
            bm.faces.new((c, K[0][j], K[0][(j+1) % 20])); [bm.faces.new((K[i][j], K[i+1][j], K[i+1][(j+1) % 20], K[i][(j+1) % 20])) for i in (0, 1)]
        for q in nb:
            if V.index(q) > V.index(v): ligne_([L+v.lerp(q, t).normalized()*r*1.004 for t in (.33, .42, .5, .58, .67)], r*.016, 'poilg')
    fin('pent', bm, 'charb', loc, out=0, angle=80)

def tete_(H, t, peau='i_peau', dort=False):
    # tete avec visage (yeux fermes si dort)
    H = Vector(H); ball(t, H, peau, sq=(1, .95, .95), u=26, v=16)
    for q in (-1, 1):
        if dort: ligne_([H+Vector((q*t*.36+t*.17*cos(a), -t*(.90-.05*abs(cos(a))), t*.04-t*.10*sin(a))) for a in [pi*i/6 for i in range(7)]], t*.045, 'i_noir')
        else: ball(t*.165, H+Vector((q*t*.36, -t*.86, t*.05)), 'i_noir', sq=(.80, .5, 1.25), out=0, u=12, v=8); ball(t*.05, H+Vector((q*t*.36-t*.05, -t*.955, t*.14)), 'i_blanc', out=0, u=8, v=6)
    joues(H, t); sourire(H, t)
    if CUR.get('tete') is None: CUR['tete'] = H
    return H
def corail(x, y, z=.08, s=1., c='coral'):
    p = Vector((x, y, z))
    for a, l, e in ((.3, .36, .06), (2.2, .30, .58), (4.1, .29, .62), (5.6, .24, .95)):
        d = Vector((sin(e)*cos(a), sin(e)*sin(a), cos(e))); m = p+d*l*s*.55+Vector((0, 0, .03*s)); q = p+d*l*s+Vector((0, 0, .06*s)); tube([p, m, q], [.056*s, .046*s, .036*s], c, seg=8, out=.009); ball(.046*s, q, c, out=.009, u=10, v=8); g = m+Vector((cos(a+1.4)*.10, sin(a+1.4)*.10, .13))*s; tube([m, g], [.040*s, .030*s], c, seg=8, out=.009); ball(.038*s, g, c, out=.009, u=10, v=8)
def algue(x, y, z=.08, hh=.5, c='algue', s=1.): tube([(x+.05*s*sin(i*1.3+x*5), y+.03*s*cos(i), z+hh*i/8) for i in range(9)], [.040*s*(1-i/9.5) for i in range(9)], c, seg=6, out=.008)
def coquille(loc, r=.3, c='cremer', rot=(pi/2, 0, 0), n=7):
    # coquille Saint-Jacques en eventail
    m = Euler(rot).to_matrix(); L = Vector(loc); A = [rad(18+144*i/(n*4)) for i in range(n*4+1)]; poly([(-.16*r, 0), (.16*r, 0)]+[(r*(1+.05*abs(sin(pi*i/4)))*cos(a), r*(1+.05*abs(sin(pi*i/4)))*sin(a)) for i, a in enumerate(A)], .10*r, c, loc, rot, bev=.02*r)
    for i in range(n): a = rad(18+144*(i+.5)/n); tube([L+m@Vector((.10*r*cos(a), .10*r*sin(a), .11*r)), L+m@Vector((.60*r*cos(a), .60*r*sin(a), .15*r)), L+m@Vector((.98*r*cos(a), .98*r*sin(a), .09*r))], [.03*r, .06*r, .07*r], c, seg=8, out=.007)
    box((.42*r, .14*r, .12*r), L+m@Vector((0, .02*r, .05*r)), c, rot=rot, bev=.02*r, out=.009)
