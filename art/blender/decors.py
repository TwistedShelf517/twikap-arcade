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
# ----- végétation et objets des autres thèmes -----
def masse(bm, c, r, mi, n=2, am=.18, g=0): # boule de feuillage irrégulière
    q = bmesh.new(); bmesh.ops.create_icosphere(q, subdivisions=4, radius=r)
    for v in q.verts: d = v.co.normalized(); v.co += d * r * am * (noise.noise(d * 2.6 + Vector((g, g * 2, 0))) * 1.6 + noise.noise(d * 6 + Vector((g, 0, g))) * .7)
    m = {v: bm.verts.new(v.co * 1 + Vector(c)) for v in q.verts}
    for f in q.faces: k = bm.faces.new([m[v] for v in f.verts]); k.material_index = mi
    q.free()
def branche(bm, a, b, ra, rb, mi=0, n=9):
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); A = [[bm.verts.new(p + r * (math.cos(t) * u + math.sin(t) * w)) for t in (2 * math.pi * i / n for i in range(n))] for p, r in ((a, ra), (b, rb))]
    for i in range(n): q = bm.faces.new((A[0][i], A[0][(i + 1) % n], A[1][(i + 1) % n], A[1][i])); q.material_index = mi
def arbre(h, feu, tronc='#6b4630', g=1): # arbre rond : pommier en fleurs, chêne d'automne…
    rr = random.Random(g); bm = bmesh.new(); branche(bm, (0, 0, 0), (0, 0, .5 * h), .07 * h, .045 * h)
    for i in range(4): t = i * 1.57 + rr.random(); branche(bm, (0, 0, (.30 + .05 * i) * h), (.20 * h * math.cos(t), .20 * h * math.sin(t), .60 * h), .032 * h, .014 * h)
    for i in range(13): t = rr.random() * 6.28; q = rr.random() ** .6; masse(bm, (.27 * h * q * math.cos(t), .27 * h * q * math.sin(t), (.60 + .30 * rr.random() * (1.1 - .5 * q)) * h), (.15 + .06 * rr.random()) * h, 1 + i % len(feu), g=i + g * 13)
    return cache(obj('arbre', bm, [mat(tronc, r=.85)] + [mat(c, r=.7, sss=.12) for c in feu]))
def mort(h, c='#2a1c33', g=1): # arbre mort
    rr = random.Random(g); bm = bmesh.new()
    def b(a, d, l, r, n):
        e = Vector(a) + Vector(d) * l; branche(bm, a, e, r, r * .62)
        if n: [b(e, (Vector(d) + Vector((rr.uniform(-.9, .9), rr.uniform(-.5, .5), rr.uniform(-.1, .5)))).normalized(), l * rr.uniform(.58, .8), r * .62, n - 1) for _ in range(3 if n > 2 else 2)]
    b((0, 0, 0), (rr.uniform(-.1, .1), 0, 1), .36 * h, .055 * h, 4); return cache(obj('mort', bm, [mat(c, r=.9)]))
def palmier(x, y, h, pen, g=1):
    rr = random.Random(g); z = haut(x, y) - .05; bm = bmesh.new(); P = [Vector((pen * (i / 9) ** 1.7, 0, h * i / 9)) for i in range(10)]; [branche(bm, a, b, .10 * (1 - .05 * i) * h / 4, .085 * (1 - .05 * i) * h / 4) for i, (a, b) in enumerate(zip(P, P[1:]))]; T = P[-1]
    for k in range(11):
        t = 2 * math.pi * k / 11 + rr.random() * .3; L = h * (.40 + .08 * rr.random()); up = .30 + .25 * rr.random(); d = Vector((math.cos(t), math.sin(t), 0)); n = Vector((-d.y, d.x, 0)); R0 = [T + d * L * f + Vector((0, 0, L * (up * f * 1.6 - 1.25 * f * f))) for f in (i / 14 for i in range(15))]
        for i in range(14):
            w = L * .25 * math.sin(math.pi * min(1, (i + 1.2) / 14)) ** .7
            for sg in (-1, 1): a, b = R0[i], R0[i + 1]; q = bm.faces.new([bm.verts.new(v) for v in (a, a.lerp(b, .72), a.lerp(b, .9) + n * sg * w + Vector((0, 0, -.35 * w)) + d * w * .4)]); q.material_index = 1 + k % 2
    obj('palmier', bm, [mat('#8a5a35', r=.85), mat('#1f9d57', r=.55), mat('#157a45', r=.55)], loc=(x, y, z)); [boule('#6b3f1f', .085 * h / 4 * 1.6, (x + T.x + .12 * math.cos(q), y + .12 * math.sin(q) - .06, z + T.z - .12), r=.5) for q in (0, 2, 4)]
def fleur(c, coeur='#ffd34d', t=1): # marguerite ou tulipe simple, sur sa tige
    bm = bmesh.new(); branche(bm, (0, 0, 0), (0, 0, .42 * t), .012 * t, .010 * t, 0, 6)
    for i in range(6): a = i * math.pi / 3; masse(bm, (.075 * t * math.cos(a), .075 * t * math.sin(a), .44 * t), .058 * t, 1, am=.02)
    masse(bm, (0, 0, .465 * t), .045 * t, 2, am=0); return cache(obj('fleur', bm, [mat('#2f8f4a'), mat(c, r=.5, sss=.1), mat(coeur, r=.5)]))
def pre(fl, n, y0=-6, y1=3.4, lx=9, s=(.6, 1.2)): # fleurs semées sur le sol
    for _ in range(n): x, y = (R.random() - .5) * lx, y0 + (y1 - y0) * R.random() ** .8; o = copie(R.choice(fl), (x, y, haut(x, y) - .03), R.random() * 6, s[0] + (s[1] - s[0]) * R.random()); o.rotation_euler = (R.uniform(-.2, .35), R.uniform(-.2, .2), R.random() * 6)
def coeur(c, s, loc, rot=0, **k):
    bm = bmesh.new(); n = 40; F = []
    for q, ep in ((.0, 0), (.80, .75), (1, .3), (1, -.3), (.80, -.75), (0, 0)): F.append([bm.verts.new((q * .062 * s * 16 * math.sin(t) ** 3, ep * .34 * s if 0 < q else (.42 * s if len(F) == 0 else -.42 * s), q * .062 * s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) + .0 * s)) for t in (2 * math.pi * i / n for i in range(n))])
    for a, b in zip(F, F[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0008); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = obj('coeur', bm, [mat(c, **(k or dict(r=.22, coat=.8)))], loc=loc); o.rotation_euler = (0, 0, rot); m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = 1; return o
def ballon(c, s, loc, fil=1.4, **k): boule(c, s, loc, **(k or dict(r=.14, coat=1))).scale = (.92, .92, 1.12); tour([(.10 * s, -.06 * s), (.02 * s, .05 * s)], c, 10, loc=(loc[0], loc[1], loc[2] - 1.14 * s)); fil and tour([(.010, 0), (.010, fil)], '#ffffff', 5, loc=(loc[0], loc[1], loc[2] - 1.16 * s - fil))
def oeuf(c, d, s, x, y, rot=0): # œuf de Pâques : bandes et pois
    z = haut(x, y) + .42 * s; pr = [(.40 * s * math.sin(t) * (1 - .16 * math.cos(t)), .55 * s * math.cos(t)) for t in (math.pi * (1 - i / 22) for i in range(23))]; pr[0] = (.001, pr[0][1]); pr[-1] = (.001, pr[-1][1])
    for i in range(22): o = tour([pr[i], pr[i + 1]], d if i in (7, 8, 12, 13) else c, 28, loc=(x, y, z), r=.25, coat=.7); o.rotation_euler = (.12, rot, 0)
    for k in range(9): t = -1.57 + (k - 4) * .5; boule('#ffffff', .045 * s, (x + .40 * s * math.cos(t), y + .40 * s * math.sin(t), z + (.0 if k % 2 else .03) * s), r=.3)
def lapin(x, y, s, c='#fff4ea'):
    z = haut(x, y) - .04; m = dict(r=.7, sss=.15); boule(c, .46 * s, (x, y, z + .42 * s), **m).scale = (1, .9, 1.05); boule(c, .34 * s, (x, y - .10 * s, z + 1.02 * s), **m); boule('#ffffff', .27 * s, (x, y - .24 * s, z + .40 * s), **m)
    for d in (-1, 1): o = boule(c, .11 * s, (x + d * .14 * s, y - .02 * s, z + 1.58 * s), **m); o.scale = (1, .6, 3.2); o.rotation_euler = (0, d * .16, 0); o = boule('#ffb3c7', .065 * s, (x + d * .14 * s, y - .08 * s, z + 1.57 * s), r=.6); o.scale = (1, .5, 3.5); o.rotation_euler = (0, d * .16, 0); boule('#1f1a24', .042 * s, (x + d * .13 * s, y - .41 * s, z + 1.08 * s), r=.1); boule(c, .15 * s, (x + d * .27 * s, y - .30 * s, z + .10 * s), **m)
    boule('#ff8fa8', .038 * s, (x, y - .445 * s, z + 1.0 * s), r=.3)
def citrouille(x, y, s, face=True, rot=0, z=None):
    z = (haut(x, y) - .06 * s) if z is None else z; bm = bmesh.new(); n, m = 60, 16; V = [[bm.verts.new((s * .62 * math.sin(p) * (1 - .10 * abs(math.sin(5 * t)) ** .5 * 1.3) * math.cos(t), s * .62 * math.sin(p) * (1 - .10 * abs(math.sin(5 * t)) ** .5 * 1.3) * math.sin(t), s * .46 * math.cos(p) * (1 - .12 * math.exp(-(p / .35) ** 2)))) for t in (2 * math.pi * i / n for i in range(n))] for p in (math.pi * (j + .02) / (m + .04) for j in range(m + 1))]
    for a, b in zip(V, V[1:]):
        for i in range(n): bm.faces.new((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
    obj('citr', bm, [mat('#f0741a', r=.42, coat=.35)], loc=(x, y, z + .44 * s)); tour([(.085 * s, 0), (.05 * s, .14 * s), (.06 * s, .24 * s)], '#4d6b26', 9, loc=(x, y, z + .84 * s))
    if face:
        for px, pz, poly in ((-.21, .10, ((-.12, -.08), (.12, -.08), (.03, .13))), (.21, .10, ((-.12, -.08), (.12, -.08), (-.03, .13))), (0, -.16, ((-.32, .08), (-.17, .01), (-.09, .07), (0, .0), (.09, .07), (.17, .01), (.32, .08), (.16, -.12), (0, -.16), (-.16, -.12)))):
            bm = bmesh.new(); vs = []
            for u, w in poly: X, Zz = (px + u) * s, (pz + w) * s; yy = -math.sqrt(max(.02, 1 - (X / (.62 * s)) ** 2 - min(.9, (Zz / (.46 * s)) ** 2))) * .62 * s; vs.append(bm.verts.new((X, yy * 1.0 - .005, Zz)))
            bm.faces.new(vs); bmesh.ops.triangulate(bm, faces=bm.faces); o = obj('trou', bm, [mat('#ffd23f', e=5)], smooth=False, loc=(x, y, z + .44 * s)); o.rotation_euler[2] = rot
        lampe((x + math.sin(rot) * .9 * s, y - .95 * s, z + .4 * s), '#ff9a2e', 10 * s * s)
def tombe(x, y, s, rot): z = haut(x, y); bm = bmesh.new(); boite(.62 * s, .16 * s, .7 * s, '#6f7488', (x, y, z + .3 * s), rot=(rot * .4, rot, 0), r=.9); o = tour([(.31 * s, -.08 * s), (.31 * s, .08 * s)], '#6f7488', 28, loc=(x + rot * .66 * s, y, z + .64 * s), r=.9); o.rotation_euler = (math.pi / 2, 0, 0); bm.free()
def manoir(x, y, sc, mur='#3a2350', toit='#1d1030', vitre='#ffa62b'):
    z = haut(x, y) - .1; e = lambda dx, dy, dz, c, l, rot=(0, 0, 0), **k: boite(dx * sc, dy * sc, dz * sc, c, (x + l[0] * sc, y + l[1] * sc, z + l[2] * sc), rot=rot, **k)
    e(2.2, 1.5, 1.7, mur, (0, 0, .85), r=.85); e(1.0, 1.0, 3.2, mur, (-1.25, -.1, 1.6), r=.85); e(.9, .9, 2.5, mur, (1.25, -.1, 1.25), r=.85); e(.8, .8, .9, mur, (.25, .1, 2.15), r=.85)
    for cx, cz, r, h, k in ((-1.25, 3.2, .88, 1.7, 4), (1.25, 2.5, .80, 1.35, 4), (.25, 2.6, .72, 1.1, 4), (0, 1.7, 1.45, .75, 4)): o = tour([(r * sc, 0), (r * .80 * sc, .10 * h * sc), (.02, h * sc)], toit, k, loc=(x + cx * sc, y - .05 * sc, z + cz * sc), r=.7); o.rotation_euler[2] = math.pi / 4; o.data.shade_flat()
    for wx, wz, w, h, yy in ((-1.25, 2.5, .34, .5, -.62), (-1.25, 1.4, .34, .5, -.62), (1.25, 1.8, .3, .46, -.57), (1.25, .8, .3, .46, -.57), (-.35, 1.15, .34, .48, -.77), (.45, 1.15, .34, .48, -.77), (.25, 2.2, .26, .36, -.32)): e(w, .05, h, vitre, (wx, yy, wz), e=6, arr=.02); e(.04, .08, h, toit, (wx, yy, wz), arr=.01); e(w, .08, .04, toit, (wx, yy, wz), arr=.01)
    e(.5, .06, .85, '#6b2a12', (.05, -.77, .42), arr=.03); lampe((x, y - 1.9 * sc, z + .9 * sc), vitre, 60 * sc)
def immeuble(x, y, w, h, c, rr): # tour de ville, fenêtres allumées
    boite(w, w, h, c, (x, y, h / 2 - .2), arr=.03, r=.5); nx, nz = max(2, int(w / .24)), int(h / .30)
    for i in range(nx):
        for k in range(nz):
            if rr.random() < .56: boite(w / nx * .52, .03, .15, rr.choice(['#ffd98a', '#ffe9b8', '#8fd3ff', '#ffc46b']), (x + (i + .5 - nx / 2) * w / nx, y - w / 2 - .01, .25 + k * .30), arr=0, e=3.2)
def gateau(x, y, s, C=('#ff8fc4', '#fff3f8', '#7dd3fc'), n=5):
    z = haut(x, y) - .02; tour([(1.35 * s, 0), (1.35 * s, .06 * s)], '#ffffff', 48, loc=(x, y, z), r=.2, coat=1); h = .06 * s
    for i, (r, dh) in enumerate(((1.12, .62), (.80, .54), (.50, .46))):
        c = C[i % 3]; tour([(r * s, 0), (r * s, dh * s), ((r - .05) * s, (dh + .05) * s)], c, 56, loc=(x, y, z + h), r=.5, sss=.2); m = int(26 * r)
        for k in range(m): t = 2 * math.pi * k / m; l = (.10 + .13 * R.random()) * s; o = boule('#ffffff', .066 * s, (x + r * s * math.cos(t), y + r * s * math.sin(t), z + h + dh * s - l * .5), r=.4, sss=.2); o.scale = (1, 1, 1 + l / (.10 * s)); boule('#ffffff', .085 * s, (x + (r - .02) * s * math.cos(t), y + (r - .02) * s * math.sin(t), z + h + (dh + .03) * s), r=.4, sss=.2)
        for k in range(int(20 * r)): t = R.random() * 6.28; boule(R.choice(['#ffd43b', '#22d3ee', '#ff3d94', '#4ade80', '#a78bfa']), .036 * s, (x + (r + .01) * s * math.cos(t), y + (r + .01) * s * math.sin(t), z + h + (.08 + .3 * R.random()) * dh * s), r=.3)
        h += (dh + .05) * s
    for k in range(n): t = 2 * math.pi * k / n + .3; q = .27 * s; p = (x + q * math.cos(t), y + q * math.sin(t), z + h); tour([(.035 * s, 0), (.035 * s, .36 * s)], ['#ff3d94', '#ffd43b', '#22d3ee', '#a78bfa', '#4ade80'][k % 5], 10, loc=p, r=.3); o = boule('#ffc24a', .055 * s, (p[0], p[1], p[2] + .45 * s), e=9); o.scale = (.8, .8, 1.5)
    lampe((x, y - .5 * s, z + h + .6 * s), '#ffc46b', 40 * s)
def foret(A, L, zb=-.08): # L : (x, y, n° du modèle, taille)
    for x, y, i, s in L: copie(A[i % len(A)], (x, y, haut(x, y) + zb), R.random() * 6, s)
BORD = ((-3.55, -1.5, 2, .95), (-4.5, -.1, 0, 1.1), (3.95, -1.8, 2, .9), (4.7, .4, 0, 1.1)); FOND = ((-3.0, 3.2, 1, .8), (1.9, 4.0, 1, .9), (4.6, 5.0, 2, 1), (-1.3, 6.2, 0, 1), (-5.0, 3.6, 2, 1), (2.4, 6.6, 2, .9), (.9, 7.4, 0, 1), (-3.0, 7.6, 2, 1), (5.4, 7.2, 0, 1.1), (-4.9, 7.2, 1, 1.2), (3.7, 8.0, 1, 1.2), (-.4, 8.2, 2, .8))
def pins(neige='#f2f8ff', V=('#1d5a3c', '#236b46', '#174d36')): return [sapin(h, V[i], neige, e, g) for i, (h, e, g) in enumerate(((3.2, 6, 1), (2.4, 5, 2), (3.8, 7, 5)))]
def jour(c='#ffd9a8', e=3.2, rot=(58, 0, 34), w='#8fa8e8', we=.75): global SOLEIL, MONDE; SOLEIL, MONDE = (c, e, rot), (w, we)
def hiver():
    jour('#ffc9b0', 2.6, (62, 0, 40), '#8d9fe0', .85); sol('#eef3ff', r=.55, sss=.2); chalet(-1.7, 1.6, .28, 1.2, seed=2); chalet(2.6, 3.8, -.35, 1.05, '#8a5230', seed=5); foret(pins(), BORD + FOND); bonhomme(1.35, -2.2, .95, -.25)
    lac = tour([(1.9, 0), (1.9, .02)], '#a9d8ff', 60, loc=(-.55, -2.6, haut(-.55, -2.6) - .02), r=.06, coat=1); lac.scale = (1, .55, 1); lampadaire(.35, .1); lampadaire(-3.0, -.6)
def valentin():
    jour('#ffb0b8', 2.8, (60, 0, 36), '#c98ad8', .8); sol('#e98bb0', r=.7, sss=.15); A = [arbre(h, ('#ff5f94', '#ff86b0', '#f43f7a'), g=i + 3) for i, h in enumerate((3.4, 2.7, 4.0))]; foret(A, BORD + FOND[:9]); chalet(-1.75, 1.9, .28, 1.15, '#f6d6dc', '#d6336c', seed=3)
    for x, y, z, s, c in ((1.55, -.6, 2.9, .72, '#ff2f6d'), (2.45, -.2, 2.2, .52, '#ff7aa8'), (.75, -.3, 2.05, .46, '#ffffff'), (1.6, -1.2, 1.45, .40, '#ff5c93'), (2.9, .6, 3.4, .44, '#ffb3cd'), (-.3, .9, 3.6, .36, '#ff2f6d')): coeur(c, s, (x, y, z), R.uniform(-.3, .3)); tour([(.008, 0), (.008, z - .3)], '#fff0f5', 5, loc=(x, y, .2))
    F = [fleur('#ff3b74'), fleur('#ffffff', '#ff9ebc'), fleur('#ffa9c6')]; pre(F, 230); lampadaire(-.2, .3); lampadaire(3.3, -.5); cadeau(-.55, -2.4, .56, '#ff2f6d', '#ffffff', rot=.3); cadeau(.1, -2.7, .42, '#ffffff', '#ff2f6d', rot=-.2); coeur('#ff2f6d', .5, (-1.5, -2.3, haut(-1.5, -2.3) + .5), .25)
def printemps():
    jour('#ffe3b0', 3.3, (56, 0, 36), '#93c4ea', .8); sol('#6fbf55', r=.8); A = [arbre(h, f, g=i + 3) for i, (h, f) in enumerate(((3.4, ('#ffb3d1', '#ffd0e2', '#ff92bd')), (2.6, ('#8fd05c', '#6fb947', '#a8df74')), (4.0, ('#ffc4dc', '#ffe3ee', '#ff9ec6'))))]; foret(A, BORD + FOND); chalet(-1.75, 1.7, .28, 1.15, '#fff1d6', '#e8674f', seed=3); chalet(2.7, 3.6, -.35, 1.0, '#ffe3c2', '#3f8fd0', seed=6)
    F = [fleur(c, k) for c, k in (('#ff5f94', '#ffd34d'), ('#ffffff', '#ffc531'), ('#ffcf3f', '#f08a1c'), ('#a479f0', '#ffe27a'), ('#ff8f5a', '#fff0b0'))]; pre(F, 420, s=(.7, 1.5)); ruisseau = tour([(1.5, 0), (1.5, .02)], '#6cc7f2', 60, loc=(1.2, -2.5, haut(1.2, -2.5) + .02), r=.05, coat=1); ruisseau.scale = (1, .5, 1)
def paques():
    jour('#ffd6b8', 3.1, (56, 0, 36), '#b9a4ee', .8); sol('#7cc65a', r=.8); A = [arbre(h, f, g=i + 5) for i, (h, f) in enumerate(((3.3, ('#ffb3d1', '#ffd0e2', '#ff92bd')), (2.6, ('#9fdb6a', '#7cc552', '#b9e886')), (3.9, ('#d9c2ff', '#efe3ff', '#c3a2ff'))))]; foret(A, BORD + FOND); chalet(-1.8, 2.2, .28, 1.05, '#fff1d6', '#a06be0', seed=3)
    lapin(-.75, -1.6, 1.12); lapin(2.95, -.3, .72, '#d9b38f')
    for x, y, s, c, d, r in ((1.35, -1.7, 1.55, '#ff7fb0', '#ffe27a', .12), (.55, -2.5, .85, '#6fd3f2', '#ffffff', -.2), (2.2, -2.5, 1.0, '#a78bfa', '#ffd0e4', .18), (-1.95, -2.35, .9, '#ffd34d', '#ff8f5a', -.15), (2.9, -1.7, .7, '#4fd08a', '#fff3b0', .1), (-2.7, -1.6, .75, '#ff9a62', '#ffffff', .2), (.15, -.4, .7, '#ff5f94', '#ffffff', 0)): oeuf(c, d, s, x, y, r)
    pre([fleur(c, k) for c, k in (('#ffffff', '#ffc531'), ('#ffcf3f', '#f08a1c'), ('#ff9ec6', '#fff0b0'))], 300, s=(.7, 1.4))
def ete():
    jour('#ffd0a0', 3.4, (60, 0, 28), '#c9a8e0', .9); sol('#ffdf9e', r=.85); mer = boite(40, 30, .1, '#1fa4b8', (0, 17.2, .28), arr=0, r=.10, coat=1); mer.location[2] = .30
    palmier(-2.9, -.7, 5.0, 1.15, 1); palmier(-3.5, .9, 4.0, -.7, 2); palmier(3.5, .5, 4.6, -1.0, 3)
    n = 12; bm = bmesh.new(); c0 = bm.verts.new((0, 0, .62)); V = [bm.verts.new((1.25 * math.cos(2 * math.pi * i / 48), 1.25 * math.sin(2 * math.pi * i / 48), .06 * math.cos(n * 2 * math.pi * i / 48))) for i in range(48)]; M = [bm.verts.new((.72 * math.cos(2 * math.pi * i / 48), .72 * math.sin(2 * math.pi * i / 48), .42)) for i in range(48)]
    for i in range(48): k = (i // 4) % 2; f = bm.faces.new((V[i], V[(i + 1) % 48], M[(i + 1) % 48], M[i])); f.material_index = k; f = bm.faces.new((M[i], M[(i + 1) % 48], c0)); f.material_index = k
    o = obj('parasol', bm, [mat('#ff5a4a', r=.6), mat('#ffffff', r=.6)], loc=(1.05, -1.1, haut(1.05, -1.1) + 1.75)); o.rotation_euler = (.16, -.22, 0); t = tour([(.035, 0), (.035, 2.3)], '#ffffff', 8, loc=(.93, -1.12, haut(1, -1.1) - .1)); t.rotation_euler = (.05, .10, 0)
    for k, (c, x) in enumerate((('#22c1e0', .35), ('#ffd34d', 1.55))): boite(.62, 1.35, .07, c, (x, -2.0, haut(x, -2.0) + .16), rot=(.12, 0, .12), r=.7); boite(.62, .07, .75, c, (x - .08, -1.38, haut(x, -1.4) + .55), rot=(-.5, 0, .12), r=.7)
    b = (2.35, -2.3); z = haut(*b); [tour([(.40 * math.sin(math.pi * j / 14) + .001, .40 - .40 * math.cos(math.pi * j / 14)), (.40 * math.sin(math.pi * (j + 1) / 14) + .001, .40 - .40 * math.cos(math.pi * (j + 1) / 14))], ['#ff5a4a', '#ffffff', '#ffd34d', '#22c1e0'][(j // 2) % 4], 30, loc=(b[0], b[1], z), r=.25, coat=1) for j in range(14)]
    for x, c, d in ((-1.35, '#ff7a3d', '#ffffff'), (-1.9, '#19b5a5', '#ffe27a')): z = haut(x, -.4); q = boule(c, .36, (x, -.4, z + 1.05), r=.2, coat=1); q.scale = (1, .16, 3.1); q.rotation_euler = (.12, .06, 0); q = boule(d, .12, (x, -.45, z + 1.05), r=.2, coat=1); q.scale = (1, .30, 8.6); q.rotation_euler = (.12, .06, 0)
    v = (1.6, 9.5); boite(1.5, .5, .32, '#ffffff', (v[0], v[1], .5), arr=.14, r=.4); bm = bmesh.new(); [bm.faces.new([bm.verts.new(q) for q in t]) for t in (((.02, 0, .3), (.95, 0, .35), (.02, 0, 2.6)), ((-.06, 0, .35), (-.75, 0, .4), (-.06, 0, 2.2)))]; obj('voile', bm, [mat('#fff4e0', r=.7)], smooth=False, loc=(v[0], v[1], .45))
    for x, y, c in ((-.6, -2.6, '#ff8f6b'), (-2.2, -2.7, '#ffb35a')): bm = bmesh.new(); V = [bm.verts.new(((.26 if i % 2 == 0 else .10) * math.cos(i * math.pi / 5), (.26 if i % 2 == 0 else .10) * math.sin(i * math.pi / 5), .02)) for i in range(10)]; q = bm.verts.new((0, 0, .10)); [bm.faces.new((V[i], V[(i + 1) % 10], q)) for i in range(10)]; obj('mer', bm, [mat(c, r=.8)], loc=(x, y, haut(x, y) + .02))
def automne():
    jour('#ffb566', 3.6, (62, 0, 34), '#b78fc0', .7); sol('#b9763a', r=.9); A = [arbre(h, f, '#4d3222', g=i + 4) for i, (h, f) in enumerate(((3.5, ('#f0801f', '#ffab33', '#d9541e')), (2.7, ('#e23c22', '#ff6a2a', '#b92a1c')), (4.1, ('#ffc02e', '#f59a1c', '#ffd75e'))))]; foret(A, BORD + FOND); chalet(-1.75, 1.7, .28, 1.15, '#7a4526', '#8f3a2a', seed=3); chalet(2.6, 3.8, -.35, 1.0, '#8a5230', '#5c3a4a', seed=6)
    for x, y, s in ((1.25, -1.9, .95), (2.2, -2.3, .70), (.45, -2.6, .62), (-2.5, -2.2, .72)): citrouille(x, y, s, False)
    for x, y, s in ((-.7, -2.2, .9), (-1.15, -2.6, .6), (3.0, -1.6, .8)): z = haut(x, y); tour([(.10 * s, 0), (.08 * s, .30 * s)], '#fff0d8', 14, loc=(x, y, z)); tour([(.34 * s, 0), (.32 * s, .10 * s), (.20 * s, .24 * s), (.02, .31 * s)], '#d8362a', 26, loc=(x, y, z + .27 * s), r=.35, coat=.5); [boule('#ffffff', .042 * s, (x + .25 * s * math.cos(t), y + .25 * s * math.sin(t), z + .45 * s), r=.5) for t in (-2.4, -1.6, -.8)]
    fe = []
    for c in ('#f08a1c', '#e2541e', '#ffc22e', '#c23a1c'): bm = bmesh.new(); V = [bm.verts.new((.13 * (1 if i % 2 == 0 else .55) * math.cos(i * math.pi / 5), .13 * (1 if i % 2 == 0 else .55) * math.sin(i * math.pi / 5), .03 * math.sin(i * 1.3))) for i in range(10)]; q = bm.verts.new((0, 0, .0)); [bm.faces.new((V[i], V[(i + 1) % 10], q)) for i in range(10)]; fe.append(cache(obj('feuille', bm, [mat(c, r=.7)])))
    for _ in range(620): x, y = (R.random() - .5) * 10, -6.5 + 10 * R.random(); o = copie(R.choice(fe), (x, y, haut(x, y) + .03), 0, .7 + .8 * R.random()); o.rotation_euler = (R.uniform(-.5, .5), R.uniform(-.5, .5), R.random() * 6)
    lampadaire(.3, .1)
def halloween():
    jour('#b79bff', 2.6, (52, 0, 146), '#5a33a0', 1.0); sol('#4a3570', r=.95); manoir(.55, 3.4, 1.18); A = [mort(h, g=g) for h, g in ((4.4, 3), (3.4, 8), (5.0, 12))]; foret(A, ((-3.3, -1.2, 2, 1.0), (-4.3, 1.6, 0, 1.1), (3.75, -1.4, 0, 1.0), (4.5, 1.8, 2, 1.0), (-2.4, 4.8, 1, .9), (3.6, 6.0, 1, 1), (-4.4, 6.0, 2, 1)), -.1)
    for x, y, s, f, r in ((1.55, -1.9, 1.25, 1, -.12), (-1.55, -1.7, 1.0, 1, .15), (2.75, -2.3, .72, 0, 0), (.35, -2.7, .66, 1, .1), (-2.5, -2.4, .62, 0, 0), (-.45, -.7, .55, 1, 0), (3.1, -.4, .6, 1, -.2)): citrouille(x, y, s, bool(f), r)
    for x, y, s, r in ((-.3, .6, 1.0, .12), (-2.3, .4, 1.1, -.10), (2.35, .5, .95, .08), (-3.3, 2.2, 1, .1), (1.2, -.2, .8, -.12)): tombe(x, y, s, r)
    for i in range(16): x = -4.4 + i * .59; z = haut(x, -.05); (i in (7, 8)) or tour([(.035, 0), (.035, .85), (.07, .88), (.001, 1.08)], '#120a1e', 6, loc=(x, 1.15, z)); (i in (6, 7, 8)) or [boite(.60, .035, .045, '#120a1e', (x + .29, 1.15, z + q), arr=0) for q in (.25, .70)]
def nouvelan():
    jour('#8fa4ff', 1.3, (48, 0, 40), '#2b2f78', .8); rr = random.Random(4); sol('#3b3f86', r=.75, sss=.1)
    for i in range(26): x = -6.2 + i * .50 + rr.uniform(-.12, .12); y = 4.4 + rr.random() * 5; immeuble(x, y, rr.uniform(.62, 1.0), rr.uniform(1.6, 4.6) * (1.25 if abs(x) < 3 else .9), rr.choice(['#232a63', '#2b2f78', '#1e2454', '#3a2f7a']), rr)
    for x, y, z, s in ((-1.9, -.2, 3.5, .62), (2.35, .3, 3.9, .52), (.35, .8, 4.6, .42)): # boules à facettes
        o = boule('#dfe6ff', s, (x, y, z), metal=1, r=.08); o.data.shade_flat(); tour([(.012, 0), (.012, 5)], '#ffe08a', 5, loc=(x, y, z + s))
    for x, y, z, s, c in ((-3.0, -1.4, 2.3, .46, '#f3c04b'), (-2.45, -1.7, 1.75, .40, '#ffffff'), (-3.5, -1.1, 1.6, .42, '#1f2a6b'), (3.1, -1.4, 2.4, .46, '#f3c04b'), (3.6, -1.0, 1.7, .42, '#ff5c93'), (2.6, -1.8, 1.8, .38, '#ffffff'), (-2.8, -1.9, 1.05, .34, '#ff5c93'), (3.15, -1.9, 1.15, .34, '#1f2a6b')): ballon(c, s, (x, y, z), z - .4, r=.12, coat=1, metal=.35 if c == '#f3c04b' else 0)
    x, y = .85, -1.6; z = haut(x, y); o = tour([(.34, 0), (.36, .05), (.36, 1.15), (.30, 1.42), (.13, 1.72), (.12, 2.05), (.14, 2.06), (.14, 2.16), (.11, 2.17)], '#14532d', 36, loc=(x, y, z), r=.12, coat=1); tour([(.37, 0), (.37, .62)], '#ffe08a', 36, loc=(x, y, z + .35), r=.35, metal=.5); tour([(.155, 0), (.125, .52), (.15, .56), (.11, .62)], '#f3c04b', 28, loc=(x, y, z + 1.62), r=.25, metal=.9)
    for d in (-.55, -1.15): z = haut(x + d, y - .3); tour([(.20, 0), (.20, .02), (.025, .05), (.022, .55), (.12, .62), (.15, .95), (.135, 1.22)], '#dff0ff', 26, loc=(x + d, y - .3, z), r=.05, coat=1); tour([(.02, 0), (.115, .06), (.142, .36), (.14, .42)], '#ffcf5a', 24, loc=(x + d, y - .3, z + .60), r=.1, e=.9)
    cadeau(1.95, -2.2, .52, '#f3c04b', '#ffffff', rot=.3); cadeau(-1.35, -2.4, .46, '#ff5c93', '#ffe08a', rot=-.2); cadeau(2.4, -2.7, .36, '#3b4bd8', '#ffe08a', rot=.1); lampe((0, -4, 3.2), '#ffd98a', 170, 1)
    for _ in range(260): x, y = (R.random() - .5) * 9, -6 + 6 * R.random(); boite(.09, .05, .012, R.choice(['#f3c04b', '#ffffff', '#ff5c93', '#7dd3fc']), (x, y, haut(x, y) + .03), rot=(R.random(), R.random(), R.random() * 6), arr=0, r=.3)
def fete(C, herbe, G2=('#ff8fc4', '#fff3f8', '#7dd3fc'), deux=False):
    sol(herbe, r=.8, sss=.1); gateau(.25 if not deux else -1.05, -.5, 1.25 if not deux else 1.0, G2)
    if deux: gateau(1.55, -.7, .92, ('#2b2f78', '#ff2eaa', '#22d3ee'))
    for sg in (-1, 1): # arche de ballons de chaque côté
        for i in range(34): t = i / 33; b = Vector((sg * (3.5 + .55 * math.sin(t * 3.0)), .3 - .8 * t, .2 + 6.6 * t)); s = R.uniform(.24, .56) * (1.05 - .35 * t); boule(C[(i * 7 + (sg > 0)) % len(C)], s, (b.x + R.uniform(-.42, .42), b.y + R.uniform(-.4, .4), b.z), r=.14, coat=1).scale = (1, 1, 1.1)
    for i, (x, y, z, s) in enumerate(((-1.9, 1.6, 4.1, .50), (-1.2, 2.2, 5.2, .44), (1.75, 1.9, 4.5, .52), (2.5, 2.4, 5.6, .42), (.35, 3.0, 5.0, .40), (-2.6, 2.8, 5.9, .38))): ballon(C[(i * 2 + 1) % len(C)], s, (x, y, z), 3.0)
    for i, (x, y, s) in enumerate(((-1.7, -2.0, .68), (-1.0, -2.55, .50), (1.85, -2.1, .72), (2.6, -2.5, .50), (.9, -2.8, .42), (-2.4, -2.5, .46), (-1.75, -2.0, .44))): cadeau(x, y, s, C[(i * 3) % len(C)], '#ffffff' if i % 2 else '#ffe066', z=haut(x, y) + (.60 if i == 6 else 0), rot=R.uniform(-.4, .4))
    for _ in range(300): x, y = (R.random() - .5) * 9, -6 + 7 * R.random(); boite(.10, .055, .012, R.choice(C), (x, y, haut(x, y) + .04), rot=(R.random(), R.random(), R.random() * 6), arr=0, r=.4)
    guirl((-3.4, 1.4, 5.4), (0, 1.8, 5.0), .9, 13, C, r=.075, e=5); guirl((0, 1.8, 5.0), (3.4, 1.4, 5.4), .9, 13, C, r=.075, e=5); lampe((0, -4.5, 3.4), '#ffe3c0', 230, 1.2)
def joueur(): jour('#ffc4d8', 2.0, (52, 0, 38), '#6a4bc0', .9); fete(['#ff3d94', '#22d3ee', '#ffd43b', '#4ade80', '#a78bfa', '#ffffff'], '#8f5fd6')
def appli(): jour('#7ff0ff', 1.7, (50, 0, 38), '#3a2fae', .85); fete(['#ff2eaa', '#00d5f0', '#ffffff', '#2b2f9e', '#ff7ad0', '#7ff0ff'], '#2c2a7a', ('#2b2f78', '#ff2eaa', '#22d3ee'))
def deux(): jour('#ffd9a8', 2.0, (52, 0, 38), '#5a3ab8', .9); fete(['#ffd43b', '#ff2eaa', '#00d5f0', '#ffffff', '#f3c04b', '#a78bfa'], '#5b3fb0', deux=True)
globals()[TH]()

# ---------- lumière, caméra, rendu ----------
l = bpy.data.lights.new('s', 'SUN'); l.color = lin(SOLEIL[0])[:3]; l.energy = SOLEIL[1]; l.angle = .12; o = bpy.data.objects.new('s', l); COL.objects.link(o); o.rotation_euler = [math.radians(a) for a in SOLEIL[2]]
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = lin(MONDE[0]); bg.inputs[1].default_value = MONDE[1]
c = bpy.data.cameras.new('c'); c.sensor_fit = 'HORIZONTAL'; c.lens = 58; o = bpy.data.objects.new('c', c); COL.objects.link(o); S.camera = o; o.location = (0, -15.5, 6.0); o.rotation_euler = (Vector((0, 0, 1.75)) - o.location).to_track_quat('-Z', 'Y').to_euler()
r = S.render; r.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SP; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .04; S.cycles.use_denoising = True; S.cycles.max_bounces = 4; S.cycles.sample_clamp_indirect = 4
r.resolution_x = LG; r.resolution_y = int(LG * 1.25); r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; r.filepath = OUT + '/' + TH + '_3d.png'
bpy.ops.render.render(write_still=True); print('fini', TH)
