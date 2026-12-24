# photo d'un objet : caméra sans perspective, levée de ev degrés ; cadre = (centre x, centre y, côté) en unités Blender, comme dans jeux2d/pack.py
def photo(nom, path, res=512, ev=20., marge=1.06, cadre=None, q=90, fmt='PNG'):
    sc = bpy.data.scenes['TWIKAP village 1']; bpy.context.window.scene = sc if bpy.context.window else sc; e = rad(ev); up = Vector((0, sin(e), cos(e))); vue = Vector((0, cos(e), -sin(e)))
    c = bpy.data.objects.get('cam_photo')
    if not c: c = bpy.data.objects.new('cam_photo', bpy.data.cameras.new('cam_photo')); sc.collection.objects.link(c)
    if not cadre:
        P = [o.matrix_world @ Vector(b) for o in bpy.data.collections[nom].all_objects if o.type == 'MESH' for b in o.bound_box]; X = [p.x for p in P]; Y = [p.dot(up) for p in P]; cadre = ((min(X)+max(X))/2, (min(Y)+max(Y))/2, max(max(X)-min(X), max(Y)-min(Y))*marge)
    c.data.type = 'ORTHO'; c.data.ortho_scale = cadre[2]; c.data.clip_end = 200; c.location = Vector((1, 0, 0))*cadre[0]+up*cadre[1]-vue*50; c.rotation_euler = (pi/2-e, 0, 0); sc.camera = c
    r = sc.render; r.resolution_x = r.resolution_y = res; r.resolution_percentage = 100; r.film_transparent = True; r.image_settings.file_format = fmt; r.image_settings.color_mode = 'RGBA'; r.filepath = path; bpy.ops.render.render(write_still=True, scene=sc.name)
