# Grands décors des thèmes (Noël, Halloween, saisons…) : le premier plan 3D de chaque scène, sur fond transparent. Le ciel, les lointains et les bords de cartes : decors2d.py.
# python3 decors.py <theme> <dossier> [largeur] [échantillons]
import bpy, bmesh, sys, math, random
from mathutils import Vector, noise
TH, OUT = sys.argv[1], sys.argv[2]; LG = int(sys.argv[3]) if len(sys.argv) > 3 else 780; SP = int(sys.argv[4]) if len(sys.argv) > 4 else 48
R = random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; COL = S.collection
def lin(h): h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v) + (1,)
_m = {}
def mat(c, r=.6, e=0, metal=0, sss=0, coat=0):
    k = (c, r, e, metal, sss, coat)
    if k not in _m:
        m = bpy.data.materials.new(c); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = metal
        if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.25, .3, .4)
        if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
        if e: b.inputs['Emission Color'].default_value = lin(c); b.inputs['Emission Strength'].default_value = e
        _m[k] = m
    return _m[k]
def obj(name, bm, mats, smooth=True, loc=(0, 0, 0), rot=0, sc=1):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    if smooth: me.shade_smooth()
    o = bpy.data.objects.new(name, me); COL.objects.link(o); o.location = loc; o.rotation_euler[2] = rot; o.scale = (sc,) * 3 if not isinstance(sc, tuple) else sc; return o
def copie(o, loc, rot=0, sc=1): c = o.copy(); c.hide_render = False; COL.objects.link(c); c.location = loc; c.rotation_euler = (0, 0, rot); c.scale = (sc,) * 3; return c
def cache(o): o.hide_render = True; return o
def boule(c, ray, loc, **k): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=ray); return obj('b', bm, [mat(c, **k)], loc=loc)
def tour(prof, c, n=20, loc=(0, 0, 0), **k): # objet de révolution : [(rayon, z)]
    bm = bmesh.new(); an = [[bm.verts.new((r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z)) for i in range(n)] for r, z in prof]
    for a, b in zip(an, an[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(an[0][::-1]); bm.faces.new(an[-1]); return obj('t', bm, [mat(c, **k)], loc=loc)
def boite(dx, dy, dz, c, loc, rot=(0, 0, 0), arr=.05, **k):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(dx, dy, dz), verts=bm.verts)
    if arr: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(arr, .45 * min(dx, dy, dz)), segments=3, affect='EDGES')
    o = obj('c', bm, [mat(c, **k)], loc=loc); o.rotation_euler = rot; return o
def lampe(loc, c, w, r=.25): l = bpy.data.lights.new('p', 'POINT'); l.color = lin(c)[:3]; l.energy = w; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); COL.objects.link(o); o.location = loc
def relief(x, y, g): return sum(a * noise.noise(Vector((x * f + 3.1, y * f + 7.7, g))) for a, f in ((.55, .22), (.18, .7)))
def sol(c, y0=-9, y1=9, larg=16, bosse=1, creux=None, **k):
    bm = bmesh.new(); nx, ny = 130, 130; V = []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = (i / nx - .5) * larg, y0 + (y1 - y0) * j / ny; z = relief(x, y, 1) * bosse + max(0, abs(x) - 2.6) ** 1.6 * .10 + max(0, y - 3) * .05
            V.append(bm.verts.new((x, y, z)))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; bm.faces.new((V[a], V[a + 1], V[a + nx + 2], V[a + nx + 1]))
    return obj('sol', bm, [mat(c, **k)])
def haut(x, y, bosse=1): return relief(x, y, 1) * bosse + max(0, abs(x) - 2.6) ** 1.6 * .10 + max(0, y - 3) * .05
def sapin(h, vert='#1d5a3c', neige='#f2f8ff', etages=6, g=1):
    bm = bmesh.new(); n = 40; rr = random.Random(g)
    def cone(z0, z1, r0, r1, mi, ond, ph, bas):
        A = []
        for f in (0, .35, .7, 1):
            r = r0 + (r1 - r0) * f ** .85; z = z0 + (z1 - z0) * f; A.append([bm.verts.new((r * (1 + ond * math.cos(9 * t + ph) * (1 - f)) * math.cos(t), r * (1 + ond * math.cos(9 * t + ph) * (1 - f)) * math.sin(t), z - bas * (1 - f) * (.5 + .5 * math.cos(9 * t + ph)))) for t in (2 * math.pi * i / n for i in range(n))])
        c = bm.verts.new((0, 0, z0 + .1 * (z1 - z0))); d = bm.verts.new((0, 0, z1))
        for a, b in zip(A, A[1:]):
            for i in range(n): q = bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i])); q.material_index = mi
        for i in range(n): q = bm.faces.new((A[0][(i + 1) % n], A[0][i], c)); q.material_index = mi; q = bm.faces.new((A[-1][i], A[-1][(i + 1) % n], d)); q.material_index = mi
    for i in range(etages):
        f = i / etages; r = .36 * h * (1 - f) ** .9 + .03 * h; z = .12 * h + .88 * h * f; dz = h * .88 / etages * 1.75; ph = rr.random() * 6
        cone(z, min(h, z + dz), r, r * .12, 0, .10, ph, .05 * h * (1 - f))
        if neige: cone(z + dz * .26, min(h * 1.012, z + dz * 1.03), r * .80, r * .10, 1, .16, ph + .5, .07 * h * (1 - f))
    tr = [bm.verts.new((.045 * h * math.cos(t), .045 * h * math.sin(t), z)) for z in (0, .2 * h) for t in (2 * math.pi * i / 10 for i in range(10))]
    for i in range(10): q = bm.faces.new((tr[i], tr[(i + 1) % 10], tr[10 + (i + 1) % 10], tr[10 + i])); q.material_index = 2
    return cache(obj('sapin', bm, [mat(vert, r=.75), mat(neige or vert, r=.55, sss=.15), mat('#5b3a22', r=.8)]))
def guirl(a, b, creux, n, cs, r=.055, e=9, fil='#1c2333'):
    a, b = Vector(a), Vector(b)
    for i in range(n + 1): t = i / n; p = a.lerp(b, t); p.z -= creux * 4 * t * (1 - t); boule(cs[i % len(cs)], r, p, e=e)
    cu = bpy.data.curves.new('f', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .012; s = cu.splines.new('POLY'); s.points.add(24)
    for i in range(25): t = i / 24; p = a.lerp(b, t); p.z -= creux * 4 * t * (1 - t) - r; s.points[i].co = (*p, 1)
    o = bpy.data.objects.new('f', cu); o.data.materials.append(mat(fil)); COL.objects.link(o)
def chalet(x, y, rot, sc=1, bois='#7a4526', toit='#ffffff', vitre='#ffb347', seed=1):
    z = haut(x, y) - .06; P = []; e = lambda *a, **k: P.append(boite(*a, **k)); rs = random.Random(seed)
    e(1.7, 1.35, 1.0, bois, (0, 0, .5), r=.8)
    for i in range(4): e(1.76, 1.41, .05, '#5f3319', (0, 0, .17 + .24 * i), r=.85, arr=.02)
    for s in (-1, 1):
        bm = bmesh.new(); V = [bm.verts.new(v) for v in ((s * .85, -.66, 1), (s * .85, .66, 1), (0, -.66, 1.72), (0, .66, 1.72), (0, -.66, 1), (0, .66, 1))]
        for q in ((0, 2, 4), (1, 5, 3)): bm.faces.new([V[i] for i in q])
        P.append(obj('pignon', bm, [mat(bois, r=.8)], smooth=False))
        a = math.atan2(.78, .92); e(1.36, 1.72, .10, '#4a2714', (s * .56, 0, 1.31), rot=(0, s * a, 0), r=.8); e(1.40, 1.78, .24, toit, (s * .57, 0, 1.46), rot=(0, s * a, 0), arr=.11, r=.5, sss=.15 if toit == '#ffffff' else 0)
    for wx in (-.48, .48): e(.42, .06, .42, vitre, (wx, -.69, .56), e=7, arr=.02); e(.5, .05, .06, '#ffffff', (wx, -.71, .33), arr=.02); e(.05, .09, .42, '#4a2714', (wx, -.70, .56), arr=.01); e(.42, .09, .05, '#4a2714', (wx, -.70, .56), arr=.01)
    e(.34, .06, .34, vitre, (0, -.69, 1.18), e=7, arr=.02); e(.30, .05, .62, '#8f1d2c', (0, -.69, .33), arr=.02)
    e(.26, .26, .7, '#7b4a3a', (.42, .28, 1.75), r=.9); e(.34, .34, .14, toit, (.42, .28, 2.12), arr=.06, r=.5)
    T = bpy.data.objects.new('ch', None); COL.objects.link(T)
    for o in P: o.parent = T
    T.location = (x, y, z); T.rotation_euler[2] = rot; T.scale = (sc,) * 3
    c, s = math.cos(rot), math.sin(rot); lampe((x + 1.25 * sc * s, y - 1.25 * sc * c, z + .5 * sc), vitre, 22 * sc * sc)
def cadeau(x, y, s, c, r, z=None, rot=0): z = haut(x, y) if z is None else z; boite(s, s, s * .85, c, (x, y, z + s * .4), rot=(0, 0, rot), r=.4, coat=.4); boite(s * 1.03, s * .2, s * .88, r, (x, y, z + s * .4), rot=(0, 0, rot), arr=.01, r=.3); boite(s * .2, s * 1.03, s * .88, r, (x, y, z + s * .4), rot=(0, 0, rot), arr=.01, r=.3); [boule(r, s * .15, (x + d * s * .14, y, z + s * .92), r=.3) for d in (-1, 1)]
def grand_sapin(x, y, h):
    z = haut(x, y) - .05; o = sapin(h, '#17603a', '#eef6ff', 7, 3); copie(o, (x, y, z)); n = 0
    for i in range(190): # boules et lumières posées sur les branches
        f = R.random() ** 1.7; t = R.random() * 2 * math.pi; et = int(f * 7) / 7; r = (.36 * h * (1 - et) ** .9 + .03 * h) * (.99 - .42 * R.random()); zz = .12 * h + .88 * h * et + h * .02 + (h * .22) * (1 - r / (.36 * h * (1 - et) ** .9 + .03 * h))
        p = (x + r * math.cos(t), y + r * math.sin(t), z + zz)
        if p[1] > y + .3 * h * .36: continue
        n += 1; boule(*((['#ffd27a', '#ffe9b8', '#ffb84d'][n % 3], .04, p) if n % 5 < 3 else (['#d61f36', '#f0b429', '#3b82f6'][n % 3], .105, p)), **(dict(e=7) if n % 5 < 3 else dict(r=.12, coat=1)))
    bm = bmesh.new(); V = []
    for i in range(10): a = math.pi / 2 + i * math.pi / 5; q = (.34 if i % 2 == 0 else .15) * h / 4; V.append((q * math.cos(a), q * math.sin(a)))
    for d in (-.05, .05): [bm.verts.new((a, d, b)) for a, b in V]
    bm.verts.ensure_lookup_table(); c1, c2 = bm.verts.new((0, -.13, 0)), bm.verts.new((0, .13, 0)); bm.verts.ensure_lookup_table()
    for i in range(10): bm.faces.new((bm.verts[i], bm.verts[(i + 1) % 10], c1)); bm.faces.new((bm.verts[10 + (i + 1) % 10], bm.verts[10 + i], c2)); bm.faces.new((bm.verts[(i + 1) % 10], bm.verts[i], bm.verts[10 + i], bm.verts[10 + (i + 1) % 10]))
    obj('etoile', bm, [mat('#ffd34d', e=6)], smooth=False, loc=(x, y, z + h * 1.05)); lampe((x - .5, y - 1.4, z + h * .45), '#ffb866', 55, .5); lampe((x, y - .2, z + h * 1.1), '#ffd34d', 12)
def bonhomme(x, y, s, rot=0):
    z = haut(x, y) - .05; [boule('#f4f9ff', r * s, (x, y, z + h * s), r=.55, sss=.15) for r, h in ((.5, .42), (.36, 1.05), (.26, 1.52))]
    d = (math.sin(rot), -math.cos(rot)); nez = tour([(.055 * s, 0), (.008 * s, .34 * s)], '#f97316', 10, loc=(x + d[0] * .22 * s, y + d[1] * .22 * s, z + 1.5 * s)); nez.rotation_euler = (math.pi / 2, 0, rot)
    for a in (-.35, .35): boule('#111827', .034 * s, (x + math.sin(rot + a) * .235 * s, y - math.cos(rot + a) * .235 * s, z + 1.6 * s), r=.2)
    for h in (.95, 1.12, 1.27): boule('#111827', .036 * s, (x + d[0] * .345 * s, y + d[1] * .345 * s, z + h * s), r=.2)
    tour([(.30 * s, 0), (.31 * s, .09 * s), (.27 * s, .1 * s)], '#c81e2e', 20, loc=(x, y, z + 1.26 * s)); tour([(.33 * s, 0), (.33 * s, .05 * s), (.2 * s, .06 * s), (.2 * s, .36 * s), (.18 * s, .38 * s)], '#1f2937', 20, loc=(x, y, z + 1.72 * s)); tour([(.206 * s, 0), (.206 * s, .08 * s)], '#c81e2e', 20, loc=(x, y, z + 1.79 * s))
def lampadaire(x, y, h=1.7):
    z = haut(x, y); tour([(.09, 0), (.05, .12), (.035, .2), (.035, h)], '#1f2937', 12, loc=(x, y, z)); boite(.2, .2, .26, '#ffc46b', (x, y, z + h + .13), e=11, arr=.03); tour([(.2, 0), (.03, .16)], '#f4f9ff', 12, loc=(x, y, z + h + .26)); lampe((x, y - .3, z + h), '#ffb25a', 16)
def sucre(x, y, h, rot=0): # canne en sucre d'orge
    z = haut(x, y) - .1; pts = [(0, 0, i / 14 * h) for i in range(15)] + [(-.26 * h * (1 - math.cos(a)) * .75, 0, h + .2 * h * math.sin(a)) for a in (math.pi * i / 12 for i in range(1, 12))]
    for i, (a, b) in enumerate(zip(pts, pts[1:])): o = tour([(.062 * h, 0), (.062 * h, (Vector(b) - Vector(a)).length * 1.06)], '#d61f36' if i % 4 < 2 else '#ffffff', 12, loc=(x + a[0], y, z + a[2]), r=.2, coat=1); o.rotation_euler = (Vector(b) - Vector(a)).to_track_quat('Z', 'Y').to_euler()

# ---------- scènes ----------
SOLEIL, MONDE = ('#a9c6ff', 1.5, (40, 0, 38)), ('#27407e', .75)
def noel():
    sol('#e9f3ff', r=.6, sss=.2); chalet(-2.0, .9, .30, 1.15, seed=1); chalet(.15, 4.3, -.12, 1.05, '#8a5230', seed=2); chalet(3.3, 3.0, -.42, 1.1, '#6d3b20', seed=3); chalet(-3.5, 5.2, .35, 1.1, seed=4); grand_sapin(1.55, -.9, 4.5); bonhomme(-.55, -2.35, .80, .25); lampadaire(-.35, .2); lampadaire(3.25, -.4)
    for x, y, s, c, r, a in ((.75, -2.3, .50, '#c81e2e', '#ffd34d', .3), (1.35, -2.65, .40, '#15803d', '#ffffff', -.2), (2.05, -2.45, .56, '#2563eb', '#ffffff', .15), (2.6, -2.1, .38, '#f0b429', '#c81e2e', .5)): cadeau(x, y, s, c, r, rot=a)
    sucre(-2.55, -2.5, 1.0); sucre(-2.05, -2.7, .8)
    A = [sapin(h, v, '#f2f8ff', e, g) for h, v, e, g in ((3.2, '#1d5a3c', 6, 1), (2.4, '#236b46', 5, 2), (3.8, '#174d36', 7, 5))]
    for x, y, i, s in ((-3.55, -1.6, 2, .95), (-4.4, -.2, 0, 1.1), (3.95, -1.9, 2, .9), (4.6, .3, 0, 1.1), (-3.0, 3.2, 1, .8), (1.9, 4.0, 1, .9), (4.6, 5.0, 2, 1), (-1.3, 6.2, 0, 1), (-5.0, 3.6, 2, 1), (2.4, 6.6, 2, .9), (.9, 7.4, 0, 1), (-3.0, 7.6, 2, 1), (5.4, 7.2, 0, 1.1), (-4.9, 7.2, 1, 1.2), (3.7, 8.0, 1, 1.2), (-.4, 8.2, 2, .8)): copie(A[i], (x, y, haut(x, y) - .08), R.random() * 6, s)
    guirl((-1.3, .1, haut(-1.3, .1) + 2.0), (-.35, .2, haut(-.35, .2) + 1.75), .22, 9, ['#ffd27a', '#ff6b6b', '#7dd3fc', '#86efac'])
globals()[TH]()

# ---------- lumière, caméra, rendu ----------
l = bpy.data.lights.new('s', 'SUN'); l.color = lin(SOLEIL[0])[:3]; l.energy = SOLEIL[1]; l.angle = .12; o = bpy.data.objects.new('s', l); COL.objects.link(o); o.rotation_euler = [math.radians(a) for a in SOLEIL[2]]
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = lin(MONDE[0]); bg.inputs[1].default_value = MONDE[1]
c = bpy.data.cameras.new('c'); c.sensor_fit = 'HORIZONTAL'; c.lens = 58; o = bpy.data.objects.new('c', c); COL.objects.link(o); S.camera = o; o.location = (0, -15.5, 6.0); o.rotation_euler = (Vector((0, 0, 1.75)) - o.location).to_track_quat('-Z', 'Y').to_euler()
r = S.render; r.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SP; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .04; S.cycles.use_denoising = True; S.cycles.max_bounces = 4; S.cycles.sample_clamp_indirect = 4
r.resolution_x = LG; r.resolution_y = int(LG * 1.25); r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; r.filepath = OUT + '/' + TH + '_3d.png'
bpy.ops.render.render(write_still=True); print('fini', TH)
