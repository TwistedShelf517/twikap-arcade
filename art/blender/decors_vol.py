# Ce qui traverse l'écran au lancement (traîneau du Père Noël…) : une suite d'images côte à côte, fond transparent, pour animer le galop.
# python3 decors_vol.py <nom> <dossier absolu> [largeur 640] [échantillons 32] [images 6] [n° d'image seule]
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); src = open(D + '/decors.py', encoding='utf-8').read()
A = sys.argv; NOM, SORTIE = A[1], A[2]; LX = int(A[3]) if len(A) > 3 else 640; ECH = int(A[4]) if len(A) > 4 else 32; NB = int(A[5]) if len(A) > 5 else 6; SEULE = int(A[6]) if len(A) > 6 else -1
sys.argv = [A[0], NOM, SORTIE]; exec(compile(src[:src.index('\nglobals()[TH]()')], 'decors.py', 'exec'))
from math import pi, sin, cos
def V3(*a): return Vector(a)
def tube(pts, ep, c, ep1=None, ferme=False, **k): # tuyau qui suit des points ; ep1 : épaisseur au bout
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 5; cu.use_fill_caps = True; s = cu.splines.new('NURBS'); s.points.add(len(pts) - 1); s.order_u = min(4, len(pts)); s.use_endpoint_u = not ferme; s.use_cyclic_u = ferme; s.resolution_u = 6; ep1 = ep if ep1 is None else ep1
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = ep + (ep1 - ep) * i / max(1, len(pts) - 1)
    o = bpy.data.objects.new('t', cu); cu.materials.append(mat(c, **k)); COL.objects.link(o); return o
def boule(c, ray, loc, **k): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=ray); return obj('b', bm, [mat(c, **k)], loc=loc)
def oval(c, p, sx, sy, sz, rot=(0, 0, 0), **k): o = boule(c, 1, p, **k); o.scale = (sx, sy, sz); o.rotation_euler = rot; return o
def plaque(pts, ep, c, y, arr=.05, **k): # profil (x, z) épaissi en y
    bm = bmesh.new(); a = [bm.verts.new((x, -ep / 2, z)) for x, z in pts]; b = [bm.verts.new((x, ep / 2, z)) for x, z in pts]; n = len(pts); bm.faces.new(a); bm.faces.new(b[::-1]); [bm.faces.new((a[(i + 1) % n], a[i], b[i], b[(i + 1) % n])) for i in range(n)]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = obj('p', bm, [mat(c, **k)], loc=(0, y, 0)); m = o.modifiers.new('b', 'BEVEL'); m.width = arr; m.segments = 4; m.limit_method = 'ANGLE'; return o
def renne(x, y, z, ph, rouge=False, s=1):
    P = lambda a, b, c: (x + a * s, y + b * s, z + c * s); B, F, C = '#a5673a', '#d9a878', '#5a3420'; q = dict(r=.55); saut = .05 * sin(ph * 2 * pi); z += saut * s
    oval(B, P(0, 0, 0), .60 * s, .27 * s, .30 * s, (0, -.06, 0), **q); oval(B, P(.36, 0, .05), .30 * s, .25 * s, .32 * s, **q); oval(F, P(.02, 0, -.13), .46 * s, .20 * s, .20 * s, **q); oval('#fff4e4', P(-.62, 0, .16), .10 * s, .08 * s, .13 * s, (0, -.7, 0), **q)
    tube([P(.42, 0, .10), P(.60, 0, .34), P(.72, 0, .60)], .20 * s, B, .135 * s, **q); oval(B, P(.84, 0, .70), .235 * s, .175 * s, .175 * s, (0, .18, 0), **q); oval(F, P(1.03, 0, .635), .145 * s, .13 * s, .115 * s, (0, .15, 0), **q)
    boule('#ff2030' if rouge else '#3a2018', (.085 if rouge else .055) * s, P(1.165, 0, .66), **(dict(r=.15, coat=1, e=2.2) if rouge else dict(r=.3)))
    for d in (-1, 1):
        boule('#1a0f0a', .038 * s, P(.90, d * .150, .765), r=.1, coat=1); boule('#ffffff', .013 * s, P(.915, d * .182, .785), e=1); oval(B, P(.70, d * .20, .82), .055 * s, .13 * s, .075 * s, (d * -.35, .2, 0), **q)
        tube([P(.76, d * .08, .84), P(.70, d * .16, 1.06), P(.74, d * .30, 1.26), P(.86, d * .36, 1.42)], .036 * s, C, .02 * s, r=.5); tube([P(.70, d * .17, 1.05), P(.82, d * .20, 1.14), P(.92, d * .22, 1.24)], .028 * s, C, .015 * s, r=.5); tube([P(.73, d * .29, 1.24), P(.62, d * .38, 1.32), P(.58, d * .42, 1.42)], .026 * s, C, .014 * s, r=.5)
    for i, (px, dy) in enumerate(((.40, -1), (.40, 1), (-.42, -1), (-.42, 1))): # galop : avant et arrière en opposition, un léger décalage entre gauche et droite
        a = ph * 2 * pi + (0 if px > 0 else pi * .85) + (0 if dy < 0 else .55); h = .62 * sin(a) + (.18 if px > 0 else -.18); g = h + (-.75 - .55 * cos(a) if px > 0 else .55 + .45 * cos(a)); H_ = P(px, dy * .15, -.10); K = (H_[0] + .36 * s * sin(h), H_[1], H_[2] - .36 * s * cos(h)); E = (K[0] + .36 * s * sin(g), K[1], K[2] - .36 * s * cos(g))
        tube([H_, tuple((u + v) / 2 for u, v in zip(H_, K)), K], .115 * s, B, .072 * s, **q); boule(B, .073 * s, K, **q); tube([K, tuple((u + v) / 2 for u, v in zip(K, E)), E], .068 * s, B, .05 * s, **q); oval(C, E, .075 * s, .06 * s, .065 * s, (0, -g, 0), r=.4)
    for xx, rr in ((.30, .335), (-.02, .315)): tube([P(xx, rr * .90 * cos(t), .02 + rr * sin(t)) for t in (2 * pi * i / 14 for i in range(14))], .036 * s, '#d01a30', ferme=True, r=.35, coat=.5)
    [boule('#ffcf4a', .042 * s, P(.30 + .02, .335 * .92 * cos(t), .02 + .345 * sin(t)), r=.18, metal=.8) for t in (-2.6, -2.1, -1.57, -1.0, -.5, .1, .7, 1.57, 2.4, 3.1)]; tube([P(.52, .20 * cos(t), .27 + .20 * sin(t)) for t in (2 * pi * i / 12 for i in range(12))], .04 * s, '#d01a30', ferme=True, r=.35, coat=.5)
    return P(.05, 0, .28)
def pere_noel(x, y, z, s, bras):
    P = lambda a, b, c: (x + a * s, y + b * s, z + c * s); R_, W_ = dict(r=.5), dict(r=.75)
    oval('#d21f34', P(0, 0, .30), .40 * s, .38 * s, .44 * s, **R_); tube([P(.395 * cos(t), .385 * sin(t), .20) for t in (2 * pi * i / 18 for i in range(18))], .052 * s, '#1b1416', ferme=True, r=.35); boite(.05 * s, .17 * s, .14 * s, '#ffcf4a', P(.43, -.02, .20), r=.2, metal=.8, arr=.02 * s)
    boule('#f2b896', .235 * s, P(.05, 0, .86), r=.5, sss=.1); boule('#e58d74', .062 * s, P(.285, 0, .86), r=.45); [boule('#eb9a86', .05 * s, P(.225, d * .115, .80), r=.6) for d in (-1, 1)]; [boule('#1a1010', .026 * s, P(.255, d * .085, .925), r=.1, coat=1) for d in (-1, 1)]
    for a, b, c, r in ((.13, 0, .66, .19), (.20, -.10, .70, .13), (.20, .10, .70, .13), (.16, 0, .50, .14), (.02, -.17, .74, .12), (.02, .17, .74, .12), (.27, -.06, .775, .062), (.27, .06, .775, .062), (-.06, -.20, .84, .09), (-.06, .20, .84, .09)): boule('#ffffff', r * s, P(a, b, c), **W_)
    [oval('#ffffff', P(.235, d * .09, .985), .035 * s, .055 * s, .022 * s, **W_) for d in (-1, 1)]; tube([P(.245 * cos(t) + .02, .245 * sin(t), 1.02) for t in (2 * pi * i / 16 for i in range(16))], .066 * s, '#ffffff', ferme=True, **W_)
    tube([P(.02, 0, 1.03), P(0, 0, 1.18), P(-.10, 0, 1.33), P(-.30, 0, 1.36), P(-.46, 0, 1.24)], .235 * s, '#d21f34', .05 * s, **R_); boule('#ffffff', .085 * s, P(-.50, 0, 1.20), **W_)
    for d in (-1, 1): # un bras tient les rênes, l'autre salue
        m = P(.50, .20, .44) if d > 0 else P(.60 + .10 * bras, -.40, 1.02 - .04 * bras * bras); k = P(.34, .34, .30) if d > 0 else P(.44, -.46, .56); tube([P(.04, d * .30, .52), k, m], .125 * s, '#d21f34', .105 * s, **R_); boule('#ffffff', .115 * s, tuple(u + (v - u) * .9 for u, v in zip(k, m)), **W_); boule('#23603a', .105 * s, m, r=.6)
    return P(.50, .20, .44)
def traineau(ph):
    b = .045 * sin(ph * 2 * pi + 1); T = lambda a, b_, c: (a - 2.55, b_, c + b)
    corps = [(-1.05, .02), (.62, .02), (.86, .12), (1.00, .34), (1.03, .60), (1.12, .78), (1.02, .88), (.88, .74), (.78, .50), (.55, .36), (.02, .34), (-.42, .42), (-.72, .78), (-1.02, 1.18), (-1.26, 1.24), (-1.30, 1.08), (-1.20, .60), (-1.16, .22)]
    for y in (-.46, .46): o = plaque(corps, .10, '#c9182d', y, r=.28, coat=1); o.location = (-2.55, y, b); tube([T(a, y * 1.13, c) for a, c in corps[11:15][::-1] + corps[8:11][::-1]], .032, '#ffcf4a', r=.2, metal=.8)
    boite(1.9, .90, .12, '#8a1020', T(-.18, 0, .10), r=.5); boite(.12, .90, .95, '#a81326', T(-1.02, 0, .62), rot=(0, -.30, 0), r=.35, coat=.6); boite(.10, .90, .55, '#a81326', T(.84, 0, .36), rot=(0, .42, 0), r=.35, coat=.6)
    for y in (-.46, .46):
        tube([T(-1.30, y, -.30), T(-.8, y, -.34), T(0, y, -.34), T(.75, y, -.34), T(1.15, y, -.28), T(1.42, y, -.05), T(1.40, y, .22), T(1.20, y, .28), T(1.12, y, .12)], .055, '#ffcf4a', r=.18, metal=.85); [tube([T(a, y, -.33), T(a + .04, y, -.12), T(a, y, .06)], .042, '#ffcf4a', r=.18, metal=.85) for a in (-.85, -.1, .6)]
    oval('#6b3d1f', T(-.62, .05, .86), .50, .40, .52, r=.8); oval('#7d4a28', T(-.66, .05, 1.28), .30, .27, .22, r=.8); tube([T(-.64 + .25 * cos(t), .05 + .23 * sin(t), 1.33) for t in (2 * pi * i / 14 for i in range(14))], .04, '#ffcf4a', ferme=True, r=.3)
    for dx, dy, dz, c, r, sz, an in ((-.42, -.20, 1.42, '#2563eb', '#ffffff', .30, .3), (-.84, -.06, 1.50, '#1f8a4d', '#ffcf4a', .34, -.35), (-.56, .16, 1.62, '#f0b429', '#d21f34', .30, .15)): boite(sz, sz, sz, c, T(dx, dy, dz), rot=(.1, an, an), r=.4, coat=.4); boite(sz * 1.03, sz * .22, sz * 1.03, r, T(dx, dy, dz), rot=(.1, an, an), arr=.01, r=.3); boite(sz * .22, sz * 1.03, sz * 1.03, r, T(dx, dy, dz), rot=(.1, an, an), arr=.01, r=.3)
    main_ = pere_noel(-2.35, -.02, .42 + b, 1.02, sin(ph * 2 * pi)); H = []
    for i, (x, y) in enumerate(((-.50, .26), (-.16, -.30), (1.22, .24), (1.56, -.30))): H.append(renne(x, y, .52 + .06 * sin(ph * 2 * pi + i), (ph + i * .27) % 1, i == 3, .98))
    for y0, l in ((-.34, (H[1], H[3])), (.30, (H[0], H[2]))): p = [T(1.05, y0, .45), *[(q[0] - .1, q[1], q[2]) for q in l]]; [tube([a, tuple((u + v) / 2 - (.10 if k == 2 else 0) for k, (u, v) in enumerate(zip(a, b_))), b_], .022, '#7a1a1a', r=.5) for a, b_ in zip(p, p[1:])]
    tube([main_, (-.9, -.2, .95), H[1]], .014, '#7a1a1a', r=.5)
    return (-.46, 0, .74), 6.98, .5 # centre, largeur vue, hauteur / largeur
rond = lambda R_, n=16, x=0, y=0, z=0, axe='x': [((x, y + R_ * cos(t), z + R_ * sin(t)) if axe == 'x' else (x + R_ * cos(t), y + R_ * sin(t), z) if axe == 'z' else (x + R_ * cos(t), y, z + R_ * sin(t))) for t in (2 * pi * i / n for i in range(n))]
def long_(prof, cs, n=32, doux=False, **k): # révolution couchée, vers la droite : [(rayon, x)], une couleur par tronçon ; doux : profil arrondi
    q = [prof[0]] + list(prof) + [prof[-1]]; cr = lambda a, b, c, d, t: .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
    for i, c in enumerate(cs): P_ = [tuple(max(.001, cr(*(w[j] for w in q[i:i + 4]), t / 8)) if j == 0 else cr(*(w[j] for w in q[i:i + 4]), t / 8) for j in (0, 1)) for t in range(9)] if doux else [prof[i], prof[i + 1]]; o = tour(P_, c, n, **k); o.rotation_euler = (0, pi / 2, 0)
def yeux(x, y, z, e, r, **k): [(boule('#ffffff', r, (x, y + d * e, z), r=.15, coat=1), boule('#1a1020', r * .58, (x + r * .55, y + d * e - abs(d) * r * .12, z), r=.08, coat=1), boule('#ffffff', r * .17, (x + r * 1.02, y + d * e - r * .22, z + r * .28), e=1)) for d in (-1, 1)]
def flamme(x, z, s, cs, ph, sg=-1): # flammes vers la gauche
    for i, c in enumerate(cs): l = (1.0 - .26 * i) * (1 + .16 * sin(ph * 4 * pi + i)); o = tour([(.001, -l), (.10 * (1 - .22 * i), -l * .62), (.17 * (1 - .22 * i), -l * .28), (.13 * (1 - .22 * i), 0)], c, 20, e=2.2 - .2 * i); o.rotation_euler = (0, pi / 2, 0); o.location = (x + .004 * i, -.05 * i, z); o.scale = (s, s, s)
def etoile3(c, p, s, **k):
    bm = bmesh.new(); V = [bm.verts.new(((s if i % 2 == 0 else s * .45) * sin(i * pi / 5), 0, (s if i % 2 == 0 else s * .45) * cos(i * pi / 5))) for i in range(10)]; a, b = bm.verts.new((0, -s * .32, 0)), bm.verts.new((0, s * .32, 0)); [(bm.faces.new((V[i], V[(i + 1) % 10], a)), bm.faces.new((V[(i + 1) % 10], V[i], b))) for i in range(10)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj('e', bm, [mat(c, **(k or dict(r=.25, metal=.4, coat=1)))], smooth=False, loc=p)
def abeille(ph):
    f = (ph * 6) % 2; b = .04 * sin(ph * 2 * pi); J, N = '#ffc61a', '#2a1a12'; oval(J, (-.18, 0, b), .66, .50, .50, r=.4, coat=.4)
    for x, R_ in ((-.02, .495), (-.34, .492), (-.62, .375)): tube(rond(R_, 24, x, 0, b), .072, N, ferme=True, r=.5)
    tour([(.10, 0), (.002, -.26)], N, 14, loc=(-.80, 0, b)).rotation_euler = (0, pi / 2, 0); boule(J, .40, (.56, 0, .12 + b), r=.4, coat=.4); yeux(.80, -.03, .20 + b, .17, .115); tube([(.90, -.12, .02 + b), (.94, -.02, -.035 + b), (.91, .10, .02 + b)], .018, N, r=.4); [boule('#ff8fa8', .062, (.835, d * .245, .03 + b), r=.6) for d in (-1, 1)]
    for d in (-1, 1): tube([(.58, d * .12, .48 + b), (.64, d * .19, .72 + b), (.80, d * .24, .84 + b)], .024, N, r=.5); boule(N, .055, (.81, d * .24, .84 + b), r=.4); [tube([(x, d * .28, -.40 + b), (x - .03, d * .33, -.58 + b)], .035, N, r=.5) for x in (.05, -.2, -.42)]
    for d in (-1, 1): a = math.radians(28 if f < 1 else 62); [oval('#e6f7ff', (x, d * (.20 + L * cos(a) * .9), .42 + b + L * sin(a) * .9), wx, L, .035, (d * a, 0, d * rz), r=.1, coat=1) for x, L, wx, rz in ((-.10, .52, .27, -.25), (-.42, .36, .20, .30))]
    return (.0, 0, .34), 2.75, 1 / 1.4, (.0, -.10, -.34)
def avion(ph):
    R_, W_, B_ = '#e8323c', '#ffffff', '#1f7fd6'; b = .03 * sin(ph * 2 * pi)
    long_([(.02, -1.02), (.10, -.95), (.17, -.55), (.29, .05), (.30, .42), (.27, .62), (.20, .70)], [R_, R_, R_, W_, R_, R_], r=.3, coat=1); boule('#ffcf4a', .13, (.74, 0, 0), r=.2, metal=.6)
    boite(.46, 2.35, .07, R_, (.16, 0, -.16), arr=.034, r=.3, coat=1); boite(.42, 2.2, .06, W_, (.20, 0, .52), arr=.03, r=.3, coat=1); [tube([(.18, d * .78, -.13), (.20, d * .78, .50)], .022, '#d9dee8', r=.3, metal=.7) for d in (-1, -.45, .45, 1)]; boite(.26, .80, .05, W_, (-.88, 0, .06), arr=.02, r=.3); plaque([(-1.04, .02), (-.70, .02), (-.80, .22), (-.96, .40), (-1.10, .40)], .06, B_, 0, r=.3, coat=1)
    boule('#e9a27c', .135, (-.10, 0, .36), r=.5); oval('#7a4a22', (-.12, 0, .41), .145, .145, .12, r=.7); [boule('#bfe8ff', .05, (.015, d * .055, .38), r=.05, coat=1) for d in (-1, 1)]; tube([(-.16, 0, .25), (-.42, .02, .30 + .05 * sin(ph * 2 * pi)), (-.66, .04, .26 - .05 * sin(ph * 2 * pi))], .05, '#ffcf4a', .03, r=.6)
    a = ph * 2 * pi * 2 + .4; [boite(.03, .10, .92, '#5a3420', (.80, 0, 0), rot=(a + q, 0, 0), arr=.012, r=.4) for q in (0, pi / 2)]; [(tube([(.30, d * .16, -.18), (.34, d * .26, -.40)], .025, '#d9dee8', r=.3), boule('#26262e', .11, (.35, d * .28, -.44), r=.6)) for d in (-1, 1)]
    # banderole derrière l'avion
    n = 28; X = [-1.62 - 2.55 * i / n for i in range(n + 1)]; Y = lambda x: .10 * sin((x * 1.9) + ph * 2 * pi); bm = bmesh.new(); V = [[bm.verts.new((x, Y(x), z)) for x in X] for z in (-.33, .37)]; [bm.faces.new((V[0][i], V[0][i + 1], V[1][i + 1], V[1][i])) for i in range(n)]; o = obj('ban', bm, [mat('#ffcf3a', r=.55)]); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .03
    cu = bpy.data.curves.new('txt', 'FONT'); cu.body = 'TWIKAP'; cu.size = .62; cu.extrude = .012; cu.offset = .018; cu.space_character = 1.06; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.materials.append(mat(R_, r=.5)); t = bpy.data.objects.new('txt', cu); COL.objects.link(t); t.location = (-2.90, -.10 - .06, .03); t.rotation_euler = (pi / 2, 0, 0); [tube([(-1.0, 0, .10), (-1.35, 0, z * .5 + .05), (-1.62, Y(-1.62), z)], .012, '#ffffff', r=.5) for z in (-.33, .37)]
    return (-1.62, 0, .05), 5.35, 1 / 3, (.10, 0, -.10)
def hibou(ph):
    M, C, F = '#8a5a34', '#f0d7ae', '#5e3a1e'; b = .05 * sin(ph * 2 * pi + 2); a = .50 * sin(ph * 2 * pi) - .02; oval(M, (0, 0, b), .46, .42, .56, r=.7); oval(C, (.10, 0, -.10 + b), .39, .345, .42, r=.8); oval(M, (.05, 0, .52 + b), .44, .42, .36, r=.7)
    for d in (-1, 1): tour([(.13, 0), (.001, .30)], F, 12, loc=(.05, d * .27, .76 + b), r=.7).rotation_euler = (-d * .35, .1, 0); oval(C, (.33, d * .17, .54 + b), .13, .19, .19, (0, 0, d * .35), r=.8); boule('#ffb400', .125, (.40, d * .17, .55 + b), r=.2, coat=1); boule('#150c08', .082, (.475, d * .165, .55 + b), r=.08, coat=1); boule('#ffffff', .028, (.55, d * .165 - .03, .59 + b), e=1)
    tour([(.075, 0), (.002, .17)], '#f59a23', 12, loc=(.46, 0, .45 + b), r=.4).rotation_euler = (0, 2.3, 0); [boule(F, .035, (.42 - .05 * abs(j), .10 * j, z + b), r=.8) for z, js in ((.02, (-1.6, 0, 1.6)), (-.12, (-2.2, -.8, .8, 2.2)), (-.26, (-1.6, 0, 1.6))) for j in js]
    for d in (-1, 1): # ailes : trois rangées de plumes
        for i, (L, w, c) in enumerate(((1.02, .30, F), (.84, .26, M), (.62, .20, '#b07a48'))): oval(c, (-.08 - .02 * i, d * (.30 + L * .5 * cos(a)), .14 + b + L * .5 * sin(a)), w, L * .56, .045, (d * a, 0, d * -.16), r=.7)
        [oval(F, (-.22 - .06 * k, d * (.30 + (.42 + .20 * k) * cos(a)), .12 + b + (.42 + .20 * k) * sin(a)), .30, .085, .035, (d * a, 0, d * .22), r=.7) for k in range(4)]; tube([(.12, d * .13, -.50 + b), (.16, d * .13, -.62 + b)], .05, '#f59a23', r=.5)
    oval(F, (-.42, 0, -.34 + b), .30, .20, .05, (0, .7, 0), r=.7); return (-.05, 0, .16), 2.7, 1 / 1.4, (0, -.05, -.50)
def sorciere(ph):
    o1, v = sin(ph * 2 * pi), dict(r=.6); K, P_, T_ = '#2b1746', '#7a35c9', '#a9d46a'; tube([(-1.05, 0, -.42), (0, 0, -.36), (1.35, 0, -.26)], .045, '#7a4a26', r=.7)
    for i in range(34): a = R.random() * 6.28; q = R.random() ** .5; tube([(-.98, .05 * cos(a), -.42 + .05 * sin(a)), (-1.35, .19 * q * cos(a), -.45 + .19 * q * sin(a)), (-1.86 + .16 * R.random(), .25 * q * cos(a) , -.48 + .25 * q * sin(a))], .022, ('#e0a63a', '#c98a28', '#f0bf5a')[i % 3], .010, r=.8)
    tube(rond(.10, 12, -1.02, 0, -.42), .035, '#c8232f', ferme=True, r=.4); tour([(.40, -.32), (.36, -.10), (.25, .22), (.20, .42)], K, 26, loc=(-.10, 0, -.02), **v); oval(K, (.14, 0, -.22), .40, .28, .20, (0, .25, 0), **v); tube(rond(.262, 18, -.10, 0, .16, 'z'), .04, '#ffb21a', ferme=True, r=.3, metal=.5)
    for d in (-1, 1): [tube([(.40 + .085 * j, d * .12, -.30 - .055 * j), (.485 + .085 * j, d * .12, -.355 - .055 * j)], .062, ('#ff8a1f', '#2b1746')[j % 2], r=.6) for j in range(5)]; oval('#1a0f2a', (.90, d * .12, -.60), .15, .07, .07, (0, .35, 0), r=.3, coat=1); tube([(.0, d * .22, .32), (.26, d * .26, .10), (.50, d * .06, -.18)], .085, K, .07, **v); boule(T_, .075, (.52, d * .06, -.21), r=.6)
    boule(T_, .235, (.02, 0, .66), r=.55); tour([(.05, 0), (.002, .20)], T_, 12, loc=(.22, 0, .66), r=.55).rotation_euler = (0, 1.75, 0); yeux(.17, 0, .73, .085, .055); tube([(.215, -.09, .555), (.245, 0, .525), (.215, .09, .555)], .015, '#4a1030', r=.5)
    for i in range(16): a = pi * (.32 + 1.36 * i / 15); tube([(.02 + .19 * cos(a), .20 * sin(a), .78), (-.12 + .24 * cos(a), .27 * sin(a), .55), (-.42 - .08 * (i % 3) + .22 * cos(a), .28 * sin(a), .38 + .06 * o1)], .055, ('#ff7a1a', '#f0641a')[i % 2], .018, r=.7)
    c = tour([(.44, 0), (.43, .035), (.235, .06), (.21, .10)], K, 30, loc=(-.02, 0, .82), **v); c.rotation_euler = (0, -.16, 0); tube([(-.03, 0, .86), (-.08, 0, 1.12), (-.20, 0, 1.34), (-.42, 0, 1.42)], .215, K, .02, **v); tube(rond(.215, 18, -.045, 0, .925, 'z'), .042, P_, ferme=True, r=.4); boite(.035, .11, .11, '#ffcf4a', (.175, 0, .94), arr=.01, r=.2, metal=.8)
    n = 12; bm = bmesh.new(); V = [[bm.verts.new((-.12 - (1.0 + .10 * sin(5 * w + ph * 2 * pi)) * u, .10 * (w - .5) + .09 * sin(5 * u - ph * 2 * pi + 2 * w) * u, .40 - .34 * u + .07 * sin(5 * u - ph * 2 * pi) * u + (w - .5) * (.26 + .56 * u))) for w in (j / 6 for j in range(7))] for u in (i / n for i in range(n + 1))]; [bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1])) for i in range(n) for j in range(6)]; q = obj('cape', bm, [mat(P_, r=.55)]); m = q.modifiers.new('s', 'SOLIDIFY'); m.thickness = .03
    oval('#17101f', (-1.02, 0, -.14), .17, .15, .20, r=.5); boule('#17101f', .135, (-.93, 0, .12), r=.5); [tour([(.05, 0), (.002, .11)], '#17101f', 8, loc=(-.95, d * .075, .21), r=.5) for d in (-1, 1)]; [boule('#c8ff3a', .032, (-.815, d * .05, .14), e=2) for d in (-1, 1)]; tube([(-1.16, 0, -.18), (-1.34, 0, .02 + .05 * o1), (-1.26, 0, .24 + .05 * o1)], .035, '#17101f', r=.5)
    return (-.26, 0, .36), 3.6, 1 / 1.55, (0, -.10, -.16)
def luge(ph):
    b = .03 * sin(ph * 2 * pi); [tube([(-.95, y, -.62), (0, y, -.64), (.70, y, -.62), (1.02, y, -.42), (1.00, y, -.16), (.84, y, -.12)], .045, '#c8232f', r=.3, coat=1) for y in (-.33, .33)]; [boite(1.62, .125, .05, c, (-.10, y, -.38), arr=.02, r=.6) for y, c in ((-.30, '#c98a4a'), (-.15, '#b87a3c'), (0, '#c98a4a'), (.15, '#b87a3c'), (.30, '#c98a4a'))]; [boite(.10, .70, .20, '#8a5426', (x, 0, -.50), arr=.02, r=.6) for x in (-.72, .42)]
    N_ = dict(r=.55, sss=.15); boule('#f6fbff', .47, (-.20, 0, .02), **N_); boule('#f6fbff', .345, (-.16, 0, .62 + b), **N_); boule('#f6fbff', .275, (-.12, 0, 1.10 + b), **N_); tour([(.052, 0), (.006, .34)], '#ff7a1a', 12, loc=(.12, 0, 1.10 + b), r=.5).rotation_euler = (0, pi / 2, 0)
    [boule('#14141c', .036, (.105, d * .105, 1.19 + b), r=.15, coat=1) for d in (-1, 1)]; [boule('#14141c', .020, (.125 - abs(j) * .012, .055 * j, .985 + abs(j) * .018 + b), r=.3) for j in (-2, -1, 0, 1, 2)]; [boule('#14141c', .036, (x, 0, z + b), r=.2) for x, z in ((.18, .70), (.185, .55), (.25, .10))]
    tube(rond(.235, 20, -.14, 0, .885 + b, 'z'), .078, '#1f86d8', ferme=True, r=.7); w = lambda u: .10 * sin(6 * u - ph * 2 * pi) * u; tube([(-.34, -.10, .88 + b), (-.62, -.12, .92 + b + w(.4)), (-.92, -.12, .88 + b + w(.8)), (-1.18, -.12, .90 + b + w(1.1))], .085, '#1f86d8', .07, r=.7); [tube(rond(.09, 10, x, -.12, z + b), .014, '#ffffff', ferme=True, r=.7) for x, z in ((-.66, .92 + w(.45)), (-.94, .88 + w(.8)))]
    tour([(.36, 0), (.36, .045), (.225, .05), (.235, .36), (.22, .38)], '#1c2230', 28, loc=(-.14, 0, 1.30 + b), r=.5); tour([(.232, 0), (.232, .075)], '#c8232f', 28, loc=(-.14, 0, 1.355 + b), r=.5); [tube([(-.14, d * .28, .70 + b), (.22, d * .46, .72 + b + .05 * sin(ph * 2 * pi)), (.44, d * .52, .92 + b + .08 * sin(ph * 2 * pi))], .028, '#6b4020', .016, r=.8) for d in (-1, 1)]
    for x, z, s_, c, r2 in ((-.72, -.22, .30, '#1f8fd8', '#ffffff'), (.46, -.24, .26, '#e8b02a', '#c8232f')): boite(s_, s_, s_, c, (x, .06, z), rot=(0, 0, .3), r=.4, coat=.4); boite(s_ * 1.03, s_ * .22, s_ * 1.03, r2, (x, .06, z), rot=(0, 0, .3), arr=.01, r=.3); boite(s_ * .22, s_ * 1.03, s_ * 1.03, r2, (x, .06, z), rot=(0, 0, .3), arr=.01, r=.3)
    return (-.06, 0, .52), 3.25, 1 / 1.3, (0, -.08, -.30)
def cupidon(ph): # cœur ailé
    b = .05 * sin(ph * 2 * pi + 2.2); a = .55 * sin(ph * 2 * pi) + .30
    def f(u, v): t = 6.2832 * u; q = sin(pi * (1e-6 + (1 - 2e-6) * v)) ** .55; return (q * .046 * 16 * sin(t) ** 3, -.40 * cos(pi * v), q * .046 * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)))
    n, m_ = 64, 22; bm = bmesh.new(); V = [[bm.verts.new(f(i / n, j / m_)) for i in range(n)] for j in range(m_ + 1)]; [bm.faces.new((V[j][i], V[j][(i + 1) % n], V[j + 1][(i + 1) % n], V[j + 1][i])) for j in range(m_) for i in range(n)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); obj('coeur', bm, [mat('#ff2f63', r=.16, coat=1)], loc=(0, 0, b))
    for d in (-1, 1): # ailes en éventail de plumes, attachées derrière
        for k, (L, w, y) in enumerate(((1.02, .16, .20), (.98, .16, .17), (.86, .155, .14), (.70, .15, .11), (.50, .13, .08))): t = a + .42 - k * .30; oval(('#ffffff', '#fff3f7')[k % 2], (d * (.52 + L * .5 * cos(t)), .10 + y * .5, .16 + b + L * .5 * sin(t)), L * .56, .07, w, (0, -d * t if d > 0 else t, 0), r=.7)
        boule('#ffffff', .15, (d * .56, .12, .16 + b), r=.7)
    tube(rond(.30, 24, 0, -.02, .98 + b, 'z'), .038, '#ffcf4a', ferme=True, r=.15, metal=.9); yeux_ = [(boule('#4a0a20', .062, (d * .20, -.375, .10 + b), r=.1, coat=1), boule('#ffffff', .020, (d * .20 - .015, -.43, .125 + b), e=1), boule('#ff9ab0', .07, (d * .36, -.33, -.02 + b), r=.7)) for d in (-1, 1)]; tube([(-.09, -.395, .02 + b), (0, -.40, -.035 + b), (.09, -.395, .02 + b)], .018, '#4a0a20', r=.4)
    return (0, 0, .24), 3.5, 1 / 1.6, (.05, -.12, .0)
def montgolfiere(ph): # œuf de Pâques volant, un lapin dans la nacelle
    b = .04 * sin(ph * 2 * pi); H_ = 2.0; pr = lambda t: (.92 * sin(pi * t) ** .92 * (1 - .16 * cos(pi * t)) + .001, .55 + H_ * (1 - cos(pi * t)) / 2); C = ('#ff8fb8', '#ff8fb8', '#ffffff', '#7fd8f2', '#7fd8f2', '#ffe27a', '#b9a2ff', '#b9a2ff', '#ffffff', '#ff8fb8', '#ff8fb8', '#ffe27a'); n = len(C)
    for i, c in enumerate(C): tour([pr(.10 + .90 * (i + q / 4) / n) for q in range(5)], c, 40, loc=(0, 0, b), r=.3, coat=.7)
    for i in range(12): t = 2 * pi * i / 12 + .1; q = pr(.10 + .90 * 3.95 / n); boule('#ff5f9d', .075, (q[0] * cos(t), q[0] * sin(t), q[1] + b), r=.3, coat=1); q = pr(.10 + .90 * 7.0 / n); boule('#ffffff', .06, (q[0] * cos(t + .26), q[0] * sin(t + .26), q[1] + b), r=.3, coat=1)
    q0 = pr(.10); tube(rond(q0[0], 24, 0, 0, q0[1] + b, 'z'), .04, '#e0a01b', ferme=True, r=.3); [tube([(q0[0] * cos(t), q0[0] * sin(t), q0[1] + b), (.36 * cos(t), .36 * sin(t), .02 + b)], .014, '#8a5a34', r=.7) for t in (pi / 4 + i * pi / 2 for i in range(4))]
    tour([(.28, -.52), (.37, -.45), (.40, -.02), (.37, -.02), (.34, -.40)], '#b8793c', 28, loc=(0, 0, b), r=.8); [tube(rond(R2, 24, 0, 0, z + b, 'z'), .035, '#d9a05c', ferme=True, r=.8) for z, R2 in ((-.46, .37), (-.24, .395), (0, .41))]
    L = dict(r=.65); boule('#fff6ee', .20, (.02, 0, .10 + b), **L); boule('#fff6ee', .185, (.06, 0, .32 + b), **L)
    for d in (-1, 1): oval('#fff6ee', (-.02, d * .085, .60 + b), .045, .062, .20, (d * -.16, -.12, 0), **L); oval('#ffb3c7', (.018, d * .088, .60 + b), .02, .036, .145, (d * -.16, -.12, 0), **L); boule('#2a1a1a', .030, (.215, d * .075, .355 + b), r=.1, coat=1); boule('#ffb3c7', .036, (.20, d * .115, .285 + b), r=.7)
    boule('#ff8fa8', .026, (.245, 0, .315 + b), r=.4); boule('#fff6ee', .065, (.32, -.22, .20 + .10 * sin(ph * 2 * pi) + b), **L); tube([(.10, -.17, .10 + b), (.24, -.24, .10 + b), (.32, -.22, .18 + .10 * sin(ph * 2 * pi) + b)], .05, '#fff6ee', **L); return (0, 0, 1.0), 2.5, 1 / .74, (0, -.08, -.5)
def fusee(ph): # fusée de feu d'artifice
    long_([(.17, -.62), (.17, -.38), (.17, -.14), (.17, .10), (.17, .34), (.17, .58)], ['#e8323c', '#ffffff', '#2b3aa8', '#ffcf4a', '#e8323c'], r=.3, coat=1); long_([(.25, .56), (.16, .74), (.005, 1.10)], ['#ffcf4a', '#ffcf4a'], r=.2, metal=.7); boule('#ffffff', .06, (1.12, 0, 0), e=1.5); tube([(-1.75, .20, -.05), (.10, .20, -.02)], .030, '#b8793c', r=.7); [tube(rond(.185, 20, x, 0, 0), .024, '#ffcf4a', ferme=True, r=.2, metal=.8) for x in (-.60, -.02, .56)]; [etoile3('#ffffff', (x, -.19, 0), .10) for x in (-.26,)]
    flamme(-.62, 0, .95, ('#ff7a1a', '#ffc531', '#fff3c0'), ph); rr = random.Random(int(ph * 6)); [boule(('#ffd45e', '#ffffff', '#ff9a3c')[i % 3], .012 + .026 * rr.random(), (-.9 - 1.1 * rr.random(), (rr.random() - .5) * .3, (rr.random() - .5) * .75), e=2.5) for i in range(26)]
    return (-.36, 0, .0), 3.3, 1 / 1.7, (0, -.42, -.12)
def navette(ph): # fusée aux couleurs de l'appli
    W_, C_, P_ = '#ffffff', '#00c8ea', '#ff2eaa'; pr = [(.24, -.72), (.36, -.50), (.43, -.10), (.43, .16), (.38, .42), (.28, .66), (.15, .86), (.005, 1.0)]; long_(pr, [C_, W_, W_, W_, P_, P_, P_], 40, True, r=.22, coat=1); tube(rond(.432, 28, .16, 0, 0), .03, C_, ferme=True, r=.2, coat=1); tour([(.21, 0), (.21, .06)], C_, 28, loc=(.02, -.36, .08), r=.2, coat=1).rotation_euler = (pi / 2, 0, 0); o = boule('#0b1140', .165, (.02, -.40, .08), r=.05, coat=1); o.scale = (1, .35, 1); boule('#bff6ff', .035, (-.04, -.455, .14), e=1.2)
    for t in (pi / 2, -pi / 2, pi, 0): q = plaque([(-.36, .36), (-.88, .74), (-.94, .52), (-.74, .24), (-.60, .22)], .07, P_, 0, r=.25, coat=1); q.rotation_euler = (t - pi / 2, 0, 0)
    long_([(.17, -.72), (.22, -.86)], ['#5a6a8a'], r=.3, metal=.8); flamme(-.84, 0, 1.25, ('#ff2eaa', '#ff9a3c', '#fff3c0'), ph); return (-.62, 0, 0), 3.5, 1 / 1.6, (0, -.40, -.10)
def _ballons(ph, cs, c1, c2):
    b = .04 * sin(ph * 2 * pi); s_ = .78; boite(s_, s_, s_ * .82, c1, (0, 0, -.62 + b), rot=(0, 0, .5), r=.35, coat=.7); boite(s_ * 1.08, s_ * 1.08, s_ * .22, c1, (0, 0, -.26 + b), rot=(0, 0, .5), r=.35, coat=.7); [boite(x, y, s_ * 1.06, c2, (0, 0, -.55 + b), rot=(0, 0, .5), arr=.01, r=.25, coat=.6) for x, y in ((s_ * 1.10, s_ * .22), (s_ * .22, s_ * 1.10))]; [oval(c2, (d * .15, 0, -.03 + b), .17, .10, .11, (0, -d * .5, .3), r=.25, coat=.8) for d in (-1, 1)]; boule(c2, .075, (0, 0, -.06 + b), r=.25)
    for i, (x, y, z, r_) in enumerate(((0, -.12, 1.62, .42), (-.56, .10, 1.30, .39), (.56, .06, 1.34, .39), (-.30, -.30, 1.02, .35), (.30, -.28, 1.05, .35), (-.26, .30, 1.72, .36), (.30, .30, 1.74, .36))): w = .05 * sin(ph * 2 * pi + i * 1.3); o = boule(cs[i % len(cs)], r_, (x + w, y, z + b), r=.12, coat=1); o.scale = (.94, .94, 1.12); tour([(.06, 0), (.015, .07)], cs[i % len(cs)], 12, loc=(x + w, y, z - r_ * 1.18 + b), r=.2); tube([(x + w, y, z - r_ * 1.15 + b), (x * .45, y * .4, .42 + b), (0, 0, -.02 + b)], .010, '#ffffff', r=.5)
    return (0, 0, .56), 2.55, 1 / .72, (0, -.06, 0)
def ballons(ph): return _ballons(ph, ('#ff3d94', '#22c7e8', '#ffd43b', '#4ade80', '#a78bfa', '#ff7a45', '#ffffff'), '#7c3aed', '#ffd43b')
def ballons2(ph): return _ballons(ph, ('#ffc93b', '#ff2eaa', '#00c8ea', '#ffffff', '#a78bfa', '#00c8ea', '#ffc93b'), '#ff2eaa', '#ffd43b')
SCENES = {f.__name__: f for f in (traineau, abeille, avion, hibou, sorciere, luge, cupidon, montgolfiere, fusee, navette, ballons, ballons2)}
def lumiere(c, e, rot, ang=.25): l = bpy.data.lights.new('s', 'SUN'); l.color = lin(c)[:3]; l.energy = e; l.angle = ang; o = bpy.data.objects.new('s', l); COL.objects.link(o); o.rotation_euler = [math.radians(a) for a in rot]
from PIL import Image
L = []
for i in (range(NB) if SEULE < 0 else [SEULE]):
    for o in list(COL.objects): bpy.data.objects.remove(o)
    ctr, orth, k, *pen = SCENES[NOM](i / NB)
    if pen: piv = bpy.data.objects.new('piv', None); [setattr(o, 'parent', piv) for o in list(COL.objects)]; COL.objects.link(piv); piv.location = ctr; piv.rotation_euler = pen[0]; [setattr(o, 'location', o.location - V3(*ctr)) for o in COL.objects if o is not piv]
    lumiere('#fff0d8', 3.6, (50, 0, 24)); lumiere('#8fb8ff', 1.7, (62, 0, 200)); lumiere('#ffffff', .7, (80, 0, -30))
    w = bpy.data.worlds.get('w') or bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = lin('#a9bff0'); bg.inputs[1].default_value = .60
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = orth; c.sensor_fit = 'HORIZONTAL'; o = bpy.data.objects.new('c', c); COL.objects.link(o); S.camera = o; t = Vector(ctr); d = Vector((.10, -1, .10)).normalized(); o.location = t + d * 20; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    r = S.render; r.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = ECH; S.cycles.use_denoising = True; S.cycles.max_bounces = 3; r.resolution_x, r.resolution_y = LX, round(LX * k); r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; r.filepath = f'{SORTIE}/{NOM}_{i}.png'; bpy.ops.render.render(write_still=True); L.append(r.filepath)
I = [Image.open(p) for p in L]; b = Image.new('RGBA', (I[0].width * len(I), I[0].height)); [b.paste(im, (j * im.width, 0)) for j, im in enumerate(I)]; b.save(f'{SORTIE}/{NOM}_bande.png'); print('fini', NOM, b.size)
