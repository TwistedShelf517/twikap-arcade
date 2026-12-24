# Décors de Noël du site, un vrai lieu 3D derrière chaque partie (images carrées : un téléphone en montre le milieu, un ordinateur toute la largeur), et les cadeaux de la machine à pince.
# python3 decors_site.py <partie | cadeaux> <dossier> [côté] [échantillons]
import os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[1:]; sys.argv = ['x', A[0], A[1]]
exec(open(ICI + '/decors.py', encoding='utf-8').read().split('# ---------- scènes ----------')[0])
PARTIE, OUT = A[0], A[1]; COTE = int(A[2]) if len(A) > 2 else 420; SP = int(A[3]) if len(A) > 3 else 10
CAM = dict(z=3.4, vise=3.4, pied=.12) # hauteur de l'œil, hauteur visée, décalage de l'image vers le bas

# ---------- lumière, ciel, murs ----------
def dedans(): globals()['haut'] = lambda x, y, bosse=1: 0 # sol plat
def soleil(c, e, rot): l = bpy.data.lights.new('s', 'SUN'); l.color = lin(c)[:3]; l.energy = e; l.angle = .15; o = bpy.data.objects.new('s', l); COL.objects.link(o); o.rotation_euler = [math.radians(a) for a in rot]
def monde(c, e): w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = lin(c); b.inputs[1].default_value = e
def panneau(c, e, loc, taille, vers): l = bpy.data.lights.new('a', 'AREA'); l.color = lin(c)[:3]; l.energy = e; l.size = taille; o = bpy.data.objects.new('a', l); COL.objects.link(o); o.location = loc; o.rotation_euler = (Vector(vers) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def toile(st, y=46, h=(-6, 44)): # grand fond lumineux en dégradé
    bm = bmesh.new(); L = bm.loops.layers.color.new('c'); V = [(bm.verts.new((-70, y, h[0] + (h[1] - h[0]) * t)), bm.verts.new((70, y, h[0] + (h[1] - h[0]) * t)), tuple(int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)) + (1,)) for t, c in st]
    for a, b in zip(V, V[1:]):
        f = bm.faces.new((a[0], a[1], b[1], b[0]))
        for q, k in zip(f.loops, (a[2], a[2], b[2], b[2])): q[L] = k
    m = bpy.data.materials.new('ciel'); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); a, e, o = n.new('ShaderNodeVertexColor'), n.new('ShaderNodeEmission'), n.new('ShaderNodeOutputMaterial'); a.layer_name = 'c'; m.node_tree.links.new(a.outputs[0], e.inputs[0]); m.node_tree.links.new(e.outputs[0], o.inputs[0]); obj('ciel', bm, [m], smooth=False)
def etoiles(n, z0=6, z1=40, y=44):
    for i in range(n): boule('#e8f0ff', R.choice((.045, .06, .06, .09, .15)), ((R.random() - .5) * 44, y, z0 + (z1 - z0) * R.random()), e=3)
def lune(x, z, r, y=43): boule('#fff3cf', r, (x, y, z), e=1.6); [boule('#e6d3a0', r * k, (x + a * r, y - r * .93, z + b * r), e=1.1) for a, b, k in ((-.3, .25, .16), (.25, -.2, .2), (.05, .5, .1))]
def aurore(c, x0, x1, z, amp, h, y, ph): # ruban de lumière qui s'éteint vers le haut
    bm = bmesh.new(); L = bm.loops.layers.color.new('c'); P = []; n = 90
    for i in range(n + 1): t = i / n; x = x0 + (x1 - x0) * t; b = z + amp * math.sin(t * 7 + ph) + .4 * amp * math.sin(t * 17 + ph); P.append([bm.verts.new((x, y + 2 * math.sin(t * 9 + ph), b + h * k * (.7 + .3 * math.sin(t * 31 + ph)))) for k in (-.10, 0, .35, 1)])
    for a, b in zip(P, P[1:]):
        for j in range(3):
            f = bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
            for q, k in zip(f.loops, (j, j, j + 1, j + 1)): v = (0, 1, .42, 0)[k]; q[L] = (v, v, v, 1)
    m = bpy.data.materials.new('aur'); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); k, e, t, x, o = n.new('ShaderNodeVertexColor'), n.new('ShaderNodeEmission'), n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeAddShader'), n.new('ShaderNodeOutputMaterial'); k.layer_name = 'c'; e.inputs[0].default_value = lin(c); g = m.node_tree.links; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .9
    g.new(k.outputs[0], mu.inputs[0]); g.new(mu.outputs[0], e.inputs[1]); g.new(e.outputs[0], x.inputs[0]); g.new(t.outputs[0], x.inputs[1]); g.new(x.outputs[0], o.inputs[0]); obj('aur', bm, [m])
def monts(y, h, c, n, g): # chaîne de montagnes à facettes, sommets enneigés
    rr = random.Random(g)
    for i in range(n): x = (i + .5 - n / 2) * 46 / n + rr.uniform(-1, 1); H = h * rr.uniform(.6, 1.1); r = H * rr.uniform(.9, 1.25); o = tour([(r, -2), (r * .55, H * .42), (r * .30, H * .68)], c, 9, loc=(x, y, 0), r=.9); p = tour([(r * .31, H * .67), (r * .14, H * .87), (.02, H)], '#eaf2ff', 9, loc=(x, y, 0), r=.7); o.data.shade_flat(); p.data.shade_flat(); o.rotation_euler[2] = p.rotation_euler[2] = i
def planches(x0, x1, z0, z1, y, cs, pas, debout=False, r=.6): # mur ou sol de planches
    k = 0; t = x0 if debout else z0; fin = x1 if debout else z1
    while t < fin:
        boite(*((pas * .97, .14, z1 - z0) if debout else (x1 - x0, .14, pas * .97)), cs[(k * 7 + k // 3) % len(cs)], (t + pas / 2, y, (z0 + z1) / 2) if debout else ((x0 + x1) / 2, y, t + pas / 2), arr=.025, r=r); t += pas; k += 1
def parquet(cs, x0=-10, x1=10, y0=-9, y1=5, pas=.62, r=.35):
    x = x0; k = 0
    while x < x1: boite(pas * .975, y1 - y0, .12, cs[(k * 5 + k // 4) % len(cs)], (x + pas / 2, (y0 + y1) / 2, -.06), arr=.02, r=r, coat=.25); x += pas; k += 1
def tore(R0, ep, c, loc, rot=(0, 0, 0), **k): bpy.ops.mesh.primitive_torus_add(major_radius=R0, minor_radius=ep, major_segments=36, minor_segments=12, location=loc, rotation=rot); o = bpy.context.object; o.data.materials.append(mat(c, **k)); o.data.shade_smooth(); return o
def tissu(c, xs, zs, f, n=(260, 40), **k): # drap plissé : f(u, v) donne le point
    bm = bmesh.new(); V = [[bm.verts.new(f(i / n[0], j / n[1])) for i in range(n[0] + 1)] for j in range(n[1] + 1)]
    for a, b in zip(V, V[1:]):
        for i in range(n[0]): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    return obj('tissu', bm, [mat(c, **k)])
def paquet(x, y, s, c, r, z=0, rot=0, h=.85): # cadeau avec un vrai nœud
    boite(s, s, s * h, c, (x, y, z + s * h / 2), rot=(0, 0, rot), arr=.03, r=.35, coat=.5); boite(s * 1.02, s * .16, s * h * 1.015, r, (x, y, z + s * h / 2), rot=(0, 0, rot), arr=.01, r=.25, coat=.6); boite(s * .16, s * 1.02, s * h * 1.015, r, (x, y, z + s * h / 2), rot=(0, 0, rot), arr=.01, r=.25, coat=.6)
    for d in (-1, 1): o = tore(s * .13, s * .045, r, (x + d * s * .15 * math.cos(rot), y + d * s * .15 * math.sin(rot), z + s * h + s * .10), (math.pi / 2, d * .5, rot), r=.25, coat=.6); o.scale = (1.15, .8, 1.7)
    boule(r, s * .07, (x, y, z + s * h + s * .06), r=.25, coat=.6)
def boulenoel(x, y, z, s, c, fil=6): boule(c, s, (x, y, z), r=.12, coat=1, metal=.35 if c in ('#ffc94a', '#ffd166') else 0); tour([(s * .22, 0), (s * .22, s * .2), (s * .1, s * .22)], '#ffdf8a', 14, loc=(x, y, z + s * .94), r=.25, metal=.8); tour([(.012, 0), (.012, fil)], '#fff0c2', 5, loc=(x, y, z + s * 1.1))
def tonneau(x, y, z=0, s=1, bois='#a5622b', couche=False):
    P = [tour([(.40 * s, 0), (.47 * s, .22 * s), (.50 * s, .5 * s), (.47 * s, .78 * s), (.40 * s, 1 * s)], bois, 24, r=.6)] + [tour([((.452 + d) * s, a * s), ((.452 + d) * s, (a + .07) * s)], '#5b6478', 24, r=.3, metal=.7) for a, d in ((.12, -.004), (.30, .038), (.63, .038), (.81, -.004))]
    T = bpy.data.objects.new('to', None); COL.objects.link(T)
    for o in P: o.parent = T
    T.location = (x, y, z + (.5 * s if couche else 0)); T.rotation_euler = (math.pi / 2, 0, 0) if couche else (0, 0, 0)
def branchage(p, n, s, g=0): # rameau de sapin le long d'une ligne p(t)
    A0 = sapin(1, '#1d6b41', None, 3, 9)
    for i in range(n): t = (i + .5) / n; q = Vector(p(t)); o = copie(A0, (q.x + R.uniform(-.06, .06), q.y - .05, q.z + R.uniform(-.06, .06)), 0, s * R.uniform(.8, 1.15)); o.rotation_euler = (R.uniform(.7, 1.9), R.uniform(-.6, .6), R.uniform(-1.6, 1.6))
def guirlande(p, n, cs, r=.09, e=2.6): [boule(cs[i % len(cs)], r, Vector(p((i + .5) / n)) + Vector((0, -.26, R.uniform(-.08, .08))), e=e) for i in range(n)]
AMP = ['#ffd27a', '#ff6b6b', '#7dd3fc', '#86efac', '#ffe9b8']

# ---------- les huit lieux ----------
def carnage(): # départ d'une course de nuit dans la neige
    CAM.update(z=3.6, vise=2.9, pied=.0); toile([(0, '#16306e'), (.16, '#2a55a8'), (.30, '#16317a'), (.6, '#0a1743'), (1, '#060d2c')]); etoiles(150); lune(8.5, 19, 1.9); monts(36, 11, '#34559c', 9, 4); soleil('#a9c6ff', 1.7, (46, 0, 34)); monde('#27407e', .8)
    sol('#e4edff', y0=-11, y1=30, larg=46, bosse=.35, r=.6, sss=.15); cx = lambda y: 1.5 * math.sin(max(0, y - 2) * .16); zr = lambda y: max(haut(cx(y), y, .35), haut(cx(y) - 1.4, y, .35), haut(cx(y) + 1.4, y, .35)) + .05
    bm = bmesh.new(); V = [[bm.verts.new((cx(y) + d, y, zr(y))) for d in (-2.1, 2.1)] for y in (-11 + i * .5 for i in range(80))]; [bm.faces.new((a[0], a[1], b[1], b[0])) for a, b in zip(V, V[1:])]; obj('route', bm, [mat('#26315a', r=.28, coat=.4)])
    for i in range(80): y = -10.5 + i * .5; [boite(.26, .47, .16, '#d3203a' if i % 2 else '#f6f9ff', (cx(y) + d, y, zr(y) + .05), arr=.03, r=.4) for d in (-2.1, 2.1)]; i % 4 < 2 and boite(.14, .46, .02, '#ffd166', (cx(y), y, zr(y) + .012), arr=0, e=.5)
    for i, y in enumerate((-3.4, -.2, 3.0, 6.6, 10.6, 15)):
        for d in (-2.95, 2.95): sucre(cx(y) + d, y, 2.0)
    Y = (-3.4, -.2, 3.0, 6.6, 10.6, 15)
    for a, b in zip(Y, Y[1:]): [guirl((cx(a) + d, a, zr(a) + 2.3), (cx(b) + d, b, zr(b) + 2.3), .55, 9, AMP, r=.085, e=2.8) for d in (-2.95, 2.95)]
    y = 1.4; z = zr(y) # arche de départ
    for d in (-2.55, 2.55): [tour([(.24, 0), (.24, .5)], '#d3203a' if k % 2 else '#ffffff', 20, loc=(cx(y) + d, y, z + k * .5), r=.25, coat=.8) for k in range(10)]; boule('#ffd166', .36, (cx(y) + d, y, z + 5.2), r=.12, metal=.6)
    for i in range(16): [boite(.34, .16, .34, '#10183a' if (i + k) % 2 else '#ffffff', (cx(y) + (i - 7.5) * .34, y, z + 4.1 + k * .34), arr=.01, r=.4) for k in range(3)]
    p = lambda t: (cx(y) + (t - .5) * 5.6, y - .1, z + 5.12 - .12 * math.sin(t * 25)); branchage(p, 60, .62); guirlande(p, 22, AMP, .10); lampe((cx(y), y - 1.2, z + 3.6), '#ffd9a0', 120, .6)
    for x, yy, n in ((-3.6, -2.4, 3), (3.7, -2.1, 2), (3.0, -1.3, 1), (-4.5, -1.6, 2), (4.7, -1.5, 3), (-6, -.6, 3), (6.2, -.4, 2)): h = haut(x, yy, .35); [tore(.44, .19, '#141a30', (x, yy, h + .17 + k * .33), r=.55) for k in range(n)]; tour([(.52, 0), (.40, .11), (.02, .15)], '#f4f8ff', 24, loc=(x, yy, h + n * .33), r=.6, sss=.15)
    A = [sapin(h, v, '#f2f8ff', e, g) for h, v, e, g in ((3.4, '#1d5a3c', 6, 1), (2.6, '#236b46', 5, 2), (4.4, '#174d36', 7, 5))]
    for i in range(90): yy = R.uniform(-1.5, 28); x = cx(yy) + R.choice((-1, 1)) * R.uniform(4.6, 15); copie(A[i % 3], (x, yy, haut(x, yy, .35) - .1), R.random() * 6, R.uniform(.8, 1.35))
def twikapmaster(): # vitrine de théâtre : rideaux de velours, pièces d'or et cadeaux
    dedans(); CAM.update(z=3.3, vise=3.6, pied=-.12); monde('#ff9aa0', .35); parquet(['#7a1626', '#8b1b2d', '#6d1221', '#821829']); V = dict(r=.62, sss=.06)
    tissu('#c4162f', 0, 0, lambda u, v: (-11 + 22 * u, 4.6 + .34 * math.sin(u * 128) + .10 * math.sin(u * 301 + v * 2), 17 * v), (900, 8), **V)
    for d in (-1, 1): # rideaux de côté, attachés par une embrasse dorée
        def f(u, v, d=d): z = 17 * v; k = abs(z - 2.6); x0 = 4.35 - 3.5 * min(1, max(0, (z - 2.6) / 8)) ** 1.25 - .8 * min(1, max(0, (2.6 - z) / 2.6)) ** .8; x = x0 + (11 - x0) * u; q = .20 + .10 * min(1, k / 4); return (d * x, 1.6 + q * math.sin(u * 62 + .5 * math.sin(v * 12)) - .35 * (1 - min(1, k / 5)), z)
        tissu('#a50f26', 0, 0, f, (420, 60), **V); tore(.62, .11, '#ffc94a', (d * 5.0, 1.15, 2.6), (.25, d * .35, 0), r=.25, metal=.7).scale = (1.35, .8, 1); boule('#ffc94a', .24, (d * 4.35, .72, 2.45), r=.25, metal=.7); tour([(.10, 0), (.26, -.75), (.24, -.78)], '#ffc94a', 20, loc=(d * 4.35, .72, 2.32), r=.5, metal=.4)
    p = lambda t: ((t - .5) * 22, 1.0, 8.4 - 1.2 * abs(math.sin(t * math.pi * 4)) ** .8); branchage(p, 190, .95); guirlande(p, 76, AMP, .13)
    pc = cache(tour([(.21, 0), (.22, .012), (.22, .058), (.21, .07)], '#ffc94a', 24, r=.2, metal=.85)); et = cache(boite(.13, .13, .085, '#ffe08a', (0, 0, 0), arr=.02, r=.2, metal=.8))
    for X, n, w in ((-3.0, 230, 1.25), (3.1, 230, 1.25), (-7.2, 200, 1.4), (7.3, 200, 1.4)): # tas de pièces
        for i in range(n): a = R.random() * 6.28; q = R.random() ** .7; h = 1.35 * max(0, 1 - q) ** 1.1; o = copie(pc, (X + w * 1.25 * q * math.cos(a), .2 + w * .8 * q * math.sin(a), h * R.uniform(.88, 1) + .02), 0); o.rotation_euler = (R.uniform(-.55, .55) + q * .5 * math.sin(a), R.uniform(-.55, .55) + q * .5 * math.cos(a), R.random() * 6)
    for x, y, s, c, r, a in ((-2.55, -1.15, .95, '#1f8a4d', '#ffd166', .3), (-3.65, -.9, 1.25, '#ffffff', '#d3203a', -.2), (2.75, -1.2, 1.05, '#24468f', '#ffd166', -.25), (3.75, -.8, .8, '#ffd166', '#d3203a', .3), (-1.7, -1.9, .6, '#ffd166', '#1f8a4d', .5), (1.8, -1.95, .62, '#ffffff', '#1f8a4d', .1), (-5.6, -.9, 1.3, '#24468f', '#ffffff', .2), (5.7, -.8, 1.35, '#1f8a4d', '#ffffff', -.3), (8.2, -1, 1.0, '#ffffff', '#d3203a', .1), (-8.3, -1, 1.1, '#ffd166', '#d3203a', .1)): paquet(x, y, s, c, r, 0, a)
    panneau('#ffd9b0', 900, (0, -7, 11), 3, (0, 2, 2)); panneau('#ffb0a0', 260, (-9, -6, 6), 3, (-3, 2, 3)); panneau('#ffb0a0', 260, (9, -6, 6), 3, (3, 2, 3))
def jouet(k, x, y, z): # jouets de l'atelier, posés sur une étagère
    if k == 0: boule('#d3203a', .34, (x, y, z + .34), r=.15, coat=1); tore(.335, .05, '#ffffff', (x, y, z + .34), (.5, .3, 0), r=.2, coat=1)
    elif k == 1: [boite(.36, .36, .36, c, (x + a, y, z + .18 + b), arr=.05, r=.35, coat=.5) for c, a, b in (('#24468f', -.2, 0), ('#1f8a4d', .2, 0), ('#d3203a', 0, .37))]
    elif k == 2: [boule('#8a5228', r, (x + a, y + d, z + b), r=.9, sss=.1) for r, a, b, d in ((.30, 0, .30, 0), (.22, 0, .72, 0), (.08, -.17, .90, 0), (.08, .17, .90, 0), (.11, -.25, .42, -.12), (.11, .25, .42, -.12), (.12, -.17, .10, -.22), (.12, .17, .10, -.22))]; boule('#e0b07a', .10, (x, y - .17, z + .68), r=.9); [boule('#111827', .026, (x + a, y - .20, z + .78), r=.2) for a in (-.08, .08)]; boite(.24, .08, .10, '#d3203a', (x, y - .22, z + .52), arr=.03)
    elif k == 3: tour([(.34, 0), (.34, .46)], '#24468f', 28, loc=(x, y, z), r=.3, coat=.6); [tour([(.36, 0), (.36, .07)], '#ffd166', 28, loc=(x, y, z + b), r=.3, metal=.5) for b in (0, .40)]; tour([(.33, 0), (.33, .02)], '#fff4e0', 28, loc=(x, y, z + .46))
    elif k == 4: o = sapin(.95, '#1f7a4d', '#ffffff', 4, 4); copie(o, (x, y, z)); boule('#ffd166', .07, (x, y, z + .98), e=4)
    elif k == 5: paquet(x, y, .55, '#ffffff', '#d3203a', z, .2)
    elif k == 6: boite(.9, .30, .26, '#d3203a', (x, y, z + .27), arr=.06, r=.3, coat=.6); boite(.34, .28, .28, '#1f8a4d', (x + .22, y, z + .52), arr=.05, r=.3, coat=.6); tour([(.07, 0), (.10, .26)], '#ffd166', 14, loc=(x - .28, y, z + .38), r=.3, metal=.5); [tour([(.12, 0), (.12, .07)], '#1b2140', 18, loc=(x + a, y - .14, z + .12), r=.4).__setattr__('rotation_euler', (math.pi / 2, 0, 0)) for a in (-.30, .02, .32)]
    else: tour([(.16, 0), (.30, .16), (.33, .34), (.22, .50), (.06, .56), (.05, .74)], '#ffd166', 24, loc=(x, y, z), r=.3, coat=.8); tour([(.332, 0), (.332, .08)], '#d3203a', 24, loc=(x, y, z + .28), r=.3, coat=.8)
def tongkitong(): # atelier du Père Noël : étagères de jouets, échelle et tonneaux
    dedans(); CAM.update(z=3.3, vise=3.7, pied=-.08); monde('#ffe2a8', .85); B = ['#f3bd45', '#efb23a', '#f7c552', '#f1b740']; planches(-11, 11, -.1, 13, 4.2, B, .72, r=.55); parquet(['#d8922f', '#cf8729', '#e09c38', '#d48d2c'])
    for z in (2.35, 4.35, 6.35, 8.35): # étagères, vides au milieu pour laisser la place au monstre
        for d in (-1, 1): boite(8.6, .95, .16, '#a9662c', (d * 5.75, 3.6, z), arr=.03, r=.5); [boite(.14, .7, .5, '#8a5122', (d * x, 3.75, z - .3), arr=.03, r=.6) for x in (1.8, 4.6, 7.4)]; [jouet((int(z) * 3 + i * 5 + (d > 0)) % 8, d * (1.95 + i * 1.02), 3.45, z + .08) for i in range(8)]
    for x, y, z in ((-2.35, .7, 0), (-3.45, .9, 0), (-2.9, .8, .87), (2.45, .8, 0), (3.55, .7, 0), (3.0, .75, .87), (5.6, .9, 0), (6.7, .8, 0), (-6.6, .8, 0)): tonneau(x, y, z, 1.05, couche=True)
    tonneau(-5.3, 1.2, 0, 1.25); tonneau(4.65, 2.2, 0, 1.25); tonneau(-1.75, 2.4, 0, 1.1)
    for d in (-.34, .34): o = tour([(.07, 0), (.07, 7.4)], '#c98234', 12, loc=(-4.6 + d, 1.8, 0), r=.6); o.rotation_euler = (-.19, 0, 0)
    for k in range(13): a = .45 + k * .54; boite(.72, .09, .10, '#b87229', (-4.6, 1.8 + a * math.sin(.19), a * math.cos(.19)), arr=.03, r=.6)
    p = lambda t: ((t - .5) * 22, 3.0, 9.6 - .9 * abs(math.sin(t * math.pi * 5))); branchage(p, 150, .8); guirlande(p, 60, ['#ff5a4a', '#ffffff', '#4ade80', '#60a5fa'], .12)
    for x, y, s, c, r in ((1.75, -.6, .7, '#d3203a', '#ffffff'), (-1.2, -.9, .55, '#1f8a4d', '#ffffff'), (4.8, -.7, .95, '#24468f', '#ffffff')): paquet(x, y, s, c, r, 0, .3)
    panneau('#fff0d0', 1500, (-5, -8, 11), 5, (0, 3, 3)); panneau('#ffe0b0', 700, (7, -7, 7), 4, (2, 3, 3))
def tickets(): # toits du marché de Noël, la nuit : tout en bas, le reste est du ciel pour la liste
    CAM.update(z=4.6, vise=4.2, pied=.16); toile([(0, '#16306e'), (.14, '#274f9f'), (.26, '#132a69'), (.5, '#0e2052'), (1, '#0b1a45')]); etoiles(80, 5); lune(-9.5, 21, 1.7); monts(38, 9, '#2c4b8f', 9, 9); soleil('#9dbcff', 1.2, (46, 0, 30)); monde('#22397a', .7); sol('#d6e3ff', y0=-11, y1=30, larg=46, bosse=.5, r=.6, sss=.15)
    for i, (x, y, s, a) in enumerate(((-3.0, 1.6, 1.5, .25), (2.7, 2.0, 1.55, -.2), (-.4, 6, 1.3, .1), (-6.8, 3.0, 1.7, .35), (6.6, 3.2, 1.65, -.35), (4.0, 8, 1.4, -.1), (-4.4, 8.4, 1.4, .2), (-9.6, 6.5, 1.7, .3), (9.6, 7, 1.7, -.4), (1.6, 11, 1.4, 0), (-1.8, 13, 1.4, .1), (7.6, 12, 1.5, -.2), (-7.4, 13, 1.5, .2))): chalet(x, y, a, s, ('#7a4526', '#8a5230', '#6d3b20')[i % 3], seed=i)
    for x, c in ((-1.55, '#d3203a'), (1.35, '#1f8a4d'), (-4.9, '#1f8a4d'), (4.7, '#d3203a'), (-8, '#d3203a'), (7.9, '#1f8a4d')): # étals rayés
        y = -2.2; z = haut(x, y) - .05; boite(1.9, .9, .85, '#7a4526', (x, y, z + .42), r=.8); [boite(.09, .09, 2.3, '#5b3a22', (x + a, y - .45, z + 1.15), r=.8) for a in (-.9, .9)]; [boite(.26, 1.5, .07, c if k % 2 else '#fff6ea', (x + (k - 3.5) * .27, y - .1, z + 2.35), rot=(.38, 0, 0), arr=.02, r=.6) for k in range(8)]
        for k in range(6): cadeau(x - .7 + k * .28, y - .1, .22, ['#ffd166', '#d3203a', '#ffffff', '#24468f'][k % 4], '#ffffff' if k % 4 != 2 else '#d3203a', z=z + .86)
        lampe((x, y - .3, z + 1.8), '#ffbe6b', 26, .2); boule('#ffd98a', .11, (x, y - .5, z + 1.95), e=9)
    for a, b in ((-9, -6), (-6, -3.2), (-3.2, 0), (0, 3.1), (3.1, 6), (6, 9)): guirl((a, -.6, 3.5 + haut(a, 0)), (b, -.6, 3.5 + haut(b, 0)), .55, 13, AMP, r=.08, e=2.6)
    A = [sapin(h, v, '#f2f8ff', e, g) for h, v, e, g in ((3.0, '#1d5a3c', 6, 1), (2.3, '#236b46', 5, 2))]; [copie(A[i % 2], (x, y, haut(x, y) - .1), i, s) for i, (x, y, s) in enumerate(((.4, .5, .8), (-5.2, .6, 1), (5.2, 1, 1), (8.6, .5, 1.2), (-8.8, .8, 1.2), (0, 9, 1.2), (-3, 11, 1.3), (5.6, 13, 1.4)))]
def chaussette(x, y, z, c, s=1):
    boite(.44 * s, .26 * s, .26 * s, '#ffffff', (x, y, z), arr=.09, r=.8, sss=.1); tour([(.17 * s, -.75 * s), (.18 * s, 0)], c, 18, loc=(x, y, z - .08 * s), r=.8); o = boule(c, .20 * s, (x + .10 * s, y, z - .86 * s), r=.8); o.scale = (1.6, .85, .85); o = boule('#ffffff', .14 * s, (x + .33 * s, y, z - .87 * s), r=.8); o.scale = (.9, 1, 1)
def fauteuil(x, y, rot, c='#1f7a4d', s=1.0):
    P = [boite(1.7, 1.5, .55, c, (0, 0, .62), arr=.16, r=.75), boite(1.7, .45, 1.9, c, (0, .72, 1.35), arr=.2, r=.75)] + [boite(.42, 1.5, 1.05, c, (d * .85, 0, .82), arr=.18, r=.75) for d in (-1, 1)] + [boite(1.2, 1.1, .26, '#ffd166', (0, -.08, .98), arr=.11, r=.8)] + [tour([(.07, 0), (.09, .32)], '#5b3a22', 10, loc=(a, b, 0)) for a in (-.75, .75) for b in (-.6, .6)]
    T = bpy.data.objects.new('f', None); COL.objects.link(T); [setattr(o, 'parent', T) for o in P]; T.location = (x, y, 0); T.rotation_euler[2] = rot; T.scale = (s,) * 3
def amis(): # le salon : cheminée, chaussettes, fauteuils, sapin
    dedans(); CAM.update(z=3.0, vise=3.7, pied=-.06); monde('#ff9a8a', .45); planches(-11, 11, 1.5, 13, 4.2, ['#c01b33', '#a9142a'], .55, True, r=.8); planches(-11, 11, -.1, 1.5, 4.1, ['#f3dcc0', '#ecd2b2'], .55, True, r=.5); boite(22, .3, .14, '#fff1dc', (0, 4.0, 1.55), arr=.04); parquet(['#7a4322', '#6d3a1c', '#874c28', '#73401f'])
    o = tour([(3.6, 0), (3.6, .05)], '#d3203a', 60, loc=(0, -1.2, 0), r=.95); o.scale[1] = .55; o = tour([(3.1, 0), (3.1, .06)], '#fff1dc', 60, loc=(0, -1.2, 0), r=.95); o.scale[1] = .55; o = tour([(2.8, 0), (2.8, .07)], '#a9142a', 60, loc=(0, -1.2, 0), r=.95); o.scale[1] = .55
    for z in range(9): [boite(.62, .5, .30, R.choice(['#a34a38', '#96412f', '#b05642']), (x + (.33 if z % 2 else 0), 3.5, .17 + z * .33), arr=.03, r=.85) for x in (-2.45, -1.8, 1.45, 2.1)]
    for z in range(3): [boite(.62, .5, .30, R.choice(['#a34a38', '#96412f', '#b05642']), (-2.45 + k * .65 + (.33 if z % 2 else 0), 3.5, 2.15 + z * .33), arr=.03, r=.85) for k in range(8)]
    boite(2.9, .1, 2.2, '#1a0c0a', (0, 3.72, 1.05), arr=0); boite(5.9, 1.15, .24, '#fff1dc', (0, 3.25, 3.22), arr=.05, r=.4); boite(5.5, 1.0, .14, '#ecd2b2', (0, 3.3, 3.04), arr=.04)
    for x, h, c in ((-.55, 1.0, '#ff7a1a'), (0, 1.45, '#ff9d2e'), (.5, 1.05, '#ff7a1a'), (-.2, .8, '#ffd45a'), (.24, .75, '#ffd45a')): o = tour([(.24, 0), (.30, .22 * h), (.16, .62 * h), (.02, h)], c, 14, loc=(x, 3.3 - (.12 if c == '#ffd45a' else 0), .32), e=5); o.rotation_euler[1] = x * .15
    for a in (-.18, .18): o = tour([(.15, -.95), (.15, .95)], '#5b3a22', 14, loc=(0, 3.2 + a, .24), r=.9); o.rotation_euler = (0, math.pi / 2, a)
    lampe((0, 2.6, 1.0), '#ff8a3a', 190, .4); p = lambda t: ((t - .5) * 6.1, 2.72, 3.28 - .30 * abs(math.sin(t * math.pi * 4))); branchage(p, 66, .6); guirlande(p, 24, AMP, .08)
    [chaussette(x, 2.6, 2.75, c, 1.05) for x, c in ((-2.3, '#1f8a4d'), (-1.25, '#24468f'), (1.05, '#ffd166'), (2.1, '#1f8a4d'))]
    for x, h in ((-2.5, .7), (-2.15, .5), (2.3, .62), (2.65, .42)): tour([(.10, 0), (.10, h)], '#fff6e4', 14, loc=(x, 3.2, 3.34), sss=.2); o = boule('#ffc24a', .06, (x, 3.2, 3.34 + h + .10), e=10); o.scale[2] = 1.9
    for x, z, w, h, c in ((-3.7, 5.9, 1.25, 1.6, '#24468f'), (3.7, 5.7, 1.25, 1.6, '#1f8a4d'), (0, 6.6, 1.9, 1.4, '#24468f')): boite(w + .3, .12, h + .3, '#ffc94a', (x, 4.0, z), arr=.05, r=.3, metal=.6); boite(w, .14, h, c, (x, 3.98, z), arr=.01, r=.6); boule('#ffffff', .2, (x, 3.92, z + .15), r=.6).scale = (1, .3, 1); boule('#ffffff', .30, (x, 3.92, z - .28), r=.6).scale = (1, .3, 1)
    fauteuil(-4.0, .6, .75); fauteuil(4.0, .6, -.75); grand_sapin(7.2, 1.6, 5.6); paquet(6.0, -.3, .9, '#24468f', '#ffd166', 0, .2); paquet(7.3, -.6, .75, '#ffffff', '#1f8a4d', 0, -.2); paquet(8.4, -.1, 1.0, '#ffd166', '#d3203a', 0, .1); paquet(-2.75, -1.0, .62, '#ffffff', '#d3203a', 0, .3); paquet(2.7, -1.1, .72, '#ffd166', '#1f8a4d', 0, -.3)
    boite(2.5, .14, 3.1, '#fff1dc', (-7.4, 4.0, 4.6), arr=.04); [boite(1.08, .1, 1.34, '#1b3a86', (-7.4 + a, 3.94, 4.6 + b), arr=.01, e=.7) for a in (-.58, .58) for b in (-.72, .72)]; [boule('#ffffff', .04, (-7.4 + R.uniform(-1, 1), 3.86, 4.6 + R.uniform(-1.3, 1.3)), e=2) for _ in range(26)]; boite(2.8, .4, .16, '#ffffff', (-7.4, 3.8, 3.05), arr=.06, r=.6)
    panneau('#ffdcb8', 760, (-4, -8, 9), 4, (0, 3, 3)); panneau('#ffc9a0', 380, (7, -7, 7), 4, (3, 3, 3))
def don(): # montagne de cadeaux dorés sous des boules de Noël
    dedans(); CAM.update(z=3.6, vise=3.6, pied=-.10); toile([(0, '#ffc64f'), (.2, '#ffd97a'), (.42, '#ffe7a6'), (.65, '#ffd97a'), (1, '#ffc64f')], 14, (-8, 22)); monde('#fff0cc', 1.15); boite(60, 40, .1, '#eda33a', (0, 6, -.05), arr=0, r=.6)
    CS = [('#ffd166', '#d3203a'), ('#fff6e0', '#e9a21f'), ('#d3203a', '#ffe08a'), ('#ffbf3f', '#ffffff'), ('#fff6e0', '#d3203a'), ('#ffd166', '#1f8a4d'), ('#f3b02c', '#fff6e0')]
    k = 0 # piles de cadeaux : un devant, deux au milieu, trois ou quatre au fond
    for y, n, x0 in ((.5, 1, 1.75), (1.75, 2, 1.55), (3.0, 3, 1.9), (4.2, 4, 3.2)):
        for d in (-1, 1):
            x = x0 + R.random() * .3
            while x < 10.5:
                s = R.uniform(1.0, 1.45); z = 0
                for q in range(n): t = s * (1 - .14 * q) * R.uniform(.88, 1); h = R.uniform(.62, 1.0); paquet(d * (x + s / 2) + R.uniform(-.06, .06), y, t, *CS[(k * 5 + q * 2) % 7], z, R.uniform(-.16, .16), h); z += t * h; k += 1
                x += s * R.uniform(1.0, 1.12)
    for x, y, s, c, r in ((-1.3, -.8, .62, '#d3203a', '#ffe08a'), (1.35, -.9, .7, '#fff6e0', '#d3203a'), (0, -.4, .5, '#1f8a4d', '#ffe08a')): paquet(x, y, s, c, r, 0, .3)
    for x, y, z, s, c in ((-2.75, .6, 5.1, .50, '#d3203a'), (2.7, .4, 5.6, .56, '#fff6e0'), (-2.0, 1.6, 6.7, .36, '#ffc94a'), (3.35, 1.4, 4.2, .34, '#ffc94a'), (-3.6, 1.2, 6.9, .42, '#fff6e0'), (2.1, 1.8, 7.3, .32, '#d3203a'), (-5.2, .8, 5.4, .62, '#ffc94a'), (-6.7, 1.4, 6.7, .5, '#d3203a'), (5.0, .9, 6.4, .6, '#d3203a'), (6.7, 1.0, 5.2, .52, '#fff6e0'), (8.2, 1.4, 6.6, .5, '#ffc94a'), (-8.3, 1.2, 5.3, .5, '#fff6e0')): boulenoel(x, y, z, s, c)
    for _ in range(60): boule('#fff3c4', R.uniform(.04, .16), (R.uniform(-11, 11), R.uniform(5, 11), R.uniform(2, 12)), e=1.8)
    pc = cache(tour([(.21, 0), (.22, .012), (.22, .058), (.21, .07)], '#ffc94a', 24, r=.2, metal=.85)); [copie(pc, (R.uniform(-6, 6), R.uniform(-5, -.8), .02), 0).__setattr__('rotation_euler', (R.uniform(-.12, .12), R.uniform(-.12, .12), 0)) for _ in range(90)]
    soleil('#fff0cc', 1.9, (44, 0, 32)); panneau('#ffe7b0', 600, (6, -8, 8), 4, (0, 2, 3))
def ours(x, y, s, rot=0): # ourson polaire assis
    z = haut(x, y) - .05; m = dict(r=.8, sss=.15); c = '#f7fbff'; q = lambda a, b, h: (x + (a * math.cos(rot) + b * math.sin(rot)) * s, y + (a * math.sin(rot) - b * math.cos(rot)) * s, z + h * s)
    for r, a, b, h, e in ((.62, 0, 0, .60, (1, .92, 1.1)), (.44, 0, .10, 1.42, (1.06, 1, .95)), (.15, -.34, 0, 1.78, (1, .7, 1)), (.15, .34, 0, 1.78, (1, .7, 1)), (.22, 0, .48, 1.33, (1.1, 1, .8)), (.24, -.46, .52, .20, (.9, 1.3, .9)), (.24, .46, .52, .20, (.9, 1.3, .9)), (.20, -.55, .28, .84, (.8, .9, 1.7)), (.20, .55, .28, .84, (.8, .9, 1.7))): boule(c, r * s, q(a, b, h), **m).scale = e
    boule('#1b2140', .075 * s, q(0, .70, 1.40), r=.15, coat=1); [boule('#1b2140', .05 * s, q(a, .50, 1.55), r=.15, coat=1) for a in (-.17, .17)]; tore(.40 * s, .11 * s, '#d3203a', q(0, .06, 1.05), r=.9).scale = (1.05, .95, 1); o = boite(.20 * s, .09 * s, .55 * s, '#d3203a', q(.22, .48, .80), arr=.04, r=.9); o.rotation_euler = (.15, .1, rot)
def installer(): # le pôle Nord : igloo, ourson, aurore
    CAM.update(z=3.4, vise=3.6, pied=-.02); toile([(0, '#1a4a86'), (.14, '#2f7fb0'), (.26, '#184a8c'), (.5, '#0b1a45'), (1, '#060d2c')]); etoiles(230, 8); aurore('#2df0a8', -30, 26, 13, 2.2, 13, 40, .4); aurore('#38bdf8', -22, 32, 17, 2.4, 12, 41, 2.2); aurore('#a86bff', -30, 24, 23, 2.0, 11, 42, 4); monts(34, 9, '#4a78b8', 10, 12); soleil('#a8d4ff', 1.5, (48, 0, 36)); monde('#2a5a92', .85); sol('#e2f0ff', y0=-11, y1=30, larg=46, bosse=.5, r=.5, sss=.2)
    X, Y, r0 = -3.1, 1.2, 1.9; Z = haut(X, Y) - .1 # igloo de blocs
    for k in range(7):
        a0 = k * math.pi / 14.6; n = max(5, int(17 * math.cos(a0))); rr = r0 * math.cos(a0 + .1); zz = r0 * math.sin(a0 + .1)
        for i in range(n): t = 2 * math.pi * (i + (k % 2) * .5) / n; w = 2 * math.pi * rr / n * .94; o = boite(w, .34, r0 * .225, R.choice(['#dcebff', '#cfe3fb', '#e9f4ff']), (X + rr * math.cos(t), Y + rr * math.sin(t), Z + zz), arr=.06, r=.45, sss=.25); o.rotation_euler = (a0 + .1, 0, t - math.pi / 2)
    boule('#e9f4ff', .42, (X, Y, Z + r0 * .93), r=.5, sss=.2).scale[2] = .5
    for ray, c, d, L, e in ((.98, '#dcebff', -1.95, 1.3, 0), (.72, '#ffb347', -1.99, .06, 1.6)): o = tour([(ray, 0), (ray, L)], c, 30, loc=(X + .35, Y + d + L, Z + .12), r=.5, **(dict(e=e) if e else dict(sss=.25))); o.rotation_euler = (math.pi / 2, 0, 0)
    lampe((X + .35, Y - 2.7, Z + .8), '#ffb25a', 26, .3)
    for x, y, h in ((2.75, 1.6, 3.6), (-6.6, 0, 2.6)): z = haut(x, y); [tour([(.17, 0), (.17, h / 9)], '#d3203a' if k % 2 else '#ffffff', 20, loc=(x, y, z + k * h / 9), r=.2, coat=1) for k in range(9)]; boule('#ffd166', .36, (x, y, z + h + .3), r=.1, metal=.8); tour([(.7, 0), (.5, .2), (.18, .28)], '#ffffff', 26, loc=(x, y, z - .05), r=.6, sss=.2)
    ours(2.95, -1.0, 1.05, -.28); ours(-6.0, -1.4, 1.2, .4); ours(5.2, .2, .7, -.3); bonhomme(7.6, -.4, 1.3, -.3)
    for x, y, s, c, r in ((1.75, -1.7, .55, '#d3203a', '#ffffff'), (4.4, -1.8, .7, '#ffd166', '#d3203a'), (-1.6, -2.0, .5, '#ffd166', '#1f8a4d')): paquet(x, y, s, c, r, haut(x, y) - .05, .3)
    A = [sapin(h, v, '#f2f8ff', e, g) for h, v, e, g in ((3.2, '#1d5a3c', 6, 1), (4.2, '#174d36', 7, 5))]; [copie(A[i % 2], (x, y, haut(x, y) - .1), i, s) for i, (x, y, s) in enumerate(((4.9, 4, 1), (-.6, 9, 1), (-6.6, 5, 1.1), (7.8, 5, 1.1), (1.8, 12, 1.1), (-9.4, 3, 1.1), (9.8, 2.4, 1.1), (-3.6, 13, 1.2), (6, 14, 1.2)))]
def lettre(x, y, z, s, c='#fff6e4', rot=(0, 0, 0), sceau='#d3203a'):
    T = bpy.data.objects.new('l', None); COL.objects.link(T); P = [boite(1.0, .04, .68, c, (0, 0, 0), arr=.015, r=.7)]
    bm = bmesh.new(); [bm.faces.new([bm.verts.new(v) for v in q]) for q in (((-.5, -.03, .34), (0, -.045, -.06), (.5, -.03, .34)),)]; P.append(obj('rabat', bm, [mat('#ecd9b8', r=.7)], smooth=False)); o = tour([(.10, 0), (.10, .04), (.07, .05)], sceau, 16, loc=(0, -.04, -.03), r=.35); o.rotation_euler = (math.pi / 2, 0, 0); P.append(o); [setattr(o, 'parent', T) for o in P]; T.location = (x, y, z); T.rotation_euler = rot; T.scale = (s,) * 3
def faq(): # le bureau de poste du Père Noël : lettres au fil, boîte aux lettres, sacs de courrier
    dedans(); CAM.update(z=3.3, vise=3.7, pied=-.05); monde('#ff9a8a', .5); planches(-11, 11, -.1, 13, 4.2, ['#b8182f', '#ad152b', '#c01b33', '#b2162d'], .74, r=.7); boite(60, 30, .1, '#f2f7ff', (0, -8, -.05), arr=0, r=.6, sss=.2); [boule('#f7fbff', R.uniform(.5, 1.1), (x, 3.9, -.25), r=.6, sss=.2) for x in (i * .9 - 10 for i in range(23))]
    for z0, ph, n, C in ((7.55, 0, 13, ['#fff6e4', '#ffe9b8', '#ffffff']),): # lettres pincées sur un fil
        f = lambda x, z0=z0, ph=ph: z0 - .45 * abs(math.sin((x + ph * 5) * .42)) ; [tour([(.02, -.12), (.02, .12)], '#ffe9b8', 6, loc=(x, 3.6, f(x))).__setattr__('rotation_euler', (0, math.pi / 2, 0)) for x in (i * .22 - 11 for i in range(100))]
        for i in range(n): x = (i + .5 - n / 2) * 1.72 + ph; lettre(x, 3.52, f(x) - .44, .98, C[i % 3], (0, R.uniform(-.10, .10), R.uniform(-.1, .1)), ['#d3203a', '#1f8a4d', '#24468f'][i % 3]); boite(.08, .12, .26, '#e0a04a', (x, 3.45, f(x) - .02), arr=.02)
    def boite_lettres(x, y, s, c='#1f7a4d'):
        boite(1.7 * s, 1.3 * s, 2.5 * s, c, (x, y, 1.25 * s), arr=.08, r=.35, coat=.5); o = tour([(.85 * s, -.65 * s), (.85 * s, .65 * s)], c, 40, loc=(x, y, 2.5 * s), r=.35, coat=.5); o.rotation_euler = (math.pi / 2, 0, 0); boite(1.15 * s, .1, .2 * s, '#0d3a24', (x, y - .66 * s, 2.42 * s), arr=.03); boite(1.35 * s, .14, .10 * s, '#ffc94a', (x, y - .69 * s, 2.60 * s), arr=.03, r=.25, metal=.7); [boite(1.5 * s, .1, .07 * s, '#ffc94a', (x, y - .67 * s, h * s), arr=.02, r=.25, metal=.7) for h in (.35, 1.95)]
        boule('#ffc94a', .20 * s, (x, y - .68 * s, 1.2 * s), r=.25, metal=.7).scale = (1, .35, 1); o = tour([(.72 * s, -.80 * s), (.78 * s, 0), (.72 * s, .80 * s)], '#ffffff', 40, loc=(x, y, 3.16 * s), r=.6, sss=.2); o.rotation_euler = (math.pi / 2, 0, 0); o.scale = (1, .36, 1); lettre(x + .1 * s, y - .74 * s, 2.62 * s, .8 * s, rot=(-.35, .12, 0))
    boite_lettres(2.95, .9, 1.12); boite_lettres(-6.2, 1.2, 1.25, '#24468f');
    for x, y, s in ((-2.9, .9, 1.25), (6.1, .9, 1.45), (-4.3, 1.9, 1.0)): tour([(.75 * s, 0), (.95 * s, .35 * s), (.92 * s, .95 * s), (.60 * s, 1.35 * s), (.72 * s, 1.55 * s)], '#d9a860', 28, loc=(x, y, 0), r=.9); tore(.62 * s, .06 * s, '#d3203a', (x, y, 1.34 * s), r=.8); [lettre(x + R.uniform(-.4, .4) * s, y + R.uniform(-.25, .25) * s, (1.72 + .1 * k) * s, .72 * s, ['#ffffff', '#fff6e4', '#ffe9b8'][k % 3], (R.uniform(-.4, .1), R.uniform(-.7, .7), R.uniform(-.4, .4))) for k in range(5)]
    for i in range(34): x = R.uniform(-9, 9); lettre(x, R.uniform(-4.5, .2), .06 + .02 * (i % 3), .7, ['#ffffff', '#fff6e4', '#ffe9b8'][i % 3], (-math.pi / 2 + R.uniform(-.1, .1), 0, R.random() * 6), ['#d3203a', '#1f8a4d', '#24468f'][i % 3])
    p = lambda t: ((t - .5) * 22, 3.5, 9.9 - .8 * abs(math.sin(t * math.pi * 5))); branchage(p, 150, .8); guirlande(p, 60, AMP, .12); panneau('#ffdcc0', 900, (-5, -8, 10), 4, (0, 3, 3)); panneau('#ffc9b0', 450, (7, -7, 7), 4, (3, 3, 3))

# ---------- cadeaux de la machine à pince : petit fichier 3D, une couleur par matière ----------
def cadeaux():
    dedans()
    for i, (c, r, h) in enumerate((('#d3203a', '#ffd166', .85), ('#1f8a4d', '#ffffff', .75), ('#ffffff', '#d3203a', 1.0), ('#ffd166', '#1f8a4d', .7), ('#24468f', '#ffd166', .9))):
        avant = set(bpy.data.objects); paquet(0, 0, 1, c, r, 0, 0, h); L = [o for o in bpy.data.objects if o not in avant]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.name = 'cadeau%d' % i
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = .22
    bpy.ops.export_scene.gltf(filepath=OUT + '/cadeaux.glb', export_format='GLB', export_apply=True, export_texcoords=False, export_materials='EXPORT', use_visible=True)
if PARTIE == 'cadeaux': cadeaux(); print('fini cadeaux'); sys.exit()
globals()[PARTIE]()

# ---------- caméra, rendu ----------
c = bpy.data.cameras.new('c'); c.sensor_fit = 'HORIZONTAL'; c.lens = 46; c.shift_y = CAM['pied']; o = bpy.data.objects.new('c', c); COL.objects.link(o); S.camera = o; o.location = (0, -15.5, CAM['z']); o.rotation_euler = (Vector((0, 0, CAM['vise'])) - o.location).to_track_quat('-Z', 'Y').to_euler()
r = S.render; r.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SP; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .05; S.cycles.use_denoising = True; S.cycles.max_bounces = 4; S.cycles.sample_clamp_indirect = 4; S.cycles.sample_clamp_direct = 12
r.resolution_x = r.resolution_y = COTE; r.image_settings.file_format = 'PNG'; S.view_settings.view_transform = 'Standard'; r.filepath = OUT + '/' + PARTIE + '.png'
bpy.ops.render.render(write_still=True); print('fini', PARTIE)
