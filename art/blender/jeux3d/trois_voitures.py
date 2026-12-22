# CARNAGE : les voitures du jeu, carrosseries arrondies et blindages de fortune (dessins originaux)
lib('trois_outils.py')

# ---------- carrosserie basse ----------
def coque3(K, ws, wr, ar, cible=600, plis=None, puits=.27, col='peint', niv=3, wrb=None, arb=None, trous=()):
    # K : courbes (y, valeur) : w demi-largeur, b bas, h épaule, t dessus au milieu, k épaule/largeur, a bas/largeur ; ws = essieux (avant, arrière)
    R_ = []
    for y in K['y']:
        w, b, h, t = (interp(K[q], y) for q in ('w', 'b', 'h', 't')); k = interp(K.get('k', .90), y); a = interp(K.get('a', .93), y); m = interp(K.get('m', .56), y); H = h-b; inc = interp(K.get('inc', 0), y)
        S = [(0, b), (a*w*.62, b), (a*w, b), (w*(.35*a+.65), b+H*.26), (w, b+H*m), (w*(.42+.58*k), h-H*.12), (w*k, h), (w*k*.56, h+(t-h)*.74), (0, t)]; R_.append([(x, y+inc*(z-b), z) for x, z in S])
    bm = grille3(R_, {2: .55, 6: .45, 5: .25, **(plis or {})}); H = lisse3(bm, niv); S = Surf3(H)
    # passages de roue : cylindres retirés
    ob = _objet(H, 2); cb = bmesh.new(); wb = wrb or wr; ab = arb or ar
    for t_, c_ in trous: g = bmesh.ops.create_cube(cb, size=1.); bmesh.ops.transform(cb, matrix=Matrix.Translation(Vector(c_))@Matrix.Diagonal((*t_, 1.)), verts=g['verts'])
    for yc, r_, a_ in ((ws[0], wr, ar), (ws[1], wb, ab)):
        for s in (-1, 1) if yc is not None else ():
            g = bmesh.ops.create_cone(cb, cap_ends=True, segments=40 if ETAT['hd'] else 16, radius1=a_, radius2=a_, depth=1.); W = interp(K['w'], yc); M = Matrix.Translation(Vector((s*(W-puits+.5), yc, r_)))@Euler((0, pi/2, 0)).to_matrix().to_4x4(); bmesh.ops.transform(cb, matrix=M, verts=g['verts'])
    for f in cb.faces: f.material_index = 1
    co = _objet(cb, 2); md = ob.modifiers.new('b', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = co; md.solver = 'EXACT'; md.material_mode = 'INDEX'; bm = _fini(ob); m0 = co.data; bpy.data.objects.remove(co, do_unlink=True); bpy.data.meshes.remove(m0)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=.0006); bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), dist=.0004, clear_inner=True); bmesh.ops.triangulate(bm, faces=bm.faces[:])
    if not ETAT['hd']:
        ob = _objet(bm, 2); n = len(ob.data.polygons); md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, cible/n); md.use_collapse_triangulate = True; bm = _fini(ob)
        for e in bm.edges:
            if e.is_boundary:
                for v in e.verts:
                    if abs(v.co.x) < .02: v.co.x = 0
    c0 = bm.copy(); m_ = bmesh.ops.mirror(c0, geom=c0.verts[:]+c0.edges[:]+c0.faces[:], matrix=Matrix.Identity(4), merge_dist=-1, axis='X'); bmesh.ops.triangulate(c0, faces=c0.faces[:]); c0.verts.index_update(); S.b2 = BVHTree.FromPolygons([v.co.copy() for v in c0.verts], [[v.index for v in f.verts] for f in c0.faces]); c0.free()
    _garde(bm, [col, 'nuit'], 'corps', 'c', 40, nref=(S, (0,))); return S
def ailes(S, ws, wr, ar, col='peint', ep=.035, larg=.075, a0=-14, a1=194, n=9, no='corps'):
    # élargisseurs au-dessus des roues
    if ETAT['hd']: n *= 2
    for yc in ws if isinstance(ws, (list, tuple)) else (ws,):
        bm = bmesh.new(); R_ = []; der = None
        for i in range(n+1):
            t = i/n; a = rad(a0+(a1-a0)*t); f = min(1, 4.5*min(t, 1-t)+.35); c, s = -cos(a), sin(a)
            def X(r):
                nonlocal der
                q = S.cote(yc+r*c, wr+r*s); der = q[0].x if q and q[0].x > .3 else der; return der
            x1 = X(ar+.02); x2 = X(ar+larg*.5); x3 = X(ar+larg)
            if x1 is None: continue
            R_.append([bm.verts.new((x, yc+r*c, wr+r*s)) for r, x in ((ar-.014, x1-.06), (ar-.012, x1+ep*f), (ar+larg*.5, x2+ep*f*.95), (ar+larg, x3+.002))])
        for A, B in zip(R_, R_[1:]):
            for j in range(3): bm.faces.new((A[j], A[j+1], B[j+1], B[j]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        if sum(f.normal.x for f in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
        _garde(bm, col, no, 'd', 62)

# ---------- habitacle : montants peints, vitres en creux ----------
def cabine(ws0, ws1, rw1, rw0, zb, zr, wb, wr_, cols=((0, 'p'), (.075, 'v'), (.455, 'p'), (.51, 'v'), (.90, 'p')), rangs=((-.12, 'p'), (.07, 'v'), (.92, 'p')), ax=.085, cb=.05, cr=.06, bombe=.03, toit='peint', vitre='verre', joint='nuit', avant=True, arriere=True, dy=0, niv=1, creux=.012, arche=.03, mont='peint', montb=None, plis=0., refl=True):
    # zb, zr, wb, wr_ : valeurs (avant, arrière) ; ws/rw : pied et haut du pare-brise, haut et pied de la lunette
    f2 = lambda v: v if isinstance(v, (list, tuple)) else (v, v); zb, zr, wb, wr_ = map(f2, (zb, zr, wb, wr_)); bm = bmesh.new(); cre = bm.edges.layers.float.new('crease_edge')
    U = [c[0] for c in cols]+[1.]; T = [r[0] for r in rangs]+[1.]; Q = [-1, -1+ax, 0, 1-ax, 1]; L = lambda a, b, t: a+(b-a)*t
    y = lambda u, v: L(L(ws0, rw0, u), L(ws1, rw1, u), v)+dy; zt = lambda u: L(zr[0], zr[1], u)+arche*sin(pi*u); z = lambda u, v: L(L(zb[0], zb[1], u), zt(u), v); w = lambda u, v: L(L(wb[0], wb[1], u), L(wr_[0], wr_[1], u), v)+bombe*sin(pi*max(0, v))*(.6+.4*sin(pi*u))
    G = {}
    def P(x, y_, z_):
        k = (round(x, 4), round(y_, 4), round(z_, 4)); G[k] = G.get(k) or bm.verts.new((x, y_, z_)); return G[k]
    def face(q, m):
        q = list(dict.fromkeys(q))
        if len(q) > 2: f = bm.faces.new(q); f.material_index = m; return f
    for s in (1, -1):
        for i, (u0, k) in enumerate(cols):
            for j, (v0, r) in enumerate(rangs):
                u1, v1 = U[i+1], T[j+1]; m = 1 if k == 'v' and r == 'v' else 0; face([P(s*w(a, b), y(a, b), z(a, b)) for a, b in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))][::s], m)
    for u, c, sg, on in ((0, cb, 1, avant), (1, cb*.7, -1, arriere)):
        for i in range(4):
            for j, (v0, r) in enumerate(rangs):
                g = lambda q, v: P(q*w(u, v), y(u, v)-sg*c*(1-q*q)*(1 if v > 0 else 1), z(u, v)+(cr*(1-q*q) if v > .999 else cr*(1-q*q)*max(0, v)))
                m = 1 if on and r == 'v' and 0 < i < 3 or on and r == 'v' and i in (1, 2) else 0; face([g(a, b) for a, b in ((Q[i], v0), (Q[i], T[j+1]), (Q[i+1], T[j+1]), (Q[i+1], v0))][::sg], m)
    for i in range(len(cols)):
        for j in range(4):
            g = lambda u, q: P(q*w(u, 1), y(u, 1)-(cb*(1-u)-cb*.7*u)*(1-q*q), zt(u)+cr*(1-q*q)); face([g(a, b) for a, b in ((U[i], Q[j]), (U[i], Q[j+1]), (U[i+1], Q[j+1]), (U[i+1], Q[j]))][::-1], 2)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if plis:
        for e in bm.edges:
            if len(e.link_faces) == 2 and e.calc_face_angle(0) > rad(28): e[cre] = plis
    c0 = bm.copy(); S = Surf3(lisse3(c0, 3)); B = lisse3(bm, 3 if ETAT['hd'] else niv, 3); v = [f for f in B.faces if f.material_index == 1]
    r = bmesh.ops.inset_region(B, faces=v, thickness=.016, depth=-creux, use_even_offset=True)
    for f in r['faces']: f.material_index = 3
    _garde(B, [mont, vitre, toit, joint], 'corps', 'c', 75, nref=(S, (0, 2)))
    if refl:  # reflets en biais sur les vitres
        H = zr[0]-zb[0]; g0, g1 = [T[i] for i, r in enumerate(rangs) if r[1] == 'v'][0], [T[i+1] for i, r in enumerate(rangs) if r[1] == 'v'][-1]
        for on, axe, w0, u in ((avant, 'av', (wb[0]+wr_[0])/2, 0), (arriere, 'ar', (wb[1]+wr_[1])/2, 1)):
            if not on: continue
            a, b = L(zb[u], zr[u], g0+.05), L(zb[u], zr[u]+cr*.6, g1-.05); sg = 1 if axe == 'av' else -1
            for q0, q1 in ((.20, .46), (.54, .62)): plaque(S, [(sg*w0*(q0-.10), a), (sg*w0*(q1-.10), a), (sg*w0*(q1+.08), b), (sg*w0*(q0+.08), b)], 'verrec', -(creux-.0025), 1, 2, axe, 's', plat=True)
        v0 = [(U[i], U[i+1]) for i, c in enumerate(cols) if c[1] == 'v']
        if v0: u0, u1 = v0[0]; a, b = g0+.06, g1-.06; d = (u1-u0); Z = lambda u, v: (y(u, v), z(u, v)); plaque(S, [Z(u0+d*.42, a), Z(u0+d*.62, a), Z(u0+d*.80, b), Z(u0+d*.60, b)], 'verrec', -(creux-.0025), 1, 2, 'cote', 'd', plat=True)
    return S

# ---------- pièces posées sur une surface ----------
def _pt(S, axe, a, b):
    q = {'cote': S.cote, 'haut': S.haut, 'av': S.av, 'ar': S.ar}[axe](a, b)
    if q is None: q = S.pres({'cote': (.7, a, b), 'haut': (a, b, .9), 'av': (a, -1.3, b), 'ar': (a, 1.3, b)}[axe])
    return q
def trait(S, pts, larg=.012, col='nuit', axe='cote', mode='d', off=.004, pas=.17, no='corps'):
    # ligne posée (joint de porte, de capot…)
    pts = [Vector((p[0], p[1])) for p in pts]; Q = []
    for a, b in zip(pts, pts[1:]): n = max(1, int((b-a).length/(pas*(.4 if ETAT['hd'] else 1))+.5)); Q += [a.lerp(b, i/n) for i in range(n)]
    Q.append(pts[-1]); H = [_pt(S, axe, *q) for q in Q]; bm = bmesh.new(); R_ = []
    for i, (p, n) in enumerate(H): t = (H[min(i+1, len(H)-1)][0]-H[max(i-1, 0)][0]).normalized(); s = n.cross(t).normalized(); R_.append((bm.verts.new(p+s*larg/2+n*off), bm.verts.new(p-s*larg/2+n*off), n))
    for a, b in zip(R_, R_[1:]):
        f = bm.faces.new((a[0], a[1], b[1], b[0])); f.normal_update()
        if f.normal.dot(a[2]) < 0: f.normal_flip()
    _garde(bm, col, no, mode, 80)
def plaque(S, coins, col='acier', ep=.018, nu=3, nv=2, axe='cote', mode='d', ch=.014, bou=0, colb='chrome', uv=False, off=0., no='corps', rb=.013, dec=.10, plat=False):
    # tôle posée : coins = (u0v0, u1v0, u1v1, u0v1) dans le plan de l'axe ; bou = boulons aux coins (et milieux si 2)
    if ETAT['hd']: nu, nv = nu*3, nv*3
    c = [Vector((p[0], p[1])) for p in coins]; f = lambda u, v: c[0].lerp(c[1], u).lerp(c[3].lerp(c[2], u), v); bm = bmesh.new(); lu = bm.loops.layers.uv.new('UV') if uv else None; du = ch/max(.01, (c[1]-c[0]).length); dv = ch/max(.01, (c[3]-c[0]).length); T = []; su = 0
    for j in range(nv+1):
        r = []
        for i in range(nu+1):
            u, v = i/nu, j/nv
            if ep and not uv and not plat: u, v = du+(1-2*du)*u, dv+(1-2*dv)*v
            p, n = _pt(S, axe, *f(u, v)); r.append((bm.verts.new(p+n*(ep+off)), n, (i/nu, j/nv)))
        T.append(r)
    for j in range(nv):
        for i in range(nu):
            q = [T[j][i], T[j][i+1], T[j+1][i+1], T[j+1][i]]; g = bm.faces.new([a[0] for a in q]); g.normal_update()
            if g.normal.dot(q[0][1]) < 0: g.normal_flip(); su = 1
            if uv:
                d = {a[0]: a[2] for a in q}
                for l in g.loops: l[lu].uv = d[l.vert]
    if ep and not uv and not plat:
        bord = [(i, 0) for i in range(nu)]+[(nu, j) for j in range(nv)]+[(i, nv) for i in range(nu, 0, -1)]+[(0, j) for j in range(nv, 0, -1)]; A = []
        for i, j in bord: p, n = _pt(S, axe, *f(i/nu, j/nv)); A.append((bm.verts.new(p+n*(ep*.45+off)), bm.verts.new(p-n*.012)))
        for q in range(len(bord)):
            k = (q+1) % len(bord); a, b = T[bord[q][1]][bord[q][0]][0], T[bord[k][1]][bord[k][0]][0]
            for F in ((a, A[q][0], A[k][0], b), (A[q][0], A[q][1], A[k][1], A[k][0])): bm.faces.new(F[::-1] if su else F)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]);
        if bm.faces and sum(g.normal.dot(T[0][0][1]) for g in list(bm.faces)[:nu*nv]) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    _garde(bm, col, no, mode, 60, uv=uv)
    if bou:
        U_ = [(dec, dec*1.4), (1-dec, dec*1.4), (1-dec, 1-dec*1.4), (dec, 1-dec*1.4)]+([(.5, dec*1.4), (.5, 1-dec*1.4)] if bou > 1 else [])
        for u, v in U_: p, n = _pt(S, axe, *f(u, v)); boulons([p+n*(ep+off-.001)], rb, colb, n, mode, no)
def bande(P, h, ep, col, mode='c', dedans=.03, ch=.22, no='corps', haut=0.):
    # pare-chocs : profil rectangulaire chanfreiné balayé le long de P = [(x, y, z)…] de la droite vers la gauche ; pousse vers l'extérieur
    P = [Vector(p) for p in P]; bm = bmesh.new(); R_ = []
    for i, p in enumerate(P):
        t = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]); n = Vector((t.y, -t.x, 0)).normalized()
        R_.append([bm.verts.new(p+n*a+Vector((0, 0, b))) for a, b in ((-dedans, -h/2), (ep*(1-ch), -h/2), (ep, -h/2+h*ch), (ep, h/2-h*ch), (ep*(1-ch), h/2), (-dedans, h/2+haut))])
    for a, b in zip(R_, R_[1:]):
        for k in range(5): bm.faces.new((a[k], a[k+1], b[k+1], b[k]))
    for q in (R_[0], R_[-1]): bm.faces.new(q)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); _garde(bm, col, no, mode, 52)
def suit(S, xs, z, off=0., axe='av'):
    # chemin qui suit le nez (ou l'arrière) vu de dessus
    sg = -1 if axe == 'av' else 1; o = []
    for x in xs: q = _pt(S, axe, x, z); o.append((x, q[0].y+sg*off, z))
    return o
def dir_(n, vers, k): return (Vector(n)*(1-k)+Vector(vers)*k).normalized().to_track_quat('Z', 'Y').to_euler()
def phare_r(S, x, z, r, axe='av', k=.75, cercle='chrome', verre='phare', prof=.05, seg=10, mode='d', grille=0):
    # phare rond cerclé
    p, n = _pt(S, axe, x, z); q = dir_(n, (0, -1 if axe == 'av' else 1, 0), k); lt([(r*1.15, -prof), (r*1.17, prof*.6), (r*.90, prof*.45)], cercle, p, seg=seg, mode=mode, rot=q, lisse=110); lt([(r*.93, prof*.42), (r*.6, prof*.74), (0, prof*.88)] if ETAT['hd'] or r > .07 else [(r*.93, prof*.42), (0, prof*.85)], verre, p, seg=seg, mode=mode, rot=q, lisse=110, cols=['pharef' if verre == 'phare' else verre, verre])
    if grille:
        m = q.to_matrix()
        for i in range(-1, 2): a = m@Vector((i*r*.5, 0, prof)); L = r*1.02*(1 if i == 0 else .84); tb([Vector(p)+a+m@Vector((0, -L, -prof*.3)), Vector(p)+a+m@Vector((0, 0, prof*.12)), Vector(p)+a+m@Vector((0, L, -prof*.3))], r*.055, 'noir', 4, mode)
def bloc_phare(S, x0, x1, z0, z1, axe='av', verre='phare', cadre='noir', ep=.022, n=4, inc=0., mode='d', bord=.016):
    # optique qui épouse la carrosserie : cadre puis verre ; inc : le côté extérieur monte
    f = lambda a, b, d: [(x0+d, z0+d), (x1-d, z0+d+inc), (x1-d, z1-d+inc), (x0+d, z1-d)]
    plaque(S, f(0, 0, 0), cadre, ep*.62, n, 1, axe, mode, ch=.008); plaque(S, f(0, 0, bord), verre, ep, n, 1, axe, mode, ch=.010)
def retro(S, y, z, col='peint', t=(.10, .06, .085), bras=.07, off=0.):
    p = _pt(S, 'cote', y, z)[0]; tb([(p.x-.03, y, z-.01), (p.x+bras*.7, y-.01, z+.02)], .016, 'noir', 4, 'd'); bx(t, (p.x+bras*.7+t[0]*.4, y-.01, z+.045), col, (0, 0, .18), .02, 'd'); bx((t[0]*.78, .008, t[2]*.72), (p.x+bras*.7+t[0]*.4-.006, y+t[1]*.5-.006, z+.045), 'verre', (0, 0, .18), .0, 'd')
def poignee(S, y, z, col='chrome', l=.12): p, n = _pt(S, 'cote', y, z); bx((.022, l, .024), p+n*.010, col, (0, 0, math.atan2(n.y, n.x)), .007, 'd')
def echap(x, y, z, r=.034, l=.16, col='chrome', mode='s', seg=8, inc=0.):
    c = (x, y-l*.5, z); q = (-pi/2+inc, 0, 0); lt([(r*.80, -.02), (r*.86, l*.36), (r*1.04, l*.38), (r*1.04, l*.52), (r*.74, l*.51)] if ETAT['hd'] else [(r*.88, -.02), (r*1.05, l*.52), (r*.74, l*.50)], col, c, rot=q, seg=seg, mode=mode, lisse=100); lt([(r*.76, l*.49), (0, l*.40)], 'nuit', c, rot=q, seg=seg, mode=mode, lisse=180)
def carres(L, col, mode='s', no='corps', vers=None):
    # petits rectangles plats : [(centre, demi-côté u, demi-côté v)…]
    bm = bmesh.new()
    for c, u, v in L: c, u, v = Vector(c), Vector(u), Vector(v); bm.faces.new([bm.verts.new(c+u*a+v*b) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    for f in bm.faces:
        f.normal_update()
        if vers and f.normal.dot(Vector(vers)) < 0: f.normal_flip()
    _garde(bm, col, no, mode, 20)
def immat(S, axe, z, l=.30, h=.075, off=0.):
    # plaque : quatre caractères inventés
    p, n = _pt(S, axe, 0, z); sg = -1 if axe == 'av' else 1; y = p.y+sg*(.010+off); bx((l, .014, h), (0, y, z), 'os', b=.004, mode='c'); carres([((i*l*.17-l*.02*(i > 0), y+sg*.009, z), (-sg*l*.055, 0, 0), (0, 0, h*.30)) for i in (-2, -1.2, .6, 1.4, 2.2)], 'nuit')
def immat_plate(c, l=.30, h=.075):
    # plaque arrière posée à un endroit précis
    c = Vector(c); bx((l, .014, h), c, 'os', b=.004, mode='c'); carres([(c+Vector((i*l*.17-l*.02*(i > 0), .009, 0)), (-l*.055, 0, 0), (0, 0, h*.30)) for i in (-2, -1.2, .6, 1.4, 2.2)], 'nuit')
def tache(S, axe, a, b, r, col='rouille', mode='s', etire=1.6, g=1.):
    # éclat de peinture : petite tache irrégulière posée sur la tôle
    bm = bmesh.new(); p, n = _pt(S, axe, a, b); c = bm.verts.new(p+n*.004); V = []
    for i in range(9):
        t = 2*pi*i/9; k = r*(.62+.38*abs(math.sin(i*2.7*g+a*9+b*5))); q = _pt(S, axe, a+k*etire*cos(t), b+k*sin(t)); V.append(bm.verts.new(q[0]+q[1]*.004))
    for i in range(9):
        f = bm.faces.new((c, V[i], V[(i+1) % 9])); f.normal_update()
        if f.normal.dot(n) < 0: f.normal_flip()
    _garde(bm, col, 'corps', mode, 80)
def barreaux(C, axe, a0, a1, b0, b1, n, sens='v', r=.010, col='fer', off=.02, mode='d'):
    # grille de barreaux devant une vitre
    L = lambda a, b, t: a+(b-a)*t
    for i in range(n):
        t = (i+.5)/n if n > 1 else .5; Q = [(L(a0, a1, t), L(b0, b1, u)) if sens == 'v' else (L(a0, a1, u), L(b0, b1, t)) for u in (0, .5, 1)]; H = [_pt(C, axe, *q) for q in Q]; tb([H[0][0]-H[0][1]*.004, H[0][0]+H[0][1]*off, H[1][0]+H[1][1]*off, H[2][0]+H[2][1]*off, H[2][0]-H[2][1]*.004], r, col, 4, mode, bouts=False)
def cheminee(x, y, z0, z1, r=.042, col='chrome', mode='d', bas='fer'):
    h = z1-z0; lt([(r*1.28, 0), (r*1.28, h*.60), (r, h*.64), (r, h), (r*.78, h), (0, h*.95)], col, (x, y, z0), seg=9, mode=mode, cols=[bas, col, col, col, 'nuit'], lisse=80)
def aileron(y, z, l, corde, col, px, z0, ep=.026, inc=.14, flasque=0, cf='noir', cp='noir'):
    bx((l, corde, ep), (0, y, z), col, (inc, 0, 0), .010, 'c'); bx((.028, corde*.55, z-z0), (px, y-.02, (z+z0)/2), cp, (0, 0, 0), .006, 'd')
    if flasque: bx((.024, corde*1.15, flasque), (l/2, y, z-.01), cf, (inc, 0, 0), .008, 'd')
def rampe(y, z, w=.84, c=('gyr', 'gyb')):
    # rampe lumineuse à deux couleurs
    bx((w, .16, .035), (0, y, z), 'noir', b=.010, mode='c'); bx((w*.20, .13, .065), (0, y, z+.045), 'chrome', b=.014, mode='c')
    for s, k in ((-1, c[0]), (1, c[1])): bx((w*.35, .14, .080), (s*w*.29, y, z+.052), k, b=.026, mode='s', tap=(.94, .82))
def portes(S, ys, z0, z1, hh=None, bas=None):
    # joints verticaux et bas de porte ; poignées à hh
    for y in ys: trait(S, [(y, z0), (y, z1)])
    trait(S, [(ys[0], bas or z0), (ys[-1], bas or z0)], pas=.2)
    if hh:
        for y in ys[1:]: poignee(S, y-.09, hh)
def arceau(x, y, z0, z1, r=.024, col='acier', n=1, av=.09, ec=0.):
    # arceau de pare-chocs avant (y négatif) : deux montants et une barre haute, n barres
    tb([(-x, y+.02, z0), (-x, y-av, z0+.08), (-x, y-av, z1-.09), (-x*.80, y-av*.8, z1), (0, y-av*.8, z1+.005), (x*.80, y-av*.8, z1), (x, y-av, z1-.09), (x, y-av, z0+.08), (x, y+.02, z0)], r, col, 6, 'c')
    for i in range(n): z = z0+.10+(z1-z0-.20)*(i+.5)/n; tb([(-x, y-av, z), (0, y-av-.012, z), (x, y-av, z)], r*.82, col, 5, 'c', bouts=False)
def bas_caisse(x, y0, y1, z, col='noir', h=.085, ep=.06): bx((ep, y1-y0, h), (x, (y0+y1)/2, z), col, b=.016, mode='d')
def roue_secours(c, r, w, rot, mode='s', jante='acier'):
    lt([(r*.90, -w/2), (r, -w*.24), (r, w*.26), (r*.88, w/2), (r*.60, w*.44)], 'pneu', c, rot=rot, seg=12, mode=mode, lisse=180); lt([(r*.62, w*.42), (r*.30, w*.16), (0, w*.26)], jante, c, rot=rot, seg=9, mode=mode, lisse=80)
def projo(p, r=.07, mode='d', verre='phareb', rot=None, l=.06):
    # projecteur rond tourné vers l'avant
    q = rot or (pi/2, 0, 0); lt([(r*.45, -.03), (r, 0), (r*1.06, l*.92)], 'noir', p, rot=q, seg=9, mode=mode, lisse=110); lt([(r*.93, l*.80), (0, l*1.05)], verre, p, rot=q, seg=9, mode=mode, lisse=180)
def crochet(p, arr=False, mode='d'): lt([(.045, 0), (.042, .05), (0, .055)], 'rougem', p, rot=(-pi/2 if arr else pi/2, 0, 0), seg=6, mode=mode, lisse=80)
def pointe(p, d, r=.04, l=.14, col='acier', mode='s', seg=6, no_='corps'): lt([(r*1.1, 0), (0, l)], col, p, rot=Vector(d).to_track_quat('Z', 'Y').to_euler(), seg=seg, mode=mode, no=no_, lisse=180 if seg < 5 else 62)
def jerrican(c, s=1., col='jerry', rot=(0, 0, 0), mode='s'):
    m = Euler(rot).to_matrix(); f = lambda x, y, z: Vector(c)+m@Vector((x*s, y*s, z*s)); bx((.17*s, .10*s, .24*s), f(0, 0, .12), col, rot, .022*s, mode); bx((.11*s, .03*s, .02*s), f(-.015, 0, .262), col, rot, 0, mode); lt([(.022*s, 0), (.018*s, .035*s), (0, .035*s)], 'noir', f(.055, 0, .24), rot=rot, seg=5, mode=mode, lisse=180)
    carres([(f(0, q*.0525, .12), q*(m@Vector((d*.052*s, 0, .066*s))), m@Vector((-.007*s, 0, d*.0055*s))) for q in (-1, 1) for d in (-1, 1)], 'noir', mode)
def caisse(c, t, col='osier', rot=(0, 0, 0), mode='s'):
    m = Euler(rot).to_matrix(); bx(t, c, col, rot, .012, mode)
    for q in (-.32, .32): bx((t[0]*.10, t[1]*1.04, t[2]*1.05), Vector(c)+m@Vector((q*t[0], 0, 0)), 'fer', rot, 0, mode, lisse=180)
def rouleau(a, b, r, col='toile', mode='s', seg=8):
    a, b = Vector(a), Vector(b); d = (b-a); l = d.length; q = d.to_track_quat('Z', 'Y').to_euler(); lt([(0, 0), (r*.8, 0), (r, .035), (r, l-.035), (r*.8, l), (0, l)], col, a, rot=q, seg=seg, mode=mode, lisse=62)
    for t in (.28, .72): lt([(r*1.06, l*t-.014), (r*1.06, l*t+.014)], 'cuir', a, rot=q, seg=seg, mode=mode)
def lame(P, prof, col, mode='c', no='corps', cols=None):
    # profil fermé [(vers l'extérieur, hauteur)…] balayé le long de P = [(x, y)…], de la droite vers la gauche (vu de dessus)
    P = [Vector((*p, 0)) for p in P]; bm = bmesh.new(); R_ = []; n = len(prof)
    for i, p in enumerate(P): t = P[min(i+1, len(P)-1)]-P[max(i-1, 0)]; q = Vector((t.y, -t.x, 0)).normalized(); R_.append([bm.verts.new(p+q*a+Vector((0, 0, b))) for a, b in prof])
    for a, b in zip(R_, R_[1:]):
        for k in range(n): f = bm.faces.new((a[k], a[(k+1) % n], b[(k+1) % n], b[k])); f.material_index = k if cols else 0
    for q in (R_[0], R_[-1]): f = bm.faces.new(q); f.material_index = 0
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); _garde(bm, cols or col, no, mode, 38)
def garde_boue(yc, zc, r, x0, x1, col='noir', a0=8, a1=172, n=6, ep=.03, mode='d'):
    # aile séparée au-dessus d'une roue
    bm = bmesh.new(); R_ = []
    for i in range(n+1): a = rad(a0+(a1-a0)*i/n); c, s = cos(a), sin(a); R_.append([bm.verts.new((x, yc+q*c, zc+q*s)) for x, q in ((x0, r), (x1, r), (x1, r+ep), (x0, r+ep))])
    for a, b in zip(R_, R_[1:]):
        for k in range(4): bm.faces.new((a[k], a[(k+1) % 4], b[(k+1) % 4], b[k]))
    for q in (R_[0], R_[-1]): bm.faces.new(q)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); _garde(bm, col, 'corps', mode, 42)
def decal_plat(x, y0, y1, zc, no='decal'):
    # inscription sur une paroi plate (rapport 4 sur 1)
    l = (y1-y0)/8; bm = bmesh.new(); lu = bm.loops.layers.uv.new('UV'); f = bm.faces.new([bm.verts.new(p) for p in ((x, y1, zc-l), (x, y0, zc-l), (x, y0, zc+l), (x, y1, zc+l))][::-1])
    for q, u in zip(f.loops, ((0, 1), (1, 1), (1, 0), (0, 0))): q[lu].uv = u
    f.normal_update()
    if f.normal.x < 0: f.normal_flip()
    _garde(bm, 'decal', no, 'd', 30, uv=True)
def vitre_plate(c, l, h, axe='ar', col='verre', mode='d', cadre='nuit', b=.02):
    # petite vitre plate encadrée ; axe 'ar'/'av' : plan xz, 'cote' : plan yz
    c = Vector(c); u, v, n = {'ar': ((1, 0, 0), (0, 0, 1), (0, 1, 0)), 'av': ((-1, 0, 0), (0, 0, 1), (0, -1, 0)), 'cote': ((0, 1, 0), (0, 0, 1), (1, 0, 0))}[axe]; u, v, n = map(Vector, (u, v, n)); bx([abs((u*(l+2*b)+v*(h+2*b)+n*.02)[i]) for i in range(3)], c, cadre, b=0, mode=mode, lisse=30); g = (u*l/2, v*h/2); s = 1 if u.cross(v).dot(n) > 0 else -1
    carres([(c+n*.012, g[0]*s, g[1])], col, mode); carres([(c+n*.0135-u*l*.10, u*s*l*.10, v*h*.42+u*l*.10)], 'verrec', mode) if col == 'verre' else None

# ---------- roue : gauche, axe x, face extérieure vers +x ----------
def pave(t, c, a, tap):
    # pavé de pneu : cinq faces, huit sommets
    bm = bmesh.new(); f = lambda x, y, z: bm.verts.new((x*t[0]/2, y*t[1]/2, z*t[2]/2)); B = [f(x, y, -1) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; H = [f(x*tap[0], y*tap[1], 1) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; bm.faces.new(H)
    for i in range(4): bm.faces.new((B[i], B[(i+1) % 4], H[(i+1) % 4], H[i]))
    _pose(bm, c, (a, 0, 0)); _garde(bm, 'pneu', 'roue', 's', 180)
def roue3(r, w, style='route', jante='acier', moyeu='chrome', rj=.62, seg=17):
    ri = r*rj; h = w/2; hd = ETAT['hd']; n = seg
    # pneu
    ep = r*.955 if style in ('crampon', 'camion') else r
    lt([(ri*1.0, -h*.90), (ep*.90, -h), (ep, -h*.62), (ep, h*.62), (ep*.90, h), (ri*1.0, h*.92)], 'pneu', axe='x', seg=n, no='roue', lisse=120)
    if style == 'crampon':
        k = 9
        for i in range(k):
            for s, o in ((-1, 0), (1, .5)):
                a = 2*pi*(i+o)/k; pave((w*.58, r*.27, r*.11), (s*w*.215, r*.960*sin(a), r*.960*cos(a)), -a, (.88, .74))
    elif style == 'camion':
        k = 14
        for i in range(k): a = 2*pi*i/k; pave((w*1.0, r*.22, r*.08), (0, r*.975*sin(a), r*.975*cos(a)), -a, (.9, .76))
    # jante
    if style in ('route', 'sport', 'futur'):
        lt([(ri*1.05, h*.93), (ri*.93, h*.86), (ri*.86, h*.12)], jante, axe='x', seg=n, no='roue', lisse=95); lt([(ri*.88, h*.14), (0, h*.14)], 'nuit', axe='x', seg=9, no='roue')
        k, la = {'route': (5, .34), 'sport': (7, .20), 'futur': (3, .55)}[style]
        for i in range(k):
            a = 2*pi*i/k; bm = bmesh.new(); W0, W1 = ri*la*.62, ri*la; q = [(-W0*.8, ri*.14, h*.78), (W0*.8, ri*.14, h*.78), (W1*.62, ri*.93, h*.66), (-W1*.62, ri*.93, h*.66)]; z0 = h*.20; A = [bm.verts.new((z, x, y)) for x, y, z in q]; B = [bm.verts.new((z0, x*1.15, y)) for x, y, z in q]
            bm.faces.new(A)
            for j in (range(4) if ETAT['hd'] else (1, 3)): bm.faces.new((A[j], B[j], B[(j+1) % 4], A[(j+1) % 4]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
            if bm.faces[:][0].normal.x < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
            _pose(bm, None, (a, 0, 0)); _garde(bm, jante, 'roue', 's', 30 if ETAT['hd'] else 180)
        lt([(ri*.26, h*.55), (ri*.25, h*.92), (ri*.17, h*1.02), (0, h*1.04)] if ETAT['hd'] else [(ri*.27, h*.55), (ri*.22, h*.98), (0, h*1.04)], moyeu, axe='x', seg=9, no='roue', lisse=110)
    else:  # jante tôle à trous : voile bombé, trous sombres, écrous
        lt([(ri*1.05, h*.92), (ri*.92, h*.80), (ri*.86, h*.34), (ri*.34, h*.62)], jante, axe='x', seg=n, no='roue', lisse=70); lt([(ri*.35, h*.60), (ri*.31, h*.86), (0, h*.98)], moyeu, axe='x', seg=9, no='roue', lisse=110)
        for i in range(6): a = 2*pi*i/6; lt([(ri*.115, 0), (0, 0)], 'nuit', (h*.455, ri*.74*sin(a), ri*.74*cos(a)), 'x', 7, no='roue')
        for i in range(5): a = 2*pi*i/5+.3; lt([(ri*.05, 0), (0, h*.14)], 'chrome', (h*.60, ri*.45*sin(a), ri*.45*cos(a)), 'x', 5, no='roue', lisse=180)
    lt([(ri*1.02, -h*.86), (0, -h*.5)][::-1], 'nuit', axe='x', seg=9, no='roue')

# ---------- les voitures ----------
VOIT = {}
def voiture(nom, peint, **k):
    def d(f): VOIT[nom] = (f, peint, k); return f
    return d
def base(L, w, wr, zf, zb, gc=.17, h=.70, hood=.77, deck=.79, nez=(.58, .30), cul=(.62, .30), wn=.80, wc=.82, fin=.055):
    # profil courant d'une voiture à coffre : bosse au-dessus des roues, nez et arrière arrondis
    l = L/2; f, r = zf, zb
    return {'y': [-l, -l+fin, -l+.17, f-.12, f+.18, f+.42, -.12, .22, r-.38, r-.14, r+.12, l-.17, l-.05, l],
            'w': [(-l, w*wn), (-l+fin, w*.93), (-l+.17, w*.985), (f, w), (f+.45, w*.975), (r-.45, w*.98), (r, w*1.01), (l-.17, w*.985), (l-.05, w*.93), (l, w*wc)],
            'b': [(-l, nez[1]), (-l+.17, nez[1]+.02), (f-.05, gc), (r+.05, gc), (l-.17, cul[1]+.03), (l, cul[1])],
            'h': [(-l, nez[0]), (-l+fin, nez[0]+.055), (-l+.17, h-.045), (f, h), (f+.42, h-.005), (r-.4, h+.012), (r, h+.025), (l-.17, h+.01), (l-.05, h-.03), (l, cul[0])],
            't': [(-l, nez[0]+.035), (-l+fin, nez[0]+.10), (-l+.17, hood-.05), (f, hood-.01), (f+.42, hood+.02), (r-.3, deck+.02), (r+.1, deck), (l-.17, deck-.01), (l-.05, deck-.05), (l, cul[0]+.04)], 'k': .905, 'a': .92}

def decal3(S, y0, y1, zc, axe='cote', mode='d', nu=6, off=.008): l = y1-y0; plaque(S, [(y1, zc-l/8), (y0, zc-l/8), (y0, zc+l/8), (y1, zc+l/8)], 'decal', off, nu, 3, axe, mode, uv=True, no='decal')
def bandes_capot(S, x0, x1, y0, y1, col='creme', n=9, axe='haut', mode='d', off=.006): plaque(S, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], col, off, 1, n, axe, mode, plat=True)
def galerie(C, x, y0, y1, z, col='noir', n=3):
    # galerie de toit : deux longerons, barres, pieds
    tb([(x-.05, y0-.05, z-.01), (x, y0, z+.035), (x, y1, z+.035), (x-.05, y1+.05, z-.01)], .016, col, 5, 'd')
    for i in range(n): y = y0+(y1-y0)*i/(n-1); tb([(-x, y, z+.02), (x, y, z+.02)], .013, col, 4, 'c', bouts=False)
    for y in (y0+.04, y1-.04): q = C.haut(x-.03, y); bx((.03, .05, max(.02, z+.03-q[0].z)), (x-.015, y, (z+.03+q[0].z)/2), col, b=0, mode='d')
lib('trois_autos.py')

# ---------- fabrication ----------
def fabrique(nom, hd=False, taille=None):
    # tableaux de la voiture (gardés en mémoire) : {nœud: tableaux}, repères
    k = (nom, hd)
    if k not in CACHE3:
        f, peint, o = VOIT[nom]; ETAT['hd'] = hd; debut3(peint)
        try: info = f()
        finally: ETAT['hd'] = False
        wr, ws = info['wr'], info['ws']; wb = info.get('wrb', wr); T = assemble3(roues=[(info['x'], ws[0], wr), (info.get('xb', info['x']), ws[1], wb)], salete=info.get('salete', .55)); CACHE3[k] = (T, info, peint)
    return CACHE3[k]
def monte(nom, hd=False, braque=0., coul=None):
    # voiture complète dans la scène (moitié + miroir + pièces seules + 4 roues)
    T, I, peint = fabrique(nom, hd); teinte(coul or peint); O = []
    for (no, sym), X in T.items():
        if no == 'roue': continue
        O.append(maille(X, no+('_d' if sym else '')))
        if sym: O.append(maille(X, no+'_g', mir=True))
    X = T[('roue', False)]
    for i, y in enumerate(I['ws']):
        r = I['wr'] if i == 0 else I.get('wrb', I['wr']); x = I['x'] if i == 0 else I.get('xb', I['x']); q = r/I['wr']
        for m in (False, True): o = maille(X, 'roue', mir=m); o.location = (-x if m else x, y, r); o.scale = (q, q, q); o.rotation_euler = (0, 0, rad(braque) if i == 0 else 0); O.append(o)
    return O, I
ANGLES = {'av': (-34, 14), 'ar': (146, 16), 'cote': (-90, 6), 'dessus': (-28, 52), 'arj': (180, 17), 'face': (0, 8)}
def vue(path, j):
    # contrôle : une voiture sous un angle
    begin('s_'+j['key'], (0, 0, 0), 0); res = tuple(j.get('res', (480, 330)))
    try:
        sc = studio(res, j.get('moteur', 'BLENDER_EEVEE'), j.get('ech', 32)); O, I = monte(j['v'], j.get('hd', False), j.get('braque', 0)); lampe('a', (-3, -5, 5), (0, 0, .4), 260, 3., (1, .95, .86)); lampe('b', (4, 3, 4), (0, 0, .5), 170, 3., (.80, .88, 1)); az, el = ANGLES[j.get('vue', 'av')]; vise(sc, O, az, el, j.get('focale', 70), 1.04, res); rend(sc, path)
    finally: remet()
def export(path, j):
    begin('s_'+j['key'], (0, 0, 0), 0); T, I, peint = fabrique(j['v']); teinte('#ffffff'); O = []; tot = {}
    for (no, sym), X in T.items(): n = no+('_d' if sym else ''); O.append(maille(X, n, enc=True)); tot[n] = tris3(X)
    for i, y in enumerate(I['ws']):
        for n, p in ((('axe_av', 'axe_ar')[i], (I['x'] if i == 0 else I.get('xb', I['x']), y, I['wr'] if i == 0 else I.get('wrb', I['wr']))),): e = bpy.data.objects.new(n, None); e.location = p; CUR['coll'].objects.link(e); O.append(e)
    def det(X):
        d = {}
        for f, nn, cc, fa in zip(X[1], X[2], X[3], X[4]): a = d.setdefault(fa, [0, set()]); a[0] += len(f)-2; a[1].update((i, tuple(round(v, 1) for v in n), tuple(round(v, 2) for v in c)) for i, n, c in zip(f, nn, cc))
        return {k: (v[0], len(v[1])) for k, v in d.items()}
    tot = {n: det(X) for n, X in ((no+('_d' if sym else ''), X) for (no, sym), X in T.items())}; e = bpy.data.objects.new('phare', None); e.location = I['phare']; CUR['coll'].objects.link(e); O.append(e); exporte3(path, O); open(path[:-4]+'.json', 'w').write(js3.dumps(tot))

DECO = {'taxi': 'taxi', 'police': 'police', 'race': 'stripe', 'race-future': 'neon', 'ambulance': 'amb', 'garbage-truck': 'garbage'}
def inscriptions(O, nom):
    # mêmes dessins que decalTex (cars3d.js), posés sur les plaques « decal » pour la photo ; à l'envers d'un côté, comme dans le jeu
    k = DECO.get(nom)
    if not k: return
    from PIL import Image, ImageDraw, ImageFont, ImageOps
    W, H = 1024, 256; im = Image.new('RGBA', (W, H), (255, 255, 255, 0)); d = ImageDraw.Draw(im); F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', n); R = lambda x, y, w, h, c: d.rectangle((x, y, x+w, y+h), fill=c)
    if k == 'police': d.polygon([(W*.22, 0), (W*.78, 0), (W*.74, H), (W*.26, H)], fill='#f8fafc'); d.text((W/2, H*.50), 'POLICE', font=F(92), fill='#0f172a', anchor='mm', stroke_width=2, stroke_fill='#0f172a'); R(0, H*.78, W, 20, '#1d4ed8')
    if k == 'taxi':
        for i in range(32): R(i*32, H*.42, 32, 20, '#111111' if i % 2 else '#fafafa'); R(i*32, H*.42+20, 32, 20, '#fafafa' if i % 2 else '#111111')
    if k == 'amb':
        cx, cy = W/2, H/2; R(0, cy-22, W, 44, '#dc2626'); R(0, cy+32, W, 14, '#1d4ed8'); d.ellipse((cx-120, cy-120, cx+120, cy+120), fill='#ffffff'); C = lambda a, b, c, e: [tuple((1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*e[i] for i in (0, 1)) for t in [q/24 for q in range(25)]]
        d.polygon(C((cx, cy+88), (cx-152, cy-12), (cx-80, cy-112), (cx, cy-40))+C((cx, cy-40), (cx+80, cy-112), (cx+152, cy-12), (cx, cy+88)), fill='#dc2626'); d.line([(cx+2*a, cy+2*b) for a, b in ((-40, 0), (-18, 0), (-9, -17), (4, 18), (13, 0), (40, 0))], fill='#ffffff', width=12, joint='curve')
    if k == 'stripe': R(0, H*.55, W, 28, '#fafafa'); R(0, H*.55+40, W, 10, '#fafafa'); d.ellipse((W*.55-60, H*.38-60, W*.55+60, H*.38+60), fill='#fafafa'); d.text((W*.55, H*.38), '17', font=F(76), fill='#111111', anchor='mm')
    if k == 'neon': d.line([(0, H*.7), (W*.7, H*.55), (W, H*.55)], fill='#22d3ee', width=12, joint='curve')
    if k == 'garbage': R(0, H*.62, W, 28, '#86efac'); d.text((60, H*.5), 'PROPRETÉ', font=F(68), fill='#fafafa', anchor='ls')
    for cote, img in (('_d', ImageOps.mirror(im)), ('_g', im)):
        f = '/tmp/deco_%s%s.png' % (nom, cote); img.save(f); m = bpy.data.materials.new('deco'+cote); m.use_nodes = True; N = m.node_tree.nodes; T = N.new('ShaderNodeTexImage'); T.image = bpy.data.images.load(f); B = N['Principled BSDF']; m.node_tree.links.new(T.outputs['Color'], B.inputs['Base Color']); m.node_tree.links.new(T.outputs['Alpha'], B.inputs['Alpha']); B.inputs['Roughness'].default_value = .4
        for o in O:
            if o.name.startswith('decal'+cote): o.data.materials.clear(); o.data.materials.append(m)
def photo_g(path, j):
    # photo pour le garage : trois quarts avant, fond transparent, ombre au sol
    begin('s_'+j['key'], (0, 0, 0), 0); res = tuple(j.get('res', (640, 400)))
    try:
        sc = studio(res, j.get('moteur', 'CYCLES'), j.get('ech', 48)); O, I = monte(j['v'], j.get('hd', True), j.get('braque', 22), j.get('coul')); inscriptions(O, j['v']); vise(sc, O, j.get('az', 38), j.get('el', 13), 62, 1.10, res)
        bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=14); me = bpy.data.meshes.new('sol'); bm.to_mesh(me); bm.free(); so = bpy.data.objects.new('sol', me); CUR['coll'].objects.link(so); so.is_shadow_catcher = True
        lampe('cle', (4.5, -5.2, 5.6), (0, 0, .5), 430, 2.6, (1, .95, .87)); lampe('contre', (-3.6, 4.6, 4.2), (0, 0, .7), 420, 2.4, (.72, .84, 1)); lampe('face', (-4.5, -4.5, 1.6), (0, 0, .5), 90, 4., (1, .9, .8)); lampe('haut', (0, 0, 6.5), (0, 0, 0), 105, 5.); rend(sc, path, 94)
    finally: remet()
