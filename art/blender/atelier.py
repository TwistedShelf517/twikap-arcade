
# Deuxieme Blender, sans fenetre : prend les travaux du dossier todo un par un, s'arrete tout seul apres 20 min sans travail
import bpy, os, sys, json, time, traceback, hashlib
A = os.path.dirname(os.path.abspath(__file__)); ID = sys.argv[-1]; NS = {}
LIBS = ('twk_lib.py', 'twk_b1.py', 'twk_b2.py', 'twk_b3.py', 'twk_b4.py', 'twk_b5.py', 'twk_b6.py', 'twk_b7.py', 'twk_b8.py')
def log(*a): open(os.path.join(A, 'log', ID+'.txt'), 'a', encoding='utf-8').write(time.strftime('%H:%M:%S ')+' '.join(map(str, a))+'\n')
def lire(n): return open(os.path.join(A, 'lib', n), encoding='utf-8').read()
def ns_pour(mod):
    src = [lire(n) for n in LIBS]; h = hashlib.md5('\n'.join(src).encode()).hexdigest(); sv = lire(mod); hv = hashlib.md5(sv.encode()).hexdigest()
    if NS.get('h') != h:
        NS.clear(); ns = {}
        for n, s in zip(LIBS, src): exec(compile(s, n, 'exec'), ns)
        ns['setup'](); ns['poser'](); ns['mats6'](); NS['h'] = h; NS['base'] = ns
        if bpy.context.window: bpy.context.window.scene = bpy.data.scenes['TWIKAP village 1']
    if NS.get(mod, (0,))[0] != hv:
        ns = {}
        for n, s in zip(LIBS, src): exec(compile(s, n, 'exec'), ns)
        ns['poser'](); exec(compile(sv, mod, 'exec'), ns)
        if 'mats_v' in ns: ns['mats_v']()
        NS[mod] = (hv, ns)
    return NS[mod][1]
def vide():
    sc = bpy.data.scenes['TWIKAP village 1']
    for c in list(sc.collection.children):
        for o in list(c.objects): bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(c)
    for me in list(bpy.data.meshes):
        if me.users == 0: bpy.data.meshes.remove(me)
def job(j):
    ns = ns_pour(j['mod']); vide(); fn, k, x = j['fn'], j['k'], j['x']; nom = '%s_%d%s' % (fn, k, 'x' if x else '')
    ns['faire'](fn, k, bool(x), (0, 0, 0), ns['YAW'].get(fn, 0), 1., ns['OPT'].get(fn)); p = os.path.join(A, 'fait', j['key']+'.tmp.webp')
    ns['shot'](nom, p, res=j.get('res', 512), q=88); os.replace(p, os.path.join(A, 'fait', j['key']+'.webp'))
log('pret', bpy.app.version_string, os.getpid()); t0 = time.time()
while time.time()-t0 < 3000 and not os.path.exists(os.path.join(A, 'stop')):
    L = sorted(os.listdir(os.path.join(A, 'todo'))); j = None
    for n in L:
        if not n.endswith('.json'): continue
        c = os.path.join(A, 'cours', n+'.'+ID)
        try: os.rename(os.path.join(A, 'todo', n), c); j = json.load(open(c, encoding='utf-8')); break
        except (OSError, ValueError): continue
    if not j: time.sleep(.3); continue
    t0 = t1 = time.time()
    try: job(j); log(j['key'], round(time.time()-t1, 1), 's')
    except Exception: e = traceback.format_exc()[-1200:]; open(os.path.join(A, 'err', j['key']+'.txt'), 'w', encoding='utf-8').write(e); log('ERREUR', j['key'])
    try: os.remove(c)
    except OSError: pass
log('fin')
