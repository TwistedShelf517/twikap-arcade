# pince.py <travaux séparés par des virgules> [ech] : jouets et décor de la machine à pince de la page d'accueil (Cycles, sans fenêtre)
import bpy, bmesh, sys, os, math, random, json
from math import sin, cos, pi, radians as rad
from mathutils import Vector, Matrix
OUT = '/home/claude/work/lots/pince/'; ECH = int(sys.argv[2]) if len(sys.argv) > 2 else 40
FONT = '/home/claude/work/pince/bagel.ttf'
def lin(h): h = h.lstrip('#'); return tuple(((c/12.92) if c <= .04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2], 16)/255 for i in (0, 2, 4)))
def neuf():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = ECH; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 7; sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); w.use_nodes = True; nt = w.node_tree; bg = next(n for n in nt.nodes if n.type == 'BACKGROUND'); tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); rp = nt.nodes.new('ShaderNodeValToRGB'); mr = nt.nodes.new('ShaderNodeMapRange')
    nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs[2], mr.inputs[0]); mr.inputs[1].default_value = -1; nt.links.new(mr.outputs[0], rp.inputs[0]); e = rp.color_ramp.elements
    e[0].position, e[0].color = .30, (.10, .05, .14, 1); e[1].position, e[1].color = 1., (1., 1., 1.05, 1)
    for p, c in ((.5, (.30, .24, .36, 1)), (.6, (.62, .66, .80, 1)), (.8, (.5, .56, .70, 1))): x = e.new(p); x.color = c
    nt.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .8; sc.world = w; return sc
M = {}
def mat(c, rough=.32, coat=.6, metal=0., emit=0., alpha=1., trans=0., sss=.0):
    k = (c, rough, coat, metal, emit, alpha, trans)
    if k in M and M[k].name in bpy.data.materials: return M[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); i = b.inputs; i['Base Color'].default_value = (*lin(c), 1); i['Roughness'].default_value = rough; i['Metallic'].default_value = metal; i['Coat Weight'].default_value = coat; i['Coat Roughness'].default_value = .12; i['Alpha'].default_value = alpha; i['Transmission Weight'].default_value = trans
    if emit: i['Emission Color'].default_value = (*lin(c), 1); i['Emission Strength'].default_value = emit
    M[k] = m; return m
def ob(me, m=None, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1), lisse=True):
    o = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = sc if hasattr(sc, '__len__') else (sc,)*3
    if m: me.materials.clear(); me.materials.append(m)
    if lisse:
        for p in me.polygons: p.use_smooth = True
    return o
def bme(f):
    b = bmesh.new(); f(b); me = bpy.data.meshes.new('m'); b.to_mesh(me); b.free(); return me
def boule(r, c, m, sq=(1, 1, 1), rot=(0, 0, 0)): return ob(bme(lambda b: bmesh.ops.create_uvsphere(b, u_segments=40, v_segments=24, radius=r)), m, c, rot, sq)
def bloc(t, c, m, b=.08, rot=(0, 0, 0), seg=5):
    def f(x):
        bmesh.ops.create_cube(x, size=1.); bmesh.ops.scale(x, vec=t, verts=x.verts); bmesh.ops.bevel(x, geom=x.edges[:], offset=b, segments=seg, profile=.5, affect='EDGES')
    return ob(bme(f), m, c, rot)
def tour(prof, m, c=(0, 0, 0), rot=(0, 0, 0), seg=56):
    P = [(cos(2*pi*j/seg)*r, sin(2*pi*j/seg)*r, z) for r, z in prof for j in range(seg)]; F = [(i*seg+j, i*seg+(j+1) % seg, (i+1)*seg+(j+1) % seg, (i+1)*seg+j) for i in range(len(prof)-1) for j in range(seg)]; me = bpy.data.meshes.new('t'); me.from_pydata(P, [], F); me.validate(); o = ob(me, m, c, rot)
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    for p in me.polygons: p.use_smooth = True
    return o
def tube(pts, r, m, rs=None, res=12):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 8; cu.use_fill_caps = True; cu.resolution_u = res; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for i, p in enumerate(pts): q = s.bezier_points[i]; q.co = p; q.handle_left_type = q.handle_right_type = 'AUTO'; q.radius = rs[i] if rs else 1
    o = bpy.data.objects.new('c', cu); bpy.context.collection.objects.link(o); cu.materials.append(m); return o
def texte(t, taille, ep, m, c, rot=(pi/2, 0, 0), b=.02):
    cu = bpy.data.curves.new('x', 'FONT'); cu.body = t; cu.font = bpy.data.fonts.load(FONT, check_existing=True); cu.size = taille; cu.extrude = ep; cu.bevel_depth = b; cu.bevel_resolution = 3; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; o = bpy.data.objects.new('x', cu); bpy.context.collection.objects.link(o); cu.materials.append(m); o.location = c; o.rotation_euler = rot; return o
def forme(pts, ep, m, c=(0, 0, 0), rot=(pi/2, 0, 0), b=.05):
    cu = bpy.data.curves.new('f', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = ep; cu.bevel_depth = b; cu.bevel_resolution = 4; s = cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u = True
    for i, p in enumerate(pts): s.points[i].co = (*p, 0, 1)
    o = bpy.data.objects.new('f', cu); bpy.context.collection.objects.link(o); cu.materials.append(m); o.location = c; o.rotation_euler = rot; return o
def oeil(c, r, reg=(0, 0), d=(0, -1, 0), pup=.55):
    n = Vector(d).normalized(); boule(r, c, mat('#ffffff', .15, 1.)); p = Vector(c)+n*r*.62+Vector((reg[0]*r*.3, 0, reg[1]*r*.3)); boule(r*pup, p, mat('#160a20', .1, 1.)); boule(r*.16, p+n*r*pup*.8+Vector((-r*.16, 0, r*.2)), mat('#ffffff', .2, 0, emit=1.))
def lampe(pos, vers, f, t, c=(1, 1, 1)):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = f; l.size = t; l.color = c; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(vers)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o
def cadre(sc, res, el=10, az=0, focale=70, marge=1.04, axe=None):
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'CURVE', 'FONT') and not o.hide_render: e = o.evaluated_get(dg); me = e.to_mesh(); P += [e.matrix_world@v.co for v in me.vertices]; e.to_mesh_clear()
    lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); c = (lo+hi)/2; R = max((p-c).length for p in P)
    for f, pos, t, co in ((330, (3.2, -4.2, 4.6), 2.4, (1, .95, .88)), (300, (-3.4, 3.6, 3.6), 2.2, (.78, .84, 1)), (80, (-4., -4., 1.), 3.5, (1, .88, .95)), (70, (0, 0, 5.5), 4., (1, 1, 1))): lampe(c+Vector(pos)*R, c, f*R*R, t*R, co)
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); cam.lens = focale; a, e = rad(az), rad(el); fw = Vector((-sin(a)*cos(e), cos(a)*cos(e), -sin(e))); rt = Vector((cos(a), sin(a), 0)); up = rt.cross(fw); tx = 18/focale*(1 if res[0] >= res[1] else res[0]/res[1]); ty = tx*res[1]/res[0]; ctr = c.copy()
    for _ in range(9):
        l, h = .5, 60.
        for _ in range(28):
            d = (l+h)/2; q = [p-(ctr-fw*d) for p in P]; ok = all(v.dot(fw) > .05 and max(abs(v.dot(rt)/v.dot(fw)/tx), abs(v.dot(up)/v.dot(fw)/ty))*marge < 1 for v in q); l, h = (l, d) if ok else (d, h)
        d = h; q = [p-(ctr-fw*d) for p in P]; U = [v.dot(rt)/v.dot(fw)/tx for v in q]; W = [v.dot(up)/v.dot(fw)/ty for v in q]; ua = None if axe is None else (Vector(axe)-(ctr-fw*d)); mu = (max(U)+min(U))/2 if axe is None else ua.dot(rt)/ua.dot(fw)/tx; ctr = ctr+rt*mu*tx*d*.9+up*(max(W)+min(W))/2*ty*d*.9
    co.location = ctr-fw*d; co.rotation_euler = fw.to_track_quat('-Z', 'Y').to_euler(); sc.camera = co; sc.render.resolution_x, sc.render.resolution_y = res
# ---------- jouets ----------
def j_cube2048():
    o = [bloc((1.5, 1.5, 1.5), (0, 0, 0), mat('#ffb21a'), .22)]; o.append(texte('2048', .50, .05, mat('#fff6dc', .3), (0, -.76, 0))); o.append(texte('2048', .50, .05, mat('#fff6dc', .3), (-.76, 0, 0), (pi/2, 0, -pi/2))); return dict(az=-28, el=16)
def j_tetris():
    for x, z in ((-1, 0), (0, 0), (1, 0), (0, 1)): bloc((.98, .98, .98), (x, 0, z), mat('#a13cff'), .15); bloc((.56, .1, .56), (x, -.47, z), mat('#c98aff'), .04)
    return dict(az=-24, el=18)
def j_blast():
    for (x, z), c in (((0, 0), '#ff3d6e'), ((0, 1), '#ff3d6e'), ((1, 0), '#ff3d6e')):
        bloc((1, 1, 1), (x, 0, z), mat(c), .2); tour([(0, .16), (.18, .15), (.30, .06), (.33, 0)], mat('#ff9db8', .15), (x, -.5, z), (pi/2, 0, 0), 4)
    return dict(az=26, el=18)
def j_jeton(c='#ff3b46', d='#c81e2c', e='#ff8a80'):
    tour([(0, .16), (.72, .16), (.78, .2), (.94, .2), (1., .14), (1., -.14), (.94, -.2), (0, -.2)], mat(c), (0, 0, 0), (pi/2, 0, 0)); forme([((.56 if i % 2 == 0 else .26)*cos(pi/2+pi*i/5), (.56 if i % 2 == 0 else .26)*sin(pi/2+pi*i/5)) for i in range(10)], .05, mat(e), (0, -.18, 0), b=.04)
    for i in range(28): a = 2*pi*i/28; bloc((.09, .3, .05), (cos(a)*1., 0, sin(a)*1.), mat(d), .015, (0, -a+pi/2, 0), 2)
    return dict(az=24, el=10)
def j_jetonj(): return j_jeton('#ffc61a', '#d98e00', '#ffe99a')
def j_fiole():
    v = [(0, -1.3), (.34, -1.26), (.52, -1.05), (.55, -.8), (.55, .95), (.52, 1.0), (.62, 1.04), (.64, 1.14), (.58, 1.2), (.5, 1.18)]; g = bpy.data.materials.new('v'); g.use_nodes = True; nt = g.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); mx = nt.nodes.new('ShaderNodeMixShader'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); gl = nt.nodes.new('ShaderNodeBsdfGlossy'); fr = nt.nodes.new('ShaderNodeLayerWeight'); fr.inputs[0].default_value = .35; tr.inputs[0].default_value = (.93, .97, 1, 1); gl.inputs[1].default_value = .05; nt.links.new(fr.outputs[1], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    tour(v, g); z = [(-1.24, -.62, '#ff2eaa'), (-.62, -.05, '#ffd60a'), (-.05, .52, '#17d3ff')]
    for a, b, c in z: tour([(0, a), (.30 if a < -1 else .49, a+(.03 if a < -1 else 0)), (.47 if a < -1 else .49, a+.2), (.49, b), (0, b)], mat(c, .25, .8))
    tour([(0, 1.12), (.42, 1.12), (.46, 1.2), (.46, 1.52), (.40, 1.6), (0, 1.6)], mat('#c98a4b', .8, 0)); return dict(az=0, el=8, tilt=14)
def j_fusee():
    b = mat('#f7f3ff'); r = mat('#ff2f5e'); tour([(0, 1.75), (.12, 1.62), (.30, 1.28), (.46, .8), (.54, .25), (.52, -.3), (.42, -.78), (.36, -.86), (0, -.86)], b); tour([(0, 1.80), (.13, 1.64), (.315, 1.28), (.385, 1.07), (.36, 1.07), (0, 1.3)], r); tour([(.555, -.1), (.555, .02), (.5, .02), (.5, -.1), (.555, -.1)], r)
    tour([(0, .12), (.2, .12), (.27, .07), (.28, 0), (.2, -.05)], mat('#ffc61a', .25, .6, .3), (0, -.50, .52), (pi/2, 0, 0)); boule(.19, (0, -.52, .52), mat('#17d3ff', .08, 1.), (1, .5, 1))
    for a in (-pi/2, pi/6, 5*pi/6): o = forme([(.38, -.1), (.98, -.75), (1.0, -1.2), (.62, -.92), (.34, -.82)], .05, r, (0, 0, 0), (pi/2, 0, a), .05)
    tour([(.2, -.86), (.36, -1.02), (.34, -1.06), (0, -1.0)], mat('#5a4a78', .3, .3, .6)); tour([(0, -1.0), (.26, -1.02), (.30, -1.22), (.17, -1.55), (0, -1.9)], mat('#ffb21a', .5, 0, emit=1.6)); return dict(az=0, el=6, tilt=-24)
def j_serpent():
    v = mat('#38c94b'); c = mat('#1f9e3d'); P = []; n = 34
    for i in range(n): a = 2*pi*2.15*i/(n-1); r = 1.02-.24*i/(n-1); P.append((cos(a)*r, sin(a)*r, .95*i/(n-1)))
    P += [(P[-1][0]*.55, -.55, 1.25), (.05, -.95, 1.62)]; tube(P, .33, v, [.35+.65*min(1, i/7) for i in range(len(P))])
    for i in range(4, n, 3): p = Vector(P[i]); u = Vector((p.x, p.y, 0)).normalized(); boule(.17, p+u*.2+Vector((0, 0, .17)), c, (1, 1, .6))
    boule(.55, (.05, -1.02, 1.82), v, (1.08, 1.05, .86)); [oeil((.05+s*.27, -1.25, 2.14), .23, (0, -.1)) for s in (-1, 1)]; tube([(-.2, -1.50, 1.66), (.05, -1.58, 1.60), (.3, -1.50, 1.66)], .022, mat('#0f5a20', .6, 0)); tube([(.05, -1.54, 1.60), (.06, -1.80, 1.56), (.07, -1.98, 1.64)], .04, mat('#ff2f5e')); return dict(az=-14, el=20)
def j_lezard():
    v = mat('#7bdc2e'); c = mat('#ffd60a'); tube([(1.9, .5, .16), (1.45, .15, .2), (.95, .22, .3), (.4, .1, .42), (-.2, 0, .48), (-.7, -.08, .52)], .46, v, [.12, .32, .55, .95, 1.08, .85]); boule(.52, (-1.12, -.16, .66), v, (1.15, .95, .82)); boule(.34, (-1.5, -.22, .58), v, (1, .9, .75))
    for i, x in enumerate((-.5, -.1, .32, .72)): boule(.13-.015*i, (x, .02+.05*i, 1.0-.09*i), c, (1.1, 1, .8))
    for x, s in ((-.55, -1), (.45, -1), (-.55, 1), (.45, 1)): tube([(x, .3*s, .42), (x-.08, .72*s, .34), (x-.28, .84*s, .08)], .15, v, [1, .9, .8]); [boule(.085, (x-.42+.1*abs(k), .84*s+.13*k, .06), c) for k in (-1, 0, 1)]
    [oeil((-1.22, -.16+s*.33, 1.05), .22, (0, 0), (-.6, -.75, .05)) for s in (-1, 1)]; tube([(-1.76, -.40, .52), (-1.55, -.56, .47), (-1.2, -.64, .50)], .022, mat('#2f6b0a', .6, 0)); return dict(az=-26, el=22)
def j_fleche():
    m = mat('#17d3ff'); forme([(-1.1, -.95), (-.45, -.95), (-.45, .12), (.35, .12), (.35, -.42), (1.45, .45), (.35, 1.32), (.35, .78), (-1.1, .78)], .22, m, b=.13); return dict(az=-26, el=14)
def j_monstre():
    v = mat('#8a3dff'); tour([(0, 1.3), (.35, 1.26), (.7, 1.05), (.92, .7), (1.0, .3), (.98, .05), (.9, -.05), (0, -.05)], v); [tour([(0, .55), (.08, .4), (.2, 0)], mat('#ffc61a'), (s*.52, 0, 1.1), (0, s*.5, 0)) for s in (-1, 1)]; [oeil((s*.34, -.80, .72), .27, (-s*.15, -.05)) for s in (-1, 1)]
    boule(.3, (0, -.90, .26), mat('#3a0f66', .4, .2), (1.2, .4, .62)); [forme([(-.07, 0), (.07, 0), (0, -.15)], .03, mat('#ffffff'), (s*.14, -1.0, .42), b=.01) for s in (-1, 1)]; [boule(.22, (s*.5, -.42, -.02), mat('#5e1fc4'), (1.1, 1.4, .6)) for s in (-1, 1)]; return dict(az=-10, el=12)
def j_coffre():
    o = mat('#ffb21a', .25, .5, .35); b = mat('#8a3dff'); d = mat('#6a1fd0'); bloc((2.2, 1.4, 1.0), (0, 0, .5), b, .1)
    n = 18; P = [(y, z) for y, z in [(cos(pi*i/n)*.7, sin(pi*i/n)*.62) for i in range(n+1)]]; forme([(x, y) for x, y in P], 1.06, b, (0, 0, 1.04), (pi/2, 0, pi/2), .04)
    for x in (-.86, .86): forme([(cos(pi*i/n)*.76, sin(pi*i/n)*.68) for i in range(n+1)], .11, o, (x, 0, 1.04), (pi/2, 0, pi/2), .03); bloc((.26, 1.5, 1.04), (x, 0, .5), o, .05)
    bloc((2.3, 1.5, .16), (0, 0, 1.0), o, .05); bloc((2.3, 1.5, .16), (0, 0, .06), o, .05); bloc((.56, .2, .62), (0, -.76, 1.02), o, .08); boule(.11, (0, -.87, 1.08), mat('#2b0636', .4, .2), (1, .4, 1)); bloc((.09, .06, .22), (0, -.87, .92), mat('#2b0636', .4, .2), .02)
    for x in (-.45, .45): tour([(0, .13), (.12, .1), (.2, 0)], mat('#17d3ff', .08, 1.), (x, -.70, .5), (pi/2, 0, 0), 6)
    return dict(az=-28, el=18)
def glb(n):
    a = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath='/home/claude/work/trois/glb/%s.glb' % n); return [o for o in bpy.data.objects if o not in a]
def peint(o, T):
    # couleur des sommets × couleur de la tenue
    for s in o.material_slots:
        m = s.material.copy(); s.material = m; m.use_nodes = True; nt = m.node_tree; b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if not b: continue
        k = s.material.name.split('_')[1].split('.')[0]; at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = o.data.color_attributes[0].name if o.data.color_attributes else ''; x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1.; x.inputs[7].default_value = (*lin(T.get(k, '#ffffff')), 1); nt.links.new(at.outputs[0], x.inputs[6])
        for l in list(b.inputs['Base Color'].links): nt.links.remove(l)
        nt.links.new(x.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .15 if k == 'lum' else .42; b.inputs['Coat Weight'].default_value = .35; b.inputs['Metallic'].default_value = .8 if k == 'metal' else 0
def miroir(o):
    c = o.copy(); c.data = o.data.copy(); bpy.context.collection.objects.link(c); c.matrix_world = Matrix.Scale(-1, 4, (1, 0, 0)) @ o.matrix_world; c.data.flip_normals(); return c
def heros(ten, T, pose=0):
    O = glb('tong-heros'); garde = ('tete', 'torse', 'bras_g', 'jambe_g')
    for o in O:
        n = o.name.split('.')[0]
        if n in garde and not (f'a_{ten}_{n}' in [q.name for q in O] and n in ('bras_g', 'jambe_g') and False): pass
        elif n.startswith(f'a_{ten}_'): pass
        else: o.hide_render = True; continue
        if o.type == 'MESH': peint(o, T)
    bpy.context.view_layer.update()
    for o in O:
        n = o.name.split('.')[0]
        if o.hide_render or o.type != 'MESH' or not n.endswith(('bras_g', 'jambe_g')): continue
        c = miroir(o); p = o.matrix_world.translation.copy(); q = c.matrix_world.translation.copy()
        if n.endswith('bras_g'):
            A = Matrix.Rotation(rad(-118 if pose else -28), 4, 'Y'); o.matrix_world = Matrix.Translation(p) @ A @ Matrix.Translation(-p) @ o.matrix_world; B = Matrix.Rotation(rad(118 if pose else 28), 4, 'Y'); c.matrix_world = Matrix.Translation(q) @ B @ Matrix.Translation(-q) @ c.matrix_world
    return dict(az=20, el=8)
def j_heros(): return heros('base', dict(haut='#2f8bff', bas='#1d3fae', peau='#f4bf95', chapeau='#ff4b3e'), 1)
def j_neon(): return heros('neon', dict(haut='#ff4fb0', bas='#35e0d8', peau='#d99a6c', chapeau='#a03cff'), 1)
def j_surf(): return heros('surf', dict(haut='#ff9a2e', bas='#27c4e8', peau='#e8ab7c', chapeau='#ffd60a'), 1)
def j_boss():
    O = glb('tong-boss'); T = dict(semelle='#ff3d7f', bras='#ff3d7f', bride='#00c4ff')
    for o in O:
        n = o.name.split('.')[0]
        if n in ('v1', 'v2', 'v3'): o.hide_render = True
        elif o.type == 'MESH': peint(o, T)
    bpy.context.view_layer.update()
    for o in O:
        n = o.name.split('.')[0]
        if n in ('bras_g', 'oeil_g') and o.type == 'MESH':
            c = miroir(o)
            if n == 'bras_g':
                for x, s in ((o, 1), (c, -1)): p = x.matrix_world.translation.copy(); x.matrix_world = Matrix.Translation(p) @ Matrix.Rotation(rad(-s*62), 4, 'Y') @ Matrix.Translation(-p) @ x.matrix_world
    return dict(az=12, el=6)
def j_pince(ouv=26):
    ch = mat('#dfe4f2', .16, .6, .85); j = mat('#ffc61a', .3, .5); tour([(0, .5), (.16, .5), (.2, .42), (.2, .2), (.42, .12), (.46, 0), (.42, -.12), (.2, -.2), (0, -.22)], ch); tour([(.47, -.05), (.5, 0), (.47, .05), (.4, 0), (.47, -.05)], j)
    for a in (rad(-90), rad(30), rad(150)):
        d = Vector((cos(a), sin(a), 0)); R = Matrix.Rotation(rad(ouv), 3, Vector((-d.y, d.x, 0))); b = d*.36+Vector((0, 0, -.05)); P = [Vector((0, 0, 0)), d*.32+Vector((0, 0, -.24)), d*.42+Vector((0, 0, -.72)), d*.18+Vector((0, 0, -1.18)), d*-.10+Vector((0, 0, -1.34))]; P = [b+(R.inverted() @ p) for p in P]
        tube(P, .085, ch, [1, 1.1, 1.05, .85, .5]); boule(.13, b, j)
    return dict(az=0, el=4, res=(560, 620), fixe=True)
def j_ferme(): return j_pince(-2)
def j_trappe():
    # le conduit où tombent les lots : cadre jaune, parois transparentes
    j = mat('#ffc61a', .28, .6); g = bpy.data.materials.new('v'); g.use_nodes = True; nt = g.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); mx = nt.nodes.new('ShaderNodeMixShader'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); gl = nt.nodes.new('ShaderNodeBsdfGlossy'); mx.inputs[0].default_value = .16; tr.inputs[0].default_value = (.74, .93, 1, 1); gl.inputs[1].default_value = .08; nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    for x in (-1, 1): bloc((.05, 1.7, 2.3), (x*.82, 0, -.1), g, .01)
    for y in (-1, 1): bloc((1.64, .05, 2.3), (0, y*.82, -.1), g, .01)
    for x in (-1, 1): bloc((.22, 1.9, .24), (x*.84, 0, 1.1), j, .09)
    for y in (-1, 1): bloc((1.9, .22, .24), (0, y*.84, 1.1), j, .09)
    for x in (-1, 1): bloc((.16, .16, 2.3), (x*.84, -.84, -.1), j, .06)
    forme([(-.34, .30), (.34, .30), (0, -.22)], .05, j, (0, -.90, .1), b=.05)
    return dict(az=-14, el=20)
TOUS = ['cube2048', 'tetris', 'blast', 'jeton', 'jetonj', 'fiole', 'fusee', 'serpent', 'lezard', 'fleche', 'monstre', 'coffre', 'heros', 'neon', 'surf', 'boss']
def jouet(n, taille=760):
    sc = neuf(); M.clear(); r = globals()['j_'+n]()
    if r.get('tilt'):
        e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e)
        for o in list(bpy.context.scene.objects):
            if o is not e and not o.parent: o.parent = e
        e.rotation_euler = (0, rad(r['tilt']), 0)
    res = r.get('res') or (taille, taille); cadre(sc, res, r['el'], r['az']); sc.render.filepath = OUT+n+'.png'; bpy.ops.render.render(write_still=True)
# ---------- décor ----------
def decor(avant=False, res=(1920, 1000)):
    sc = neuf(); M.clear(); random.seed(7); sc.render.film_transparent = avant
    COL = ['#7a2cf0']*5+['#9a55ff']*4+['#5a17c4']*4+['#ff2eaa']*2+['#c9a4ff']*2
    me = {c: bme(lambda b: bmesh.ops.create_uvsphere(b, u_segments=32, v_segments=20, radius=.25)) for c in set(COL)}
    for c in me:
        me[c].materials.append(mat(c, .28, .7)); [setattr(p, 'use_smooth', True) for p in me[c].polygons]
    pas = .43
    for r in range(-3, 13):
        for k in range(-20, 21):
            for h in range(2):
                y = r*pas*.9; x = k*pas+(r % 2)*pas/2+(h*.2); z = -.22+.16*sin(x*1.3+r*.7)+.10*sin(x*2.9-r)+r*.035-h*.36
                if avant and (r > 1 or h) or not avant and r < -1: continue
                o = bpy.data.objects.new('b', me[random.choice(COL)]); bpy.context.collection.objects.link(o); o.location = (x+random.uniform(-.07, .07), y+random.uniform(-.07, .07), z+random.uniform(-.06, .06)-(.02 if avant else 0)+(.12*sin(x*2.1+1) if avant and r == 1 else 0))
    if not avant:
        mu = mat('#12c4ee', .55, .15); w = bloc((30, .3, 14), (0, 5.9, 4), mu, .02); random.seed(3)
        for i in range(-7, 8):
            for q in range(4):
                x = i*1.35+(q % 2)*.675; z = .75+q*1.0; m2 = mat('#3ad6f7', .5, .2) if (i+q) % 2 else mat('#07addb', .5, .2)
                if (i+2*q) % 3 == 0: forme([((.34 if t % 2 == 0 else .16)*cos(pi/2+pi*t/5), (.34 if t % 2 == 0 else .16)*sin(pi/2+pi*t/5)) for t in range(10)], .03, m2, (x, 5.73, z), b=.03)
                elif (i+2*q) % 3 == 1: tour([(.18, 0), (.22, .05), (.28, .05), (.32, 0)], m2, (x, 5.75, z), (pi/2, 0, 0))
                else: a, b = .07, .22; forme([(-a, -b), (a, -b), (a, -a), (b, -a), (b, a), (a, a), (a, b), (-a, b), (-a, a), (-b, a), (-b, -a), (-a, -a)], .03, m2, (x, 5.73, z), b=.03)
        bloc((26, .3, .22), (0, 5.6, 4.62), mat('#fff2c9', .4, .2, emit=2.2), .09)
    lampe((0, .5, 7.5), (0, 2, 0), 900, 7, (1, .97, .93)); lampe((-7, -5, 5), (0, 1, 0), 420, 4, (1, .85, .95)); lampe((7, -5, 4), (0, 1, 0), 300, 4, (.85, .92, 1))
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); cam.lens = 46; co.location = (0, -9.2, 2.75); co.rotation_euler = (Vector((0, 3, 1.62))-co.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = co; sc.render.resolution_x, sc.render.resolution_y = res; sc.render.filepath = OUT+('avant' if avant else 'fond')+'.png'; bpy.ops.render.render(write_still=True)
# ---------- don : trappe en deux couches et tirelire ----------
def boulef(r, c, m, sq=(1, 1, 1), rot=(0, 0, 0)): return ob(bme(lambda b: bmesh.ops.create_uvsphere(b, u_segments=112, v_segments=64, radius=r)), m, c, rot, sq)
def carre(d, r, nc=14, nd=10):
    P = []; k = d-r
    for cx, cy, a0 in ((k, -k, -pi/2), (k, k, 0), (-k, k, pi/2), (-k, -k, pi)): P.append([(cx+cos(a0+pi/2*i/nc)*r, cy+sin(a0+pi/2*i/nc)*r) for i in range(nc+1)])
    Q = []
    for i in range(4): a = P[i][-1]; b = P[(i+1) % 4][0]; Q += P[i]+[(a[0]+(b[0]-a[0])*t/nd, a[1]+(b[1]-a[1])*t/nd) for t in range(1, nd)]
    return Q
def stade(l, r, n=20, nd=6):
    A = [(l+cos(-pi/2+pi*i/n)*r, sin(-pi/2+pi*i/n)*r) for i in range(n+1)]; B = [(-x, -y) for x, y in A]; lien = lambda a, b: [(a[0]+(b[0]-a[0])*t/nd, a[1]+(b[1]-a[1])*t/nd) for t in range(1, nd)]
    return A+lien(A[-1], B[0])+B+lien(B[-1], A[0])
def anneau(P, r, m, z=0., coupe=None, ns=36, loc=(0, 0, 0), rot=(0, 0, 0)):
    # tube fermé d'un seul tenant ; « coupe » le partage en morceaux bout à bout, sans aucune face double
    n = len(P); V = []; F = {}
    for i, (x, y) in enumerate(P):
        t = (Vector(P[(i+1) % n])-Vector((x, y))).normalized()+(Vector((x, y))-Vector(P[i-1])).normalized(); t.normalize()
        V += [(x+t.y*cos(2*pi*k/ns)*r, y-t.x*cos(2*pi*k/ns)*r, z+sin(2*pi*k/ns)*r) for k in range(ns)]
    for i in range(n):
        j = (i+1) % n; c = coupe((P[i][0]+P[j][0])/2, (P[i][1]+P[j][1])/2) if coupe else 0; F.setdefault(c, []).extend((i*ns+k, j*ns+k, j*ns+(k+1) % ns, i*ns+(k+1) % ns) for k in range(ns))
    R = {}
    for c, f in F.items(): me = bpy.data.meshes.new('a'); me.from_pydata(V, [], f); R[c] = ob(me, m, loc, rot)
    return R
def arrondi(P, r, n=7):
    # coins du contour arrondis (rayon r, limité par la longueur des côtés)
    Q = []
    for i, p in enumerate(P):
        p = Vector(p); a = Vector(P[i-1])-p; b = Vector(P[(i+1) % len(P)])-p; k = min(r, a.length*.45, b.length*.45); a = p+a.normalized()*k; b = p+b.normalized()*k
        Q += [tuple(a.lerp(p, t/n).lerp(p.lerp(b, t/n), t/n)) for t in range(n+1)]
    return Q
def noeuds():
    m = bpy.data.materials.new('n'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); return m, nt, nt.nodes.new, nt.links.new
def vitre(C, a=.15, c='#a9f0ff', noir=0., reflet=False):
    # paroi sans grain : émission + transparence, donc aucun tirage au hasard
    m, nt, N, L = noeuds(); g = N('ShaderNodeNewGeometry'); s = N('ShaderNodeSeparateXYZ'); L(g.outputs['Position'], s.inputs[0]); tr = N('ShaderNodeBsdfTransparent'); em = N('ShaderNodeEmission'); mx = N('ShaderNodeMixShader'); out = N('ShaderNodeOutputMaterial')
    r = N('ShaderNodeMapRange'); L(s.outputs[2], r.inputs[0]); r.interpolation_type = 'SMOOTHSTEP'; r.inputs[1].default_value = -1.2; r.inputs[2].default_value = -.30; r.inputs[3].default_value = 1.; r.inputs[4].default_value = 0.
    al = N('ShaderNodeMath'); al.operation = 'MULTIPLY_ADD'; L(r.outputs[0], al.inputs[0]); al.inputs[1].default_value = noir; al.inputs[2].default_value = a
    vi = N('ShaderNodeMath'); vi.operation = 'MULTIPLY'; vi.use_clamp = True; L(r.outputs[0], vi.inputs[0]); vi.inputs[1].default_value = 6.; co = N('ShaderNodeMix'); co.data_type = 'RGBA'; L(vi.outputs[0], co.inputs[0]); co.inputs[6].default_value = (*lin(c), 1); co.inputs[7].default_value = (*lin('#3d0a5e' if noir else c), 1); fa, fc = al.outputs[0], co.outputs[2]
    if reflet:
        d = N('ShaderNodeMath'); d.operation = 'MULTIPLY_ADD'; L(s.outputs[2], d.inputs[0]); d.inputs[1].default_value = -.45; L(s.outputs[0], d.inputs[2]); q = N('ShaderNodeMapRange'); L(d.outputs[0], q.inputs[0]); q.inputs[1].default_value = -1.4; q.inputs[2].default_value = 1.4; rp = N('ShaderNodeValToRGB'); L(q.outputs[0], rp.inputs[0]); e = rp.color_ramp.elements; e[0].color = e[1].color = (0, 0, 0, 1)
        for p, v in ((.235, 0), (.25, 1), (.345, 1), (.36, 0), (.395, 0), (.41, .8), (.435, .8), (.45, 0)): x = e.new(p); x.color = (v, v, v, 1)
        b = N('ShaderNodeMath'); b.operation = 'MULTIPLY_ADD'; L(rp.outputs[0], b.inputs[0]); b.inputs[1].default_value = .20; L(fa, b.inputs[2]); w = N('ShaderNodeMix'); w.data_type = 'RGBA'; L(rp.outputs[0], w.inputs[0]); L(fc, w.inputs[6]); w.inputs[7].default_value = (1, 1, 1, 1); fa, fc = b.outputs[0], w.outputs[2]
    L(fc, em.inputs[0]); L(fa, mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); me = bpy.data.meshes.new('v'); me.from_pydata(C, [], [(0, 1, 2, 3)]); o = ob(me, m, lisse=False); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; return o
def lueur(c, f=1.):
    m, nt, N, L = noeuds(); e = N('ShaderNodeEmission'); e.inputs[0].default_value = (*lin(c), 1); e.inputs[1].default_value = f; o = N('ShaderNodeOutputMaterial'); L(e.outputs[0], o.inputs[0]); return m
def trappe():
    j = mat('#ffcf14', .26, .7); D, A, B = [], [], []; h, b, k = 1.08, -1.2, .775
    R = anneau(carre(.84, .22), .13, j, h, lambda x, y: 'd' if y > .42 else 'a'); D.append(R['d']); B.append(R['a'])
    for x in (-1, 1):
        for y in (-1, 1): (A if y < 0 else D).append(tour([(0, h), (.095, h)]+[(.095, h-(h-b)*i/6) for i in range(1, 7)]+[(.095*cos(pi/2*i/8), b-.095*sin(pi/2*i/8)) for i in range(1, 9)], j, (x*k, y*k, 0)))
    D.append(vitre([(-k, k, b), (k, k, b), (k, k, h), (-k, k, h)], .16, noir=.80)); D += [vitre([(x*k, -k, b), (x*k, k, b), (x*k, k, h), (x*k, -k, h)], .13, noir=.80) for x in (-1, 1)]
    D.append(bloc((2*k, 2*k, .05), (0, 0, b), lueur('#2b0636'), .01)); A.append(vitre([(-k, -k, b), (k, -k, b), (k, -k, h), (-k, -k, h)], .10, reflet=True)); A.append(bloc((2*k, .035, .035), (0, -k, b), lueur('#8be9ff'), .008))
    A.append(forme(arrondi([(-.14, .40), (.14, .40), (.14, .05), (.37, .05), (0, -.40), (-.37, .05), (-.14, .05)], .08), .045, j, (0, -k-.095, -.26), b=.045)); return D, A, B
def rend_trappe(t):
    sc = neuf(); M.clear(); D, A, B = trappe(); cadre(sc, (t, t), 25, -14, 130)
    for n, cache in (('trappe_dos', A), ('trappe', D)):
        for o in D+A+B: o.visible_camera = o not in cache
        sc.render.filepath = OUT+n+'.png'; bpy.ops.render.render(write_still=True)
def etoile(c, n, R, m, h=.13, tour_=0.):
    # étoile bombée d'un seul tenant, qui épouse la rondeur du flanc
    P = [Vector(p) for p in arrondi([((R if i % 2 == 0 else R*.52)*cos(pi/2+pi*i/5), (R if i % 2 == 0 else R*.52)*sin(pi/2+pi*i/5)) for i in range(10)], R*.17, 9)]; N, T = len(P), 14
    V = [(0, 0, h)]+[(p.x*t, p.y*t, h*(1-t**3.2)**.5-.38*(p*t).length_squared) for t in [(i/T)**.75 for i in range(1, T+1)] for p in P]; V += [(p.x, p.y, -.16-.38*p.length_squared) for p in P]
    F = [(0, 1+i, 1+(i+1) % N) for i in range(N)]+[(1+q*N+i, 1+(q+1)*N+i, 1+(q+1)*N+(i+1) % N, 1+q*N+(i+1) % N) for q in range(T) for i in range(N)]
    me = bpy.data.meshes.new('e'); me.from_pydata(V, [], F); o = ob(me, m, c); n = Vector(n).normalized(); x = Vector((0, 0, 1)).cross(n).normalized(); y = n.cross(x); o.matrix_world = Matrix.Translation(c) @ Matrix((x, y, n)).transposed().to_4x4() @ Matrix.Rotation(tour_, 4, 'Z'); return o
FENTE = None
def cochon():
    global FENTE, REPERE
    p = mat('#ff55b8', .24, .8); f = mat('#e2349a', .3, .6); s = mat('#a3126b', .45, .3); j = mat('#ffcf14', .24, .7); a, b, c = 1.29, 1.20, 1.27
    boulef(1, (0, 0, 0), p, (a, b, c))
    for x in (-.58, .60):
        for y in (-.50, .50): tour([(.33*sin(pi/2*i/8), .82+.36*cos(pi/2*i/8)) for i in range(9)]+[(.33, .10)]+[(.25+.08*cos(pi/2*i/6), .08-.08*sin(pi/2*i/6)) for i in range(7)]+[(0, 0)], p, (x, y, -1.60)); tour([(.30, .24), (.345, .235), (.352, .2), (.352, .08)]+[(.265+.087*cos(pi/2*i/6), .07-.087*sin(pi/2*i/6)) for i in range(7)]+[(0, -.017)], f, (x, y, -1.60))
    # fente : cadre jaune d'un seul tenant, fond noir en retrait
    th = rad(15); FENTE = Vector((0, -b*sin(th), c*cos(th))); n = Vector((0, sin(th)/b*-1, cos(th)/c)).normalized(); rx = math.atan2(-n.y, n.z)+rad(6); G = Matrix.Translation(FENTE+n*.045) @ Matrix.Rotation(rx, 4, 'X')
    for o in (list(anneau(stade(.38, .205), .085, j).values())+[forme(stade(.38, .205), .12, j, (0, 0, -.16), (0, 0, 0), .06), forme(stade(.38, .175), .004, lueur('#1a0326'), (0, 0, .025), (0, 0, 0), .001)]): o.matrix_world = G @ o.matrix_world if o.type == 'MESH' else G @ Matrix.Translation(o.location)
    FENTE = G @ Vector((0, 0, .03)); REPERE = G.copy()
    # étoile du flanc
    q = Vector((.27, 0, .02)); q.y = -b*(1-(q.x/a)**2-(q.z/c)**2)**.5; etoile(q+Vector((0, 0, 0)), (q.x/a**2, q.y/b**2, q.z/c**2), .50, j, .13, rad(-6))
    # queue en tire-bouchon
    Q = [(1.10, -.18, .18), (1.27, -.20, .22)]+[(1.33+.42*i/22, -.22+.15*sin(2*pi*1.75*i/22), .30+.16*i/22-.15*cos(2*pi*1.75*i/22)) for i in range(23)]; tube(Q, .085, p, [1.15, 1.1]+[1-.35*i/22 for i in range(23)], 6); boulef(.085*.65, Q[-1], p)
    # tête tournée vers nous
    av = set(bpy.context.scene.objects); boulef(1, (0, 0, 0), p, (.90, .82, .80))
    g = tour([(0, .20), (.24, .20)]+[(.27+.09*sin(pi/2*i/8), .11+.09*cos(pi/2*i/8)) for i in range(9)]+[(.37, -.25)], p, (0, -.80, -.14), (pi/2, 0, 0)); g.scale = (1.06, .84, 1)
    [boulef(.075, (x*.14, -1.0, -.13), s, (.82, .35, 1.3)) for x in (-1, 1)]; [oeil((x*.37, -.62, .27), .28, (0, 0), (.24-x*.05, -1, .20)) for x in (-1, 1)]
    tube([(x, -.82*(1-(x/.9)**2-(z/.8)**2)**.5-.004, z) for x, z in ((-.45, -.33), (-.27, -.49), (0, -.56), (.27, -.49), (.45, -.33))], .03, s, [.7, 1, 1, 1, .7])
    for x in (-1, 1): T = arrondi([(-.25, -.12), (.25, -.12), (.05*x, .40)], .17); forme(T, .05, p, (x*.56, -.12, .62), (pi/2-.25, x*rad(26), 0), .055); forme([(u*.56, v*.56+.02) for u, v in T], .02, f, (x*.56, -.215, .635), (pi/2-.25, x*rad(26), 0), .03)
    e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e)
    for o in list(bpy.context.scene.objects):
        if o not in av and o is not e: o.parent = e
    e.location = (-1.0, -.66, -.16); e.rotation_euler = (rad(-13), 0, rad(-40)); return dict(az=-24, el=21)
def rend_cochon(t):
    sc = neuf(); M.clear(); r = cochon(); cadre(sc, (t, t), r['el'], r['az'], marge=1.03, axe=FENTE); bpy.context.view_layer.update()
    from bpy_extras.object_utils import world_to_camera_view as w; v = w(sc, sc.camera, FENTE); print('FENTE % largeur', round(v.x*100, 2), '% hauteur (depuis le haut)', round((1-v.y)*100, 2), flush=True)
    for k, P in (('ouverture', [(x*.555, y*.12, .03) for x in (-1, 1) for y in (0,)]+[(0, .12, .06), (0, -.12, .06)]), ('cadre', [(x*.67, 0, 0) for x in (-1, 1)])):
        for p in P: v = w(sc, sc.camera, REPERE @ Vector(p)); print('  fente', k, p, round(v.x*100, 1), round((1-v.y)*100, 1), flush=True)
    sc.render.filepath = OUT+'cochon.png'; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    import time
    for n in sys.argv[1].split(','):
        t = time.time(); (rend_trappe if n == 'trappe' else rend_cochon)(int(os.environ.get('TAILLE', 520))); print('ok', n, round(time.time()-t, 1), flush=True)
    os._exit(0)
