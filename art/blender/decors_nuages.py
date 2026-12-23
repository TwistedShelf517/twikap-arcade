# Trois nuages en 3D (blancs, fond transparent), colorés ensuite par decors2d.py selon le thème : python3 decors_nuages.py <dossier absolu>
import bpy, bmesh, math, sys
from mathutils import Vector
O = sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
m = bpy.data.materials.new('n'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.9, .9, .9, 1); b.inputs['Roughness'].default_value = 1
N = [ # boules (x, avancée vers la caméra, hauteur, rayon) : grosses au milieu, petites aux bouts
 ((-2.35, 0, .25, .50), (-1.65, -.1, .55, .78), (-.65, 0, 1.15, 1.10), (.55, .1, .95, .95), (1.45, -.1, .62, .80), (2.2, 0, .28, .55), (-1.1, -.7, .30, .70), (.1, -.8, .42, .82), (1.0, -.7, .25, .62)),
 ((-3.2, 0, .18, .42), (-2.5, 0, .42, .66), (-1.55, .1, .70, .82), (-.45, 0, .55, .74), (.55, 0, .98, .98), (1.65, .1, .60, .78), (2.5, 0, .35, .58), (3.2, 0, .15, .40), (-1.9, -.7, .2, .55), (-.1, -.8, .30, .70), (1.2, -.7, .25, .64), (-1.0, -.6, .15, .5)),
 ((-1.55, 0, .22, .46), (-.85, 0, .62, .76), (.15, .1, .92, .92), (1.05, 0, .48, .66), (1.65, 0, .18, .42), (-.35, -.7, .28, .62), (.6, -.7, .25, .58))]
def nuage(l):
    bm = bmesh.new()
    for x, y, z, r in l: q = bmesh.new(); bmesh.ops.create_icosphere(q, subdivisions=5, radius=r); [setattr(v, 'co', v.co + Vector((x, y, z))) for v in q.verts]; me = bpy.data.meshes.new('t'); q.to_mesh(me); bm.from_mesh(me); q.free()
    me = bpy.data.meshes.new('nuage'); bm.to_mesh(me); bm.free(); me.materials.append(m); o = bpy.data.objects.new('nuage', me); S.collection.objects.link(o)
    d = o.modifiers.new('r', 'REMESH'); d.mode = 'VOXEL'; d.voxel_size = .035; d.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 5; s.factor = .5
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); bm = bmesh.new(); bm.from_mesh(bpy.data.meshes.new_from_object(e)); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, .02), plane_no=(0, 0, 1), clear_inner=True); f = bpy.data.meshes.new('f'); bm.to_mesh(f); bm.free(); f.shade_smooth(); f.materials.clear(); f.materials.append(m); o.modifiers.clear(); o.data = f; return o
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.30, .30, .30, 1)
l = bpy.data.lights.new('l', 'SUN'); l.energy = 1.9; l.angle = .4; lo = bpy.data.objects.new('l', l); S.collection.objects.link(lo); lo.rotation_euler = (math.radians(24), math.radians(-38), 0)
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; co = bpy.data.objects.new('c', c); S.collection.objects.link(co); co.rotation_euler = (math.pi / 2, 0, 0); S.camera = co
r = S.render; r.engine = 'CYCLES'; S.cycles.samples = 24; S.cycles.use_denoising = True; S.cycles.max_bounces = 2; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; r.resolution_x, r.resolution_y = 640, 300
for i, (l, L) in enumerate(zip(N, (6.0, 7.5, 4.3))):
    o = nuage(l); c.ortho_scale = L; co.location = (0, -12, L * 300 / 640 / 2 - .06); r.filepath = f'{O}/nuage{i}.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
