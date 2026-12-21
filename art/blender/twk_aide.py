
# aide : envoyer des travaux aux Blender caches et recuperer les images
import os, json, base64, time
A = os.path.join(os.environ['TEMP'], 'twk_atelier')
def envoie(mod, noms, etapes=((3, 0), (2, 0), (1, 0), (3, 1), (2, 1), (1, 1)), res=512, prio=5):
    n = 0
    for fn in noms:
        for k, x in etapes:
            key = '%s%d%s' % (fn, k, 'x' if x else '')
            for d, e in (('fait', '.webp'), ('err', '.txt')):
                p = os.path.join(A, d, key+e)
                if os.path.exists(p): os.remove(p)
            p = os.path.join(A, 'todo', '%d_%s.json' % (prio, key)); json.dump(dict(mod=mod, fn=fn, k=k, x=x, key=key, res=res), open(p+'.tmp', 'w')); os.replace(p+'.tmp', p); n += 1
    return n
def attends(pre, s=20):
    t = time.time(); P = tuple(pre) if isinstance(pre, (list, tuple)) else (pre,); r = lambda: [n for d in ('todo', 'cours') for n in os.listdir(os.path.join(A, d)) if n.split('_', 1)[-1].startswith(P)]
    while r() and time.time()-t < s: time.sleep(.3)
    return len(r())
def recup(pre):
    P = tuple(pre) if isinstance(pre, (list, tuple)) else (pre,); o = {}
    for n in sorted(os.listdir(os.path.join(A, 'fait'))):
        if n.startswith(P) and not n.endswith('.tmp.webp'): o[n[:-5]] = base64.b64encode(open(os.path.join(A, 'fait', n), 'rb').read()).decode()
    return o
def erreurs(pre=''): P = tuple(pre) if isinstance(pre, (list, tuple)) else (pre,); return {n[:-4]: open(os.path.join(A, 'err', n), encoding='utf-8').read()[-600:] for n in os.listdir(os.path.join(A, 'err')) if n.startswith(P)}
def pose(n, s):
    import bpy
    t = bpy.data.texts.get(n) or bpy.data.texts.new(n); t.clear(); t.write(s); p = os.path.join(A, 'lib', n); open(p+'.tmp', 'w', encoding='utf-8').write(s); os.replace(p+'.tmp', p)
def tour(mod, s=20, etapes=None):
    # envoie tout un module, attend, renvoie images + erreurs
    import bpy, re
    src = bpy.data.texts[mod].as_string(); noms = [m for m in re.findall(r"^def b_(\w+)", src, re.M)] or re.findall(r"_p\('(\w+)'", src) and ['p'+m for m in re.findall(r"^_p\('(\w+)'", src, re.M)]
    envoie(mod, noms, **({'etapes': etapes} if etapes else {})); q = attends([n for n in noms], s); return {"reste": q, "err": erreurs([n for n in noms]), "img": recup([n for n in noms]), "pad": "x"*60000}

def relance(n=2):
    # arrete puis relance les Blender caches (ils s'arretent aussi tout seuls apres 50 min sans travail)
    import bpy, subprocess
    open(os.path.join(A, 'stop'), 'w').write('1'); time.sleep(2.0); os.remove(os.path.join(A, 'stop'))
    for f in os.listdir(os.path.join(A, 'cours')): os.remove(os.path.join(A, 'cours', f))
    P = [subprocess.Popen([bpy.app.binary_path, '-b', '--factory-startup', '-P', os.path.join(A, 'atelier.py'), '--', 'b%d' % (i+1)], stdout=open(os.path.join(A, 'log', 'b%d_sortie.txt' % (i+1)), 'w'), stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, creationflags=0x08000000 | 0x00004000).pid for i in range(n)]
    bpy.app.driver_namespace['twk_pids'] = P; return P
