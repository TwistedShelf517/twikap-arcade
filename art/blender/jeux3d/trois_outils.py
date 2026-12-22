# outils de « trois » : pièces légères, une moitié + miroir, ombres douces cuites dans les couleurs, export GLB et photos
# Repère : x = gauche de la voiture, y = arrière (l'avant regarde vers -y), z = haut  →  dans le jeu : x, z avant, y haut
import numpy as np3
import json as js3
from mathutils.bvhtree import BVHTree
from mathutils import noise as bruit3

# famille de matériau : (rugosité, métal, vernis, lueur)
FAM = {'peint': (.36, .30, 1., 0), 'laque': (.38, .05, 1., 0), 'verre': (.05, .0, 1., 0), 'metal': (.32, 1., 0, 0), 'mat': (.82, 0, 0, 0), 'lum': (.3, 0, 0, 1.), 'stop': (.3, 0, .6, .25), 'decal': (.5, 0, 0, 0)}
COUL = {'peint': ('peint', '#ffffff'), 'verre': ('verre', '#10202c'), 'chrome': ('metal', '#dfe4e9'), 'acier': ('metal', '#8f969e'), 'fer': ('metal', '#5b6067'), 'cuivre': ('metal', '#c47a45'), 'orm': ('metal', '#e2b04a'),
        'noir': ('mat', '#1c1d21'), 'nuit': ('mat', '#0e0f12'), 'gris': ('mat', '#4a4d54'), 'pneu': ('mat', '#232327'), 'rouille': ('mat', '#7c4327'), 'rouillec': ('mat', '#a35c33'), 'toile': ('mat', '#8a7a55'), 'cuir': ('mat', '#6a4326'), 'danger': ('mat', '#e3ae12'), 'osier': ('mat', '#b98d4f'), 'os': ('mat', '#e9dfc6'), 'jerry': ('mat', '#5c6b34'), 'rougem': ('mat', '#b3261e'),
        'blanc': ('laque', '#eef1f4'), 'noirl': ('laque', '#15171c'), 'vertl': ('laque', '#1a7f3f'), 'rougel': ('laque', '#c81e1e'), 'jaunel': ('laque', '#f4bd15'), 'bleul': ('laque', '#1f4fc4'), 'orangel': ('laque', '#ef7d1a'),
        'decal': ('decal', '#ffffff'), 'creme': ('laque', '#efe3c6'), 'grisl': ('laque', '#59616c'), 'pharef': ('lum', '#a9b6c9'), 'verrec': ('verre', '#3d5a6b'), 'phare': ('lum', '#eef4ff'), 'phareb': ('lum', '#fff0c4'), 'ambre': ('lum', '#ff9d1c'), 'gyr': ('lum', '#ff2020'), 'gyb': ('lum', '#2a5cff'), 'neon': ('lum', '#48e6ff'), 'stop': ('stop', '#ff3a34')}
ETAT = {'hd': False, 'peint': '#3b5bdb'}
P3 = {}          # nœud → liste de pièces (sommets, faces, normales par coin, couleur par face, uv)
CACHE3 = {}

def rgb3(c): return lin(c)
def debut3(peint='#3b5bdb'): P3.clear(); ETAT['peint'] = peint
def V3(*a): return Vector(a)

def _garde(bm, cols, noeud, mode='s', lisse=50, nref=None, uv=None):
    # bm → tableaux ; mode : 's' seule, 'd' double (faite d'un côté, recopiée), 'c' centrée (coupée en deux)
    if mode == 'c':
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), dist=.0004, clear_inner=True)
    bm.normal_update(); bm.verts.index_update(); bm.faces.index_update(); bm.faces.ensure_lookup_table(); bm.verts.ensure_lookup_table()
    if not len(bm.faces): bm.free(); return
    cols = [cols] if isinstance(cols, str) else list(cols); A = [f.calc_area() for f in bm.faces]; N = [f.normal.copy() for f in bm.faces]; cs = cos(rad(lisse)) if lisse < 180 else -2
    V = [tuple(v.co) for v in bm.verts]; F = []; C = []; NN = []; GR = {}; lu = bm.loops.layers.uv.get('UV') if uv else None; U = []
    for f in bm.faces:
        k = cols[min(f.material_index, len(cols)-1)]
        if k is None: continue
        F.append([v.index for v in f.verts]); C.append(k); q = []
        for v in f.verts:
            if nref and f.material_index in nref[1]: n = nref[0].pres(v.co)[1].copy()
            else:
                n = Vector((0, 0, 0))
                for g in v.link_faces:
                    if N[g.index].dot(N[f.index]) > cs and (g.material_index == f.material_index or 70 < lisse < 180): n += N[g.index]*A[g.index]
                n = n.normalized() if n.length > 1e-9 else N[f.index].copy()
            if mode == 'c' and abs(v.co.x) < 1e-4: n.x = 0; n = n.normalized() if n.length > 1e-6 else N[f.index].copy()
            g = GR.setdefault(v.index, [])
            for z in g:
                if z[1].dot(n) > .88 and z[2] == f.material_index: z[0] += n*A[f.index]; q.append(z); break
            else: z = [n*A[f.index], n.copy(), f.material_index]; g.append(z); q.append(z)
        NN.append(q)
        if lu: U.append([tuple(l[lu].uv) for l in f.loops])
    NN = [[tuple(z[0].normalized() if z[0].length > 1e-12 else z[1]) for z in q] for q in NN]; bm.free(); P3.setdefault((noeud, mode != 's'), []).append((V, F, NN, C, U if lu else None))

def _pose(bm, c, rot):
    if rot and any(rot): bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Euler(rot).to_matrix(), verts=bm.verts[:])
    if c: bmesh.ops.translate(bm, vec=Vector(c), verts=bm.verts[:])

# ---------- formes de base (peu de triangles) ----------
def bx(t, c, col, rot=(0, 0, 0), b=.012, mode='s', tap=(1, 1), dec=(0, 0), seg=1, no='corps', lisse=50):
    # boîte de taille t centrée en c, biseau b ; tap = rétrécissement du dessus, dec = décalage du dessus
    if not ETAT['hd'] and (max(t) < .135 or sorted(t)[1] < .07 or b == 0 and lisse == 50): b = 0; lisse = 180
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: h = v.co.z > 0; v.co = Vector((v.co.x*t[0]*(tap[0] if h else 1)+(dec[0] if h else 0), v.co.y*t[1]*(tap[1] if h else 1)+(dec[1] if h else 0), v.co.z*t[2]))
    if b: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(b, min(t)*.45), segments=2 if ETAT['hd'] and seg == 1 else seg, profile=.5, affect='EDGES', clamp_overlap=True)
    _pose(bm, c, rot); _garde(bm, col, no, mode, lisse)
AX3 = {'z': (0, 0, 0), 'x': (0, pi/2, 0), 'y': (pi/2, 0, 0)}
def lt(prof, col, c=(0, 0, 0), axe='z', seg=12, mode='s', rot=None, no='corps', lisse=50, cols=None, dep=0., tour=2*pi):
    # forme tournée : prof = [(rayon, hauteur)…] ; axe x : la hauteur va vers +x, axe y : vers -y ; cols = couleur par anneau
    if ETAT['hd']: seg = int(seg*2)
    bm = bmesh.new(); R_ = []; ferme = tour > 6.2; n = seg if ferme else seg+1
    for r, z in prof: R_.append([bm.verts.new((0, 0, z))] if r < 1e-5 else [bm.verts.new((r*cos(dep+tour*i/seg), r*sin(dep+tour*i/seg), z)) for i in range(n)])
    for q, (a, b) in enumerate(zip(R_, R_[1:])):
        for i in range(seg):
            j = (i+1) % n
            if len(a) == 1 and len(b) == 1: continue
            f = bm.faces.new((a[0], b[j], b[i]) if len(a) == 1 else (a[i], a[j], b[0]) if len(b) == 1 else (a[i], a[j], b[j], b[i])); f.material_index = q
    _pose(bm, c, rot or AX3[axe]); _garde(bm, cols or [col]*len(prof), no, mode, lisse)
def cy(r, h, c, col, axe='z', seg=10, r2=None, mode='s', rot=None, no='corps', b=0., bas=True, haut=True):
    # cylindre ou cône centré sur c
    r2 = r if r2 is None else r2; P = [(0, -h/2)] if bas else []
    P += [(r-b, -h/2), (r, -h/2+b)] if b else [(r, -h/2)]; P += [(r2, h/2-b), (r2-b, h/2)] if b and r2 > b else [(r2, h/2)] if r2 > 1e-5 else []
    if haut: P += [(0, h/2)]
    lt(P, col, c, axe, seg, mode, rot, no, 40)
def bl(r, c, col, sq=(1, 1, 1), seg=10, an=6, mode='s', rot=(0, 0, 0), no='corps', demi=False):
    if ETAT['hd']: seg, an = seg*2, an*2
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=an, radius=r)
    if demi: bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), dist=1e-5, clear_inner=True)
    for v in bm.verts: v.co = Vector((v.co.x*sq[0], v.co.y*sq[1], v.co.z*sq[2]))
    _pose(bm, c, rot); _garde(bm, col, no, mode, 80)
def tb(pts, r, col, seg=6, mode='s', ferme=False, no='corps', cols=None, bouts=True, plat=1.):
    # tube le long de pts ; r nombre ou liste ; plat < 1 : ruban aplati
    if ETAT['hd'] and seg > 4: seg = seg*2
    pts = [Vector(p) for p in pts]; bm = bmesh.new(); R_ = []; n = len(pts); up = None
    for i, p in enumerate(pts):
        a = pts[(i-1) % n] if (ferme or i > 0) else p; b = pts[(i+1) % n] if (ferme or i < n-1) else p; t = (b-a).normalized()
        if up is None: up = Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0))
        up = (up-t*up.dot(t)).normalized(); s = t.cross(up); rr = r[i] if isinstance(r, (list, tuple)) else r; o = pi/seg if seg == 4 else 0
        R_.append([bm.verts.new(p+up*rr*plat*cos(2*pi*k/seg+o)+s*rr*sin(2*pi*k/seg+o)) for k in range(seg)])
    for i in range(n if ferme else n-1):
        a, b = R_[i], R_[(i+1) % n]
        for k in range(seg): f = bm.faces.new((a[k], a[(k+1) % seg], b[(k+1) % seg], b[k])); f.material_index = i if cols else 0
    if not ferme and bouts:
        for z, q in ((0, R_[0][::-1]), (n-2, R_[-1])): f = bm.faces.new(q); f.material_index = z if cols else 0
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); _garde(bm, cols or col, no, mode, 180 if seg < 6 else 75)
def po(pts, ep, col, c=(0, 0, 0), rot=(0, 0, 0), b=0., mode='s', no='corps', cote=None, lisse=40):
    # polygone plat (x, y) épaissi de ep vers +z puis tourné ; cote = couleur de la tranche
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts]); f.normal_update()
    if f.normal.z > 0: f.normal_flip()
    g = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in g['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, ep)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if b: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if e.calc_face_angle(0) > rad(40)], offset=b, segments=1, profile=.5, affect='EDGES', clamp_overlap=True)
    if cote:
        for f in bm.faces: f.material_index = 0 if abs(f.normal.z) > .5 else 1
    _pose(bm, c, rot); _garde(bm, [col, cote] if cote else col, no, mode, 50 if b else lisse)
def boulons(L, r=.014, col='acier', n=(0, 0, 1), mode='s', no='corps'):
    # petites têtes de boulon (pyramides à 5 côtés)
    q = Vector(n).to_track_quat('Z', 'Y').to_euler()
    for p in L:
        bm = bmesh.new(); s = 8 if ETAT['hd'] else 4; a = [bm.verts.new((r*cos(2*pi*i/s), r*sin(2*pi*i/s), 0)) for i in range(s)]; b = [bm.verts.new((r*.6*cos(2*pi*i/s), r*.6*sin(2*pi*i/s), r*.62)) for i in range(s)]
        for i in range(s): bm.faces.new((a[i], a[(i+1) % s], b[(i+1) % s], b[i]))
        bm.faces.new(b); _pose(bm, p, q); _garde(bm, col, no, mode, 180)

# ---------- surface lisse : pour poser des pièces dessus et pour l'ombrage ----------
class Surf3:
    def __init__(s, bm):
        b = bm.copy(); bmesh.ops.triangulate(b, faces=b.faces[:]); b.normal_update(); b.verts.index_update()
        s.V = [v.co.copy() for v in b.verts]; s.N = [v.normal.copy() for v in b.verts]; s.F = [[v.index for v in f.verts] for f in b.faces]; b.free(); s.b = BVHTree.FromPolygons(s.V, s.F)
    def nor(s, i, p):
        a, b, c = s.F[i]; A, B, C = s.V[a], s.V[b], s.V[c]; n = (B-A).cross(C-A); d = n.dot(n) or 1e-12; w = n.dot((C-B).cross(p-B))/d; u = n.dot((A-C).cross(p-C))/d; w = min(1, max(0, w)); u = min(1-w, max(0, u))
        return (s.N[a]*w+s.N[b]*u+s.N[c]*(1-u-w)).normalized()
    def pres(s, p): q, n, i, d = s.b.find_nearest(p); return q, s.nor(i, q)
    def tir(s, o, d):
        b2 = getattr(s, 'b2', None)
        for e in ((0, 0, 0), (.0011, .0007, .0009), (-.0013, .0011, -.0008), (.004, -.003, .004)):
            q, n, i, l = (b2 or s.b).ray_cast(Vector(o)+Vector(e), Vector(d))
            if q is not None: break
        if q is None: return None
        if not b2: return q, s.nor(i, q)
        m = s.pres(q)[1]; return q, (m if abs(m.dot(n)) > .5 else n if n.dot(Vector(d)) < 0 else -n)
    # sur le côté gauche, le dessus, l'avant, l'arrière
    def cote(s, y, z): return s.tir((4, y, z), (-1, 0, 0))
    def haut(s, x, y): return s.tir((x, y, 4), (0, 0, -1))
    def av(s, x, z): return s.tir((x, -4, z), (0, 1, 0))
    def ar(s, x, z): return s.tir((x, 4, z), (0, -1, 0))
def _objet(bm, mats_=1):
    me = bpy.data.meshes.new('t3'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('t3', me); CUR['coll'].objects.link(ob)
    for i in range(mats_): me.materials.append(mat_f(('peint', 'mat', 'verre', 'metal')[i]))
    return ob
def scene3():
    sc = bpy.data.scenes['TWIKAP village 1']
    if bpy.context.window: bpy.context.window.scene = sc
    return sc
def _fini(ob):
    vl = scene3().view_layers[0]; vl.update(); dg = vl.depsgraph; me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me); m0 = ob.data; bpy.data.objects.remove(ob, do_unlink=True); bpy.data.meshes.remove(m0); return bm
def lisse3(bm, niv, mats_=3):
    ob = _objet(bm, mats_); m = ob.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = niv; m.boundary_smooth = 'PRESERVE_CORNERS'; return _fini(ob)
def interp(K, y):
    # K = [(y, valeur)…] croissant en y ; courbe douce sans dépassement
    if not isinstance(K, (list, tuple)): return K
    if y <= K[0][0]: return K[0][1]
    if y >= K[-1][0]: return K[-1][1]
    for (a, u), (b, v) in zip(K, K[1:]):
        if a <= y <= b: t = (y-a)/((b-a) or 1); return u+(v-u)*t
def grille3(R_, plis=None, bouts=(True, True)):
    # nappe : R_ = sections (listes de points x >= 0, du bas au milieu du dessus) ; symétrisée ; plis = {rang: force}
    bm = bmesh.new(); cr = bm.edges.layers.float.new('crease_edge'); K = len(R_[0]); G = []
    for S in R_:
        d = [bm.verts.new(p) for p in S]; g = [d[0]]+[bm.verts.new((-p[0], p[1], p[2])) for p in S[1:-1]]+[d[-1]]; G.append((d, g))
    def pli(a, b, k):
        e = bm.edges.get((a, b))
        if e: e[cr] = max(e[cr], k)
    for (d, g), (d2, g2) in zip(G, G[1:]):
        for i in range(K-1): bm.faces.new((d[i], d[i+1], d2[i+1], d2[i])); bm.faces.new((g[i+1], g[i], g2[i], g2[i+1]))
    for ok, (d, g), s in ((bouts[0], G[0], 1), (bouts[1], G[-1], -1)):
        if not ok: continue
        i, j = 0, K-1
        while j-i >= 2:
            if j-i == 2: q = (d[i], d[i+1], d[j]); h = (g[j], g[i+1], g[i])
            else: q = (d[i], d[i+1], d[j-1], d[j]); h = (g[j], g[j-1], g[i+1], g[i])
            if i == 0: q = tuple(dict.fromkeys(q)); h = tuple(dict.fromkeys(h))
            bm.faces.new(q[::-s]); bm.faces.new(h[::-s]); i += 1; j -= 1
    for r, k in (plis or {}).items():
        if isinstance(r, int):
            for (d, g), (d2, g2) in zip(G, G[1:]): pli(d[r], d2[r], k); pli(g[r], g2[r], k)
        else:  # ('t', n) : pli autour de la section n
            d, g = G[r[1]]
            for i in range(K-1): pli(d[i], d[i+1], k); pli(g[i], g[i+1], k)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); return bm

# ---------- matériaux ----------
def mat_f(fam):
    n = 'T3_'+fam; m = bpy.data.materials.get(n)
    if m: return m
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); r, me, co, lu = FAM[fam]
    at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Col'; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.name = 'mult'
    mx.inputs[6].default_value = (1, 1, 1, 1); nt.links.new(at.outputs[0], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = me; b.inputs['Coat Weight'].default_value = co; b.inputs['Coat Roughness'].default_value = .06
    if lu: nt.links.new(mx.outputs[2], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = lu*1.6
    return m
def teinte(c):
    m = mat_f('peint'); m.node_tree.nodes['mult'].inputs[6].default_value = l4(c)

# ---------- ombres douces (rayons) et assemblage ----------
_DIR = []
def _dirs(n=36):
    if not _DIR:
        for i in range(n): z = (i+.5)/n; a = i*2.399963; r = math.sqrt(1-z); _DIR.append((r*cos(a), r*sin(a), math.sqrt(z)))
    return _DIR
def ombre(p, n, arbres, port=.55):
    n = Vector(n); t = n.orthogonal().normalized(); b = n.cross(t); o = Vector(p)+n*.006; k = 0.
    for x, y, z in _dirs():
        d = t*x+b*y+n*z; m = port
        for a in arbres:
            h = a.ray_cast(o, d, port)
            if h[0] is not None and h[3] < m: m = h[3]
        k += (1-m/port)**.8 if m < port else 0
    return 1-k/len(_dirs())
def assemble3(noeuds=None, sol=0., force=.78, salete=.0, roues=None, port=.55):
    # {nœud: (V, F, N, C(r,g,b par coin), fam par face, uv)} ; ombres calculées avec la voiture entière et le sol
    VV, FF = [], []
    def tas(P, mir=False, dx=(0, 0, 0)):
        for V, F, NN, C, U in P:
            o = len(VV); VV.extend([(-x+dx[0] if mir else x+dx[0], y+dx[1], z+dx[2]) for x, y, z in V]); FF.extend([[i+o for i in (f[::-1] if mir else f)] for f in F])
    for (no, sym), P in P3.items():
        if no == 'roue': continue
        tas(P)
        if sym: tas(P, True)
    if roues:
        for (x, y, z) in roues:
            for m in (False, True): tas(P3.get(('roue', False), []), m, (-x if m else x, y, z))
    o = len(VV); VV += [(-6, -6, sol), (6, -6, sol), (6, 6, sol), (-6, 6, sol)]; FF.append([o, o+1, o+2, o+3]); arbre = BVHTree.FromPolygons(VV, FF)
    W, WF = [], []
    for V, F, NN, C, U in P3.get(('roue', False), []): q = len(W); W.extend(V); WF.extend([[i+q for i in f] for f in F])
    arbre_r = BVHTree.FromPolygons(W, WF) if W else None; out = {}
    vz = [V[i][2] for (no, sym), P in P3.items() if no != 'roue' for V, F, NN, C, U in P for f, c in zip(F, C) if COUL[c][0] == 'verre' for i in f] or [0]; vz0, vz1 = min(vz), max(vz)
    for (no, sym), P in P3.items():
        if noeuds and no not in noeuds: continue
        X = out.setdefault((no, sym), ([], [], [], [], [], [])); A = [arbre_r] if no == 'roue' else [arbre]
        for V, F, NN, C, U in P:
            o = len(X[0]); X[0].extend(V); memo = {}; LM = {}
            for f in F:
                m = max((Vector(V[f[a-1]])-Vector(V[f[a]])).length for a in range(len(f)))
                for i in f: LM[i] = max(LM.get(i, 0), m)
            for q, (f, nn, c) in enumerate(zip(F, NN, C)):
                fam, hx = COUL[c]; base = rgb3(hx); cc = []
                for i, n in zip(f, nn):
                    k = (i, round(n[0], 1), round(n[1], 1), round(n[2], 1))
                    if k not in memo: memo[k] = 1. if fam in ('lum', 'stop') else ombre(V[i], n, A, port if no != 'roue' else .2)
                    a = memo[k]; g = 1-force*(1-a)**1.15*max(.12, min(1, .42/max(.01, LM[i])) if LM[i] > .42 else 1); col = [g*v for v in base]
                    if fam == 'verre': t_ = max(0, min(1, (V[i][2]-vz0)/max(.05, vz1-vz0))); col = [v*(.55+1.5*t_*t_) for v in col]
                    if salete and no != 'roue' and fam in ('peint', 'laque'):
                        z = V[i][2]-sol; s = max(0., min(1., (.42-z)/.34))*salete*(.55+.9*bruit3.noise(Vector(V[i])*5.3)*.5+.25); s = max(0, min(.85, s)); col = [v*(1-s*(1-d)) for v, d in zip(col, (.62, .50, .38))]
                    cc.append(tuple(col))
                X[1].append([i+o for i in f]); X[2].append(nn); X[3].append(cc); X[4].append(fam); X[5].append(U[q] if U else None)
    return out
def maille(X, nom, fams=None, mir=False, enc=False):
    # tableaux → objet Blender ; enc : couleurs en racine carrée (8 bits plus précis dans les tons sombres)
    V, F, NN, CC, FA, UV = X; ks = sorted(set(FA)); me = bpy.data.meshes.new(nom); W = [(-x, y, z) for x, y, z in V] if mir else V; G = [f[::-1] for f in F] if mir else F
    me.from_pydata(W, [], G); me.update()
    for k in ks: me.materials.append(mat_f(k))
    me.polygons.foreach_set('material_index', [ks.index(a) for a in FA]); me.polygons.foreach_set('use_smooth', [True]*len(F))
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); L = []; Q = []
    for nn, cc in zip(NN, CC):
        z = list(zip(nn, cc)); z = z[::-1] if mir else z
        for n, c in z: Q.append((-n[0], n[1], n[2]) if mir else n); L.extend([*(math.sqrt(max(0, min(1, v))) if enc else v for v in c), 1.])
    at.data.foreach_set('color', L); me.color_attributes.active_color = at; me.color_attributes.render_color_index = 0
    if any(UV):
        u = me.uv_layers.new(name='UV'); z = [];
        for f, uv in zip(F, UV): z += [w for p in (uv or [(0, 0)]*len(f)) for w in p]
        u.data.foreach_set('uv', z)
    me.normals_split_custom_set(Q); ob = bpy.data.objects.new(nom, me); CUR['coll'].objects.link(ob); return ob
def tris3(X): return sum(len(f)-2 for f in X[1])
def exporte3(path, OBS):
    scene3().view_layers[0].update()
    for o in bpy.data.objects: o.select_set(False)
    for o in OBS: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=False, export_yup=True, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_texcoords=True, export_normals=True, export_materials='EXPORT', use_active_scene=True)

# ---------- studio photo ----------
def studio(res=(640, 400), moteur='BLENDER_EEVEE', ech=64, fond=None):
    sc = scene3()
    sc.render.engine = moteur; sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100; sc.render.film_transparent = True
    sc.view_settings.view_transform = 'AgX' if False else 'Standard'; sc.view_settings.look = 'None'
    if moteur == 'CYCLES':
        pr = bpy.context.preferences.addons['cycles'].preferences
        for t in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI'):
            try: pr.compute_device_type = t
            except (TypeError, ValueError): continue
            pr.get_devices()
            if any(d.type == t for d in pr.devices):
                for d in pr.devices: d.use = d.type == t
                sc.cycles.device = 'GPU'; break
        sc.cycles.samples = ech; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6
    else: sc.eevee.taa_render_samples = ech
    w = bpy.data.worlds.get('T3_studio')
    if not w:
        w = bpy.data.worlds.new('T3_studio'); w.use_nodes = True; nt = w.node_tree; bg = next(n for n in nt.nodes if n.type == 'BACKGROUND'); tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); rp = nt.nodes.new('ShaderNodeValToRGB'); mr = nt.nodes.new('ShaderNodeMapRange')
        nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs[2], mr.inputs[0]); mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1; nt.links.new(mr.outputs[0], rp.inputs[0]); e = rp.color_ramp.elements
        e[0].position, e[0].color = .30, (.05, .045, .05, 1); e[1].position, e[1].color = .98, (.95, 1.02, 1.15, 1)
        for p, c in ((.48, (.16, .15, .16, 1)), (.52, (.80, .84, .92, 1)), (.62, (.42, .50, .64, 1)), (.80, (.36, .44, .60, 1)), (.88, (1.0, 1.04, 1.1, 1))): x = e.new(p); x.color = c
        nt.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .85
    sc.world = w; return sc
def lampe(nom, pos, vers, force, taille, coul=(1, 1, 1)):
    l = bpy.data.lights.new(nom, 'AREA'); l.energy = force; l.size = taille; l.color = coul; o = bpy.data.objects.new(nom, l); CUR['coll'].objects.link(o); o.location = pos; o.rotation_euler = (Vector(vers)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o
def vise(sc, OBS, az, el, focale=70, marge=1.05, res=(640, 400), dec=(0, 0)):
    # caméra en perspective autour du sujet, cadrage automatique ; az = 0 : vu de face
    sc.view_layers[0].update(); P = np3.vstack([np3.array([o.matrix_world@v.co for v in o.data.vertices]) for o in OBS if o.type == 'MESH']); c = (P.min(0)+P.max(0))/2; a, e = rad(az), rad(el)
    cam = bpy.data.objects['TWK_cam']; cam.data.type = 'PERSP'; cam.data.lens = focale; cam.data.sensor_width = 36; cam.data.clip_start = .05; cam.data.clip_end = 60; fw = np3.array((-sin(a)*cos(e), cos(a)*cos(e), -sin(e))); rt = np3.array((cos(a), sin(a), 0)); up = np3.cross(rt, fw); tx = 18/focale; ty = tx*res[1]/res[0]; lo, hi = 1., 40.
    ctr = c.copy()
    for _ in range(6):
        lo, hi = 1., 40.
        for _ in range(30):
            d = (lo+hi)/2; q = P-(ctr-fw*d); z = q@fw; u, v = q@rt/z/tx, q@up/z/ty
            if z.min() > .1 and max(abs(u).max(), abs(v).max())*marge < 1: hi = d
            else: lo = d
        d = hi; q = P-(ctr-fw*d); z = q@fw; u, v = q@rt/z/tx, q@up/z/ty; ctr = ctr+rt*(u.max()+u.min())/2*tx*d*.9+up*(v.max()+v.min())/2*ty*d*.9
    pos = ctr-fw*d+rt*dec[0]+up*dec[1]; cam.location = Vector(pos); cam.rotation_euler = Vector(fw).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam
    for n in ('TWK_soleil',):
        o = bpy.data.objects.get(n)
        if o: o.hide_render = True
def rend(sc, path, q=92):
    im = sc.render.image_settings; im.file_format = 'PNG' if path.endswith('.png') else 'WEBP'; im.color_mode = 'RGBA'
    if path.endswith('.webp'): im.quality = q
    sc.render.filepath = path; bpy.ops.render.render(write_still=True, scene=sc.name)
def remet():
    # remet les réglages communs (les autres modules comptent dessus)
    sc = bpy.data.scenes['TWIKAP village 1']; sc.render.engine = 'BLENDER_EEVEE'; sc.eevee.taa_render_samples = 48; sc.world = bpy.data.worlds.get('TWK_ciel') or sc.world; o = bpy.data.objects.get('TWK_soleil')
    if o: o.hide_render = False
    c = bpy.data.objects['TWK_cam']; c.data.type = 'ORTHO'; sc.render.film_transparent = True
