# rendu_local.py <lot> <travaux.json> [i/n] : mêmes travaux et mêmes modules que l'atelier du PC, rendus ici sans carte graphique (voir RENDU_LOCAL.md)
import sys, os, json, time, traceback
import bpy
A = os.environ.get('MODS', '/home/claude/work/cartes'); L2 = '/mnt/user-data/outputs/atelier/lib'; LIBS = ('twk_lib.py', 'twk_b1.py', 'twk_b2.py', 'twk_b3.py', 'twk_b4.py', 'twk_b5.py', 'twk_b6.py', 'twk_b7.py', 'twk_b8.py', 'twk_photo.py')
def lire(n):
    for d in (A, L2):
        if os.path.exists(d+'/'+n): return open(d+'/'+n, encoding='utf-8').read()
    raise FileNotFoundError(n)
lot, f = sys.argv[1], sys.argv[2]; i, n = map(int, (sys.argv[3] if len(sys.argv) > 3 else '0/1').split('/')); J = json.load(open(f))[i::n]; D = '/home/claude/work/lots/'+lot; os.makedirs(D, exist_ok=True); NS = {}
def ns_pour(m):
    if m not in NS:
        ns = {}
        for x in LIBS: exec(compile(lire(x), x, 'exec'), ns)
        if not NS: ns['setup']()
        ns['poser'](); ns['lib'] = lambda q, g=ns: exec(compile(lire(q), q, 'exec'), g); exec(compile(lire(m), m, 'exec'), ns)
        ns['mats6']()
        for sc in bpy.data.scenes: sc.eevee.taa_render_samples = int(os.environ.get('ECH', 16))
        if 'mats_v' in ns: ns['mats_v']()
        NS[m] = ns
    return NS[m]
def vide():
    sc = bpy.data.scenes['TWIKAP village 1']
    for c in list(sc.collection.children):
        for o in list(c.objects): bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(c)
    for me in list(bpy.data.meshes):
        if me.users == 0: bpy.data.meshes.remove(me)
ko = 0
for j in J:
    t = time.time(); ext = '.glb' if j.get('glb') else '.png' if j.get('fmt') == 'PNG' else '.webp'; p = D+'/'+j['key']+ext
    try:
        ns = ns_pour(j['mod']); vide()
        if j.get('libre'): ns[j['fn']](p, j)
        else:
            nom = 's_'+j['key']; ns['begin'](nom, (0, 0, 0), j.get('yaw', -25), 1.); ns[j['fn']](*j.get('args', []))
            if j.get('glb'): ns['exporte'](nom, p)
            else: ns['photo'](nom, p, res=j.get('res', 512), ev=j.get('ev', 20.), marge=j.get('marge', 1.06), cadre=j.get('cadre'), q=j.get('q', 90), fmt=j.get('fmt', 'WEBP'))
        print('ok', j['key'], round(time.time()-t, 1), 's', flush=True)
    except Exception: ko += 1; e = traceback.format_exc(); open(D+'/'+j['key']+'.err.txt', 'w').write(e); print('ERREUR', j['key'], e[-700:], flush=True)
os._exit(1 if ko else 0)
