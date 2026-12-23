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
def cadre(sc, res, el=10, az=0, focale=70, marge=1.04):
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'CURVE', 'FONT') and not o.hide_render: e = o.evaluated_get(dg); me = e.to_mesh(); P += [e.matrix_world@v.co for v in me.vertices]; e.to_mesh_clear()
    lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); c = (lo+hi)/2; R = max((p-c).length for p in P)
    for f, pos, t, co in ((330, (3.2, -4.2, 4.6), 2.4, (1, .95, .88)), (300, (-3.4, 3.6, 3.6), 2.2, (.78, .84, 1)), (80, (-4., -4., 1.), 3.5, (1, .88, .95)), (70, (0, 0, 5.5), 4., (1, 1, 1))): lampe(c+Vector(pos)*R, c, f*R*R, t*R, co)
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); cam.lens = focale; a, e = rad(az), rad(el); fw = Vector((-sin(a)*cos(e), cos(a)*cos(e), -sin(e))); rt = Vector((cos(a), sin(a), 0)); up = rt.cross(fw); tx = 18/focale*(1 if res[0] >= res[1] else res[0]/res[1]); ty = tx*res[1]/res[0]; ctr = c.copy()
    for _ in range(6):
        l, h = .5, 60.
        for _ in range(28):
            d = (l+h)/2; q = [p-(ctr-fw*d) for p in P]; ok = all(v.dot(fw) > .05 and max(abs(v.dot(rt)/v.dot(fw)/tx), abs(v.dot(up)/v.dot(fw)/ty))*marge < 1 for v in q); l, h = (l, d) if ok else (d, h)
        d = h; q = [p-(ctr-fw*d) for p in P]; U = [v.dot(rt)/v.dot(fw)/tx for v in q]; W = [v.dot(up)/v.dot(fw)/ty for v in q]; ctr = ctr+rt*(max(U)+min(U))/2*tx*d*.9+up*(max(W)+min(W))/2*ty*d*.9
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
if __name__ == '__main__':
    import time
    for n in (TOUS+['pince', 'ferme'] if sys.argv[1] == 'tous' else sys.argv[1].split(',')):
        t = time.time()
        try: (decor(n == 'avant') if n in ('fond', 'avant') else jouet(n, int(os.environ.get('TAILLE', 760)))); print('ok', n, round(time.time()-t, 1), flush=True)
        except Exception:
            import traceback; print('ERREUR', n, traceback.format_exc()[-600:], flush=True)
    os._exit(0)
