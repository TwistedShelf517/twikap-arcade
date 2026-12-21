import os as _o
exec(open(_o.path.join(_o.environ['TEMP'], 'twk_atelier', 'lib', 'twk_h1.py'), encoding='utf-8').read(), globals())

VIL = {5: ('v05pic', 'v05bonhomme', 'v05luge', 'v05pingouin', 'v05chateau')}
YAW = dict(v05pic=0, v05bonhomme=-8, v05luge=-30, v05pingouin=-8, v05chateau=-12)
OPT = dict(v05pic=dict(pen=4, coupe='pierref', bas=.05), v05bonhomme=dict(vivant=True), v05luge=dict(pen=13, f=.70), v05pingouin=dict(vivant=True), v05chateau=dict(pen=6, coupe='glacef'))
def tas_neige(r=.96): lathe([(0, .13), (r*.40, .125), (r*.70, .10), (r*.90, .06), (r, .01), (r*.98, 0), (0, 0)], 'neige', seg=40)
def b_v05pic(k):
    tas_neige(.98)
    if k == 2: montagne(.78, 1.42, 'pierre', 'neige', .50, 1.3, rug=.20, loc=(0, .10, .06)); sapin((-.62, -.42, .06), .62, .20, neige=True); sapin((.64, -.36, .06), .50, .17, neige=True)
    else:
        montagne(.72, 1.72, 'pierre', 'neige', .44, 1.3, rug=.22, loc=(.04, .14, .06)); montagne(.42, .92, 'pierre', 'neige', .50, 4.2, rug=.22, loc=(-.52, .06, .06), seg=16); montagne(.36, .74, 'pierref', 'neige', .50, 6.2, rug=.22, loc=(.62, .04, .06), seg=16); flanc(.04, .14, 1.72, .28, 'i_rouge', .26)
        box((.40, .32, .24), (.02, -.56, .20), 'bois', bev=.012); toit(.40, .32, .31, .52, 'neige', 3, .02, -.56, ov=.06, fait='neige'); porte_((-.06, -.73, .08), 0, .10, .17, 'i_rouge'); fenetre((.13, -.73, .21), 0, .10, .10, vitre='lampe'); box((.07, .07, .16), (.14, -.50, .50), 'brique', bev=.006, out=.009)
        for x, y, h_ in ((-.70, -.42, .66), (-.46, -.64, .46), (.62, -.46, .62), (.82, -.22, .44)): sapin((x, y, .05), h_, h_*.32, neige=True)
    roc((-.20, -.80, .05), .08, 'glacec'); roc((.34, -.82, .05), .07, 'glacec')
def b_v05bonhomme(k):
    tas_neige(.96); y = .02; ball(.44, (0, y, .46), 'neige', sq=(1, 1, .92), u=28, v=18); ball(.32, (0, y, 1.02), 'neige', u=26, v=16); H = Vector((0, y-.01, 1.45)); t = .245; ball(t, H, 'neige', u=24, v=14)
    for s in (-1, 1): ball(.034, H+Vector((s*.088, -.215, .055)), 'i_noir', sq=(.9, .5, 1.2), out=0, u=10, v=8)
    cyl(.045, .002, .25, H+Vector((0, -.21, -.01)), 'carotte', rot=(pi/2+.08, 0, .10), seg=12, bev=0, out=.010); [ball(.017, H+Vector((.13*sin(a), -.205-.012*cos(a*2), -.085-.045*cos(a))), 'i_noir', out=0, u=8, v=6) for a in (-1.0, -.5, 0, .5, 1.0)]; joues(H, t)
    for i in range(3): ball(.036, (0, y-.305+.03*abs(i-1), .90+.125*i), 'i_noir' if k == 2 else 'or', out=.006, u=10, v=8)
    c = 'i_rouge' if k == 2 else 'i_bleu'; anneau(.215, 1.245, .062, c, loc=(0, y)); box((.13, .05, .34), (.13, y-.27, 1.08), c, rot=(.10, .10, 0), bev=.02); [box((.135, .055, .04), (.13+.02*(q-1), y-.275-.01*q, 1.12-.10*q), 'blanc' if k == 2 else 'i_jaune', rot=(.10, .10, 0), bev=0, out=0) for q in range(3)]
    for s in (-1, 1): p = Vector((s*.28, y, 1.08)); q = Vector((s*.66, y-.10, 1.28 if s > 0 or k == 2 else 1.02)); tube([p, (p+q)/2+Vector((0, 0, .03)), q], [.030, .026, .020], 'boisf', seg=8, out=.010); [tube([q-(q-p)*.12, q+Vector((s*.09, -.02, e))], [.018, .008], 'boisf', seg=6, out=.008) for e in (.10, 0, -.08)]
    if k == 2: lathe([(.17, 0), (.20, 0), (.155, .24), (0, .24)], 'metalf', H+Vector((.02, 0, .175)), (0, .12, 0), seg=20); sapin((-.70, .26, .06), .62, .20, neige=True)
    else:
        cyl(.30, .30, .035, H+Vector((.01, 0, .165)), 'nuit', rot=(0, .10, 0), bev=.01); cyl(.195, .205, .30, H+Vector((.015, 0, .19)), 'nuit', rot=(0, .10, 0), bev=.015); cyl(.202, .203, .075, H+Vector((.018, 0, .205)), 'or', rot=(0, .10, 0), bev=0, out=.006); tube([(-.68, y-.10, .16), (-.64, y-.10, 1.26)], .024, 'boisc', seg=8, out=.010); lathe([(0, 0), (.07, .02), (.14, -.20), (.11, -.26), (0, -.26)][::-1], 'paille' if False else 'or', (-.68, y-.10, .38), seg=14)
        sapin((-.60, .46, .06), 1.05, .32, neige=True); sapin((.66, .42, .06), .84, .27, neige=True); cadeau(.58, -.52, .06, .28, 'i_rouge', 'i_jaune', .3); cadeau(-.46, -.64, .06, .20, 'i_vert', 'blanc', -.2); cadeau(.34, -.74, .05, .17, 'i_bleu', 'i_jaune', .6)
def b_v05luge(k):
    tas_neige(.98); c = 'i_rouge' if k == 2 else 'or'; z = .14; s = 1.
    for y in (-.27, .27): tube(courbe([(-.72, y, z+.03), (-.30, y, z), (.34, y, z), (.66, y, z+.08), (.80, y, z+.28), (.68, y, z+.44), (.54, y, z+.36)], 5), .034, c, seg=10); [tube([(x, y, z), (x, y*.92, z+.27)], .026, 'boisf', seg=8, out=.010) for x in (-.50, 0, .42)]
    for x in (-.50, 0, .42): box((.08, .60, .05), (x, 0, z+.27), 'boisf', bev=.01, out=.010)
    for i in range(4): box((1.36 if i in (1, 2) else 1.24, .135, .045), (-.04, -.222+.148*i, z+.315), 'boisc' if i % 2 else 'bois', bev=.012, out=.010)
    tube(courbe([(.66, -.27, z+.44), (.92, -.12, z+.20), (.96, 0, z+.12), (.92, .12, z+.20), (.66, .27, z+.44)], 5), .014, 'corde', seg=6, out=.006)
    if k == 2: box((.44, .46, .07), (-.36, 0, z+.375), 'tissub', bev=.03); cadeau(.16, 0, z+.34, .26, 'i_vert', 'i_jaune', .2); sapin((-.66, .50, .06), .60, .20, neige=True)
    else:
        box((.60, .52, .08), (-.34, 0, z+.38), 'tissur', bev=.03); box((.07, .54, .42), (-.68, 0, z+.52), 'tissur', rot=(0, -.20, 0), bev=.04); anneau_ = [(-.74, y, z+.74) for y in (-.26, 0, .26)]; tube(anneau_, .030, 'or', seg=8, out=.009); cadeau(-.40, .04, z+.42, .30, 'i_bleu', 'blanc', .2); cadeau(.02, -.10, z+.34, .24, 'i_vert', 'i_jaune', -.2); cadeau(.08, .16, z+.34, .22, 'i_rose', 'blanc', .5); cadeau(-.10, .02, z+.60, .18, 'i_jaune', 'i_rouge', .1)
        tube([(.44, -.14, z+.32), (.52, -.14, z+.62)], .018, 'or', seg=8, out=.007); ball(.075, (.53, -.14, z+.68), 'lampe', out=.010); sapin((-.60, .62, .06), 1.10, .33, neige=True); sapin((.50, .66, .06), .80, .25, neige=True); [flocon((x, .30, zz), .11, 'glacec', .014) for x, zz in ((-.92, 1.02), (.10, 1.50), (.84, 1.18))]
    roc((-.40, -.74, .06), .08, 'glacec'); roc((.62, -.62, .05), .09, 'glacec')
def pingou(x, y, z, s, ech=None):
    H, t = oiseau(z, s, 'encre', 'neige', 'i_orange', 'encre', r=.37, tete=.27, etire=1.25, x=x, y=y, becl=.17); ball(t*.80, H+Vector((0, -t*.30, -.06*s)), 'neige', sq=(.92, .82, .84), out=0); oeil2(H, t, .40, -.90, .10, .24); cyl(t*.26, .004, t*.62, H+Vector((0, -t*.98, -t*.16)), 'i_orange', rot=(pi/2+.12, 0, 0), seg=14, bev=0, out=.009*max(.7, s)); joues(H, t, v=-.94)
    if ech: anneau(.265*s, H.z-.215*s, .060*s, ech, loc=(x, y)); box((.12*s, .05*s, .30*s), (x+.12*s, y-.33*s, H.z-.38*s), ech, rot=(.05, .10, 0), bev=.015*s)
    return H, t
def b_v05pingouin(k):
    eau_(.96); lathe([(0, .20), (.60, .20), (.72, .15), (.76, .04), (.70, 0), (0, 0)], 'glacec', (0, 0, .03), seg=9, angle=20); lathe([(0, .02), (.58, .02), (.62, 0), (0, 0)], 'neige', (0, 0, .225), seg=9)
    if k == 2: pingou(0, .02, .23, 1.06, 'i_rouge'); ball(.11, (.56, -.22, .30), 'i_bleu', sq=(1.3, .5, .7), out=.010); poly([(0, 0), (.10, .08), (.10, -.08)], .03, 'i_bleu', (.68, -.20, .30), (pi/2, 0, 0), out=.008)
    else:
        H, t = pingou(.02, .12, .23, 1.18, 'or'); couronne((.02, .10, H.z+t*.74), .17, .20, 'or', 6); pingou(-.50, -.22, .22, .52, 'i_rouge'); pingou(.52, -.24, .22, .46, 'i_bleu'); [ball(.10, (x, yy, .29), 'i_corail', sq=(1.3, .5, .7), out=.010) for x, yy in ((-.10, -.50), (.12, -.54))]; [cristal((x, yy, .10), r_, h_, 'diam', (a, b, 0)) for x, yy, r_, h_, a, b in ((-.70, .36, .12, .62, 0, -.2), (-.56, .50, .10, .44, 0, .1), (.72, .34, .12, .54, 0, .22))]
    [roc((x, yy, .06), .09, 'glacec') for x, yy in ((-.80, -.30), (.82, -.26), (.10, -.86))]
def b_v05chateau(k):
    tas_neige(.98); z = .08; h_ = .56 if k == 2 else .62; box((1.00, .66, h_), (0, .12, z+h_/2), 'glace', bev=.03); [box((.12, .14, .12), (-.42+.21*i, -.18, z+h_+.05), 'glacec', bev=.015, out=.010) for i in range(5)]; arche((0, -.215, z), .30, .42, 'glacec', 'nuit'); [tube([(x, -.25, z), (x, -.25, z+.34)], .012, 'glacec', seg=6, out=.004) for x in (-.08, 0, .08)]
    if k == 2:
        for x in (-.56, .56): tour_(x, -.12, .20, .80, 'glacec', 'tuileb', .46, z)
        tour_(0, .22, .25, 1.12, 'glace', 'tuileb', .52, z); fenetre((0, -.035, z+.90), 0, .11, .15, cadre='glacec', vitre='nuit', croix=False)
    else:
        for x in (-.60, .60): tour_(x, -.16, .20, .92, 'glacec', 'saphir', .46, z); flanc(x, -.16, z+1.40, .24, 'i_rose', .18); fenetre((x, -.36, z+.62), 0, .09, .13, cadre='or', vitre='lampe', croix=False)
        for x in (-.36, .36): tour_(x, .32, .19, 1.20, 'glace', 'saphir', .44, z)
        tour_(0, .16, .27, 1.34, 'glacec', 'ameth', .54, z); flanc(0, .16, z+1.90, .22, 'or', .20); fenetre((0, -.115, z+1.06), 0, .13, .18, cadre='or', vitre='lampe', croix=False); [fenetre((x, -.225, z+.36), 0, .11, .15, cadre='glacec', vitre='lampe', croix=False) for x in (-.32, .32)]
        [cristal((x, yy, .04), r_, hh, c, (0, b, 0)) for x, yy, r_, hh, c, b in ((-.84, -.34, .10, .42, 'diam', -.25), (-.70, -.50, .07, .26, 'ameth', .1), (.84, -.34, .10, .46, 'diam', .25), (.70, -.50, .07, .28, 'ameth', -.1))]; etoile((0, -.26, z+.56), .09, 'or', .03, out=.007)
    [roc((x, yy, .05), r_, 'neige') for x, yy, r_ in ((-.40, -.68, .11), (.42, -.70, .10), (.0, -.82, .07))]
