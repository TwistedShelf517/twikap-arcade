# v2 atelier « jeux » : outils communs (trait plus épais pour les petites tailles, lumière réglable, poses)
KO = 1.
_fin1 = fin
def fin(name, bm, mats, loc=(0, 0, 0), rot=(0, 0, 0), **k):
    o = k.get('out'); o = (OUT if o is None else o)*KO; k['out'] = o; ob = _fin1(name, bm, mats, loc, rot, **k)
    if o: ob.data.materials[len(ob.data.materials)-1] = bpy.data.materials['TWK_j_ligne']
    return ob
def mats_v():
    old = bpy.data.materials.get('TWK_j_ligne')
    if old: bpy.data.materials.remove(old)
    m = bpy.data.materials['TWK_ligne'].copy(); m.name = 'TWK_j_ligne'; next(n for n in m.node_tree.nodes if n.type == 'EMISSION').inputs[0].default_value = l4('#2b1420')
    G = dict(gloss=.45); GG = dict(gloss=.8); P = dict(var=0, rvar=0); L = lambda k: dict(var=0, rvar=0, glow=k)
    for n, c, k in (('peau', '#f7bd8d', {}), ('chev', '#4b2a1e', {}), ('casq', '#12c9a4', G), ('casqf', '#0a9a80', G), ('orange', '#ff8a1c', {}), ('jaune', '#ffcb22', G), ('jaunef', '#e59a12', {}), ('bleu', '#2f6cf0', {}), ('bleuf', '#1f4bc0', {}), ('blanc', '#ffffff', {}), ('gris', '#9aa3b5', G), ('grisf', '#5b6478', G), ('noir', '#241a2c', G), ('rouge', '#f0323c', G), ('rougef', '#a81c30', G), ('rose', '#ff5f9e', {}), ('joue', '#ff8f8f', {}), ('vert', '#3fc24d', G), ('vertc', '#97e35c', G), ('vertf', '#1f8f42', G),
                    ('violet', '#9b4dff', GG), ('violetf', '#6a28d9', G), ('terra', '#ff8a3a', GG), ('glac', '#3f93ff', GG), ('sang', '#ee2f4a', GG), ('os', '#fff2d2', {}), ('cyan', '#27c8f2', G), ('lilas', '#c79bff', {}), ('lilasf', '#8f5fe0', {}), ('aub', '#5a2a63', {}), ('peau2', '#d99a6c', {}), ('or', '#ffc01e', dict(gloss=.75)), ('orf', '#e08c0c', G), ('orc', '#ffe58a', G),
                    ('acier', '#c7d0de', dict(gloss=.7)), ('acierf', '#7c879c', G), ('nuit', '#2a2f52', G)): toon('j_'+n, c, **{**dict(var=.015, rvar=0), **k})
    for n, c, k in (('encre', '#2b1420', 1.), ('lum', '#fff6c8', .9), ('feu', '#ff7a1a', .75), ('feuj', '#ffd23a', .85), ('lcy', '#8ff4ff', .9), ('lro', '#ff5fae', .85), ('lbl', '#ffffff', 1.)): toon('j_'+n, c, **L(k))
def pj(p, j):
    # travail libre : trait, lumière (sol = direction), cadre fixe, image PNG
    g = globals(); g['KO'] = j.get('trait', 1.); g['ROT'] = j.get('yaw', 0); nom = 's_'+j['key']; begin(nom, (0, 0, 0), j.get('yaw', 0), 1.); so = bpy.data.objects['TWK_soleil']; r0, e0, a0 = so.rotation_euler.copy(), so.data.energy, so.data.angle; w = next(n for n in bpy.data.worlds['TWK_ciel'].node_tree.nodes if n.type == 'BACKGROUND').inputs[1]; w0 = w.default_value
    try:
        g[j['f']](*j.get('args', []), **j.get('kw', {}))
        if j.get('sol'): so.rotation_euler = Vector(j['sol']).to_track_quat('-Z', 'Y').to_euler()
        if j.get('jour'): so.data.energy = j['jour']
        if j.get('ciel'): w.default_value = j['ciel']
        photo(nom, p.rsplit('.', 1)[0]+'.png', res=j.get('res', 384), ev=j.get('ev', 8.), marge=j.get('marge', 1.05), cadre=j.get('cadre'), fmt='PNG')
    finally: so.rotation_euler = r0; so.data.energy = e0; so.data.angle = a0; w.default_value = w0; g['KO'] = 1.
def d_(a): a = rad(a); return Vector((0, -sin(a), -cos(a)))
def pose_au_sol(h=0.): zm = min(zminmax(o)[0] for o in CUR['list']); tourne(CUR['list'], (0, 0, 0), (0, 0, 0), (0, 0, h-zm))
def etire(ob, f):
    # déforme une forme déjà faite : f(x, y, z) -> (x, y, z)
    for v in ob.data.vertices: v.co = Vector(f(*v.co))
    ob.data.update(); return ob

def _lettre(t, size, depth, mat, loc, rot, off):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = t; cu.size = size; cu.extrude = depth; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.resolution_u = 6; cu.offset = off
    for p in ('/usr/share/fonts/truetype/google-fonts/ofl/archivoblack/ArchivoBlack-Regular.ttf', 'C:\\Windows\\Fonts\\ariblk.ttf', 'C:\\Windows\\Fonts\\arialbd.ttf'):
        if os_.path.exists(p): cu.font = bpy.data.fonts.load(p, check_existing=True); break
    o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = o.evaluated_get(dg).to_mesh(); bm = bmesh.new(); bm.from_mesh(me); o.evaluated_get(dg).to_mesh_clear(); bpy.data.objects.remove(o, do_unlink=True)
    for f in bm.faces: f.material_index = 0
    X = [v.co.x for v in bm.verts]; Y = [v.co.y for v in bm.verts]; c = Vector(((min(X)+max(X))/2, (min(Y)+max(Y))/2, 0))
    for v in bm.verts: v.co -= c
    return fin('texte', bm, mat, loc, rot, out=0, angle=35)
def lettre(t, size, depth, mat, loc, rot=(pi/2, 0, 0), out=.03):
    # lettre plate, contour = la même lettre plus grasse juste derrière (net à petite taille, sans défaut de maillage)
    n = Euler(rot).to_matrix()@Vector((0, 0, 1)); L = Vector(loc); _lettre(t, size, depth*.7, 'j_encre', L-n*depth*.5, rot, size*.012+out*KO); return _lettre(t, size, depth, mat, L+n*depth*.35, rot, size*.012)
def rocheux(R0, sub, C, g, prof=.13, bord=.035, sq=(1, 1, 1), fonce=.60, mat='j_ro1', out=.024, bas=None):
    # caillou : bosses, cratères plus sombres (couleur par point) ; C = [(direction, rayon)], g = bruit(direction)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.); lay = bm.verts.layers.float_color.new('Col')
    for w in bm.verts:
        d = w.co.normalized(); k = 1+g(d); s = 1.
        for q, r in C:
            a = d.angle(q)/r
            if a < 1: k -= prof*r/.3*(1-a**3); s = min(s, fonce+(1-fonce)*max(0, min(1, (a-.62)/.30)))
            elif a < 1.3: k += bord*(1.3-a)/.3; s *= 1+.10*(1.3-a)/.3
        p = d*R0*k; w.co = Vector((p.x*sq[0], p.y*sq[1], p.z*sq[2])); w[lay] = (s, s*.98, min(1.2, s*1.04), 1)
    return fin('roc', bm, mat, angle=80, out=out)
