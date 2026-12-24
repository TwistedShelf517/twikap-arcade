# Noël, Aventure : Kap en Père Noël, gluants déguisés (rennes, lutins, bonnets), Lumi avec un bonnet. Reprend jeux_1.py en changeant seulement les tenues.
import os as _o
_s = open(_o.environ['MODS']+'/jeux_1.py', encoding='utf-8').read()
def _r(a, b, n=1):
    global _s
    assert _s.count(a) >= 1, a[:80]; _s = _s.replace(a, b) if n == 0 else _s.replace(a, b, n)
# --- Kap : bonnet à la place de la casquette, pull rouge, sac vert
i = _s.index("    lathe([(.435, 0), (.440, .07)"); j = _s.index("    yeux(T, r, .37, -.88, -.10, oe)"); _s = _s[:i]+"    bonnet(T+Vector((0, .02, .10)), .455, -7)\n"+_s[j:]
i = _s.index("def kap("); j = _s.index("JAMBE = "); k = _s[i:j].replace("'j_orange'", "'j_rouge'").replace("'j_jaune', bev=.09", "'j_vert', bev=.09").replace("box((.28, .10, .19), (0, .42, H+.11+sac), 'j_jaunef'", "box((.28, .10, .19), (0, .42, H+.11+sac), 'j_vertf'"); _s = _s[:i]+k+_s[j:]
# --- gluants : 0 renne, 1 lutin, 2 bonnet (déjà), 3 bonnet entre les cornes
i = _s.index("    if monde == 0:\n        tube(courbe"); j = _s.index("GP = (("); _s = _s[:i]+"    coiffe(monde, top, e, sx, sz, plat)\n"+_s[j:]
lib('jeux_0.py'); lib('noel_0.py')
def coiffe(monde, top, e, sx, sz, plat):
    a = rad(-ROT); L_ = lambda x, y, z: Vector((x*cos(a)-y*sin(a), x*sin(a)+y*cos(a), z)); k = 1. if not plat else .9
    if monde == 0: # renne : bois et nez rouge
        for q in (-1, 1):
            b = top+Vector((q*.17, 0, -.05)); tube(courbe([b, b+Vector((q*.12, 0, .16)), b+Vector((q*.30, 0, .26)), b+Vector((q*.36, 0, .46))], 4), [.062, .060, .058, .056, .054, .052, .050, .048, .044, .040, .034, .028, .020], 'j_bois' if 'TWK_j_bois' in bpy.data.materials else 'j_chev', seg=10, out=.014)
            for u, v, w in ((.13, .17, (.02, .17)), (.29, .26, (.17, .06))): tube([b+Vector((q*u, 0, v)), b+Vector((q*(u+w[0]), 0, v+w[1]))], [.050, .026], 'j_bois' if 'TWK_j_bois' in bpy.data.materials else 'j_chev', seg=10, out=.014)
        if not plat: ball(.135, e+Vector((.02, -.10, -.13*sz)), 'j_rouge', u=18, v=12); ball(.040, e+Vector((-.02, -.215, -.085*sz)), 'j_blanc', out=0, u=8, v=6)
    elif monde == 1: # lutin : bonnet vert pointu à grelot
        n = len(CUR['list']); z = top-Vector((0, 0, .20*sz)); lathe([(.42, 0), (.40, .12), (.29, .34), (.16, .56), (.07, .74), (0, .78)], 'j_vert', z, seg=24); lathe([(.43, -.02), (.475, .03), (.47, .12), (.42, .14), (.37, .08)], 'j_rouge', z, seg=24); ball(.085, z+Vector((0, 0, .80)), 'j_jaune', u=14, v=10); tourne(CUR['list'][n:], z, (0, 10, 0))
    else: # bonnet rouge
        if monde == 3:
            for q in (-1, 1): tube(courbe([top+Vector((q*.30, 0, -.20)), top+Vector((q*.47, 0, -.06)), top+Vector((q*.50, 0, .10)), top+Vector((q*.43, 0, .22))], 4), [.080, .078, .075, .071, .067, .062, .056, .049, .041, .032, .022, .013, .006], 'j_os', seg=12, out=.015)
        n = len(CUR['list']); z = top-Vector((0, 0, .20*sz)); q = '%s' % ('j_vert' if monde == 3 else 'j_rouge'); lathe([(.40, 0), (.41, .08), (.34, .25), (.20, .38), (.06, .44), (0, .45)], q, z, seg=26); lathe([(.415, -.02), (.465, .02), (.465, .11), (.415, .14), (.37, .10), (.37, 0)], 'j_blanc', z, seg=26); ball(.115, z+Vector((0, 0, .49)), 'j_blanc', u=16, v=10); tourne(CUR['list'][n:], z, (0, 8, 0))
i = _s.index("    ball(r*1.09, T+Vector((0, .085, .02)), 'j_aub'"); _s = _s[:i]+"    bonnet(T+Vector((0, -.06, .33)), r*.80, -4)\n"+_s[i:]
i = _s.index('def lumi('); j = _s.index('def lumi_pose'); _s = _s[:i]+_s[i:j].replace("'j_lilasf'", "'j_rouge'").replace("'j_or', (0, 0, z0), seg=36, out=.012", "'j_blanc', (0, 0, z0), seg=36, out=.012").replace("'j_lilas'", "'j_rouge'")+_s[j:]
_l = lib; lib = lambda q: None if q == 'jeux_0.py' else _l(q)
exec(compile(_s, 'jeux_1_noel', 'exec'), globals())
lib = _l
