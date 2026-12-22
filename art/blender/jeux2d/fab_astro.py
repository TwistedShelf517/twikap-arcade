import sys; sys.path.insert(0, '/home/claude/work/jeux')
from pack import *
L = ['jeux_05', 'jeux_04', 'jeux_03']; S = {}; E = 3
def a(n, key, cadre, g, e=E, **k): im, ax, ay = sprite(key, L, cadre, g*e, **k); S[n] = (im, ax, ay, e)
for i, g in enumerate((18, 16, 17.9)): a('nav%d' % i, 'nav%d' % i, (0, 0, 2.5), g, trait=1.2)
for i in range(3): a('fo%d' % i, 'fo%d' % i, (0, -.62, 1.7), 11); a('fc%d' % i, 'fc%d' % i, (0, -.62, 1.7), 11)
for t, g in (('drone', 12.4), ('fighter', 9.8), ('diver', 13.5), ('shooter', 14), ('cruiser', 24)): a('e_'+t, 'e_'+t, (0, 0, 2.5), g, trait=1.2)
for i in range(5): a('roc%d' % i, 'roc%d' % i, (0, 0, 2.6), 21.5, 2.6, trait=1.2)
for i in range(3): a('boss%d' % i, 'boss%d' % i, (0, 0, 3.4), 35, 2.4, trait=1.2)
for i in range(6): a('bon%d' % i, 'bon%d' % i, (0, 0, 2.2), 12.6, trait=.8)
a('missile', 'missile', (0, 0, 2.2), 9, trait=.8)
for i in range(7): a('boum%d' % i, 'boum%d' % i, (0, 0, 2.7), 14.5, 2.4)
for i, (c, g) in enumerate(((3.8, 42), (2.1, 46), (2.1, 34))): a('pla%d' % i, 'pla%d' % i, (0, 0, c), g, 1.8, clair=.90, sat=.92)
atlas(S, 'astro', '/home/claude/twk-jeux/app', q=86, larg=512, e=E)
