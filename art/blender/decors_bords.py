# Guirlande du haut de l'écran (se répète en largeur) et couronne autour de la roue, en 3D : python3 decors_bords.py <theme> <guirlande|couronne> <dossier> [échantillons]
import bpy, bmesh, sys, math, random
from mathutils import Vector, Matrix, Quaternion
TH, QUOI, OUT = sys.argv[1:4]; SP = int(sys.argv[4]) if len(sys.argv) > 4 else 48; R = random.Random(5)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; COL = S.collection
def lin(h): h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v) + (1,)
def mat(c, r=.5, e=0, metal=0, coat=0):
    m = bpy.data.materials.new(c); b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED') if m.node_tree else None
    if not b: m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    for k, v in (('Base Color', lin(c)), ('Roughness', r), ('Metallic', metal), ('Coat Weight', coat), ('Emission Color', lin(c)), ('Emission Strength', e)): b.inputs[k].default_value = v
    return m
def pose(me, loc, q=None, sc=1): o = bpy.data.objects.new('o', me); COL.objects.link(o); o.location = loc; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q or Quaternion(); o.scale = (sc,) * 3; return o
def rameau(c, n=46, seed=1): # petite branche de sapin : une tige et ses aiguilles
    r = random.Random(seed); bm = bmesh.new()
    def aig(a, b, ep):
        d = (b - a).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); v = [bm.verts.new(a + ep * (math.cos(t) * u + math.sin(t) * w)) for t in (0, 2.09, 4.19)]; p = bm.verts.new(b); [bm.faces.new((v[i], v[(i + 1) % 3], p)) for i in range(3)]
    aig(Vector((0, 0, 0)), Vector((1.05, 0, 0)), .022)
    for i in range(n): t = i / n; a = i * 2.4 + r.random() * .5; l = .36 * (1 - .45 * t) * (.8 + .4 * r.random()); aig(Vector((.02 + .98 * t, 0, 0)), Vector((.02 + .98 * t + l * .72, l * math.cos(a) * .8, l * math.sin(a) * .8)), .017)
    me = bpy.data.meshes.new('ram'); bm.to_mesh(me); bm.free(); me.materials.append(mat(c, .55)); return me
def bille(c, ray, **k): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=20, radius=ray); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); me.materials.append(mat(c, **k)); me.shade_smooth(); return me
def ruban(pts, c, larg, loc, sc, ferme=False):
    cu = bpy.data.curves.new('r', 'CURVE'); cu.dimensions = '3D'; cu.extrude = larg; cu.bevel_depth = .014; cu.bevel_resolution = 2; cu.resolution_u = 14; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = ferme
    for b, p in zip(s.bezier_points, pts): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
    cu.materials.append(c); o = bpy.data.objects.new('r', cu); COL.objects.link(o); o.location = loc; o.scale = (sc,) * 3; return o
def noeud(loc, sc, c='#d01a30', bord='#f3c04b'):
    m = mat(c, .38, coat=.25); x, y, z = loc
    for s in (-1, 1):
        ruban([(0, 0, 0), (s * .55, -.16, .40), (s * 1.12, -.10, .26), (s * 1.10, .10, -.20), (s * .5, .06, -.12)], m, .20, loc, sc, True); ruban([(0, .02, -.05), (s * .26, -.05, -.55), (s * .58, .02, -1.12)], m, .17, loc, sc)
    b = pose(bille(c, .26, r=.38, coat=.25), (x, y - .16 * sc, z), sc=sc); b.scale = (sc * .95, sc * .7, sc)
def feuillage(c, n=9, lg=.42, la=.13, seed=1): # rameau à feuilles
    r = random.Random(seed); bm = bmesh.new()
    for i in range(n):
        t = i / n; a = i * 2.4; o = Vector((t, 0, 0)); d = Vector((.65, .76 * math.cos(a), .76 * math.sin(a))).normalized(); u = d.cross(Vector((0, .3, 1))).normalized(); w = d.cross(u); L = lg * (.75 + .5 * r.random()); pr = [(0, 0), (.22, .75), (.5, 1), (.8, .55), (1, 0)]
        A = [bm.verts.new(o + d * L * f + w * (-.22 * L * f * f)) for f, _ in pr]
        for s in (-1, 1): B_ = [bm.verts.new(o + d * L * f + u * s * la * q + w * (-.22 * L * f * f + .05 * q)) for f, q in pr[1:4]]; bm.faces.new((A[0], A[1], B_[0])); [bm.faces.new((A[k], A[k + 1], B_[k], B_[k - 1])) for k in (1, 2)]; bm.faces.new((A[3], A[4], B_[2]))
    me = bpy.data.meshes.new('feu'); bm.to_mesh(me); bm.free(); me.materials.append(mat(c, .45, coat=.15)); return me
def multi(parts): # plusieurs formes simples, une couleur chacune : [(sommets, faces, couleur)]
    bm = bmesh.new(); ms = []
    for V, F, c, k in parts: ms.append(mat(c, **k)); v = [bm.verts.new(p) for p in V]; [setattr(bm.faces.new([v[i] for i in f]), 'material_index', len(ms) - 1) for f in F]
    me = bpy.data.meshes.new('m'); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); [me.materials.append(m) for m in ms]; me.shade_smooth(); return me
def grille(f, nu, nv): V = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu)]; return V, [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv) for i in range(nu)]
def boulef(ex=1, ey=1, ez=1, o=(0, 0, 0)): return lambda u, v: (o[0] + ex * math.sin(math.pi * (.002 + .996 * v)) * math.cos(6.2832 * u), o[1] + ey * math.sin(math.pi * (.002 + .996 * v)) * math.sin(6.2832 * u), o[2] + ez * math.cos(math.pi * (.002 + .996 * v)))
def f_fleur(c, k='#ffd34d'): return multi([(*grille(boulef(.46, .20, .46, (.56 * math.cos(a), 0, .56 * math.sin(a))), 16, 10), c, dict(r=.45)) for a in (i * 1.2566 + .3 for i in range(5))] + [(*grille(boulef(.30, .30, .30, (0, -.16, 0)), 16, 10), k, dict(r=.4))])
def f_coeur(c):
    def f(u, v): t = 6.2832 * u; q = math.sin(math.pi * (1e-6 + (1 - 2e-6) * v)) ** .55; return (q * .062 * 16 * math.sin(t) ** 3, -.48 * math.cos(math.pi * v), q * .062 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)))
    return multi([(*grille(f, 48, 14), c, dict(r=.2, coat=1))])
def f_citr():
    def f(u, v): t = 6.2832 * u; p = math.pi * (.002 + .996 * v); r = 1.02 * math.sin(p) * (1 - .16 * abs(math.sin(5 * t)) ** .6); return (r * math.cos(t), r * math.sin(t), .80 * math.cos(p) * (1 - .14 * math.exp(-(p / .35) ** 2)))
    return multi([(*grille(f, 60, 16), '#f0741a', dict(r=.4, coat=.4)), (*grille(boulef(.15, .15, .34, (0, 0, .86)), 10, 8), '#4d6b26', {})])
def f_oeuf(c, d):
    def f(a, b): return lambda u, v: (.74 * math.sin(math.pi * (a + (b - a) * v)) * (1 - .14 * math.cos(math.pi * (a + (b - a) * v))) * math.cos(6.2832 * u), .74 * math.sin(math.pi * (a + (b - a) * v)) * (1 - .14 * math.cos(math.pi * (a + (b - a) * v))) * math.sin(6.2832 * u), 1.0 * math.cos(math.pi * (a + (b - a) * v)))
    return multi([(*grille(f(a, b), 32, 6), q, dict(r=.25, coat=.8)) for a, b, q in ((.002, .30, c), (.30, .42, d), (.42, .56, c), (.56, .68, d), (.68, .998, c))])
def f_etoile(c, **k): V = [((1 if i % 2 == 0 else .46) * math.sin(i * math.pi / 5), 0, (1 if i % 2 == 0 else .46) * math.cos(i * math.pi / 5)) for i in range(10)] + [(0, -.34, 0), (0, .34, 0)]; me = multi([(V, [(i, (i + 1) % 10, q) for i in range(10) for q in (10, 11)], c, k or dict(r=.2, metal=.5, coat=1))]); me.shade_flat(); return me
V1 = ('#17583a', '#1f6f49', '#124a30', '#2b8055'); FE = ('#2f8f4a', '#4cae5b', '#23743c', '#6cc46a')
b_ = lambda c, **k: bille(c, 1, **(k or dict(r=.13, coat=1)))
# (rameaux, ornements, ampoules, nœud ou objet du milieu)
CFG = {
 'noel': lambda: ([rameau(c, 46, i) for i, c in enumerate(V1)], [b_('#d3182e'), b_('#ffb516', r=.16, metal=.25, coat=1), b_('#f4f9ff', r=.12, metal=.2, coat=1)], '#ffc65c', ('#d01a30',), 1),
 'hiver': lambda: ([rameau(c, 46, i) for i, c in enumerate(('#2c6f74', '#e8f4ff', '#1f5560', '#a9d3e6'))], [b_('#f4f9ff'), b_('#3b8fe8'), b_('#bfe3ff')], '#bfe6ff', ('#2f7fe0',), 1),
 'valentin': lambda: ([feuillage(c, seed=i) for i, c in enumerate(('#2c7a45', '#1f6338', '#3f9558', '#2c7a45'))], [f_coeur('#ff2f6d'), f_fleur('#ff6f9f', '#ffd0df'), f_coeur('#ffd0df'), f_fleur('#ffffff', '#ff8fb3')], '#ffd6de', ('#ff3b74',), 0),
 'printemps': lambda: ([feuillage(c, seed=i) for i, c in enumerate(FE)], [f_fleur('#ff7fb0'), f_fleur('#ffffff', '#ffc531'), f_fleur('#ffcf3f', '#f08a1c'), f_fleur('#a98bff', '#ffe27a')], '', ('#ff6fa5',), 0),
 'paques': lambda: ([feuillage(c, seed=i) for i, c in enumerate(FE)], [f_oeuf('#ff7fb0', '#ffe27a'), f_oeuf('#6fd3f2', '#ffffff'), f_oeuf('#ffd34d', '#ff8f5a'), f_oeuf('#a78bfa', '#ffd0e4')], '', ('#a06be0',), 0),
 'ete': lambda: ([feuillage(c, 7, .85, .17, seed=i) for i, c in enumerate(('#17915a', '#23b06c', '#0f7a4d', '#3fc27e'))], [f_fleur('#ff5a4a', '#ffd34d'), f_fleur('#ffb03a', '#fff0b0'), f_fleur('#ffffff', '#ffc531'), f_fleur('#ff6fae', '#ffe27a')], '#ffd98a', None, 0),
 'automne': lambda: ([feuillage(c, 8, .52, .19, seed=i) for i, c in enumerate(('#e2701a', '#c8401c', '#f2a42a', '#a8321a'))], [f_citr(), b_('#c4182a'), f_citr(), b_('#8a4a1e')], '#ffc65c', ('#d8541a',), 0),
 'halloween': lambda: ([rameau(c, 46, i) for i, c in enumerate(('#3d2263', '#6a3aa8', '#2a1848', '#8650cc'))], [f_citr(), b_('#7bd21a'), f_citr(), b_('#a64bff')], '#ff9a2e', ('#ff7a1a',), 0),
 'nouvelan': lambda: ([rameau(c, 46, i) for i, c in enumerate(('#d9a122', '#ffd45e', '#a8760f', '#fff0b8'))], [f_etoile('#ffffff'), b_('#2b3aa8'), f_etoile('#ffd45e'), b_('#ff5c93')], '#fff0c0', ('#f3b92b',), 0),
 'joueur': lambda: (None, [b_(c) for c in ('#ff3d94', '#22c7e8', '#ffd43b', '#4ade80', '#a78bfa', '#ffffff')], '#fff0c0', ('#ffd43b',), 0),
 'appli': lambda: (None, [b_(c) for c in ('#ff2eaa', '#00c8ea', '#ffffff', '#3a3fc4', '#ff8ad8', '#8ff2ff')], '#d8fbff', ('#ff2eaa',), 0),
 'deux': lambda: (None, [b_(c) for c in ('#ffc93b', '#ff2eaa', '#00c8ea', '#ffffff', '#a78bfa', '#ffc93b')], '#fff0c0', ('#ffc93b',), 0),
}
G, ORN, AMP, NOEUD, ATT = CFG[TH](); P = 10.0; LAMP = AMP and bille(AMP, 1, r=.4, e=1.25)
def ballons(pt, n, tours): # guirlande de ballons serrés
    for i in range(n): c, nr = pt((i + .5) / n); s = R.uniform(.24, .46); yield (c + nr * R.uniform(-.26, .26) + Vector((0, R.uniform(-.35, .25), 0)), R.choice(ORN), s)
cap = bille('#e9b949', 1, r=.25, metal=1)
def boule(k, p, ray): pose(ORN[k % len(ORN)], (p[0], p[1] - (0 if ATT else .3), p[2]), sc=ray * (1 if ATT else 1.18), q=Quaternion((0, 0, 1), R.uniform(-.3, .3)) @ Quaternion((0, 1, 0), 0 if ATT else R.uniform(-.35, .35))); ATT and pose(cap, (p[0], p[1], p[2] + ray * .98), sc=ray * .24)
if QUOI.startswith('objet'): LX = LY = 384; orth = 2.3; cible = (0, 0, .02); pose(ORN[int(QUOI[5:])], (0, 0, 0), q=Quaternion((0, 1, 0), .16)) # un ornement seul (petites images de app/public/ui/fetes)
elif QUOI == 'guirlande':
    LX, LY, orth = 780, 150, P
    def pl(f): [f(d) for d in (-P, 0, P)]
    for q, me, s in (ballons(lambda t: (Vector((t * P, 0, .30)), Vector((0, 0, 1))), 74, 1) if not G else ()): pl(lambda o: pose(me, (q[0] + o, q[1], q[2]), sc=s))
    for i in range(520 if G else 0):
        x = R.random() * P; a = R.random() * 6.28; rr = .30 * R.random() ** .5; d = Vector((R.choice((-1, 1)) * (.55 + R.random()), (R.random() - .75) * .9, (R.random() - .62) * 1.0)).normalized(); q = Vector((1, 0, 0)).rotation_difference(d) @ Quaternion((1, 0, 0), a); me = R.choice(G); sc = .52 + .30 * R.random()
        pl(lambda o: pose(me, (x + o, rr * math.cos(a), .36 + rr * math.sin(a) * .8), q, sc))
    for i, (x, k, y) in enumerate(((.75, 0, -.22), (1.95, 1, -.10), (3.05, 2, -.24), (6.95, 1, -.20), (8.05, 0, -.12), (9.25, 3 if len(ORN) > 3 else 2, -.22)) if G else ()): pl(lambda o: boule(k, (x + o, -.55, y), .25))
    for i in range(22 if AMP else 0): x = (i + .5) * P / 22; z = .10 + .34 * math.sin(i * 2.4) * .8; pl(lambda o: pose(LAMP, (x + o, -.62 if G else -.80, z + .12), sc=.075))
    noeud((5.0, -.75 if G else -.95, .34), .58, NOEUD[0]) if NOEUD else pose(ORN[0], (5.0, -.9, .12), sc=.62)
    cible = (P / 2, 0, .02)
else:
    LX = LY = 900; RAY = 5.0; orth = 12.6
    for q, me, s in (ballons(lambda t: (Vector((RAY * math.cos(6.2832 * t), 0, RAY * math.sin(6.2832 * t))), Vector((math.cos(6.2832 * t), 0, math.sin(6.2832 * t)))), 190, 1) if not G else ()): pose(me, q, sc=s * 1.12)
    for i in range(1500 if G else 0):
        t = R.random() * 6.283; rr = .42 * R.random() ** .5; a = R.random() * 6.28; rd = RAY + rr * math.cos(a); tg = R.choice((-1, 1)); d = Vector((-math.sin(t) * tg, (R.random() - .75) * .8, math.cos(t) * tg)) + Vector((math.cos(t), 0, math.sin(t))) * (R.random() - .42) * 1.1; d.normalize()
        pose(R.choice(G), (rd * math.cos(t), rr * math.sin(a), rd * math.sin(t)), Vector((1, 0, 0)).rotation_difference(d) @ Quaternion((1, 0, 0), a), .55 + .32 * R.random())
    for i in range(16 if G else 0):
        t = math.pi / 2 + (i + .5) * 2 * math.pi / 16
        if abs((t - 1.5 * math.pi + math.pi) % (2 * math.pi) - math.pi) < .32: continue
        rd = RAY + (.22 if i % 2 else -.05); boule(i, (rd * math.cos(t), -.62, rd * math.sin(t)), .36 if i % 2 else .30)
    for i in range(44 if AMP else 0): t = i * 2 * math.pi / 44; rd = RAY + .34 * math.sin(i * 2.1); pose(LAMP, (rd * math.cos(t), -.70 if G else -.95, rd * math.sin(t)), sc=.085)
    noeud((0, -1.05, -RAY + .15), 1.12, NOEUD[0]) if NOEUD else pose(ORN[0], (0, -1.1, -RAY + .1), sc=1.0)
    cible = (0, 0, -.15)
def soleil(c, e, rot, ang=.3): l = bpy.data.lights.new('s', 'SUN'); l.color = lin(c)[:3]; l.energy = e; l.angle = ang; o = bpy.data.objects.new('s', l); COL.objects.link(o); o.rotation_euler = [math.radians(a) for a in rot]
soleil('#fff1da', 3.4, (52, 0, -28)); soleil('#9cc2ff', 1.5, (-20, 0, 150)); w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = lin('#a8c4ee'); bg.inputs[1].default_value = .55
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = orth; c.sensor_fit = 'HORIZONTAL'; o = bpy.data.objects.new('c', c); COL.objects.link(o); S.camera = o; o.location = (cible[0], -20, cible[2]); o.rotation_euler = (math.pi / 2, 0, 0)
r = S.render; r.engine = 'CYCLES'; S.cycles.samples = SP; S.cycles.use_denoising = True; S.cycles.max_bounces = 3; r.resolution_x, r.resolution_y = LX, LY; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; r.filepath = f'{OUT}/{TH}_{QUOI}.png'; bpy.ops.render.render(write_still=True); print('fini', QUOI)
