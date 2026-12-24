# Noël, outils communs : bonnet, flocon, houx, neige
import os as _o
def _src(f): return open(_o.environ['MODS']+'/'+f, encoding='utf-8').read()
def bonnet(P, r, inc=0, dos=1., pt=.30, c='j_rouge', lat=0.):
    # P : milieu du bord ; r : rayon de la tête à cet endroit ; dos : longueur de la pointe qui retombe derrière
    n = len(CUR['list']); lathe([(r*.96, 0), (r*.95, r*.28), (r*.78, r*.62), (r*.52, r*.86), (r*.28, r*1.0), (0, r*1.03)], c, P, seg=30)
    tube(courbe([P+Vector((0, r*.10, r*.72)), P+Vector((lat*r*.3, r*.45*dos, r*1.16)), P+Vector((lat*r*.8, r*1.05*dos, r*1.10)), P+Vector((lat*r, r*1.42*dos, r*.66))], 5), [r*q for q in (.50, .47, .44, .40, .36, .32, .28, .25, .22, .19, .17, .15, .13, .12, .11, .10)], c, seg=16)
    ball(r*pt, P+Vector((lat*r*1.02, r*1.48*dos, r*.50)), 'j_blanc', u=18, v=12); lathe([(r*.90, -r*.12), (r*1.10, -r*.06), (r*1.15, r*.10), (r*1.08, r*.26), (r*.90, r*.28), (r*.84, r*.1)], 'j_blanc', P, seg=30); tourne(CUR['list'][n:], P, (inc, 0, 0))

def flocon(P, R, c='j_blanc', plan='face', e=.05, out=None):
    # flocon à six branches ; plan 'face' (vu de face) ou 'sol' (vu de dessus)
    for k in range(3):
        a = pi*k/3+pi/2; v = Vector((cos(a), 0, sin(a))) if plan == 'face' else Vector((cos(a), sin(a), 0)); tube([Vector(P)-v*R, Vector(P)+v*R], [e, e], c, seg=8, **({} if out is None else dict(out=out)))
        for q in (-1, 1):
            for s_ in (-1, 1): b = a+s_*.9; w = Vector((cos(b), 0, sin(b))) if plan == 'face' else Vector((cos(b), sin(b), 0)); tube([Vector(P)+v*q*R*.55, Vector(P)+v*q*R*.55+w*q*R*.36], [e*.8, e*.7], c, seg=8, **({} if out is None else dict(out=out)))
def boite_englobante():
    P = [o.matrix_world @ Vector(b) for o in CUR['list'] for b in o.bound_box]; return [(min(p[i] for p in P), max(p[i] for p in P)) for i in range(3)]
def tas(L, c='j_blanc', out=.012): [ball(r, p, c, sq=q, u=18, v=10, out=out) for p, r, q in L]
