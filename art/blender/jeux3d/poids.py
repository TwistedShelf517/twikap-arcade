# poids.py <voiture> : les pièces les plus lourdes (sommets / triangles) d'une voiture
import sys, os, json
sys.argv = [sys.argv[0], 'x', '/dev/null']+sys.argv[1:]
src = open('/home/claude/work/trois/local.py').read().split("ko = 0")[0].replace("J = json.load(open(f))[i::n]", "J = []").replace("map(int, (sys.argv[3] if len(sys.argv) > 3 else '0/1').split('/'))", "(0, 1)"); exec(src)
ns = ns_pour('trois_voitures.py'); ns['begin']('s_x', (0, 0, 0), 0); g0 = ns['_garde']; T = {}
def g(bm, cols, noeud, mode='s', lisse=50, nref=None, uv=None):
    f = sys._getframe(1); q = []
    while f and not f.f_code.co_name.startswith('v_'): q.append(f.f_code.co_name); f = f.f_back
    k = ('/'.join(reversed(q)) or '?')+':'+str(cols)[:22]; n0 = len(ns['P3'].get((noeud, mode != 's'), [])); g0(bm, cols, noeud, mode, lisse, nref, uv); P = ns['P3'].get((noeud, mode != 's'), [])
    for V, F, NN, C, U in P[n0:]: s = {(i, tuple(round(x, 2) for x in n), c) for a, nn, c in zip(F, NN, C) for i, n in zip(a, nn)}; t = T.setdefault((noeud, mode, k), [0, 0, 0]); t[0] += 1; t[1] += len(s); t[2] += sum(len(a)-2 for a in F)
ns['_garde'] = g; ns['debut3'](); ns['VOIT'][sys.argv[3]][0]()
print(sys.argv[3], 'sommets', sum(t[1] for t in T.values()), 'triangles', sum(t[2] for t in T.values()))
for k, t in sorted(T.items(), key=lambda x: -x[1][1])[:int(sys.argv[4]) if len(sys.argv) > 4 else 18]: print('  %5d som %5d tri  x%-3d %s' % (t[1], t[2], t[0], k))
os._exit(0)
