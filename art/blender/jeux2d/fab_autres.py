import sys; sys.path.insert(0, '/home/claude/work/jeux')
from pack import *
L = ['jeux_06', 'jeux_05b']; D = '/home/claude/twk-jeux/app'
def lot(nom, E, F, q=86, larg=512):
    S = {}
    def a(n, key, cadre, g, e=E, **k): im, ax, ay = sprite(key, L, cadre, g*e, **k); S[n] = (im, ax, ay, e)
    F(a, S); return atlas(S, nom, D, q=q, larg=larg, e=E)
def p4(a, S):
    a('plateau', 'p4_plateau', (0, -.25, 8.2), 46, 2, trait=1.)
    for k in (0, 1): a('j%d' % k, 'p4_j%d' % k, (0, 0, 1.12), 36.6, trait=.6)
def fioles(a, S):
    a('goulot', 'fi_goulot', (0, .08, .8), 42, trait=.6); a('bouchon', 'fi_bouchon', (0, .18, .7), 42, trait=.6); a('etagere', 'fi_etagere', (0, -.2, 10.4), 34.6, 2, trait=.8)
def cube():
    # ombres (à multiplier par la couleur) et reflets (blanc, transparence = intensité)
    S = {}; W = 180
    for p, n in (('c', 'cube'), ('p', 'cubp')):
        m = lit(n+'0', L).resize((W, W), Image.LANCZOS); S[p+'0'] = (m, 0, 0, 3); r = np.asarray(lit(n+'1', L).resize((W, W), Image.LANCZOS)).astype(np.float32)/255
        i = r[..., :3].max(-1)*r[..., 3]; i = np.clip((i-.02)*1.15, 0, .92); o = np.ones((W, W, 4), np.float32); o[..., 3] = i; S[p+'1'] = (Image.fromarray((o*255).astype(np.uint8), 'RGBA'), 0, 0, 3)
    atlas(S, 'cube', D, q=88, larg=400, e=3)
if __name__ == '__main__':
    for n in sys.argv[1:] or ('p4', 'fioles', 'cube'): lot('p4', 3, p4, larg=744) if n == 'p4' else lot('fioles', 3, fioles, larg=720) if n == 'fioles' else cube()
