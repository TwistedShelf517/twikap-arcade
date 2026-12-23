# grand.py : outils des grands jouets du site (affichés en direct sur 500 à 800 px). Reprend les formes de site/cage.py.
# ART : dossier art/blender du dépôt ; SORTIE : dossier des .glb ; GLTFPACK : chemin de gltfpack (voir cage.py).
# Repère de travail : z en haut, la face regarde vers -y ; à l'écriture (x, y, z) → glTF (x, z, -y), donc face vers +Z.
import os, sys, json, math, struct, subprocess, tempfile, time
import numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); ART = os.environ.get('ART') or next(d for d in (ICI+'/../..', '/home/claude/twikap-arcade/art/blender') if os.path.exists(d+'/site/cage.py'))
_ns = {'__name__': 'cage', '__file__': ART+'/site/cage.py'}; exec(compile(open(ART+'/site/cage.py', encoding='utf-8').read(), 'cage.py', 'exec'), _ns); globals().update({k: v for k, v in _ns.items() if not k.startswith('__')})
SORTIE = os.environ.get('SORTIE', '/home/claude/work/lots/scene/')
bpy.ops.wm.read_factory_settings(use_empty=True)

# ---------- peau continue : formes implicites fondues entre elles, puis maillage régulier (« surface nets ») ----------
def v3(p): return np.array(p, float)
def _rot(rot): from mathutils import Euler; return np.array(Euler(rot).to_matrix())
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k-np.abs(a-b), 0)/k; return np.minimum(a, b)-h*h*h*k/6
class Peau:
    # liste d'opérations (fonction distance, k de fondu, signe) appliquées dans l'ordre
    def __init__(s, k=.12): s.L = []; s.k = k
    def aj(s, f, k=None, creux=False): s.L.append((f, s.k if k is None else k, creux)); return s
    def boule(s, c, r, k=None, rot=None, creux=False):
        c = v3(c); r = np.array([r]*3 if not hasattr(r, '__len__') else r, float); R = None if rot is None else _rot(rot)
        def f(P):
            q = P-c; q = q if R is None else q@R
            if r[0] == r[1] == r[2]: return np.linalg.norm(q, axis=1)-r[0]
            a = np.linalg.norm(q/r, axis=1); b = np.linalg.norm(q/r**2, axis=1); return a*(a-1)/np.maximum(b, 1e-9)
        return s.aj(f, k, creux)
    def cone(s, a, b, ra, rb, k=None, creux=False): a, b = v3(a), v3(b); return s.aj(lambda P: rcone(P, a, b, ra, rb), k, creux)
    def tube(s, pts, rs, k=None, n=5, creux=False):
        rs = [rs]*len(pts) if not hasattr(rs, '__len__') else rs; Q = lisse([(*p, r) for p, r in zip(pts, rs)], n)
        def f(P):
            d = None
            for a, b in zip(Q, Q[1:]): e = rcone(P, a[:3], b[:3], a[3], b[3]); d = e if d is None else np.minimum(d, e)
            return d
        return s.aj(f, k, creux)
    def boite(s, c, t, r, k=None, rot=None, creux=False):
        c = v3(c); h = v3(t)/2-r; R = None if rot is None else _rot(rot)
        def f(P): q = P-c; q = q if R is None else q@R; q = np.abs(q)-h; return np.linalg.norm(np.maximum(q, 0), axis=1)+np.minimum(q.max(1), 0)-r
        return s.aj(f, k, creux)
    def d(s, P):
        P = np.asarray(P, float); d = None
        for f, k, creux in s.L: e = f(P); d = e if d is None else (-smin(-d, e, k) if creux else smin(d, e, k))
        return d
    def grad(s, P, h=1e-3): return np.stack([s.d(P+h*e)-s.d(P-h*e) for e in np.eye(3)], 1)/(2*h)
    def colle(s, V, n=3):
        for _ in range(n): g = s.grad(V); V = V-g*(s.d(V)/np.maximum((g*g).sum(1), 1e-6))[:, None]
        return V
def rcone(P, a, b, r1, r2):
    ba = b-a; l2 = max(ba@ba, 1e-12); rr = r1-r2; a2 = l2-rr*rr; pa = P-a; y = pa@ba; z = y-l2; x = pa*l2-ba*y[:, None]; x2 = (x*x).sum(1); y2 = y*y*l2; z2 = z*z*l2; k = np.sign(rr)*rr*rr*x2
    if a2 <= 0: return np.minimum(np.linalg.norm(pa, axis=1)-r1, np.linalg.norm(P-b, axis=1)-r2)
    return np.where(np.sign(z)*a2*z2 > k, np.sqrt(x2+z2)/l2-r2, np.where(np.sign(y)*a2*y2 < k, np.sqrt(x2+y2)/l2-r1, (np.sqrt(np.maximum(x2*a2/l2, 0))+y*rr)/l2-r1))
def peau(S, lo, hi, h, col, fam='plastique', relax=6, **o):
    # maillage régulier de côté h, posé exactement sur la surface, normales exactes
    lo, hi = v3(lo), v3(hi); n = np.ceil((hi-lo)/h).astype(int)+1; X = [lo[i]+h*np.arange(n[i]) for i in range(3)]; G = np.stack(np.meshgrid(*X, indexing='ij'), -1).reshape(-1, 3); D = np.concatenate([S.d(G[i:i+200000]) for i in range(0, len(G), 200000)]).reshape(n); I = D < 0
    N = np.zeros(n-1, int); som = np.zeros((*(n-1), 3)); nb = np.zeros(n-1); cc = [(slice(a, a+n[0]-1), slice(b, b+n[1]-1), slice(c, c+n[2]-1)) for a in (0, 1) for b in (0, 1) for c in (0, 1)]; pc = np.array([(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)], float)
    for i in range(8):
        for j in range(i+1, 8):
            if np.abs(pc[i]-pc[j]).sum() != 1: continue
            a, b = D[cc[i]], D[cc[j]]; m = (a < 0) != (b < 0); t = np.where(m, a/np.where(m, a-b, 1), 0); som += (pc[i]+(pc[j]-pc[i])*t[..., None])*m[..., None]; nb += m
    ok = nb > 0; N[ok] = np.arange(ok.sum()); C = np.argwhere(ok); V = lo+h*(C+som[ok]/nb[ok][:, None]); Q = []
    for ax in range(3):
        u, v = (ax+1) % 3, (ax+2) % 3; s0 = [slice(None)]*3; s1 = [slice(None)]*3; s0[ax] = slice(0, -1); s1[ax] = slice(1, None); E = np.argwhere(I[tuple(s0)] != I[tuple(s1)]); E = E[(E[:, u] > 0) & (E[:, v] > 0) & (E[:, u] < n[u]-1) & (E[:, v] < n[v]-1)]; f = []
        for du, dv in ((-1, -1), (0, -1), (0, 0), (-1, 0)): e = E.copy(); e[:, u] += du; e[:, v] += dv; f.append(N[e[:, 0], e[:, 1], e[:, 2]])
        f = np.stack(f, 1); r = I[tuple(E.T)]; Q.append(np.where(r[:, None], f, f[:, ::-1]))
    Q = np.vstack(Q); V = S.colle(V); E = np.unique(np.sort(np.vstack([Q[:, [i, (i+1) % 4]] for i in range(4)]), 1), axis=0)
    for _ in range(relax):    # côtés égalisés en glissant sur la surface
        M = np.zeros_like(V); w = np.zeros(len(V)); np.add.at(M, E[:, 0], V[E[:, 1]]); np.add.at(M, E[:, 1], V[E[:, 0]]); np.add.at(w, E[:, 0], 1); np.add.at(w, E[:, 1], 1); g = S.grad(V); g /= np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9); d = M/w[:, None]-V; V = S.colle(V+.6*(d-g*(d*g).sum(1)[:, None]), 1)
    V = S.colle(V, 2); a, b = np.linalg.norm(V[Q[:, 0]]-V[Q[:, 2]], axis=1), np.linalg.norm(V[Q[:, 1]]-V[Q[:, 3]], axis=1); T = np.vstack([np.where((a <= b)[:, None], Q[:, [0, 1, 2]], Q[:, [0, 1, 3]]), np.where((a <= b)[:, None], Q[:, [0, 2, 3]], Q[:, [1, 2, 3]])]); return garde(V, S.grad(V), T, col, fam, **o)
def coupe_bas(p, z):
    # retire les triangles entièrement sous z (cachés dans une autre pièce)
    p['T'] = p['T'][(p['V'][p['T']][:, :, 2] > z).any(1)]; return p
def reduit(p, cible):
    # réduction adaptée à la courbure (Blender), normales reprises sur la version fine
    me = bpy.data.meshes.new('r'); me.from_pydata(p['V'].tolist(), [], p['T'].tolist()); o = bpy.data.objects.new('r', me); bpy.context.collection.objects.link(o); bv = BVHTree.FromPolygons([tuple(v) for v in p['V']], [tuple(int(i) for i in t) for t in p['T']], all_triangles=True)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, cible/len(p['T'])); m.use_collapse_triangulate = True; bpy.context.view_layer.update(); q = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); q.calc_loop_triangles(); X = [v.co.copy() for v in q.vertices]; N, C = [], []
    for x in X: h, _, f, _ = bv.find_nearest(x); a, b, c = p['T'][f]; w = geometry.barycentric_transform(h, *(Vector(p['V'][i]) for i in (a, b, c)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))); w = np.clip(np.array(w), 0, 1); w /= w.sum(); N.append(w@p['N'][[a, b, c]]); C.append(w@p['C'][[a, b, c]])
    T = np.array([tuple(t.vertices) for t in q.loop_triangles], int); bpy.data.objects.remove(o); N = np.array(N); p.update(V=np.array([tuple(x) for x in X]), N=N/np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9), T=T, C=np.array(C)); return p

# ---------- ombre douce : rayons, lissage le long de la surface, et découpe fine là où l'ombre varie vite ----------
def dirs_cos(n): i = np.arange(n)+.5; r = np.sqrt(i/n); a = np.arange(n)*2.399963; return [(r_*cos(a_), r_*sin(a_), math.sqrt(max(0, 1-r_*r_))) for r_, a_ in zip(r, a)]
def soude(p):
    # indices de sommets confondus (même endroit, normale proche)
    return np.unique(np.hstack([np.round(p['V'], 4), np.round(p['N'], 1)]), axis=0, return_inverse=True)[1].ravel()
def voile(B, ns, D, v, nn, port, eps, sol_k):
    t = nn.orthogonal().normalized(); b = nn.cross(t); o = v+nn*eps; s = 0.; dos = 0
    for x, y, z in D:
        d = t*x+b*y+nn*z; h = B.ray_cast(o, d, port)
        if h[0] is None: continue
        if h[2] < ns and h[1].dot(d) > 0: dos += 1
        s += (1-h[3]/port)**.8*(sol_k if h[2] >= ns else 1)
    return 1-s/len(D), dos > len(D)*.55
def ombres(L, port, force=.8, sol=None, sol_k=.5, n=72, tol=.05, lmin=.02, passes=2, lissage=2, mini=.12, seuls=()):
    # L : pièces ; port : portée ; sol : hauteur du sol (None = aucun) ; tol, lmin, passes : découpe fine ; seuls : groupes d'indices calculés sans les autres
    # par pièce : p['passes'], p['port'], p['force'], p['entier'] ; les triangles enfouis dans une autre pièce sont retirés
    D = dirs_cos(n); G = [([i for i in range(len(L)) if not any(i in q for q in seuls)], sol)]+[(list(q), None) for q in seuls]
    for ids, so in G:
        H = [L[i] for i in ids if L[i]['ombre'] and L[i]['fam'] != 'verre']
        if not H: continue
        V, T = tas(H); VV = [tuple(v) for v in V]; TT = [tuple(int(i) for i in t) for t in T]; ns = len(TT)
        if so is not None: o = len(VV); g = 50; VV += [(-g, -g, so), (g, -g, so), (g, g, so), (-g, g, so)]; TT += [(o, o+1, o+2), (o, o+2, o+3)]
        B = BVHTree.FromPolygons(VV, TT, all_triangles=True); eps = port*.01
        for i in ids:
            p = L[i]
            if p['fam'] in ('verre', 'emis') or p.get('clair'): continue
            pt, fo = p.get('port', port), p.get('force', force); memo = {}
            def val(v, nn):
                k = (*np.round(v, 4), *np.round(nn, 1))
                if k not in memo: memo[k] = voile(B, ns, D, Vector(v), Vector(nn).normalized(), pt, eps, sol_k)
                return memo[k]
            A = np.array([val(v, nn) for v, nn in zip(p['V'], p['N'])]); E = A[:, 1] > .5; A = A[:, 0]
            for _ in range(p.get('passes', passes)):
                T = p['T']; e = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); u, inv = np.unique(np.sort(e, 1), axis=0, return_inverse=True); inv = inv.ravel(); lon = np.linalg.norm(p['V'][u[:, 0]]-p['V'][u[:, 1]], axis=1); c = np.zeros(len(u), bool); mi = {}
                for q in np.nonzero(lon > 2*lmin)[0]:
                    a, b = u[q]; nn = p['N'][a]+p['N'][b]; l_ = np.linalg.norm(nn)
                    if l_ < .2: continue
                    nn = nn/l_; v = (p['V'][a]+p['V'][b])/2; x = val(v, nn)
                    if x[1]: continue
                    if E[a] and E[b] or abs(x[0]-(A[a]+A[b])/2) > tol: c[q] = True; mi[q] = (v, nn, x[0])
                if not c.any(): break
                nv = np.full(len(u), -1); k = np.nonzero(c)[0]; nv[k] = len(p['V'])+np.arange(len(k)); a, b = u[k, 0], u[k, 1]
                p['V'] = np.vstack([p['V'], [mi[q][0] for q in k]]); p['N'] = np.vstack([p['N'], [mi[q][1] for q in k]]); p['C'] = np.vstack([p['C'], (p['C'][a]+p['C'][b])/2]); A = np.concatenate([A, [mi[q][2] for q in k]]); E = np.concatenate([E, np.zeros(len(k), bool)]); m = len(T); M = nv[np.stack([inv[:m], inv[m:2*m], inv[2*m:]], 1)]; R = []
                for (a, b, c_), (x, y, z) in zip(T.tolist(), M.tolist()):
                    w = (x >= 0)+(y >= 0)+(z >= 0)
                    if w == 0: R.append((a, b, c_)); continue
                    if w == 3: R += [(a, x, z), (x, b, y), (z, y, c_), (x, y, z)]; continue
                    if w == 1:
                        if y >= 0: a, b, c_, x = b, c_, a, y
                        elif z >= 0: a, b, c_, x = c_, a, b, z
                        R += [(a, x, c_), (x, b, c_)]; continue
                    if x < 0: a, b, c_, x, y = b, c_, a, y, z
                    elif y < 0: a, b, c_, x, y = c_, a, b, z, x
                    R += [(x, b, y), (a, x, y), (a, y, c_)]
                p['T'] = np.array(R, int)
            # lissage le long de la surface
            g = soude(p); m = g.max()+1; w = np.bincount(g, minlength=m); a = np.bincount(g, A*~E, m); w2 = np.bincount(g, ~E, m); bon = w2 > 0; a = np.where(bon, a/np.maximum(w2, 1), 0); T = g[p['T']]; e = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); e = e[e[:, 0] != e[:, 1]]
            for q in range(lissage+4):
                s = np.zeros(m); w = np.zeros(m); np.add.at(s, e[:, 0], a[e[:, 1]]*bon[e[:, 1]]); np.add.at(s, e[:, 1], a[e[:, 0]]*bon[e[:, 0]]); np.add.at(w, e[:, 0], bon[e[:, 1]]); np.add.at(w, e[:, 1], bon[e[:, 0]]); r = s/np.maximum(w, 1)
                if q < 4: n_ = ~bon & (w > 0); a = np.where(n_, r*.9, a); bon = bon | n_
                else: a = np.where(w > 0, .55*a+.45*r, a)
            a = np.where(bon, a, .5); p['A'] = a[g]; k = ~E[p['T']].all(1)
            for q in np.nonzero(~k)[0]:    # triangle dont les trois coins sont enfouis : gardé si son milieu se voit
                W = p['V'][p['T'][q]]; nn = p['N'][p['T'][q]].sum(0); l_ = np.linalg.norm(nn)
                if l_ > .2 and any(not val(np.array(w)@W, nn/l_)[1] for w in ((1/3, 1/3, 1/3), (.5, .5, 0), (0, .5, .5), (.5, 0, .5))): k[q] = True
            if p.get('entier'): k[:] = True    # pièce à ne jamais trouer
            p['T'] = p['T'][k]
            z = np.clip(mini+(1-mini)*(1-fo*(1-p['A'])), 0, 1)[:, None]; c = p['C']; x = 2.0404*c-.3324; y = -4.7951*c+.6417; w = 2.7552*c+.6903; p['C'] = c*np.clip(np.maximum(z, ((z*x+y)*z+w)*z), 0, 1); tasse(p)
def tasse(p):
    u, i = np.unique(p['T'], return_inverse=True); p.update(V=p['V'][u], N=p['N'][u], C=p['C'][u], T=i.reshape(-1, 3)); return p

# ---------- écriture ----------
FAMS = ('plastique', 'laque', 'mat', 'metal', 'verre', 'emis')
def normalise(L, taille=2.):
    # plus grande dimension = taille, posé sur z = 0, centré ; rend la transformation (échelle, décalage)
    V = tas(L)[0]; lo, hi = V.min(0), V.max(0); s = taille/(hi-lo).max(); d = np.array([-(lo[0]+hi[0])/2, -(lo[1]+hi[1])/2, -lo[2]]); bouge(L, Matrix.Scale(s, 4) @ Matrix.Translation(d)); return lambda p: (v3(p)+d)*s
def ecrit_grand(nom, noeuds, vn=10, vc=10, vp=14):
    # noeuds : [(nom, pivot, pièces, parent ou None)…]
    B = b''; AC, BV, ME, NO = [], [], [], []; fams = [f for f in FAMS if any(p['fam'] == f and len(p['T']) for _, _, L, _ in noeuds for p in L)]; idx = {n[0]: i for i, n in enumerate(noeuds)}; piv = {n[0]: v3(n[1]) for n in noeuds}; tot = {}
    def aj(x, ty, ct, cible):
        nonlocal B
        b = x.tobytes(); BV.append(dict(buffer=0, byteOffset=len(B), byteLength=len(b), target=cible)); a = dict(bufferView=len(BV)-1, componentType=ct, count=len(x) if ty != 'SCALAR' else x.size, type=ty)
        if ty == 'VEC3' and cible == 34962: a['min'] = x.min(0).tolist(); a['max'] = x.max(0).tolist()
        AC.append(a); B += b+b'\0'*(-len(b) % 4); return len(AC)-1
    y = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1).astype('<f4')
    for n, pv, L, par in noeuds:
        q = piv[n]-(piv[par] if par else 0); o = dict(name=n, translation=[float(q[0]), float(q[2]), float(-q[1])]); pr = []; e = [i for i, z in enumerate(noeuds) if z[3] == n]; tot[n] = 0
        if e: o['children'] = e
        for f in fams:
            Q = [p for p in L if p['fam'] == f and len(p['T'])]
            if not Q: continue
            V, T = tas(Q); N = np.vstack([p['N'] for p in Q]); C = np.clip(np.vstack([p['C'] for p in Q]), 0, 1); u, inv = np.unique(np.hstack([np.round(V-piv[n], 5), np.round(N, 3), np.round(C, 4)]), axis=0, return_inverse=True); T = inv.ravel()[T]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; N = u[:, 3:6]/np.maximum(np.linalg.norm(u[:, 3:6], axis=1, keepdims=True), 1e-9); tot[n] += len(T)
            pr.append(dict(attributes=dict(POSITION=aj(y(u[:, :3]), 'VEC3', 5126, 34962), NORMAL=aj(y(N), 'VEC3', 5126, 34962), COLOR_0=aj(np.hstack([u[:, 6:9], np.ones((len(u), 1))]).astype('<f4'), 'VEC4', 5126, 34962)), indices=aj(T.astype('<u4').ravel(), 'SCALAR', 5125, 34963), material=fams.index(f)))
        if pr: ME.append(dict(primitives=pr)); o['mesh'] = len(ME)-1
        NO.append(o)
    j = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[i for i, z in enumerate(noeuds) if z[3] is None])], nodes=NO, meshes=ME, materials=[dict(name=f) for f in fams], accessors=AC, bufferViews=BV, buffers=[dict(byteLength=len(B))]); s = json.dumps(j).encode(); s += b' '*(-len(s) % 4); os.makedirs(SORTIE, exist_ok=True); brut = '%s/%s_brut.glb' % (tempfile.mkdtemp(), nom)
    open(brut, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28+len(s)+len(B))+struct.pack('<II', len(s), 0x4E4F534A)+s+struct.pack('<II', len(B), 0x004E4942)+B); tmp = brut[:-4]+'.tmp.glb'
    r = subprocess.run(['node', GLTFPACK, '-i', brut, '-o', tmp, '-kn', '-km', '-kv', '-c', '-vp', str(vp), '-vn', str(vn), '-vc', str(vc)], capture_output=True, text=True); assert os.path.exists(tmp) and not r.returncode, r.stdout+r.stderr
    allege(tmp); os.replace(tmp, SORTIE+nom+'.glb'); print(nom+'.glb', os.path.getsize(SORTIE+nom+'.glb'), 'octets |', sum(tot.values()), 'triangles |', ' '.join('%s %d' % z for z in tot.items()), '|', ' '.join(fams), flush=True); return tot
def bilan(L, noms=None):
    for i, p in enumerate(L): print('  ', i, p.get('nom', ''), p['fam'], len(p['T']))
def fini(): sys.stdout.flush(); os._exit(0)
