import sys; sys.path.insert(0, '/home/claude/work/jeux')
from pack import *
L = ['jeux_05', 'jeux_04', 'jeux_02', 'jeux_01']; S = {}; E = 3
def a(n, key, cadre, g, e=E, **k): im, ax, ay = sprite(key, L, cadre, g*e, **k); S[n] = (im, ax, ay, e)
for n in ('r1', 'r2', 'rf', 'saut', 'chute', 'coup', 'v1', 'v2', *('c%d' % i for i in range(8))): a('kap_'+n, 'kap_'+n, (0, .92, 2.5), 20, trait=1.6)
for m in range(4):
    for i in (0, 1, 2, 3, 'x'): a('glu%d%s' % (m, i), 'glu%d%s' % (m, i), (0, .62, 2.1), 18.5, trait=1.5)
for i in range(4): a('lumi%d' % i, 'lumi%d' % i, (0, .92, 2.3), 20.5, trait=1.5)
for m in range(4):
    for v in (0, 1): a('sol%d%d' % (m, v), 'sol%d%d' % (m, v), (0, .65, 1.4), 24, rect=(-.5, 0, .5, 1+1/3), ancre=(-.5, 1))
    a('sol%dg' % m, 'sol%ds' % m, (0, .65, 1.4), 24, rect=(-.625, 0, 0, 1+1/3), ancre=(-.5, 1)); a('sol%dd' % m, 'sol%ds' % m, (0, .65, 1.4), 24, rect=(0, 0, .625, 1+1/3), ancre=(0, 1))
    for v in (0, 1, 2): a('ter%d%d' % (m, v), 'ter%d%d' % (m, v), (0, .5, 1.), 24, rect=(-.5, 0, .5, 1), ancre=(-.5, 1))
    a('ter%dg' % m, 'ter%ds' % m, (0, .5, 1.4), 24, rect=(-5/9, 0, 0, 1), ancre=(-.5, 1)); a('ter%dd' % m, 'ter%ds' % m, (0, .5, 1.4), 24, rect=(0, 0, 5/9, 1), ancre=(0, 1))
    for q in 'bp': a('%s%d' % (q, m), '%s%d' % (q, m), (0, .5, 1.), 24, rect=(-.5, 0, .5, 1), ancre=(-.5, 1))
    for v in (0, 1):
        try: a('dec%d%d' % (m, v), 'dec%d%d' % (m, v), (0, .5, 1.25), 24, trait=1.1)
        except FileNotFoundError as e: print('manque', e)
for q in ('bq', 'bu', 'pics'): a(q, q, (0, .5, 1.), 24, rect=(-.5, 0, .5, 1), ancre=(-.5, 1))
for i in range(4):
    a('or%d' % i, 'or%d' % i, (0, .5, 1.), 20, ancre=(0, .5), trait=1.); a('drv%d' % i, 'drv%d' % i, (.72, 0, 1.7), 24, 2.5, trait=1.2); a('drr%d' % i, 'drr%d' % i, (.72, 0, 1.7), 24, 1.6, trait=.8)
a('mat', 'mat', (0, 3., 6.2), 24, 2.5, trait=1.); a('chateau', 'chateau', (0, 2.45, 5.3), 24, 2.2, trait=1.2); a('coeur', 'coeur', (0, .5, 1.15), 15, ancre=(0, .5), trait=1.4)
try: a('mat2', 'mat2', (0, 1.1, 2.4), 24, trait=1.)
except FileNotFoundError as e: print('manque', e); a('mat2', 'mat', (0, 3., 6.2), 9, 2.5)
for i in (0, 1): a('nua%d' % i, 'nua%d' % i, (0, .5, 2.4), 32, 2, ancre=(0, .5))
atlas(S, 'plat', '/home/claude/twk-jeux/app', q=int(sys.argv[1]) if len(sys.argv) > 1 else 86, larg=1024, e=E)
