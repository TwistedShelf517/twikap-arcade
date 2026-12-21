
import bpy, bmesh, math, random
from math import pi, sin, cos, radians as rad
from mathutils import Vector, Matrix, Euler

OUT = .017
R = random.Random(11)
CUR = {"coll": None, "root": None}

def srgb(c):
    if isinstance(c, str):
        c = c.lstrip('#'); return [int(c[i:i+2], 16)/255 for i in (0, 2, 4)]
    return list(c[:3])
def lin(c): return [(x/12.92) if x <= .04045 else ((x+.055)/1.055)**2.4 for x in srgb(c)]
def l4(c): return (*lin(c), 1)

def toon(name, base, var=.05, rvar=.05, scale=5., stretch=(1, 1, 1), gloss=0., glow=0., vcol=False, grad=None):
    old = bpy.data.materials.get('TWK_'+name)
    if old: bpy.data.materials.remove(old)
    m = bpy.data.materials.new('TWK_'+name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links; N.clear()
    def nd(t, **k):
        n = N.new(t)
        for a, b in k.items(): setattr(n, a, b)
        return n
    def mth(op, a, b=None):
        n = nd('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    out = nd('ShaderNodeOutputMaterial'); em = nd('ShaderNodeEmission'); L.new(em.outputs[0], out.inputs[0])
    tc = nd('ShaderNodeTexCoord')
    if grad:
        sp = nd('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
        g = nd('ShaderNodeValToRGB'); e = g.color_ramp.elements
        e[0].position, e[0].color = grad[0][0], l4(grad[0][1]); e[1].position, e[1].color = grad[-1][0], l4(grad[-1][1])
        for p, c in grad[1:-1]: x = e.new(p); x.color = l4(c)
        L.new(sp.outputs['Z'], g.inputs[0]); col = g.outputs[0]
    else:
        rg = nd('ShaderNodeRGB'); rg.outputs[0].default_value = l4(base); col = rg.outputs[0]
        if vcol:
            at = nd('ShaderNodeAttribute', attribute_name='Col'); mx = nd('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mx.inputs[0].default_value = 1
            L.new(col, mx.inputs[6]); L.new(at.outputs['Color'], mx.inputs[7]); col = mx.outputs[2]
    if var or rvar:
        mp = nd('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; L.new(tc.outputs['Object'], mp.inputs[0])
        nz = nd('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 3; L.new(mp.outputs[0], nz.inputs['Vector'])
        oi = nd('ShaderNodeObjectInfo')
        v = mth('ADD', mth('MULTIPLY', mth('SUBTRACT', nz.outputs[0], .5), var*4), mth('MULTIPLY', mth('SUBTRACT', oi.outputs['Random'], .5), rvar*2))
        hs = nd('ShaderNodeHueSaturation'); L.new(mth('ADD', v, 1.), hs.inputs['Value']); L.new(col, hs.inputs['Color']); col = hs.outputs[0]
    oc = nd('ShaderNodeObjectInfo'); ml = nd('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); ml.inputs[0].default_value = 1; L.new(col, ml.inputs[6]); L.new(oc.outputs['Color'], ml.inputs[7]); col = ml.outputs[2]
    df = nd('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value = (1, 1, 1, 1)
    sr = nd('ShaderNodeShaderToRGB'); L.new(df.outputs[0], sr.inputs[0]); bw = nd('ShaderNodeRGBToBW'); L.new(sr.outputs[0], bw.inputs[0])
    ao = nd('ShaderNodeAmbientOcclusion', samples=12); ao.inputs['Distance'].default_value = .3
    val = mth('MULTIPLY', mth('MULTIPLY', bw.outputs[0], .72), mth('ADD', mth('MULTIPLY', ao.outputs['AO'], .6), .4))
    sh = nd('ShaderNodeValToRGB'); e = sh.color_ramp.elements; sh.color_ramp.interpolation = 'LINEAR'
    e[0].position, e[0].color = .05, (.17, .10, .20, 1); e[1].position, e[1].color = 1., (1.12, 1.10, 1.02, 1)
    for p, c in ((.20, (.38, .27, .44, 1)), (.33, (.50, .38, .55, 1)), (.45, (.93, .91, .92, 1)), (.62, (1, 1, 1, 1))): x = e.new(p); x.color = c
    L.new(val, sh.inputs[0])
    mm = nd('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY', clamp_result=False); mm.inputs[0].default_value = 1; L.new(col, mm.inputs[6]); L.new(sh.outputs[0], mm.inputs[7])
    hf = nd('ShaderNodeMapRange'); hf.inputs[1].default_value = .66; hf.inputs[2].default_value = 1.; hf.inputs[3].default_value = 0; hf.inputs[4].default_value = .26; L.new(val, hf.inputs[0])
    hm = nd('ShaderNodeMix', data_type='RGBA'); L.new(hf.outputs[0], hm.inputs[0]); L.new(mm.outputs[2], hm.inputs[6]); hm.inputs[7].default_value = l4('#fff3c4')
    fin_ = hm.outputs[2]
    if gloss:
        gl = nd('ShaderNodeBsdfAnisotropic') if hasattr(bpy.types, 'ShaderNodeBsdfAnisotropic') else nd('ShaderNodeBsdfGlossy')
        gl.inputs['Roughness'].default_value = .28; s2 = nd('ShaderNodeShaderToRGB'); L.new(gl.outputs[0], s2.inputs[0]); b2 = nd('ShaderNodeRGBToBW'); L.new(s2.outputs[0], b2.inputs[0])
        r2 = nd('ShaderNodeMapRange'); r2.inputs[1].default_value = .75; r2.inputs[2].default_value = 1.6; r2.inputs[3].default_value = 0; r2.inputs[4].default_value = gloss; L.new(b2.outputs[0], r2.inputs[0])
        g2 = nd('ShaderNodeMix', data_type='RGBA'); L.new(r2.outputs[0], g2.inputs[0]); L.new(fin_, g2.inputs[6]); g2.inputs[7].default_value = (1, 1, 1, 1); fin_ = g2.outputs[2]
    if glow:
        g3 = nd('ShaderNodeMix', data_type='RGBA'); g3.inputs[0].default_value = glow; L.new(fin_, g3.inputs[6]); L.new(col, g3.inputs[7]); fin_ = g3.outputs[2]
    L.new(fin_, em.inputs[0]); return m

def ligne(color='#4a2a1a'):
    old = bpy.data.materials.get('TWK_ligne')
    if old: bpy.data.materials.remove(old)
    m = bpy.data.materials.new('TWK_ligne'); m.use_nodes = True; N = m.node_tree.nodes; N.clear()
    o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = l4(color); m.node_tree.links.new(e.outputs[0], o.inputs[0])
    m.use_backface_culling = True
    if hasattr(m, 'use_backface_culling_shadow'): m.use_backface_culling_shadow = True
    return m

def fin(name, bm, mats, loc=(0, 0, 0), rot=(0, 0, 0), bev=0, bseg=2, angle=50, out=None, remesh=0):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bev:
        es = [e for e in bm.edges if e.is_manifold and e.calc_face_angle(0) > rad(30)]
        bmesh.ops.bevel(bm, geom=es, offset=bev, segments=bseg, profile=.6, affect='EDGES', clamp_overlap=True)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    mats = [mats] if isinstance(mats, str) else list(mats)
    for m in mats: me.materials.append(bpy.data.materials['TWK_'+m])
    o = OUT if out is None else out
    if o: me.materials.append(bpy.data.materials['TWK_ligne'])
    me.shade_smooth(); me.set_sharp_from_angle(angle=rad(angle))
    ob = bpy.data.objects.new(name, me); CUR['coll'].objects.link(ob); ob.parent = CUR['root']
    ob.location = loc; ob.rotation_euler = rot
    if remesh:
        r = ob.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = remesh; r.use_smooth_shade = True
        s = ob.modifiers.new('s', 'SMOOTH'); s.iterations = 6; s.factor = .5
    elif bev: w = ob.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    if o:
        s = ob.modifiers.new('o', 'SOLIDIFY'); s.thickness = o; s.offset = 1; s.use_flip_normals = True; s.use_rim = False; s.material_offset = len(mats)
    return ob

def box(size, loc, mat, rot=(0, 0, 0), bev=.02, taper=1., out=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        k = taper if v.co.z > 0 else 1.
        v.co = Vector((v.co.x*size[0]*k, v.co.y*size[1]*k, v.co.z*size[2]))
    return fin('box', bm, mat, loc, rot, bev=bev, out=out)

def cyl(r1, r2, h, loc, mat, rot=(0, 0, 0), seg=24, bev=.015, out=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=max(r2, .0001), depth=h)
    for v in bm.verts: v.co.z += h/2
    return fin('cyl', bm, mat, loc, rot, bev=bev, out=out)

def ball(r, loc, mat, sq=(1, 1, 1), rot=(0, 0, 0), out=None, u=20, v=12):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=r)
    for x in bm.verts: x.co = Vector((x.co.x*sq[0], x.co.y*sq[1], x.co.z*sq[2]))
    return fin('ball', bm, mat, loc, rot, out=out, angle=80)

def lathe(prof, mat, loc=(0, 0, 0), rot=(0, 0, 0), seg=28, out=None, angle=50):
    bm = bmesh.new(); rings = []
    for r, z in prof:
        rings.append([bm.verts.new((0, 0, z))] if r < 1e-4 else [bm.verts.new((r*cos(2*pi*i/seg), r*sin(2*pi*i/seg), z)) for i in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i+1) % seg
            if len(a) == 1 and len(b) == 1: continue
            if len(a) == 1: bm.faces.new((a[0], b[j], b[i]))
            elif len(b) == 1: bm.faces.new((a[i], a[j], b[0]))
            else: bm.faces.new((a[i], a[j], b[j], b[i]))
    return fin('lathe', bm, mat, loc, rot, out=out, angle=angle)

def tube(pts, r, mat, seg=8, closed=False, out=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    pts = [Vector(p) for p in pts]; bm = bmesh.new(); rings = []; n = len(pts); up = None
    for i, p in enumerate(pts):
        a = pts[(i-1) % n] if (closed or i > 0) else p; b = pts[(i+1) % n] if (closed or i < n-1) else p
        t = (b-a).normalized()
        if up is None: up = t.orthogonal().normalized()
        up = (up - t*up.dot(t)).normalized(); s = t.cross(up); rr = r[i] if isinstance(r, (list, tuple)) else r
        rings.append([bm.verts.new(p + up*rr*cos(2*pi*k/seg) + s*rr*sin(2*pi*k/seg)) for k in range(seg)])
    for i in range(n if closed else n-1):
        a, b = rings[i], rings[(i+1) % n]
        for k in range(seg): bm.faces.new((a[k], a[(k+1) % seg], b[(k+1) % seg], b[k]))
    if not closed: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    return fin('tube', bm, mat, loc, rot, out=out)

def poly(pts, depth, mat, loc=(0, 0, 0), rot=(0, 0, 0), bev=.0, out=None):
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts])
    g = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in g['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, depth))
    return fin('poly', bm, mat, loc, rot, bev=bev, out=out)

def bamboo(a, b, r, mat='bambou', n=4):
    a, b = Vector(a), Vector(b); h = (b-a).length; pr = [(0, 0)]
    for i in range(n):
        z0, z1 = h*i/n, h*(i+1)/n; pr += [(r*1.14, z0+.002), (r*1.14, z0+.02), (r, z0+.035), (r, z1-.012)]
    pr += [(r, h), (0, h)]
    return lathe(pr, mat, a, (b-a).to_track_quat('Z', 'Y').to_euler(), seg=12)

def clump(bm, lay, A, B, nrm, side, w1, w2, t, tint, tip=.35):
    ln = B-A; rows = []
    for f, w, k in ((0, w1, .8), (.45, (w1+w2)/2*1.03, .97), (.86, w2, 1.06), (1., w2*tip, 1.1)):
        c = A + ln*f + nrm*(t*.35*sin(pi*min(f*1.1, 1)))
        row = [c-side*w/2-nrm*t*.4, c-side*w/2+nrm*t*.25, c+nrm*t*.75, c+side*w/2+nrm*t*.25, c+side*w/2-nrm*t*.4]
        vs = []
        for p in row:
            v = bm.verts.new(p); v[lay] = (tint[0]*k, tint[1]*k, tint[2]*k, 1); vs.append(v)
        rows.append(vs)
    for a, b in zip(rows, rows[1:]):
        for i in range(5): bm.faces.new((a[i], a[(i+1) % 5], b[(i+1) % 5], b[i]))
    bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1])

def tints():
    k = R.uniform(.80, 1.10); return (k, k*R.uniform(.95, 1.02), k*R.uniform(.82, 1.0))

def thatch_round(r0, z0, r1, z1, n=18, layers=3, over=1.45, t=.07, mat='paille', loc=(0, 0, 0), skip=0., curve=.0):
    bm = bmesh.new(); lay = bm.verts.layers.float_color.new('Col')
    for L in range(layers):
        f0 = L/layers; f1 = (L+1)/layers
        for i in range(n):
            if R.random() < skip: continue
            a = 2*pi*(i+(L % 2)*.5+R.uniform(-.08, .08))/n; d = Vector((cos(a), sin(a), 0)); s = Vector((-sin(a), cos(a), 0))
            rb, zb = r0+(r1-r0)*f0, z0+(z1-z0)*f0; rt, zt = r0+(r1-r0)*min(1, f0+(f1-f0)*over), z0+(z1-z0)*min(1, f0+(f1-f0)*over)
            zb -= R.uniform(0, .05); rb += R.uniform(-.02, .03); zb += curve*(1-f0)
            A = d*rt+Vector((0, 0, zt)); B = d*rb+Vector((0, 0, zb)); ln = (B-A).normalized(); nr = s.cross(ln).normalized()
            if nr.z < 0: nr = -nr
            clump(bm, lay, A+nr*.02*(layers-L), B+nr*.02*(layers-L), nr, s, 2*pi*max(rt, .05)/n*1.25, 2*pi*rb/n*1.12, t, tints())
    return fin('chaume', bm, mat, loc, out=.010, angle=60)

def thatch_slope(p0, p1, q0, q1, n=9, layers=3, over=1.45, t=.07, mat='paille'):
    p0, p1, q0, q1 = map(Vector, (p0, p1, q0, q1)); bm = bmesh.new(); lay = bm.verts.layers.float_color.new('Col')
    for L in range(layers):
        f0 = L/layers; f1 = min(1, f0+over/layers)
        for i in range(n):
            u = (i+.5+(L % 2)*.25*(1 if i < n-1 else 0)+R.uniform(-.06, .06))/n
            lo = p0.lerp(p1, u); hi = q0.lerp(q1, u); B = lo.lerp(hi, f0); A = lo.lerp(hi, f1); B.z -= R.uniform(0, .05)
            s = (p1-p0).normalized(); ln = (B-A).normalized(); nr = s.cross(ln).normalized()
            if nr.z < 0: nr = -nr
            w0 = (p1-p0).length/n; w1 = (q1-q0).length/n; wb = w0+(w1-w0)*f0; wt = w0+(w1-w0)*f1
            clump(bm, lay, A+nr*.02*(layers-L), B+nr*.02*(layers-L), nr, s, max(wt, .03)*1.2, wb*1.14, t, tints())
    return fin('chaume', bm, mat, out=.010, angle=60)

def begin(name, pos, yaw=0., s=1.):
    old = bpy.data.collections.get(name)
    if old:
        for o in list(old.objects): bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(old)
    c = bpy.data.collections.new(name); bpy.data.scenes['TWIKAP village 1'].collection.children.link(c)
    e = bpy.data.objects.new('R_'+name, None); e.empty_display_size = .2; c.objects.link(e)
    e.location = pos; e.rotation_euler = (0, 0, rad(yaw)); e.scale = (s, s, s); CUR['coll'] = c; CUR['root'] = e
    R.seed(name); return e

def setup():
    sc = bpy.data.scenes.get('TWIKAP village 1') or bpy.data.scenes.new('TWIKAP village 1')
    sc.render.engine = 'BLENDER_EEVEE'; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.eevee.taa_render_samples = 48
    w = bpy.data.worlds.get('TWK_ciel') or bpy.data.worlds.new('TWK_ciel'); sc.world = w; w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = l4('#cfe3ff'); bg.inputs[1].default_value = .42
    for n in ('TWK_soleil', 'TWK_cam'):
        o = bpy.data.objects.get(n)
        if o: bpy.data.objects.remove(o, do_unlink=True)
    ld = bpy.data.lights.new('TWK_soleil', 'SUN'); ld.energy = 3.1; ld.angle = rad(9); lo = bpy.data.objects.new('TWK_soleil', ld); sc.collection.objects.link(lo)
    lo.rotation_euler = Vector((.62, .55, -.95)).to_track_quat('-Z', 'Y').to_euler(); lo.location = (0, 0, 8)
    cd = bpy.data.cameras.new('TWK_cam'); cd.type = 'ORTHO'; cd.ortho_scale = 2.8; co = bpy.data.objects.new('TWK_cam', cd); sc.collection.objects.link(co); sc.camera = co
    return sc

def shot(name, path, res=640, q=92, ev=36., vc=.68, dist=9.):
    sc = bpy.data.scenes['TWIKAP village 1']; r = bpy.data.objects['R_'+name]; co = sc.camera; e = rad(ev)
    tgt = Vector(r.location)+Vector((0, 0, vc/cos(e))); co.location = tgt+Vector((0, -cos(e), sin(e)))*dist; co.rotation_euler = (pi/2-e, 0, 0)
    co.data.clip_start = .1; co.data.clip_end = dist+3.2
    sc.render.resolution_x = sc.render.resolution_y = res; sc.render.resolution_percentage = 100
    im = sc.render.image_settings; im.file_format = 'WEBP'; im.color_mode = 'RGBA'; im.quality = q; sc.render.filepath = path
    bpy.ops.render.render(write_still=True, scene=sc.name)
