import sys; sys.path.insert(0, '/home/claude/work/jeux')
from pack import *
L = ['jeux_05', 'jeux_04c', 'jeux_04b']; D = '/home/claude/twk-jeux/app'
def lot(nom, E, F, q=86, larg=512):
    S = {}
    def a(n, key, cadre, g, e=E, **k): im, ax, ay = sprite(key, L, cadre, g*e, **k); S[n] = (im, ax, ay, e)
    F(a); atlas(S, nom, D, q=q, larg=larg, e=E)
def snake(a):
    a('peau', 'sna_peau', (0, 0, 1.), 20, rect=(-.5, -.5, .5, .5)); a('tete', 'sna_tete', (0, 0, 1.6), 20.5, trait=.6); a('mort', 'sna_mort', (0, 0, 1.6), 20.5, trait=.6)
    for i in (0, 1): a('pom%d' % i, 'pom%d' % i, (0, .55, 1.7), 17, trait=.8)
    for k in ('touffe', 'fb', 'fl', 'trefle'): a('d_'+k, 'd_'+k, (0, .18, 1.4), 12.5 if k != 'touffe' else 11, trait=0)
def lezard(a):
    R = 56
    a('peau', 'liz_peau', (0, 0, 1.), R, rect=(-.5, -.5, .5, .5)); a('tete', 'liz_tete', (0, 0, 1.3), R); a('tete2', 'liz_tete2', (0, 0, 1.3), R); a('patte', 'liz_patte', (0, -.1, 1.3), R)
    for i in range(3): a('mou%d' % i, 'mou%d' % i, (0, 0, 1.6), R*.56, trait=.6)
    for i in range(4): a('hroc%d' % i, 'hroc%d' % i, (0, 0, 1.35), R*1.02, trait=.6)
    a('ter_o', 'ter_o', (0, 0, 1.35), R*.93, trait=.6); a('ter_f', 'ter_f', (0, 0, 1.35), R*.93, trait=.6)
    for k in ('touffe', 'fb', 'fr', 'fl', 'trefle', 'champi', 'caillou'): a('d_'+k, 'd_'+k, (0, .18, 1.4), {'touffe': 21, 'champi': 21, 'caillou': 17}.get(k, 19))
lot('snake', 3, snake, larg=256); lot('lezard', 2, lezard, larg=512)
