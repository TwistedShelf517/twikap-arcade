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
SCENES = {'traineau': traineau}
def lumiere(c, e, rot, ang=.25): l = bpy.data.lights.new('s', 'SUN'); l.color = lin(c)[:3]; l.energy = e; l.angle = ang; o = bpy.data.objects.new('s', l); COL.objects.link(o); o.rotation_euler = [math.radians(a) for a in rot]
from PIL import Image
L = []
for i in (range(NB) if SEULE < 0 else [SEULE]):
    for o in list(COL.objects): bpy.data.objects.remove(o)
    ctr, orth, k = SCENES[NOM](i / NB); lumiere('#fff0d8', 3.6, (50, 0, 24)); lumiere('#8fb8ff', 1.7, (62, 0, 200)); lumiere('#ffffff', .7, (80, 0, -30))
    w = bpy.data.worlds.get('w') or bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = lin('#a9bff0'); bg.inputs[1].default_value = .60
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = orth; c.sensor_fit = 'HORIZONTAL'; o = bpy.data.objects.new('c', c); COL.objects.link(o); S.camera = o; t = Vector(ctr); d = Vector((.10, -1, .10)).normalized(); o.location = t + d * 20; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    r = S.render; r.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = ECH; S.cycles.use_denoising = True; S.cycles.max_bounces = 3; r.resolution_x, r.resolution_y = LX, round(LX * k); r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; r.filepath = f'{SORTIE}/{NOM}_{i}.png'; bpy.ops.render.render(write_still=True); L.append(r.filepath)
I = [Image.open(p) for p in L]; b = Image.new('RGBA', (I[0].width * len(I), I[0].height)); [b.paste(im, (j * im.width, 0)) for j, im in enumerate(I)]; b.save(f'{SORTIE}/{NOM}_bande.png'); print('fini', NOM, b.size)
