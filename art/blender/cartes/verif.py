# verif.py <module> [cartes…] : execute les fonctions de modelage sans rendu (erreurs, temps, nombre d'objets, boite) ; a lancer avec le Python de Blender
import sys, os, time, traceback, re
A = '/home/claude/work/cartes'; L2 = '/mnt/user-data/outputs/atelier/lib'; os.environ['MODS'] = A
import bpy
src = open('/home/claude/work/rendu_local.py', encoding='utf-8').read().split("lot, f = sys.argv[1]")[0]; exec(src); NS = {}
src2 = open('/home/claude/work/rendu_local.py', encoding='utf-8').read(); exec(src2[src2.index('def ns_pour'):src2.index('ko = 0')])
m = sys.argv[1]; ns = ns_pour(m); noms = sys.argv[2:] or re.findall(r'(?m)^def k_(\w+)\(\)', open(A+'/'+m, encoding='utf-8').read()); ko = 0
for n in noms:
    t = time.time()
    try: vide(); ns['begin']('s_'+n, (0, 0, 0), 0, 1.); ns['carte'](n); L = ns['CUR']['list']; print('ok', n, len(L), 'objets', round(time.time()-t, 1), 's')
    except Exception: ko += 1; print('ERREUR', n, traceback.format_exc()[-900:])
print(len(noms), 'cartes,', ko, 'erreurs'); os._exit(0)
