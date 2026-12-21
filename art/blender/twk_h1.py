
# accessoires des villages 3 a 21
def plaque(k, n='n_cyan', n2='n_rose', r=.88, c='nuit'):
    dalle(r, .12, c, 8); anneau(r*.84, .124, .020, n, out=.006)
    if k == 3: anneau(r*.66, .124, .014, n2, out=.005); [ball(.045, (r*.90*cos(a), r*.90*sin(a), .13), n2, out=.007, u=10, v=8) for a in [pi/8+pi*i/4 for i in range(8)]]
def bulbe(loc, r, c, h=None, c2='or'):
    h = h or r*1.9; x, y, z = loc; cyl(r*.90, r*.90, r*.14, (x, y, z), c2, seg=24, bev=.008, out=.010); lathe([(0, 0), (r*.80, 0), (r*1.0, h*.18), (r*1.02, h*.32), (r*.84, h*.54), (r*.40, h*.76), (r*.12, h*.92), (0, h)], c, (x, y, z+r*.12), seg=28); tube([(x, y, z+r*.12+h*.95), (x, y, z+r*.12+h*1.16)], r*.055, c2, seg=8, out=.008); ball(r*.13, (x, y, z+r*.12+h*1.12), c2, out=.008, u=10, v=8)
def arche(loc, w, h, cadre='or', fond='nuitf', rz=0, rond=False):
    m = Euler((0, 0, rz)).to_matrix(); L = Vector(loc)
    P = lambda s, q: [(-w/2*s, 0), (w/2*s, 0)]+([(w/2*s*cos(a), h-w/2+w/2*s*sin(a)) for a in [pi*i/12 for i in range(13)]] if rond else [(w/2*s, h*.55*q), (w/2*s*1.06, h*.66*q), (w/2*s*.80, h*.82*q), (0, h*q), (-w/2*s*.80, h*.82*q), (-w/2*s*1.06, h*.66*q), (-w/2*s, h*.55*q)])
    poly(P(1.30, 1.10), .04, cadre, L, (pi/2, 0, rz), out=.010); poly(P(1., 1.), .02, fond, L+m@Vector((0, -.035, 0)), (pi/2, 0, rz), out=0)
def pixels(loc, dess, u, cols, inc=0., rz=0, e=.02):
    # petit dessin en carres lumineux ; dess = lignes de texte, '.' = vide
    m = Euler((inc, 0, rz)).to_matrix(); L = Vector(loc); H = len(dess); W = len(dess[0])
    for r, l in enumerate(dess):
        for c, q in enumerate(l):
            if q != '.': box((u*.94, e, u*.94), L+m@Vector(((c-(W-1)/2)*u, 0, ((H-1)/2-r)*u)), cols[q], rot=(inc, 0, rz), bev=0, out=0)
def marches(n, w, y, z, d=.13, h=.055, c='gresc', x=0):
    for i in range(n): box((w+.10*i, d, h*(n-i)), (x, y-d*(i+.5), z+h*(n-i)/2-h*n+h*n), c, bev=.008, out=.010)
def tapis(x, y, z, L, W, rz=0, c='tissur', b='or'):
    m = Euler((0, 0, rz)).to_matrix(); box((L, W, .025), (x, y, z), b, rot=(0, 0, rz), bev=.004, out=.009); box((L*.84, W*.74, .02), (x, y, z+.010), c, rot=(0, 0, rz), bev=0, out=0); box((L*.40, W*.34, .02), (x, y, z+.016), b, rot=(0, 0, rz), bev=0, out=0)
    for s in (-1, 1):
        for i in range(5): p = Vector((x, y, z))+m@Vector((s*(L/2+.03), -W/2+W*(i+.5)/5, 0)); box((.06, W/9, .015), p, 'creme', rot=(0, 0, rz), bev=0, out=.005)
def cadeau(x, y, z=0, s=.26, c='i_rouge', r='i_jaune', rz=.3):
    box((s, s, s*.86), (x, y, z+s*.43), c, rot=(0, 0, rz), bev=.012); box((s*1.03, s*.20, s*.89), (x, y, z+s*.43), r, rot=(0, 0, rz), bev=.004, out=.006); box((s*.20, s*1.03, s*.89), (x, y, z+s*.43), r, rot=(0, 0, rz), bev=.004, out=.006)
    for q in (-1, 1): ball(s*.17, (x+q*s*.17, y, z+s*.96), r, sq=(1.25, .5, .75), rot=(0, -q*.5, 0), out=.008, u=12, v=8)
    ball(s*.08, (x, y, z+s*.93), r, out=.007, u=8, v=6)
def feu_camp(x, y, z=0, s=1.):
    for i in range(3): a = pi*i/3+.2; tube([(x-.20*s*cos(a), y-.20*s*sin(a), z+.03), (x+.20*s*cos(a), y+.20*s*sin(a), z+.07)], .035*s, 'boisf', seg=8)
    for i in range(7): a = 2*pi*i/7; roc((x+.27*s*cos(a), y+.27*s*sin(a), z+.03), .06*s)
    flamme((x, y, z+.05), .62*s)
def pot(x, y, z=0, s=1., c='terre', plante=None):
    lathe([(q*s, w*s) for q, w in ((0, 0), (.09, 0), (.15, .12), (.14, .22), (.10, .27), (.13, .31), (.11, .31), (0, .26))], c, (x, y, z), seg=18, out=.010)
    if plante:
        for i in range(5): a = 2*pi*i/5; tube([(x, y, z+.26*s), (x+.07*s*cos(a), y+.07*s*sin(a), z+.42*s), (x+.16*s*cos(a), y+.16*s*sin(a), z+.48*s)], [.030*s, .026*s, .004], plante, seg=6, out=.007)
def selle(q, c='tissur', b='or', w=.24):
    B = q['B']; ball(1., (q['x'], 0, q['zc']), b, sq=(w*1.12, B[1]*1.035, B[2]*1.035), u=28, v=16); ball(1., (q['x'], 0, q['zc']), c, sq=(w, B[1]*1.075, B[2]*1.07), out=0, u=28, v=16)

def tete(H):
    # marque la tete : les etoiles de la version cassee tournent autour
    CUR['tete'] = min([o for o in CUR['list'] if max(o.dimensions) > .12], key=lambda o: (o.location-Vector(H)).length)
def sonner(cote=1, pen=11, mats_=None, bas=None):
    b0 = .17 if bas is None else bas; base = [o for o in CUR['list'] if zminmax(o)[1] <= b0+.02]; L = [o for o in CUR['list'] if o not in base]; tourne(L, (-cote*.30, 0, b0), (R.uniform(-3, 3), cote*pen, 0), (0, 0, -.03))
    for o in base: coupe(o, (cote*.50, -.34, .05), (cote*.80, -.56, .22), 'pierref')
    for o in L:
        if R.random() < .35 and max(o.dimensions) > .15: suie([o], R.uniform(.70, .84))
    bpy.context.view_layer.update(); T = []
    for o in L:
        if len(o.data.polygons) > 20: bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(_M(o)); T.append(BVHTree.FromBMesh(bm)); bm.free()
    H = hauteur(); n = 0; m = CUR.get('tete'); m = m if m in L else max(L, key=lambda o: zminmax(o)[1]); M = _M(m); C = sum(((M@v.co) for v in m.data.vertices), Vector())/len(m.data.vertices); Z = zminmax(m)[1]
    for t in range(30):
        r = surf(C.x*.6+R.uniform(-.30, .30), Z*R.uniform(.34, .76), T)
        if r and r[1].y < -.55 and n < 2: pansement(r[0]+r[1]*.012, r[1], 1. if n == 0 else .8); n += 1
    for i in range(5): a = 2*pi*i/5+.4; etoile((C.x+.36*cos(a), C.y+.20*sin(a)-.05, Z+.14+.05*sin(a)), .085 if i % 2 else .065, 'i_jaune', .03, out=.009)
    CUR['tete'] = None; debris(6, mats_ or ('pierre', 'pierref', 'boisc'), roc_=6); fumee((-cote*.62, .30, .30), .95, 5, (-cote*.05, .03))
def calme(j=.012):
    # moins de pieces de travers quand c'est casse (facades avec plein de fenetres)
    if BR['on']: BR['on'] = j
def lame(C, W, e, c, ep=.022):
    # feuille ou plume : ligne C, largeurs W, direction de largeur e
    bm = bmesh.new(); e = Vector(e); Rw = [(bm.verts.new(Vector(p)-e*w-Vector((0, 0, w*.35))), bm.verts.new(Vector(p)+Vector((0, 0, .012))), bm.verts.new(Vector(p)+e*w-Vector((0, 0, w*.35)))) for p, w in zip(C, W)]
    for q, g in zip(Rw, Rw[1:]):
        for j in (0, 1): bm.faces.new((q[j], g[j], g[j+1], q[j+1]))
    g = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[v for v in g['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, ep)); return fin('poly', bm, c, out=.010, angle=40)
def feuille(x, y, z, a, L=.40, w=.10, h=.26, c='feuil'):
    d = Vector((cos(a), sin(a), 0)); lame([Vector((x, y, z))+d*L*f+Vector((0, 0, h*sin(pi*f*.80))) for f in (0, .2, .45, .7, .9, 1.)], [w*q for q in (.2, .75, 1., .82, .42, .03)], (-sin(a), cos(a), 0), c)
def touffe(x, y, z=.08, n=5, L=.32, a0=-2.6, a1=-.5, c=('feuil', 'feuilf')):
    for i in range(n): feuille(x, y, z, a0+(a1-a0)*i/(n-1), L*(1 if i % 2 else .8), L*.26, L*.75, c[i % len(c)])
def grande_fleur(loc, r=.4, c='i_rose', c2='i_rouge', n=5, inc=.95, coeur='i_jaune', pistil=True):
    M = Euler((inc, 0, 0)).to_matrix(); L = Vector(loc)
    for i in range(n): a = 2*pi*i/n+pi/2; q = M@Euler((0, 0, a)).to_matrix()@Euler((0, -.28, 0)).to_matrix(); ball(r*.46, L+q@Vector((r*.54, 0, r*.04)), c, sq=(1.12, .86, .20), rot=q.to_euler(), out=.011, u=20, v=10); ball(r*.24, L+q@Vector((r*.28, 0, r*.10)), c2, sq=(1.1, .62, .18), rot=q.to_euler(), out=0, u=14, v=8)
    if pistil:
        P = [L, L+M@Vector((0, 0, r*.40)), L+M@Vector((0, r*.10, r*.80))]; tube(P, r*.07, coeur, seg=10, out=.009); [ball(r*.055, P[2]+M@Vector((r*.09*cos(a), r*.09*sin(a), r*.02)), coeur, out=.006, u=8, v=6) for a in [2*pi*i/6 for i in range(6)]]
    else: ball(r*.24, L+M@Vector((0, 0, r*.10)), coeur, sq=(1, 1, .6), rot=M.to_euler(), out=.010, u=16, v=10)
def papillon(loc, s=.12, c='i_cyan', rz=.3):
    L = Vector(loc); m = Euler((.5, 0, rz)).to_matrix(); tube([L-m@Vector((0, s*.4, 0)), L+m@Vector((0, s*.4, 0))], s*.09, 'encre', seg=6, out=.005)
    for q in (-1, 1): ball(s*.42, L+m@Vector((q*s*.42, s*.18, s*.12)), c, sq=(1, .9, .14), rot=(m@Euler((0, -q*.5, 0)).to_matrix()).to_euler(), out=.007, u=12, v=8); ball(s*.30, L+m@Vector((q*s*.34, -s*.26, s*.08)), c, sq=(1, .9, .14), rot=(m@Euler((0, -q*.5, 0)).to_matrix()).to_euler(), out=.007, u=12, v=8)
def banane(loc, s=.3, rz=0., inc=0.):
    m = Euler((inc, 0, rz)).to_matrix(); L = Vector(loc); tube2([L+m@Vector((s*(t-.5), 0, s*.55*(2*t-1)**2)) for t in [i/12 for i in range(13)]], lambda t: s*(.045+.105*sin(pi*min(1, max(0, t)))**.7), ['i_jaune'], seg=10, out=.010); ball(s*.07, L+m@Vector((s*.52, 0, s*.60)), 'boisf', out=.007, u=8, v=6)
def pagode(x, y, z, W=1., n=3, c='creme', t='tuilef', hm=.32, red=.76, bord='or', bois='tissur', fen='lampe', ht=.24):
    for i in range(n):
        w = W*red**i; box((w*.80, w*.72, hm), (x, y, z+hm/2), c, bev=.012)
        for q in (-1, 1): box((.05, .05, hm), (x+q*w*.385, y-w*.35, z+hm/2), bois, bev=.006, out=.009); box((w*.17, .02, hm*.46), (x+q*w*.22, y-w*.365, z+hm*.54), fen, bev=0, out=.008); box((.02, w*.17, hm*.46), (x+w*.405, y+q*w*.17, z+hm*.54), fen, bev=0, out=.008)
        z += hm; r = w*.80; lathe([(r*1.04, .06), (r*.92, 0), (r*.66, ht*.42), (r*.44, ht), (0, ht)], t, (x, y, z), (0, 0, pi/4), seg=4, angle=30)
        for a in [pi/4+pi/2*j for j in range(4)]: tube([(x+r*k*cos(a), y+r*k*sin(a), z+q) for k, q in ((1.08, .085), (.92, .025), (.66, ht*.44), (.44, ht+.02))], .024, bord, seg=8, out=.008)
        z += ht*.86
    return z
def botte(x, y, z=0, s=1., rz=.4):
    m = Euler((pi/2, 0, rz)).to_matrix(); L = Vector((x, y, z+.16*s)); cyl(.16*s, .16*s, .26*s, L+m@Vector((0, 0, -.13*s)), 'paille' if False else 'or', rot=(pi/2, 0, rz), seg=22, bev=.02*s); [tube([L+m@Vector((.163*s*cos(a), .163*s*sin(a), q*s)) for a in [2*pi*i/22 for i in range(22)]], .012*s, 'boisc', closed=True, seg=6, out=0) for q in (-.06, .06)]; [tube([L+m@Vector((r_*s*cos(a), r_*s*sin(a), .131*s)) for a in [2*pi*i/18 for i in range(18)]], .007*s, 'boisc', closed=True, seg=5, out=0) for r_ in (.05, .10)]
def pans(P, D, y, z, c, e=.055):
    for a, b in zip(P, P[1:]): a, b = Vector((a[0], 0, a[1])), Vector((b[0], 0, b[1])); d = b-a; box((d.length*1.08, D, e), (a+b)/2+Vector((0, y, z)), c, rot=(0, -math.atan2(d.z, d.x), 0), bev=.012, out=.011)

def rond(k, c='vert', r=.94, h=.10): lathe([(0, h), (r*.82, h), (r*.96, h*.7), (r, .02), (r*.98, 0), (0, 0)], c, seg=40)
def banniere(x, y, z, w=.18, h=.46, c='tissur', c2='or', rz=0, motif=True):
    # z = haut de la banniere
    m = Euler((0, 0, rz)).to_matrix(); L = Vector((x, y, z)); poly([(-w/2, -h*.80), (0, -h), (w/2, -h*.80), (w/2, 0), (-w/2, 0)], .02, c, L, (pi/2, 0, rz), out=.009); box((w*1.25, .035, .035), L+Vector((0, 0, .005)), c2, rot=(0, 0, rz), bev=.006, out=.008)
    if motif: etoile(L+m@Vector((0, -.022, -h*.40)), w*.30, c2, .010, (pi/2, 0, rz), out=.004)
def laurier(loc, r=.5, c='or', n=8, a0=-1.25):
    L = Vector(loc)
    for s in (-1, 1):
        tube([L+Vector((s*r*sin(-a0*0+t), 0, -r*cos(t))) for t in [2.55*i/14 for i in range(15)]], r*.030, c, seg=6, out=.006)
        for i in range(n): t = .25+2.25*i/(n-1); p = L+Vector((s*r*sin(t), -.02, -r*cos(t))); [ball(r*.15, p+Vector((s*sin(t)*q*r*.11, 0, -cos(t)*q*r*.11)), c, sq=(.42, .28, 1.), rot=(0, s*(pi-t)-s*q*.55+0, 0), out=.007, u=10, v=8) for q in (-1, 1)]
def stetson(H, t, c='brun', b='tissur', inc=0.):
    H = Vector(H); ball(t*1.55, H+Vector((0, 0, t*.52)), c, sq=(1.02, .84, .10), rot=(inc, 0, 0), u=26, v=12); lathe([(t*.80, 0), (t*.76, t*.48), (t*.62, t*.72), (t*.30, t*.66), (0, t*.60)], c, H+Vector((0, 0, t*.55)), (inc, 0, 0), seg=24); anneau(t*.80, 0, t*.075, b, n=24); o = CUR['list'][-1]; o.location = H+Vector((0, 0, t*.68)); o.rotation_euler = (inc, 0, 0)
def cheval(z=.10, c='poilb', crin='poiln', cm='poil', x=0, sab='charb'):
    q = quad(z, L=.39, r=.255, hl=.38, c=c, cou=(.22, .40), ct=.125, tete=.180, mus=(.120, 1.55), cm=cm, ore='pointe', queue='touffe', sab=sab, jb=.066, crin=crin, x=x); tete(q['h']); return q
def bride(q, c='or'):
    m, H = q['m'], q['h']; tube([m+Vector((-.03, .125*cos(a), .112*sin(a))) for a in [2*pi*i/18 for i in range(18)]], .014, c, closed=True, seg=6, out=.005); tube([H+Vector((.02, .180*cos(a), .182*sin(a))) for a in [2*pi*i/18 for i in range(18)]], .014, c, closed=True, seg=6, out=.005)
def canne(x, y, z, H=.7, r=.045, s=1, c=('i_rouge', 'blanc')):
    R0 = H*.20; P = [(x, y, z+H*.75*i/8) for i in range(9)]+[(x+s*(R0-R0*cos(a)), y, z+H*.75+R0*sin(a)) for a in [pi*(i+1)/10 for i in range(10)]]; tube2(P, lambda t: r, c, pas=2, seg=12)
def sucette(loc, r=.4, cols=('i_rose', 'blanc'), H=.6, tours=2.2, baton='blanc', e=.13):
    x, y, z = loc; tube([(x, y, z-H), (x, y, z-r*.8)], r*.075+.012, baton, seg=10); cyl(r, r, e, (x, y+e/2, z), cols[0], rot=(pi/2, 0, 0), seg=36, bev=.03)
    for j, c in enumerate(cols[1:]): N = 60; f0 = 2*pi*(j+1)/len(cols); tube([(x+r*.93*(i/N)*cos(f0+tours*2*pi*i/N), y-e/2-.004, z+r*.93*(i/N)*sin(f0+tours*2*pi*i/N)) for i in range(4, N+1)], [r*.105*(.35+.65*i/N) for i in range(4, N+1)], c, seg=8, out=0)
def rails(P, w=.055, c='i_rouge', t='metalf', ferme=True, sup=True, pas=3, z0=.09, e=.020, hs='metal'):
    P = [Vector(p) for p in P]; n = len(P); up = Vector((0, 0, 1)); A, B, F = [], [], []
    for i, p in enumerate(P):
        T = ((P[(i+1) % n]-P[(i-1) % n]) if ferme else (P[min(i+1, n-1)]-P[max(i-1, 0)])).normalized(); up = (up-T*up.dot(T)).normalized(); l = T.cross(up); A.append(p+l*w); B.append(p-l*w); F.append((p, T, up.copy(), l))
    tube(A, e, c, seg=8, closed=ferme, out=.007); tube(B, e, c, seg=8, closed=ferme, out=.007)
    for i in range(0, n, pas): p, T, u, l = F[i]; tube([p+l*w*1.5-u*.012, p-l*w*1.5-u*.012], e*.8, t, seg=6, out=.005)
    if sup:
        for i in range(0, n, pas*2):
            p = P[i]
            if p.z > z0+.16 and F[i][2].z > .55: tube([p-Vector((0, 0, .02)), (p.x, p.y, z0)], e*.95, hs, seg=8, out=.007)
    return F
def wagon(f, s=1., c='i_jaune', tete_=True, c2='i_rose'):
    p, T, u, l = f; M = Matrix((T, -l, u)).transposed(); r = M.to_euler(); box((.20*s, .17*s, .11*s), p+u*.075*s, c, rot=r, bev=.03*s, out=.010); box((.05*s, .16*s, .10*s), p+u*.15*s-T*.07*s, c, rot=r, bev=.02*s, out=.008)
    if tete_: ball(.058*s, p+u*.20*s+T*.01*s, c2, out=.008, u=12, v=8)
def poney(loc, s=.3, c='blanc', cr='i_rose', se='i_bleu', rz=0.):
    m = Euler((0, 0, rz)).to_matrix(); P = lambda a, b, d: Vector(loc)+m@Vector((a*s, b*s, d*s)); r = (0, 0, rz); ball(.36*s, P(0, 0, 0), c, sq=(1.35, .80, .85), rot=r, out=.009, u=16, v=10); tube([P(.34, 0, .10), P(.56, 0, .52)], [.20*s, .15*s], c, seg=10, out=.009); ball(.20*s, P(.68, 0, .56), c, sq=(1.45, .85, .85), rot=r, out=.009, u=14, v=8); tube([P(.24, 0, .34), P(.40, 0, .66), P(.58, 0, .80)], [.10*s, .11*s, .08*s], cr, seg=8, out=.007); tube([P(-.44, 0, .10), P(-.66, 0, .0), P(-.70, 0, -.36)], [.07*s, .10*s, .04*s], cr, seg=8, out=.007); box((.34*s, .62*s, .12*s), P(0, 0, .30), se, rot=r, bev=.02*s, out=.007)
    for a, d in ((.34, .20), (-.34, -.20)):
        for w in (-1, 1): tube([P(a, w*.14, -.18), P(a+d*(1 if w > 0 else .3), w*.14, -.46), P(a+d*(.6 if w > 0 else -.4), w*.14, -.72)], .075*s, c, seg=8, out=.008)
