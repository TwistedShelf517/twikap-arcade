# cage.py <jouets|pince|cage|pupitre|tout> : modèles 3D légers de la machine à pince (site), affichés par three.js.
# Lancer : /home/claude/work/trois/py311/bin/python cage.py tout      (bpy 5.0 sans fenêtre ; gltfpack dans GLTFPACK)
# Repère de travail : z en haut, la face regarde vers -y. À l'écriture : (x, y, z) → glTF (x, z, -y), donc face vers +Z.
# Couleur d'un sommet = teinte × ombre douce, en LINÉAIRE (norme glTF) : three.js la lit sans rien convertir.
import bpy, bmesh, sys, os, math, json, struct, subprocess, time
import numpy as np
from math import sin, cos, pi, radians as rad
from mathutils import Vector, Matrix, geometry
from mathutils.bvhtree import BVHTree
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(ICI+'/../../..')
OUT = os.environ.get('SORTIE', '/home/claude/work/lots/cage/'); C3D = DEPOT+'/app/public/c3d/'; FONT = '/home/claude/work/pince/bagel.ttf'
GLTFPACK = os.environ.get('GLTFPACK', '/tmp/gltf/node_modules/gltfpack/cli.js')

# ---------- pièces : tableaux (sommets V, normales N, triangles T, couleurs C) + matière ----------
PC = []
def lin(h): h = h.lstrip('#'); return np.array([((c/12.92) if c <= .04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2], 16)/255 for i in (0, 2, 4))])
def melange(a, b, t): t = np.clip(t, 0, 1)[:, None]; return lin(a)*(1-t)+lin(b)*t
def garde(V, N, T, col, fam='plastique', **o):
    V = np.asarray(V, float); N = np.asarray(N, float); T = np.asarray(T, int).reshape(-1, 3); C = col(V) if callable(col) else np.tile(lin(col), (len(V), 1))
    N = N/np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    # triangles tournés du même côté que leurs normales
    g = np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]); a = np.linalg.norm(g, axis=1); s = (g*N[T].sum(1)).sum(1); T = np.where((s < 0)[:, None], T[:, ::-1], T)[a > 1e-10]
    PC.append(dict(V=V, N=N, T=T, C=C, fam=fam, cuit=False, ombre=True, **o)); return PC[-1]
def bouge(L, M):
    M = Matrix(M); A = np.array(M.to_3x3()); t = np.array(M.translation); I = np.linalg.inv(A).T
    for p in L:
        p['V'] = p['V']@A.T+t; n = p['N']@I.T; p['N'] = n/np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        if np.linalg.det(A) < 0: p['T'] = p['T'][:, ::-1]
    return L
def copie(L): R = [dict(p, V=p['V'].copy(), N=p['N'].copy(), T=p['T'].copy(), C=p['C'].copy()) for p in L]; PC.extend(R); return R
def pose(p, c=(0, 0, 0), rot=(0, 0, 0)):
    from mathutils import Euler
    bouge([p], Matrix.Translation(c) @ Euler(rot).to_matrix().to_4x4()); return p
class groupe:
    # with groupe(M) : … → tout ce qui est créé dedans est déplacé par M
    def __init__(s, M): s.M = M
    def __enter__(s): s.i = len(PC); return s
    def __exit__(s, *a): bouge(PC[s.i:], s.M)
def coins(V, F, ang=45):
    # normales par coin : moyenne des faces voisines (poids = aire × angle) quand le pli est plus doux que « ang » ; rend V, N, T
    V = [Vector(v) for v in V]; k = {}; idx = [k.setdefault(tuple(round(c, 5) for c in v), len(k)) for v in V]; P = [None]*len(k)
    for i, v in zip(idx, V): P[i] = v
    G = []
    for f in F:
        q = [];
        for i in f:
            if idx[i] not in q: q.append(idx[i])
        if len(q) > 2: G.append(q)
    N, W, au = [], [], [[] for _ in P]
    for n, f in enumerate(G):
        s = Vector((0, 0, 0))
        for i in range(len(f)): s += P[f[i]].cross(P[f[(i+1) % len(f)]])
        a = s.length/2; N.append(s.normalized() if a > 1e-12 else Vector((0, 0, 1))); w = []
        for i, v in enumerate(f): x = P[f[i-1]]-P[v]; y = P[f[(i+1) % len(f)]]-P[v]; w.append(a*(x.angle(y, 0) if x.length and y.length else 0)); au[v].append((n, w[-1]))
        W.append(w)
    cs = cos(rad(ang)); X, Y, T, D = [], [], [], {}
    for n, f in enumerate(G):
        ids = []
        for v in f:
            s = Vector((0, 0, 0))
            for m, w in au[v]:
                if N[m].dot(N[n]) > cs: s += N[m]*w
            s = s.normalized() if s.length > 1e-12 else N[n]; c = (v, round(s.x, 2), round(s.y, 2), round(s.z, 2))
            if c not in D: D[c] = len(X); X.append(P[v]); Y.append(s)
            ids.append(D[c])
        if len(f) < 5: T += [(ids[0], ids[i], ids[i+1]) for i in range(1, len(f)-1)]
        else: T += [tuple(ids[i] for i in t) for t in geometry.tessellate_polygon([[P[v] for v in f]])]
    return np.array(X), np.array(Y), np.array(T)

# ---------- formes ----------
def bloc(t, c, col, b=.08, rot=(0, 0, 0), s=2, f=1, fam='plastique', vec=(1, 1, 1), **o):
    # boîte arrondie, normales exactes ; s = pas par quart d'arrondi, f = divisions des faces plates (pour l'ombre)
    h = np.array(t, float)/2; b = min(b, h.min()); inn = h-b; L = []
    for i in range(3):
        a = [inn[i]+b*math.tan(pi/4*k/s) for k in range(s, -1, -1)]; n = f[i] if hasattr(f, '__len__') else f; m = [inn[i]*(1-2*k/n) for k in range(1, n)] if inn[i] > 1e-6 else []; g = a+m+[-x for x in a[::-1]]; r = []
        for x in g:
            if not r or abs(r[-1]-x) > 1e-7: r.append(x)
        L.append(np.array(r))
    V, N, T = [], [], []; o0 = 0
    for i in range(3):
        j, k = (i+1) % 3, (i+2) % 3; A, B = np.meshgrid(L[j], L[k], indexing='ij'); na, nb = A.shape
        for sg in (1, -1):
            q = np.zeros((na*nb, 3)); q[:, i] = sg*h[i]; q[:, j] = A.ravel(); q[:, k] = B.ravel(); e = np.clip(q, -inn, inn); d = q-e; n = d/np.linalg.norm(d, axis=1, keepdims=True); V.append(e+b*n); N.append(n)
            for x in range(na-1):
                for y in range(nb-1):
                    p = o0+x*nb+y; Q = (p, p+1, p+nb+1, p+nb)
                    # diagonale choisie pour que les coins restent ronds
                    T += [(Q[0], Q[1], Q[2]), (Q[0], Q[2], Q[3])] if (x < na/2) == (y < nb/2) else [(Q[0], Q[1], Q[3]), (Q[1], Q[2], Q[3])]
            o0 += na*nb
    p = garde(np.vstack(V)*np.array(vec), np.vstack(N)/np.array(vec), T, col, fam, **o); return pose(p, c, rot)
def boule(r, c, col, sq=(1, 1, 1), rot=(0, 0, 0), s=3, fam='plastique', **o): return bloc((2*r,)*3, c, col, r, rot, s, 1, fam, sq, **o)
def lisse(P, n=4, ferme=False):
    # courbe de Catmull-Rom passant par les points (toutes colonnes interpolées)
    P = np.array(P, float); m = len(P); R = []
    for i in range(m if ferme else m-1):
        a, b, c, d = (P[(i-1) % m], P[i], P[(i+1) % m], P[(i+2) % m]) if ferme else (P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, m-1)])
        for k in range(n): t = k/n; R.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not ferme: R.append(P[-1])
    return np.array(R)
def tour(prof, col, c=(0, 0, 0), rot=(0, 0, 0), seg=28, ang=40, fam='plastique', dep=0., vec=(1, 1, 1), creux=None, **o):
    # forme tournée : prof = [(rayon, hauteur)…] ; creux(j, r) = facteur de rayon (cannelures)
    cr = creux or (lambda j, r: 1)
    V, F, R = [], [], []
    for r, z in prof:
        if r < 1e-5: R.append([len(V)]*seg); V.append((0, 0, z))
        else: R.append(list(range(len(V), len(V)+seg))); V += [(cos(dep+2*pi*j/seg)*r*cr(j, r), sin(dep+2*pi*j/seg)*r*cr(j, r), z) for j in range(seg)]
    for a, b in zip(R, R[1:]):
        for j in range(seg): k = (j+1) % seg; F.append((a[j], a[k], b[k], b[j]))
    # sens : à droite de la courbe parcourue de bas en haut = dehors ; sinon on retourne
    ar = sum(p[0]*q[1]-q[0]*p[1] for p, q in zip(prof, list(prof[1:])+[prof[0]]))
    if o.pop('dedans', False) != (ar < 0): F = [f[::-1] for f in F]
    X, N, T = coins([(x*vec[0], y*vec[1], z*vec[2]) for x, y, z in V], F, ang); return pose(garde(X, N, T, col, fam, **o), c, rot)
def tube(pts, r, col, rs=None, seg=12, n=4, bouts=2, fam='plastique', ferme=False, **o):
    # tube rond le long d'une courbe lisse, bouts en demi-boule
    rs = rs or [1]*len(pts); Q = lisse([(*p, r*k) for p, k in zip(pts, rs)], n, ferme); P = [Vector(q[:3]) for q in Q]; R = [max(q[3], 1e-4) for q in Q]; m = len(P); A = []; up = None
    tg = [((P[(i+1) % m] if ferme or i < m-1 else P[i])-(P[(i-1) % m] if ferme or i else P[i])).normalized() for i in range(m)]
    C = [(P[i], tg[i], R[i]) for i in range(m)]
    if not ferme and bouts:
        dem = [(sin(pi/2*k/bouts), cos(pi/2*k/bouts)) for k in range(bouts)]
        C = [(P[0]-tg[0]*R[0]*cos(pi/2*k/bouts), tg[0], R[0]*sin(pi/2*k/bouts)) for k in range(bouts)]+C+[(P[-1]+tg[-1]*R[-1]*sin(pi/2*k/bouts), tg[-1], R[-1]*cos(pi/2*k/bouts)) for k in range(1, bouts+1)]
    V, F, L = [], [], []
    for p, t, q in C:
        if up is None: up = Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0))
        up = (up-t*up.dot(t)).normalized(); s = t.cross(up)
        if q < 1e-5: L.append([len(V)]*seg); V.append(p)
        else: L.append(list(range(len(V), len(V)+seg))); V += [p+up*q*cos(2*pi*k/seg)+s*q*sin(2*pi*k/seg) for k in range(seg)]
    for a, b in (list(zip(L, L[1:]))+([(L[-1], L[0])] if ferme else [])):
        for j in range(seg): k = (j+1) % seg; F.append((a[j], a[k], b[k], b[j]))
    if not ferme and not bouts: F += [L[0][::-1], L[-1]]
    X, N, T = coins(V, F, 80 if bouts else 60); return garde(X, N, T, col, fam, **o)
def arrondi(P, r, n=3):
    Q = []
    for i, p in enumerate(P):
        p = Vector(p); a = Vector(P[i-1])-p; b = Vector(P[(i+1) % len(P)])-p; k = min(r, a.length*.45, b.length*.45); a = p+a.normalized()*k; b = p+b.normalized()*k
        Q += [tuple(a.lerp(p, t/n).lerp(p.lerp(b, t/n), t/n)) for t in range(n+1)]
    return Q
def forme(pts, ep, col, c=(0, 0, 0), rot=(pi/2, 0, 0), b=.05, s=2, dos=True, fam='plastique', ang=50, **o):
    # contour plat (x, y) épaissi de ±(ep+b), bords arrondis de rayon b (vers l'extérieur)
    P = [Vector(p) for p in pts]; n = len(P)
    if sum(P[i-1].x*P[i].y-P[i].x*P[i-1].y for i in range(n)) < 0: P = P[::-1]
    D = []
    for i in range(n):
        a = (P[i]-P[i-1]).normalized(); d = (P[(i+1) % n]-P[i]).normalized(); na = Vector((a.y, -a.x)); nd = Vector((d.y, -d.x)); D.append((na+nd)/max(.35, 1+na.dot(nd)))
    R = [(b*sin(pi/2*k/s), ep+b*cos(pi/2*k/s)) for k in range(s+1)]; R = R+[(d, -z) for d, z in (R[::-1] if dos else R[-1:])]
    if ep < 1e-6: R = [q for i, q in enumerate(R) if i == 0 or q != R[i-1]]
    V = [(p.x+q.x*d, p.y+q.y*d, z) for d, z in R for p, q in zip(P, D)]; F = [list(range(n))]+[(i*n+j, (i+1)*n+j, (i+1)*n+(j+1) % n, i*n+(j+1) % n) for i in range(len(R)-1) for j in range(n)]
    if dos: F.append([(len(R)-1)*n+j for j in range(n)][::-1])
    X, N, T = coins(V, F, ang); return pose(garde(X, N, T, col, fam, **o), c, rot)
def etoile(R, k=.46, a=pi/2, ar=0., n=3): P = [((R if i % 2 == 0 else R*k)*cos(a+pi*i/5), (R if i % 2 == 0 else R*k)*sin(a+pi*i/5)) for i in range(10)]; return arrondi(P, ar, n) if ar else P
def texte(t, taille, ep, col, c, rot=(pi/2, 0, 0), b=.02, res=3, fam='plastique', espace=1., br=1):
    cu = bpy.data.curves.new('x', 'FONT'); cu.body = t; cu.font = bpy.data.fonts.load(FONT, check_existing=True); cu.size = taille; cu.extrude = ep; cu.bevel_depth = b; cu.bevel_resolution = br; cu.space_character = espace; cu.resolution_u = res; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.fill_mode = 'FRONT'
    o = bpy.data.objects.new('x', cu); me = bpy.data.meshes.new_from_object(o); X, N, T = coins([v.co for v in me.vertices], [list(p.vertices) for p in me.polygons], 40); bpy.data.objects.remove(o); return pose(garde(X, N, T, col, fam), c, rot)
def oeil(c, r, reg=(0, 0), d=(0, -1, 0), pup=.55, s=3):
    n = Vector(d).normalized(); boule(r, c, '#ffffff', s=s); p = Vector(c)+n*r*.62+Vector((reg[0]*r*.3, 0, reg[1]*r*.3)); boule(r*pup, p, '#160a20', s=s); boule(r*.16, p+n*r*pup*.86+Vector((-r*.17, 0, r*.2)), '#ffffff', s=1, clair=True)
def fond(i, col, vox, cible, doux=8, fam='plastique'):
    # soude toutes les pièces créées depuis l'indice i en une seule peau organique : voxels, adoucissement, réduction ; normales prises sur la peau fine
    L = PC[i:]; del PC[i:]; V, T = tas(L); me = bpy.data.meshes.new('f'); me.from_pydata(V.tolist(), [], T.tolist()); o = bpy.data.objects.new('f', me); bpy.context.collection.objects.link(o)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vox; m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = doux
    def fini(): bpy.context.view_layer.update(); return bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    fin = fini(); FV = [v.co.copy() for v in fin.vertices]; FN = [v.normal.copy() for v in fin.vertices]; fin.calc_loop_triangles(); FT = [tuple(t.vertices) for t in fin.loop_triangles]; bv = BVHTree.FromPolygons(FV, FT)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, cible/len(FT)); q = fini(); q.calc_loop_triangles(); X = [v.co.copy() for v in q.vertices]; N = []
    for p in X:
        h, _, f, _ = bv.find_nearest(p); a, b, c = FT[f]; w = geometry.barycentric_transform(h, FV[a], FV[b], FV[c], FN[a], FN[b], FN[c]); N.append(w.normalized())
    bpy.data.objects.remove(o); return garde([tuple(p) for p in X], [tuple(n) for n in N], [tuple(t.vertices) for t in q.loop_triangles], col, fam)
def tas(L):
    V, T, o = [], [], 0
    for p in L: V.append(p['V']); T.append(p['T']+o); o += len(p['V'])
    return np.vstack(V), np.vstack(T)

# ---------- modèles du jeu (c3d/*.glb) ----------
def lis_glb(nom, teintes, garde_=None):
    # {nœud: [pièces]} et {nœud: position} ; couleurs du jeu : racine carrée de (teinte × ombre)
    b = open(C3D+nom+'.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); B = b[28+n:]; ND = j['nodes']; R, POS = {}, {}
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = np.dtype({5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]); k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; st = v.get('byteStride', dt.itemsize*k); o = v.get('byteOffset', 0)+a.get('byteOffset', 0)
        x = np.stack([np.frombuffer(B, dt, k, o+st*i) for i in range(a['count'])]).astype(float); return x/np.iinfo(dt).max if a.get('normalized') else x
    def va(i, t, s, nom_):
        q = ND[i]; nom_ = q.get('name') or nom_; t2 = t+s*np.array(q.get('translation', (0, 0, 0)), float); s2 = s*np.array(q.get('scale', (1, 1, 1)), float); assert 'rotation' not in q
        if q.get('name'): POS[nom_] = np.array((t2[0], -t2[2], t2[1]))
        if 'mesh' in q:
            for p in j['meshes'][q['mesh']]['primitives']:
                m = j['materials'][p['material']]['name'].replace('T3_', ''); A = p['attributes']; V = acc(A['POSITION'])*s2+t2; N = acc(A['NORMAL']); C = acc(A['COLOR_0'])[:, :3]**2; T = acc(p['indices']).astype(int).reshape(-1, 3)
                if m in teintes: C = C*lin(teintes[m])
                fam = m if m in ('mat', 'metal') else 'plastique'; R.setdefault(nom_, []).append(dict(V=np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1), N=np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1), T=T, C=C, fam=fam, cuit=True, ombre=True, src=m))
        for c in q.get('children', []): va(c, t2, s2, nom_)
    for i in j['scenes'][0]['nodes']: va(i, np.zeros(3), np.ones(3), None)
    return R, POS
MIR = Matrix.Scale(-1, 4, (1, 0, 0))
def voiture(nom, peinture, braque=22, pneu=None):
    R, P = lis_glb(nom, dict(peint=peinture))
    if pneu: i = len(PC); tour(pneu, '#1d1d21', (0, 0, 0), (0, pi/2, 0), 24, 50, 'mat'); PC[-1]['cuit'] = True; R['roue'] += PC[i:]; del PC[i:]    # bande de roulement pleine sous les crampons
    PC.extend(R.get('corps', [])+R['corps_d']); bouge(copie(R['corps_d']), MIR); k = P['axe_ar'][2]/P['axe_av'][2]
    for ax, e, br in (('axe_av', 1., braque), ('axe_ar', k, 0)):
        for g in (0, 1): L = copie(R['roue']); M = Matrix.Scale(e, 4); M = (MIR @ M) if g else M; p = P[ax]; bouge(L, Matrix.Translation((-p[0] if g else p[0], p[1], p[2])) @ Matrix.Rotation(rad(br), 4, 'Z') @ M)

# ---------- les 14 jouets : chacun rend (rotation autour de la verticale, penché) ----------
def t_g2048():
    bloc((1.5, 1.5, 1.5), (0, 0, 0), '#ffb21a', .22, s=3, f=6)
    for a in range(4):
        with groupe(Matrix.Rotation(a*pi/2, 4, 'Z')): texte('2048', .55, .03, '#fff6dc', (0, -.77, 0), b=.028, res=2, espace=1.07, br=0)
    return 30, 0
def t_blocs():
    for x, z in ((-1, 0), (0, 0), (1, 0), (0, 1)): bloc((.98, .98, .98), (x, 0, z), '#a13cff', .15, s=2, f=3); [bloc((.58, .12, .58), (x, y, z), '#c98aff', .05, s=1, f=1) for y in (-.47, .47)]
    return 24, 0
def t_bblast():
    for x, z in ((0, 0), (0, 1), (1, 0)): bloc((.99, .99, .99), (x, 0, z), '#ff3d6e', .2, s=2, f=3); [tour([(.33, 0), (.31, .06), (.18, .15), (0, .16)], '#ff9db8', (x, s*-.49, z), (s*pi/2, 0, 0), 4, 30) for s in (1, -1)]
    return -26, 0
def t_p4():
    n = 84; cr = lambda j, r: .962 if r > .94 and j % 3 == 0 else 1
    tour([(0, -.16), (.45, -.16), (.73, -.16), (.78, -.20), (.92, -.20), (.975, -.17), (1., -.12), (1., .12), (.975, .17), (.92, .20), (.78, .20), (.73, .16), (.45, .16), (0, .16)], '#ff3b46', (0, 0, 0), (pi/2, 0, 0), n, 48, creux=cr)
    for a in (0, pi):
        with groupe(Matrix.Rotation(a, 4, 'Z')): forme(etoile(.54, .48, ar=.06, n=3), .05, '#ff9a90', (0, -.17, 0), b=.06, s=3, dos=False)
    return -26, 0
def reflet(a0, a1, z0, z1, r, couches=3):
    # trait de lumière sur le verre : quelques épaisseurs de la même matière, donc plus clair là seulement
    m, k = 5, 8
    for q in range(couches):
        V, N, T = [], [], []; e = r+.004*(q+1)
        for i in range(k+1):
            z = z0+(z1-z0)*i/k; l = (1-abs(2*i/k-1)**4)**.5*(1-.22*q)
            for j_ in range(m+1): a = (a0+a1)/2+(a1-a0)/2*(2*j_/m-1)*max(l, .02); V.append((e*sin(a), -e*cos(a), z)); N.append((sin(a), -cos(a), 0))
        for i in range(k):
            for j_ in range(m): a = i*(m+1)+j_; T += [(a, a+1, a+m+2), (a, a+m+2, a+m+1)]
        garde(V, N, T, '#ffffff', 'verre')
def t_potions():
    ext = [(0, -1.30)]+[(.55*sin(pi/2*k/8), -.80-.50*cos(pi/2*k/8)) for k in range(1, 9)]+[(.55, .2), (.55, .94)]+[(.605+.055*cos(a), 1.10+.085*sin(a)) for a in [-pi*.62+pi*1.35*k/9 for k in range(10)]]+[(.50, 1.10), (.495, .94)]
    tour(ext, '#dff6ff', seg=36, ang=60, fam='verre'); f = [(0, -1.235)]+[(.495*sin(pi/2*k/6), -.80-.435*cos(pi/2*k/6)) for k in range(1, 7)]
    for a, b, c, d in ((None, -.52, '#ff2eaa', '#c4107a'), (-.52, .02, '#ffd60a', '#f0a800'), (.02, .56, '#17d3ff', '#0a9ad8')):
        z0 = -1.235 if a is None else a; bas = f if a is None else [(0, a+.004), (.495, a+.004)]; tour(bas+[(.495, (bas[-1][1]+b)/2), (.495, b-.03), (.47, b), (0, b)], lambda V: melange(d, c, (V[:, 2]-z0)/(b-z0)*1.5), seg=32, ang=50, brille=True)
    for a, z, q, c in ((-.5, -.95, .055, '#ff8ed0'), (.25, -.72, .04, '#ff8ed0'), (.45, -.36, .05, '#fff0a0'), (-.2, -.16, .035, '#fff0a0'), (-.45, .18, .05, '#b8f3ff'), (.15, .36, .065, '#b8f3ff'), (.5, .20, .035, '#b8f3ff'), (2.7, -.75, .05, '#ff8ed0'), (3.5, -.30, .055, '#fff0a0'), (2.9, .32, .06, '#b8f3ff'), (3.7, .14, .035, '#b8f3ff')): w = .475 if z > -.8 else .475*(1-((z+.8)/.435)**2)**.5; boule(q, (w*sin(a), -w*cos(a), z), c, s=2)
    reflet(-1.02, -.70, -.78, .86, .55); reflet(-.56, -.47, -.62, .70, .55); reflet(.86, 1.0, -.3, .80, .55, 2); reflet(2.5, 2.75, -.70, .84, .55, 2)
    tour([(0, .86), (.42, .86), (.455, 1.0), (.47, 1.2), (.48, 1.48), (.465, 1.55), (.42, 1.595), (.36, 1.61), (0, 1.61)], '#c98a4b', seg=28, ang=50, fam='mat'); return 0, 10
def t_space():
    r = '#ff2f5e'; corps = lisse([(0, -.86), (.34, -.86), (.42, -.78), (.52, -.3), (.55, .25), (.47, .8), (.365, 1.12)], 3); corps = [(.0, -.86), (.36, -.86)]+[tuple(p) for p in corps[6:]]
    tour(corps, '#f7f3ff', seg=28); tour([(0, 1.02), (.40, 1.02), (.415, 1.06)]+[tuple(p) for p in lisse([(.40, 1.12), (.30, 1.38), (.16, 1.64), (.07, 1.76), (0, 1.79)], 2)], r, seg=28)
    tour([(.50, -.12), (.555, -.12), (.585, -.09), (.585, -.03), (.555, 0), (.50, 0)], r, seg=28)
    for a in (0, pi):
        with groupe(Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, -.47, .52)) @ Matrix.Rotation(pi/2-.06, 4, 'X')): tour([(.32, -.06), (.31, .03), (.27, .08), (.22, .085), (.19, .05), (.19, 0)], '#ffc61a', seg=20, ang=60); boule(.21, (0, 0, 0), '#17d3ff', (1, 1, .42), s=2)
    for a in (-pi/2, pi/6, 5*pi/6):
        with groupe(Matrix.Rotation(a, 4, 'Z')): forme(arrondi([(.36, .02), (.72, -.38), (.98, -.92), (1.0, -1.42), (.86, -1.46), (.66, -1.0), (.36, -.72)], .10, 3), .035, r, (0, 0, 0), (pi/2, 0, 0), .055)
    tour([(0, -1.0), (.35, -1.06), (.37, -1.02), (.24, -.85)], '#5a4a78', seg=20)
    tour([tuple(p) for p in lisse([(0, -1.62), (.09, -1.46), (.22, -1.24), (.26, -1.08), (.20, -.98)], 2)], lambda V: melange('#fff2a0', '#ff7a12', (-.98-V[:, 2])/.62), seg=16, fam='emis'); return 0, -10
def t_snake():
    v = '#38c94b'; P = []; n = 18
    for i in range(n): a = 2*pi*2.12*i/(n-1); r = 1.02-.22*i/(n-1); P.append((cos(a)*r, sin(a)*r, .92*i/(n-1)))
    P += [(cos(2*pi*q)*r, sin(2*pi*q)*r, z) for q, r, z in ((2.22, .64, .98), (2.34, .42, 1.06))]+[(-.13, -.10, 1.18), (0, -.50, 1.34), (.04, -.84, 1.54), (.05, -1.0, 1.80)]; tube(P, .33, v, [.3+.7*min(1, i/4) for i in range(n)]+[.98, .95, .92, .90, .90, .92], 14, 3)
    for i in range(3, 17): a = 2*pi*2.12*(i-.5)/(n-1); r = 1.02-.22*(i-.5)/(n-1); u = Vector((cos(a), sin(a), 0)); boule(.17, u*(r+.21)+Vector((0, 0, .92*(i-.5)/(n-1)+.16)), '#1f9e3d', (1.05, 1.05, .6), s=2)
    boule(.56, (.05, -1.02, 1.86), v, (1.08, 1.02, .86), s=4); [oeil((.05+s*.28, -1.27, 2.18), .235, (0, -.1)) for s in (-1, 1)]
    tube([(-.27, -1.462, 1.72), (-.11, -1.545, 1.655), (.05, -1.57, 1.64), (.21, -1.545, 1.655), (.37, -1.462, 1.72)], .024, '#0f5a20', [.7, 1, 1, 1, .7], 6, 2, 1); tube([(.05, -1.5, 1.64), (.05, -1.70, 1.60), (.05, -1.86, 1.52)], .042, '#ff2f5e', seg=8, n=2); [tube([(.05, -1.84, 1.53), (.05+s*.07, -1.96, 1.50)], .034, '#ff2f5e', [1, .7], 6, 1, 1) for s in (-1, 1)]; return 18, 0
def t_lizard():
    v = '#7bdc2e'; c = '#ffd60a'; i = len(PC); tube([(2.0, .62, .34), (1.75, .28, .20), (1.35, .10, .24), (.9, .14, .34), (.4, .08, .44), (-.15, 0, .50), (-.6, -.06, .56), (-1.0, -.12, .64)], .47, v, [.10, .26, .46, .76, .98, 1.06, .92, .9], 20, 4); boule(.54, (-1.12, -.16, .70), v, (1.12, .98, .84), s=5); boule(.36, (-1.52, -.22, .60), v, (1, .98, .74), s=4)
    for x, s in ((-.55, -1), (.50, -1), (-.55, 1), (.50, 1)): tube([(x, .22*s, .44), (x-.06, .62*s, .40), (x-.20, .82*s, .22), (x-.28, .86*s, .10)], .165, v, [1, 1, .9, .95], 12, 3)
    fond(i, lambda V: melange(v, '#d8f59a', (.30-V[:, 2])/.22*(np.abs(V[:, 1]) < .5)), .045, 1900, 6)
    for k, x in enumerate((-.62, -.24, .16, .54, .90)): boule(.145-.017*k, (x, -.04+.045*k, 1.045-.012*k-.028*k*k), c, (1.15, .9, .8), s=2)
    for x, s in ((-.55, -1), (.50, -1), (-.55, 1), (.50, 1)): [boule(.09, (x-.40+.09*abs(k), .87*s+.135*k, .08), c, s=2) for k in (-1, 0, 1)]
    [oeil((-1.24, -.16+s*.34, 1.10), .235, (0, 0), (-.72, -.62 if s < 0 else -.30, .05)) for s in (-1, 1)]
    tube([(-1.74, -.02, .52), (-1.83, -.26, .50), (-1.70, -.50, .50), (-1.45, -.62, .55), (-1.22, -.67, .62)], .026, '#2f6b0a', [.7, 1, 1, 1, .7], 6, 2, 1); return 40, 0
def t_arrows():
    forme(arrondi([(-1.1, -.95), (-.45, -.95), (-.45, .12), (.35, .12), (.35, -.42), (1.45, .45), (.35, 1.32), (.35, .78), (-1.1, .78)], .13, 3), .18, '#17d3ff', b=.17, s=4); return 24, 0
def t_plat():
    v = '#8a3dff'; i = len(PC); tour([tuple(p) for p in lisse([(0, -.04), (.80, -.04), (.97, .10), (1.02, .34), (.95, .70), (.74, 1.04), (.40, 1.27), (0, 1.35)], 5)], v, seg=48); [boule(.25, (s*.46, -.62, .02), v, (1.05, 1.3, .62), s=4) for s in (-1, 1)]; pe = fond(i, lambda V: melange('#6a24dd', v, (V[:, 2]+.05)/.5), .04, 1900, 5)
    for s in (-1, 1):
        with groupe(Matrix.Translation((s*.52, 0, 1.06)) @ Matrix.Rotation(s*.5, 4, 'Y')): tour([(.24, -.02), (.215, .10), (.15, .30), (.075, .50), (.03, .58), (0, .60)], lambda V: melange('#ff9d1c', '#ffe25a', V[:, 2]/.6), seg=18, ang=60)
    bv = BVHTree.FromPolygons([tuple(q) for q in pe['V']], [tuple(int(k) for k in t) for t in pe['T']])
    for a, h, q in ((90, 62, .17), (128, 40, .13), (55, 38, .14), (95, 24, .10), (160, 58, .10), (20, 60, .11), (84, 86, .09)):    # taches claires du dos, posées sur la peau (azimut, hauteur, taille)
        d = Vector((cos(rad(a))*cos(rad(h)), sin(rad(a))*cos(rad(h)), sin(rad(h)))); p_, n_, _, _ = bv.ray_cast(Vector((0, 0, .35))+d*4, -d); boule(q, p_-n_*q*.12, '#b98aff', (1, 1, .36), tuple(n_.to_track_quat('Z', 'Y').to_euler()), s=2)
    tube([(0, .88, .12), (.02, 1.00, .20), (.08, 1.05, .34), (.07, 1.02, .46)], .11, v, [1.3, 1, .85, .75], 10, 2); boule(.12, (.07, 1.02, .52), '#ffb21a', s=2)
    [oeil((s*.35, -.80, .80), .285, (-s*.18, -.05), s=4) for s in (-1, 1)]
    boule(.31, (0, -.915, .34), '#3a0f66', (1.22, .34, .62), s=4); boule(.15, (0, -.985, .245), '#ff5f9e', (1.25, .42, .5), s=2)
    [tour([(.085, .03), (.07, -.02), (.028, -.145), (0, -.16)], '#ffffff', (s*.15, -.985, .475), (.12, 0, 0), 8, 60) for s in (-1, 1)]; return 10, 0
def t_tm():
    o = '#ffb21a'; b = '#8a3dff'; n = 14; bloc((2.16, 1.36, 1.0), (0, 0, .5), b, .08, s=1, f=(8, 5, 4)); arc = lambda r, z: [(cos(pi*i/n)*r, sin(pi*i/n)*z) for i in range(n+1)]
    forme(arc(.64, .58), 1.0, b, (0, 0, 1.06), (pi/2, 0, pi/2), .06, 2)
    for x in (-.84, .84): forme(arc(.72, .665), .10, o, (x, 0, 1.06), (pi/2, 0, pi/2), .04, 2); [bloc((.26, .10, 1.0), (x, y, .52), o, .04, s=1, f=(1, 1, 3)) for y in (-.705, .705)]
    bloc((2.32, 1.52, .17), (0, 0, 1.0), o, .055, s=1, f=(8, 5, 1)); bloc((2.32, 1.52, .17), (0, 0, .085), o, .055, s=1, f=(8, 5, 1))
    bloc((.58, .22, .64), (0, -.76, 1.02), o, .085, s=2, f=2); tour([(.10, -.01), (.10, .035), (.085, .05), (0, .05)], '#2b0636', (0, -.86, 1.10), (pi/2, 0, 0), 14); bloc((.085, .09, .24), (0, -.865, .95), '#2b0636', .025, s=1)
    [tour([(.20, -.02), (.20, .02), (.12, .11), (0, .13)], '#17d3ff', (x, -.68, .52), (pi/2, 0, 0), 6, 10) for x in (-.43, .43)]; return 28, 0
def t_carnage(): voiture('sedan-sports', '#c4141f'); return 38, 0
PNEU = [(.29, -.130), (.338, -.126), (.352, -.10), (.352, .10), (.338, .126), (.29, .130)]
def t_race(): voiture('suv', '#5c8a2a', 22, PNEU); return 36, 0
def t_tong():
    # la tong géante de Tongkitong (dessin de jeux3d/trois_tong.py), refaite en contours ronds
    sm, sf, bl, br, bc, no = '#ff3d7f', '#c42a62', '#fbf7ee', '#00b4f5', '#ff3d7f', '#1a1420'
    def bez(a, b, c, d, n): return [tuple(sum(k*p[i] for k, p in zip(((1-t)**3, 3*t*(1-t)**2, 3*t*t*(1-t), t**3), (a, b, c, d))) for i in (0, 1)) for t in [j/n for j in range(n)]]
    K = [(0, -.5), (.2, -.5), (.24, -.28), (.2, -.05), (.17, .12), (.3, .3), (.26, .42), (.22, .55), (-.22, .55), (-.26, .42), (-.3, .3), (-.17, .12), (-.2, -.05), (-.24, -.28), (-.2, -.5), (0, -.5)]
    P = [Vector((x*5.46, y*5.25)) for i, n in ((0, 6), (3, 5), (6, 10), (9, 5), (12, 6)) for x, y in bez(*K[i:i+4], n)]; n = len(P); D = []
    for i in range(n): t = (P[(i+1) % n]-P[i-1]).normalized(); D.append(Vector((t.y, -t.x)))
    def bande(L, col, dos=False, face=False, ang=50):
        V = [(p.x-d.x*k, -z, p.y-d.y*k) for k, z in L for p, d in zip(P, D)]; F = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(len(L)-1) for j in range(n)]
        if dos: F.append([j for j in range(n)][::-1])
        if face: F.append([(len(L)-1)*n+j for j in range(n)])
        X, N, T = coins(V, F, ang); garde(X, N, T, col)
    bande([(.42, -.46), (.12, -.46), (.03, -.42), (0, -.34), (0, -.21)], sf, dos=True); bande([(.0, -.21), (.05, -.19), (.05, -.03), (0, -.01)], '#ffb0cc'); bande([(0, -.01), (-.02, .20), (.03, .30), (.12, .36), (.22, .375), (.33, .365), (.39, .335), (.55, .33), (.78, .33)], sm, face=True)
    for i in range(6): z = -1.95+i*.78; w = .72+.34*max(0, min(1, (z+.4)/2)); bloc((1.84*w, .20, .24), (0, .50, z), '#ff5c93', .07, s=1)
    for s in (-1, 1): tube([(s*.04, -.44, 1.60), (s*.34, -.78, 1.34), (s*.82, -.84, .62), (s*1.18, -.52, -.02), (s*1.26, -.06, -.26)], .245, br, [.84, .96, 1.08, 1.02, .92], 12, 2, 2)
    for i in range(6): a = 2*pi*i/6; boule(.205, (.29*cos(a), -.80, 1.62+.29*sin(a)), bl, (1, .55, 1), s=2)
    boule(.18, (0, -.90, 1.62), '#ffc928', (1, .55, 1), s=2)
    for s in (-1, 1):
        boule(.50, (s*.52, -.42, -.28), '#ffffff', (1, .72, 1.08), s=3); boule(.225, (s*.52-s*.05, -.735, -.27), no, (1, .42, 1.12), s=2); boule(.065, (s*.52-.09, -.835, -.19), '#ffffff', (1, .5, 1), s=1, clair=True)
        tour([(.56, .10), (.545, .20), (.475, .33), (.30, .49), (.12, .55), (0, .56)], sm, (s*.52, -.42, -.27), (.30, -s*.34, 0), 20, 70); tube([(s*.06, -.95, -.03), (s*.45, -1.01, .16), (s*.98, -.82, .42)], .12, no, [.8, 1.05, .6], 8, 3)
    M = arrondi([(-.86, -1.02), (-.42, -.90), (0, -.86), (.42, -.90), (.86, -1.02), (.74, -1.52), (.40, -1.82), (0, -1.90), (-.40, -1.82), (-.74, -1.52)], .16, 2); forme(M, .02, '#2a0f24', (0, -.37, 0), b=.02, s=1, dos=False); tube([(x*1.02, -.43, z) for x, z in M[::2]], .095, '#e02a68', seg=8, n=1, ferme=True); boule(.42, (0, -.37, -1.68), '#ff7f9f', (1.05, .36, .42), s=3)
    for x, z, h in ((-.62, -.98, -.32), (-.36, -.92, -.30), (-.12, -.89, -.27), (.12, -.89, -.27), (.36, -.92, -.30), (.62, -.98, -.32), (-.46, -1.74, .30), (-.16, -1.85, .25), (.16, -1.85, .25), (.46, -1.74, .30)): e = .03 if h > 0 else -.03; forme([(-.105, -e), (-.085, e), (0, h-e), (.085, e), (.105, -e)], .03, bl, (x, -.47, z), (pi/2, 0, 0), b=.03, s=2, dos=False)
    for s in (-1, 1): tube([(s*.52, .0, -2.05), (s*.57, -.03, -2.62)], .26, bc, seg=12, n=1, bouts=0); boule(.40, (s*.60, -.18, -2.68), br, (.95, 1.32, .66), s=2); [boule(.135, (s*.60+x*.225, -.66, -2.78), bl, (1, .85, .9), s=1) for x in (-1, 0, 1)]
    for s in (-1, 1):
        i = len(PC); x, y, z = 1.05, -.2, -.5; tube([(x, y, z+.05), (x+.05, y, z-.42), (x, y, z-.76), (x, y-.03, z-1.02), (x, y-.05, z-1.30)], .27, bc, [1.02, 1.06, .72, 1.0, .74], 10, 2, 1); tour([(.20, -.09), (.255, -.09), (.275, -.06), (.275, .06), (.255, .09), (.20, .09)], no, (x, y-.05, z-1.24), seg=16)
        for k in range(6): a = 2*pi*k/6; pose(tour([(0, .15), (.055, 0)], '#c9ced8', seg=4), (x+.265*cos(a), y-.05+.265*sin(a), z-1.24), (0, pi/2, 0) if False else tuple(Vector((cos(a), sin(a), 0)).to_track_quat('Z', 'Y').to_euler()))
        boule(.345, (x, y-.06, z-1.62), bc, (1, .96, .92), s=2); [boule(.13, (x-.21+k*.14, y-.32, z-1.68), bc, (.95, 1, 1.25), s=1) for k in range(4)]; boule(.135, (x-.27, y-.24, z-1.46), bc, (1.1, 1, 1.2), s=1)
        bouge(PC[i:], Matrix.Translation((x, y, z)) @ Matrix.Rotation(rad(-30), 4, 'Y') @ Matrix.Translation((-x, -y, -z)))
        if s < 0: bouge(PC[i:], MIR)
    return -10, 0
ORDRE = ['carnage', 'tong', 'tm', 'space', 'snake', 'g2048', 'plat', 'p4', 'potions', 'lizard', 'blocs', 'arrows', 'race', 'bblast']

# ---------- ombre douce ----------
def dirs(n): z = (np.arange(n)+.5)/n; a = np.arange(n)*2.399963; r = np.sqrt(1-z); return [(r[i]*cos(a[i]), r[i]*sin(a[i]), math.sqrt(z[i])) for i in range(n)]
def cuisson(L, port, force=.9, sol=None, n=56, ote=True, mini=.0):
    # ombre par sommet, colorée par la teinte (la lumière rebondit) : jamais de gris sale ; retire au passage les triangles enfouis dans une autre pièce
    H = [p for p in L if p['ombre'] and p['fam'] != 'verre']; V, T = tas(H); VV = [tuple(v) for v in V]; TT = [tuple(int(i) for i in t) for t in T]; ns = len(TT); D = dirs(n)
    if sol is not None: o = len(VV); g = 50; VV += [(-g, -g, sol), (g, -g, sol), (g, g, sol), (-g, g, sol)]; TT += [(o, o+1, o+2), (o, o+2, o+3)]
    B = BVHTree.FromPolygons(VV, TT, all_triangles=True); eps = port*.012
    for p in L:
        if p['cuit'] or p['fam'] in ('verre', 'emis') or p.get('clair'): continue
        memo = {}; m = len(p['V']); A = np.ones(m); E = np.zeros(m, bool)
        for i in range(m):
            v, nn = p['V'][i], Vector(p['N'][i]); k = (*np.round(v, 4), *np.round(p['N'][i], 1))
            if k not in memo:
                t = nn.orthogonal().normalized(); b = nn.cross(t); o = Vector(v)+nn*eps; s = 0.; dos = 0
                for x, y, z in D:
                    d = t*x+b*y+nn*z; h = B.ray_cast(o, d, port*6 if ote else port)
                    if h[0] is None: continue
                    if h[2] < ns and h[1].dot(d) > 0: dos += 1
                    if h[3] < port: s += (1-h[3]/port)**.8*(.55 if h[2] >= ns else 1)
                memo[k] = (1-s/n, dos > n*.5)
            A[i], E[i] = memo[k]
        if E.any() and ote:
            # sommets enfouis : on prend l'ombre de leurs voisins visibles, un peu plus sombre
            for _ in range(2):
                S, W = np.zeros(m), np.zeros(m)
                for a, b in ((0, 1), (1, 2), (2, 0)):
                    for x, y in ((a, b), (b, a)): i, j = p['T'][:, x], p['T'][:, y]; w = ~E[j]; np.add.at(S, i, np.where(w, A[j], 0)); np.add.at(W, i, w)
                A = np.where(E & (W > 0), S/np.maximum(W, 1)*.82, A)
            K = []
            for t in p['T']:
                if E[t].all():
                    nn = Vector(p['N'][t].mean(0)).normalized(); q = nn.orthogonal().normalized(); b = nn.cross(q); vu = False; W3 = p['V'][t]; g = np.linalg.norm(W3-W3.mean(0), axis=1).max()
                    for w in ([(1/3, 1/3, 1/3)] if g < port*.08 else [(1/3, 1/3, 1/3), (.5, .5, 0), (0, .5, .5), (.5, 0, .5), (.7, .15, .15), (.15, .7, .15), (.15, .15, .7)]):
                        c = Vector(np.array(w)@W3); k_ = 0
                        for x, y, z in D[::4]: d = q*x+b*y+nn*z; h = B.ray_cast(c+nn*eps, d, port*6); k_ += h[0] is not None and h[2] < ns and h[1].dot(d) > 0
                        if k_ <= len(D[::4])*.5: vu = True; break
                    if not vu: continue
                K.append(t)
            p['T'] = np.array(K, int).reshape(-1, 3)
        a = np.clip(mini+(1-mini)*(1-force*(1-A)), 0, 1)[:, None]
        if p.get('brille'): a = .6+.4*a
        c = p['C']; x = 2.0404*c-.3324; y = -4.7951*c+.6417; z = 2.7552*c+.6903; p['C'] = c*np.clip(np.maximum(a, ((a*x+y)*a+z)*a), 0, 1)

# ---------- pupitre : images rendues par Cycles ----------
def pupitre():
    ns = {'__name__': 'pince', '__file__': ICI+'/pince.py'}; av = sys.argv; sys.argv = ['pince.py', '-', os.environ.get('ECH', '64')]; exec(compile(open(ICI+'/pince.py', encoding='utf-8').read(), 'pince.py', 'exec'), ns); sys.argv = av
    neuf, mat, tr, cadre, bl, bc = (ns[k] for k in ('neuf', 'mat', 'tour', 'cadre', 'boulef', 'bloc')); from bpy_extras.object_utils import world_to_camera_view as vue; INFO = {}
    def rend(sc, nom, res):
        sc.render.filepath = '/tmp/%s.png' % nom; bpy.ops.render.render(write_still=True); from PIL import Image; im = Image.open('/tmp/%s.png' % nom).convert('RGBA'); im.save(OUT+nom+'.webp', quality=92, method=6); print(nom, im.size, im.getbbox(), os.path.getsize(OUT+nom+'.webp'), 'octets', flush=True)
    rond = lambda r, z, q, a0, a1, n=8: [(r+q*cos(a0+(a1-a0)*k/n), z+q*sin(a0+(a1-a0)*k/n)) for k in range(n+1)]
    # socle du manche : embase chromée, soufflet noir à trois plis, trou au centre
    sc = neuf(); ns['M'].clear(); ch = mat('#dfe4f2', .2, .5, .9); no = mat('#1b1820', .42, .25); vi = mat('#9aa2b8', .3, .2, .9)
    tr([(0, 0), (1.62, 0), (1.62, .10)]+rond(1.52, .12, .10, 0, pi/2)+[(1.30, .22), (1.24, .17), (0, .17)], ch, seg=128)
    P = [(1.16, .15)]
    for r, z in ((1.06, .28), (.86, .50), (.66, .72)): P += rond(r, z, .115, -pi/2*.75, pi/2, 10)+[(r-.115, z+.115)]
    P += [(.40, .84), (.36, .90), (.30, .92), (.24, .90), (.22, .80), (0, .80)]; tr(P, no, seg=128)
    for i in range(4): a = pi/4+pi/2*i; o = tr([(0, .07), (.05, .065), (.075, .03), (.08, 0)], vi, (1.42*cos(a), 1.42*sin(a), .215), seg=32)
    cadre(sc, (320, 320), 38, 0, 90, 1.03); bpy.context.view_layer.update(); c = vue(sc, sc.camera, Vector((0, 0, .90))); INFO['socle'] = dict(sortie_du_manche=[round(c.x*320), round((1-c.y)*320)]); rend(sc, 'manche_socle', (320, 320))
    # boule du manche
    sc = neuf(); ns['M'].clear(); bl(1, (0, 0, 0), mat('#e8001f', .16, 1.)); cadre(sc, (200, 200), 24, 0, 90, 1.03); rend(sc, 'manche_boule', (200, 200))
    # bouton : bague chromée, puits noir, poussoir rouge bombé ; la caméra ne bouge pas entre les deux
    sc = neuf(); ns['M'].clear(); ch = mat('#dfe4f2', .2, .5, .9); ro = mat('#e8001f', .2, 1.); no = mat('#120a16', .5, .2)
    tr([(1.34, 0), (1.62, 0), (1.62, .12)]+rond(1.48, .16, .14, 0, pi/2)+rond(1.40, .20, .10, pi/2, pi)+[(1.30, -.19)], ch, seg=128); tr([(0, -.19), (1.32, -.19)], no, seg=96)
    q = tr([(0, .10), (1.22, .10), (1.22, .36)]+rond(1.10, .38, .12, 0, pi/2*.8)+[(1.03*cos(pi/2*k/14), .485+.20*sin(pi/2*k/14)) for k in range(1, 14)]+[(0, .685)], ro, seg=128)
    cadre(sc, (440, 300), 38, 0, 90, 1.03); rend(sc, 'bouton_haut', (440, 300)); q.location.z = -.27; rend(sc, 'bouton_bas', (440, 300)); json.dump(INFO, open(OUT+'pupitre.json', 'w')); print(INFO)

# ---------- écriture ----------
def par_matiere(L):
    R = {}
    for f in ('plastique', 'mat', 'metal', 'verre', 'emis'):
        Q = [p for p in L if p['fam'] == f and len(p['T'])]
        if Q: V, T = tas(Q); R[f] = (V, np.vstack([p['N'] for p in Q]), np.vstack([p['C'] for p in Q]), T)
    return R
def ecrit(nom, ND, bits=14):
    # ND : [dict(nom, pos, rot (radians autour de z), P: {matière: tableaux}, enfants: [indices])…]
    fams = sorted({f for d in ND for f in d.get('P', {})}); B = b''; AC, BV, ME, NO = [], [], [], []
    def ajoute(x, ty, ct, cible):
        nonlocal B
        b = x.tobytes(); BV.append(dict(buffer=0, byteOffset=len(B), byteLength=len(b), target=cible)); a = dict(bufferView=len(BV)-1, componentType=ct, count=len(x) if ty != 'SCALAR' else x.size, type=ty)
        if ty == 'VEC3' and cible == 34962: a['min'] = x.min(0).tolist(); a['max'] = x.max(0).tolist()
        AC.append(a); B += b+b'\0'*(-len(b) % 4); return len(AC)-1
    y = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1).astype('<f4')
    VU = {}; MEMES = []
    for d in ND:
        o = dict(name=d['nom']); x, yy, z = d.get('pos', (0, 0, 0)); o['translation'] = [x, z, -yy]
        if d.get('rot'): o['rotation'] = [0, sin(d['rot']/2), 0, cos(d['rot']/2)]
        if d.get('enfants'): o['children'] = d['enfants']
        if d.get('P') and id(d['P']) in VU: MEMES.append((d['nom'], VU[id(d['P'])]))    # même maillage qu'un nœud déjà écrit : ajouté après la compression
        elif d.get('P'):
            pr = []
            for f, (V, N, C, T) in d['P'].items():
                u, inv = np.unique(np.hstack([np.round(V, 5), np.round(N, 3), np.round(C, 4)]), axis=0, return_inverse=True); inv = inv.ravel(); N = u[:, 3:6]/np.linalg.norm(u[:, 3:6], axis=1, keepdims=True)
                pr.append(dict(attributes=dict(POSITION=ajoute(y(u[:, :3]), 'VEC3', 5126, 34962), NORMAL=ajoute(y(N), 'VEC3', 5126, 34962), COLOR_0=ajoute(np.hstack([u[:, 6:9], np.ones((len(u), 1))]).astype('<f4'), 'VEC4', 5126, 34962)), indices=ajoute(inv[T].astype('<u4').ravel(), 'SCALAR', 5125, 34963), material=fams.index(f)))
            ME.append(dict(primitives=pr)); o['mesh'] = len(ME)-1; VU[id(d['P'])] = d['nom']
        NO.append(o)
    enf = {i for d in ND for i in d.get('enfants', [])}; j = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[i for i in range(len(NO)) if i not in enf])], nodes=NO, meshes=ME, materials=[dict(name=f) for f in fams], accessors=AC, bufferViews=BV, buffers=[dict(byteLength=len(B))])
    s = json.dumps(j).encode(); s += b' '*(-len(s) % 4); os.makedirs(OUT, exist_ok=True); brut = '/tmp/%s_brut.glb' % nom; open(brut, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28+len(s)+len(B))+struct.pack('<II', len(s), 0x4E4F534A)+s+struct.pack('<II', len(B), 0x004E4942)+B)
    tmp = '/tmp/%s.tmp.glb' % nom; r = subprocess.run(['node', GLTFPACK, '-i', brut, '-o', tmp, '-kn', '-km', '-kv', '-vp', str(bits)], capture_output=True, text=True); assert os.path.exists(tmp) and not r.returncode, r.stdout+r.stderr
    allege(tmp, MEMES); os.replace(tmp, OUT+nom+'.glb'); print(nom+'.glb', os.path.getsize(OUT+nom+'.glb'), 'octets', sum(len(q[3]) for d in ND for q in d.get('P', {}).values()), 'triangles', flush=True)
def allege(f, memes=()):
    # matières réduites à leur nom, en-tête raccourci
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); r = b[20+n:]; j['materials'] = [{'name': m['name']} for m in j['materials']]; j['asset'] = {'version': '2.0'}; nd = j['nodes']; par_nom = {x.get('name'): x for x in nd}
    for a, b_ in memes: src = next(nd[i] for i in par_nom[b_]['children'] if 'mesh' in nd[i]); nd.append(dict(src)); par_nom[a].setdefault('children', []).append(len(nd)-1)
    court = lambda x: float('%.7g' % x) if isinstance(x, float) else [court(v) for v in x] if isinstance(x, list) else {k: court(v) for k, v in x.items() if k != 'extras'} if isinstance(x, dict) else x
    s = json.dumps(court(j), separators=(',', ':')).encode(); s += b' '*(-len(s) % 4); open(f, 'wb').write(struct.pack('<III', 0x46546C67, 2, 20+len(s)+len(r))+struct.pack('<II', len(s), 0x4E4F534A)+s+r)
def detail(): [print('   ', i, p['fam'], len(p['T'])) for i, p in enumerate(PC)]
def ntri(P): return sum(len(q[3]) for q in P.values())
def jouets():
    ND = []; BIL = {}
    for n in ORDRE:
        t = time.time(); PC.clear(); az, tl = globals()['t_'+n](); bouge(PC, Matrix.Rotation(rad(tl), 4, 'Y')); bouge(PC, Matrix.Rotation(rad(az), 4, 'Z')); V = tas(PC)[0]; lo, hi = V.min(0), V.max(0); d = hi-lo; s = min(1/d[0], 1/d[1], (1.45 if n == 'tong' else 1.15)/d[2])
        bouge(PC, Matrix.Scale(s, 4) @ Matrix.Translation((-(lo[0]+hi[0])/2, -(lo[1]+hi[1])/2, -lo[2]))); cuisson(PC, .30, .92, 0.); os.environ.get('DETAIL') == n and detail(); P = par_matiere(PC); ND.append(dict(nom=n, P=P)); V = tas(PC)[0]; e = V.max(0)-V.min(0)
        BIL[n] = dict(triangles=ntri(P), matieres={f: len(q[3]) for f, q in P.items()}, taille=[round(float(x), 2) for x in (e[0], e[2], e[1])]); print(n, BIL[n], round(time.time()-t, 1), 's', flush=True)
    ecrit('jouets', ND); json.dump(BIL, open(OUT+'jouets.json', 'w'), indent=1)

# ---------- pince ----------
def fin(sol=None, port=.3, **k): cuisson(PC, port, .9, sol, **k); P = par_matiere(PC); PC.clear(); return P
def pince():
    ch = '#e4e8f4'; j = '#ffc61a'; ND = []; PC.clear(); H = -.50; RC = .36   # charnières : hauteur sous l'accroche, distance à l'axe
    tour([tuple(p) for p in [(0, -.74), (.13, -.735), (.21, -.71), (.34, -.65), (.42, -.58), (.455, -.52), (.455, -.46), (.42, -.39)]]+[tuple(p) for p in lisse([(.42, -.39), (.24, -.31), (.205, -.24), (.20, -.07), (.17, -.02), (.10, 0)], 3)][1:]+[(0, 0)], ch, seg=40, ang=45, fam='metal')
    tour([(.44, -.555), (.485, -.55), (.515, -.515), (.52, -.49), (.515, -.465), (.485, -.43), (.44, -.425)], j, seg=40, ang=70); tour([(.19, -.20), (.225, -.19), (.225, -.15), (.19, -.14)], j, seg=32, ang=60)
    # doigt : dans son repère, il pend vers -z et s'écarte vers -y ; tourner autour de x l'ouvre ou le ferme
    A = PC[:]; PC.clear(); D = [(0, 0), (.20, -.10), (.335, -.34), (.33, -.62), (.17, -.90), (-.075, -1.06)]; tube([(0, -a, z) for a, z in D], .068, ch, [1.05, 1.15, 1.15, 1.05, .88, .66], 16, 4, 2, 'metal'); boule(.105, (0, 0, 0), j, (1.15, 1, 1), s=3); tube([(0, .0, -1.015), (0, .075, -1.06)], .062, j, [1., .92], 14, 1, 3)
    dg = fin(port=.25, ote=True); PC.extend(A); ND.append(dict(nom='tete', P=fin(port=.35)))
    for i in range(3): a = 2*pi*i/3; ND.append(dict(nom='pivot%d' % i, pos=(sin(a)*RC, -cos(a)*RC, H), rot=a, enfants=[5+i-1])); 
    for i in range(3): ND.append(dict(nom='doigt%d' % i, P=dg))
    for i in range(3): ND[1+i]['enfants'] = [4+i]
    ecrit('pince', ND)

# ---------- cage ----------
def mur(l, h, col, clair, fonce, motifs, pas, fam='plastique'):
    # panneau vertical (x de -l/2 à l/2, z de 0 à h, face vers -y) avec motifs en relief : (x, z, taille, sorte, clair?)
    nx, nz = int(l/pas), int(h/pas); V = [(l*(i/nx-.5), 0, h*k/nz) for k in range(nz+1) for i in range(nx+1)]; T = []
    for k in range(nz):
        for i in range(nx): a = k*(nx+1)+i; T += [(a, a+1, a+nx+2), (a, a+nx+2, a+nx+1)]
    garde(V, [(0, -1, 0)]*len(V), T, col, 'mat')
    for x, z, t, s, c in motifs:
        m = clair if c else fonce
        if s == 0: forme(etoile(t, .47, ar=t*.13, n=1), .02, m, (x, 0, z), b=.045, s=1, dos=False, fam=fam)
        elif s == 1: tour([(t*.55, 0), (t*.57, .045), (t*.66, .075), (t*.78, .075), (t*.87, .045), (t*.89, 0)], m, (x, 0, z), (pi/2, 0, 0), 22, 80, fam)
        else: a, b = t*.24, t*.72; forme(arrondi([(-a, -b), (a, -b), (a, -a), (b, -a), (b, a), (a, a), (a, b), (-a, b), (-a, a), (-b, a), (-b, -a), (-a, -a)], t*.10, 1), .02, m, (x, 0, z), b=.045, s=1, dos=False, fam=fam)
def cage():
    ND = []; PC.clear(); cy, cl, fo = '#12c4ee', '#5fe4ff', '#07a5d6'; Y0, Y1 = -1.0, 4.9; XM, ZF, ZA = 3.38, 2.34, 2.46    # murs juste hors du volume utile, pour laisser passer la collerette
    M = []
    for q in range(5):
        for i in range(-3, 4):
            x = i*1.02+(q % 2)*.51; z = 1.55+q*.98-.05
            if abs(x) < 3.0: M.append((x, z-0., .33, (i+2*q) % 3, (i+q) % 2 == 0))
    mur(2*XM, Y1-Y0, cy, cl, fo, M, .17); bouge(PC, Matrix.Translation((0, ZF, Y0))); MF = PC[:]; PC.clear()
    M = [(x, z, .33, k, c) for x, z, k, c in ((-1.5, 2.1, 0, 1), (0, 1.6, 1, 0), (1.5, 2.1, 2, 1), (-1.5, 4.1, 2, 0), (0, 3.4, 0, 1), (1.5, 4.1, 1, 0), (0, 5.2, 2, 1))]; mur(ZF+ZA, Y1-Y0, '#0fb8e2', cl, fo, M, .30, 'mat'); G = PC[:]; bouge(G, Matrix.Translation((-XM, (ZF-ZA)/2, Y0)) @ Matrix.Rotation(pi/2, 4, 'Z')); PC[:0] = MF
    # assombrissement doux près des boules et dans les angles : cuit avec un sol à y = 0
    cuisson(PC, .75, .8, 0., 48, False)
    ND.append(dict(nom='mur', P=par_matiere(MF))); YM = (ZF-ZA)/2; bouge(G, Matrix.Translation((XM, -YM, 0))); G = par_matiere(G)    # même maillage pour les deux côtés, tourné d'un demi-tour
    ND.append(dict(nom='mur_g', pos=(-XM, YM, 0), P=G)); ND.append(dict(nom='mur_d', pos=(XM, YM, 0), rot=pi, P=G))
    PC.clear(); RY = 4.2; ch = '#dfe4f2'; j = '#ffc61a'; rs = '#ff2eaa'
    # rails (axe de profondeur) : barre chromée, bouts jaunes
    for x in (-3.0, 3.0): tour([(0, -2.2), (.075, -2.2), (.075, -1.1), (.075, 0), (.075, 1.1), (.075, 2.2), (0, 2.2)], ch, (x, 0, 0), (pi/2, 0, 0), 14, 40, 'metal'); [bloc((.52, .12, .30), (x*1.052, y, 0), j, .05, s=2) for y in (-2.26, 2.2)]
    ND.append(dict(nom='rails', pos=(0, 0, RY), P=fin(port=.35)))
    # poutre (largeur) : deux barres et deux chariots de bout qui enserrent les rails
    for y in (-.13, .13): tour([(0, -2.95), (.055, -2.95), (.055, -1.), (.055, 1.), (.055, 2.95), (0, 2.95)], ch, (0, y, 0), (0, pi/2, 0), 12, 40, 'metal')
    for x in (-3.0, 3.0): bloc((.30, .56, .34), (x, 0, 0), j, .09, s=2, f=2); [tour([(0, -.02), (.055, -.02), (.055, .02), (.035, .035), (0, .035)], '#5a4a78', (x, y, .0), (pi/2 if y < 0 else -pi/2, 0, 0), 10) for y in (-.28, .28)]
    ND.append(dict(nom='poutre', pos=(0, 0, RY), P=fin(port=.35)))
    # chariot : caisson rose, bandeau jaune, treuil, œillet du câble
    bloc((.74, .62, .40), (0, 0, .02), rs, .11, s=2, f=3); bloc((.78, .66, .09), (0, 0, -.12), j, .04, s=1, f=3); tour([(.075, -.36), (.12, -.35), (.13, -.30), (.13, -.18), (0, -.18)], ch, seg=20, fam='metal'); tour([(0, -.355), (.076, -.355)], '#2b0636', seg=16)
    forme(etoile(.13, .47, ar=.02, n=1), .015, '#ffe06a', (0, -.31, .07), b=.02, s=1, dos=False); [tour([(0, -.25), (.10, -.25), (.12, -.22), (.12, .22), (.10, .25), (0, .25)], ch, (0, 0, .235), (0, pi/2, 0), 16, 50, 'metal')]
    ND.append(dict(nom='chariot', pos=(0, 0, RY), P=fin(port=.3)))
    # trou : collerette ronde + puits
    TX, TZ = -2.35, -1.45; n = 56; tour([(.93, -.7), (.93, -.2), (.93, .12), (.945, .20)]+[(.835+.115*cos(a), .19+.115*sin(a)) for a in [pi/2*k/5 for k in range(1, 6)]]+[(.835-.115*sin(a), .19+.115*cos(a)) for a in [pi/2*k/5 for k in range(1, 6)]]+[(.72, .10), (.72, -.10)], '#ffcf14', seg=n, ang=60)
    tour([(0, -2.), (.70, -2.)], '#14021f', seg=n, fam='mat'); p = tour([(.705, -2.)]+[(.705, -2.+1.94*k/6) for k in range(1, 7)], lambda V: melange('#14021f', '#5a1a9a', ((V[:, 2]+2)/2)**1.6), seg=n, fam='mat', dedans=True)
    ND.append(dict(nom='trou', pos=(TX, TZ, 0), P=fin(port=.45, sol=-.02 if False else None)))
    boule(.062, (0, 0, 0), '#ffffff', (1, 1, .85), s=2, fam='emis'); PC[-1]['T'] = PC[-1]['T'][(PC[-1]['V'][PC[-1]['T']][:, :, 2].max(1) > -.02)]; am = par_matiere(PC); PC.clear()
    for i in range(16): a = 2*pi*i/16; ND.append(dict(nom='ampoule%02d' % i, pos=(TX+.835*sin(a), TZ+.835*cos(a), .315), P=am))
    # montants et traverse
    for x in (-1, 1):
        for y in (ZF+.02, -ZA-.02): bloc((.26, .26, Y1-Y0+.1), (x*(XM+.03), y, (Y0+Y1)/2), rs, .09, s=2, f=(1, 1, 8))
    bloc((2*XM, .22, .24), (0, ZF+.02, Y1-.12), rs, .08, s=2, f=(10, 1, 1))    # au fond seulement : devant, elle barrerait la vue
    ND.append(dict(nom='poteaux', P=fin(port=.5)))
    ecrit('cage', ND)
if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for q in (['jouets', 'pince', 'cage', 'pupitre'] if sys.argv[1] == 'tout' else sys.argv[1].split(',')): globals()[q]()
    sys.stdout.flush(); os._exit(0)
