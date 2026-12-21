
VIL = {2: ('v02maison', 'v02ancre', 'v02echoppe', 'v02phare', 'v02navire')}
YAW = dict(v02maison=-26, v02ancre=-16, v02echoppe=-24, v02phare=0, v02navire=-28, v3tour=-28, v3arcade=-20, v3voiture=-30, v3roue=-24, v3soucoupe=0, v4tente=-18, v4chameau=-26, v4amphore=0, v4cactus=0, v4palais=-14, v5pic=0, v5bonhomme=-8, v5luge=-30, v5pingouin=-10, v5chateau=-12)
OPT = dict(v02maison=dict(feu=True), v02ancre=dict(pen=16, coupe='pierref', cote=-1), v02echoppe=dict(feu=True, pen=12), v02phare=dict(pen=9, coupe='platref'), v02navire=dict(pen=14, bas=.06), v3tour=dict(bois='metalf', coupe='metalf', pen=7), v3arcade=dict(bois='metalf', coupe='metalf', pen=12), v3voiture=dict(bois='metalf', coupe='metalf', pen=14), v3roue=dict(bois='metalf', coupe='metalf', pen=14), v3soucoupe=dict(bois='metalf', coupe='metalf', pen=20, f=.40), v4tente=dict(feu=True, pen=13), v4chameau=dict(pen=9), v4amphore=dict(pen=14, coupe='terre'), v4cactus=dict(pen=14, coupe='cactusc'), v4palais=dict(pen=6, coupe='gresf'), v5pic=dict(pen=4, coupe='pierref'), v5bonhomme=dict(pen=14, coupe='neigef'), v5luge=dict(pen=15), v5pingouin=dict(pen=12, coupe='neigef'), v5chateau=dict(pen=6, coupe='glacef'))

def b_v02maison(k):
    for i in range(8): box((1.72, .21, .08), (0, -.74+i*.212, .04), 'bois', bev=.012, out=.010)
    h = .74 if k == 2 else .84; box((1.16, .92, h), (0, 0, .08+h/2), 'platre', bev=.03); box((1.20, .96, .14), (0, 0, .15), 'tuileb', bev=.02); pignon(1.16, .92, .08+h, .62+h, 'platre'); toit(1.16, .92, .06+h, .62+h, 'tuile', 5)
    porte_((-.22, -.47, .08), 0, .28, .48, 'tuileb'); fenetre((.28, -.47, .52), 0, .24, .24, vitre='lampe' if k == 3 else 'nuit'); fenetre((.59, .05, .52), pi/2, .24, .24, vitre='nuit'); box((.17, .17, .42), (.30, .22, h+.52), 'tuilef', bev=.015); box((.22, .22, .06), (.30, .22, h+.74), 'pierre', bev=.01)
    bouee((-.52, -.50, .56) if k == 2 else (-.50, -.50, .66), (pi/2, 0, 0), .11, .030); tonneau((.70, -.60, .08), .13, .30)
    if k == 3:
        box((.42, .34, .30), (0, -.30, h+.34), 'platre', bev=.02); toit(.42, .34, h+.48, h+.72, 'tuile', 3, 0, -.30, ov=.06); fenetre((0, -.475, h+.35), 0, .16, .16, vitre='lampe')
        for x in (.18, .28, .38): fleur((x, -.56, .345), 'rose' if x != .28 else 'jaune', .07, (.6, 0, 0))
        box((.36, .10, .08), (.28, -.53, .30), 'boisf', bev=.01, out=.009); flanc(-.62, .20, h+.40, .62, 'bleu', .26); caisse(-.74, -.56, .08, .22, .2); ball(.05, (-.74, -.56, .35), 'orange', out=.008, u=10, v=8); ball(.05, (-.68, -.60, .34), 'jaune', out=.008, u=10, v=8)
def b_v02ancre(k):
    dalle(.80, .12, 'pierre', 8); cyl(.52, .48, .16, (0, 0, .12), 'pierref', seg=8, bev=.02); M_ = 'metalf' if k == 2 else 'or'; z = .30
    tube([(0, 0, z), (0, 0, z+1.18)], .085, M_, seg=16); tube(courbe([(-.60, 0, z+.46), (-.50, 0, z+.18), (-.24, 0, z+.03), (0, 0, z), (.24, 0, z+.03), (.50, 0, z+.18), (.60, 0, z+.46)], 5), .080, M_, seg=16); tube([(-.36, 0, z+.98), (.36, 0, z+.98)], .065, M_, seg=14)
    for s in (-1, 1): poly([(-.17, 0), (.17, 0), (0, .30)], .10, M_, (s*.60, .05, z+.42), (pi/2, rad(-s*14), 0), bev=.02); ball(.09, (s*.38, 0, z+.98), M_, out=.012, u=14, v=10)
    tube([(.17*cos(a), 0, z+1.33+.17*sin(a)) for a in [2*pi*i/24 for i in range(24)]], .052, M_, closed=True, seg=12); P = courbe([(.10, -.12, z+1.18), (.30, -.24, z+.80), (.44, -.36, z+.36), (.30, -.52, .20), (.52, -.66, .10)], 6)
    for i, (a, b) in enumerate(zip(P[::2], P[2::2])): m = (a+b)/2; q = (b-a).to_track_quat('X', 'Z').to_euler(); ball(.075, m, 'corde', sq=(1.25, .72, .72 if i % 2 else 1.05), rot=q, out=.010, u=10, v=8)
    if k == 3:
        anneau(.70, .13, .030, 'or'); etoile((0, -.10, z+.62), .14, 'i_rouge', .06, out=.010)
        for x, c in ((-.72, 'rouge'), (.72, 'bleu')): flanc(x, .10, .05, 1.05, c, .24)
        for x, y in ((-.44, -.62), (-.62, -.30)): poly([(0, 0), (.12, .10), (.02, .20), (-.02, .20), (-.12, .10)], .05, 'i_rose', (x, y, .10), (rad(60), 0, .3), bev=.01, out=.009)
def b_v02echoppe(k):
    for i in range(7): box((1.70, .20, .08), (0, -.60+i*.20, .04), 'bois', bev=.012, out=.010)
    for x in (-.70, .70): box((.09, .09, 1.18), (x, -.48, .62), 'boisf', bev=.012); box((.09, .09, 1.38), (x, .42, .72), 'boisf', bev=.012)
    box((1.40, .08, .90), (0, .44, .55), 'tuileb', bev=.02); box((1.46, .42, .44), (0, -.32, .30), 'boisc', bev=.02); n = 7; C = ('rouge', 'blanc') if k == 2 else ('turq', 'blanc')
    for i in range(n): w = 1.66/n; x = -.83+w*(i+.5); box((w*1.01, 1.16, .05), (x, -.10, 1.30), C[i % 2], rot=(rad(13), 0, 0), bev=.006, out=.009); cyl(w*.5, w*.5, .045, (x, -.655, 1.165), C[i % 2], rot=(rad(90+4), 0, 0), seg=16, bev=0, out=.009)
    for i, x in enumerate((-.50, -.02, .46)):
        box((.42, .32, .07), (x, -.36, .56), 'boisf', rot=(rad(12), 0, 0), bev=.01, out=.010); box((.36, .26, .04), (x, -.37, .59), 'glacec', rot=(rad(12), 0, 0), bev=0, out=0)
        for q in (-.09, .09):
            if i == 1: ball(.080, (x+q, -.40, .65), 'i_rouge', sq=(1.2, .9, .62), out=.009, u=12, v=8); [tube([(x+q+s*.07, -.44, .64), (x+q+s*.13, -.50, .67)], .020, 'i_rouge', seg=6, out=.006) for s in (-1, 1)]
            else: c = ('i_bleu', 'i_gris', 'i_orange')[i]; ball(.10, (x+q, -.38, .64), c, sq=(.55, 1.25, .5), out=.009, u=12, v=8); poly([(0, 0), (.06, .09), (-.06, .09)], .02, c, (x+q, -.28, .67), (rad(12), 0, 0), out=.007)
    ball(.20, (0, -.60, 1.56 if k == 2 else 1.66), 'i_bleu', sq=(1.5, .45, .85)); poly([(0, 0), (.20, .16), (.20, -.16)], .06, 'i_bleu', (.26, -.57, 1.56 if k == 2 else 1.66), (pi/2, 0, 0), bev=.01); oeil((-.16, -.68, 1.60 if k == 2 else 1.70), .042, (0, -1, 0)); tube([(-.10, -.55, 1.24), (-.10, -.58, 1.46)], .016, 'boisf', seg=6, out=.006); tube([(.10, -.55, 1.24), (.10, -.58, 1.46)], .016, 'boisf', seg=6, out=.006); tonneau((.74, -.74, .06), .12, .26)
    if k == 3:
        guirlande((-.80, -.68, 1.16), (.80, -.68, 1.16), 9, .05); ball(.09, (-.70, -.60, .98), 'lampe', out=.010, u=12, v=8); ball(.09, (.70, -.60, .98), 'lampe', out=.010, u=12, v=8); caisse(-.72, -.76, .04, .24, .2)
        for q in (-.05, .06): ball(.07, (-.72+q, -.78, .31), 'i_orange', sq=(.6, 1.1, .5), out=.008, u=10, v=8)
def b_v02phare(k):
    for i, r in enumerate((.86, .70)): lathe([(0, 0), (r, 0), (r*.96, .10), (r*.86, .16), (0, .16)], 'pierre' if i else 'pierref', (0, 0, .10*i), seg=11, angle=20)
    H = 1.20 if k == 2 else 1.42; n = 5; r0, r1 = .43, .27
    for i in range(n): a, b = i/n, (i+1)/n; cyl(r0+(r1-r0)*a, r0+(r1-r0)*b, H/n, (0, 0, .24+H*a), 'i_rouge' if i % 2 == 0 else 'blanc', seg=28, bev=0)
    z = .24+H; cyl(.40, .40, .06, (0, 0, z), 'metalf', bev=.012); cyl(.20, .20, .26, (0, 0, z+.06), 'n_jaune' if k == 3 else 'lampe', seg=16, bev=0)
    for i in range(8): a = 2*pi*i/8+.2; tube([(.21*cos(a), .21*sin(a), z+.06), (.21*cos(a), .21*sin(a), z+.32)], .014, 'metalf', seg=6, out=.006); tube([(.37*cos(a), .37*sin(a), z+.05), (.37*cos(a), .37*sin(a), z+.18)], .012, 'metalf', seg=6, out=.006)
    anneau(.37, z+.18, .014, 'metalf', out=.006); lathe([(.29, 0), (.24, .09), (.12, .19), (0, .23)], 'i_rouge' if k == 2 else 'or', (0, 0, z+.32), seg=24); ball(.04, (0, 0, z+.58), 'or', out=.008, u=10, v=8)
    porte_((0, -.43, .24), 0, .20, .34, 'boisf'); fenetre((.05, -.375, .24+H*.52), 0, .11, .15, croix=False)
    for x, y, r in ((-.70, -.42, .13), (.66, -.46, .11), (.80, -.10, .09)): roc((x, y, r*.4), r)
    if k == 3:
        for i in range(4): box((.30, .13, .05), (.0+.0*i, -.60-.09*i, .20-.05*i), 'boisc', bev=.008, out=.009)
        box((.40, .30, .30), (.52, .10, .34), 'platre', bev=.02); toit(.40, .30, .48, .68, 'tuile', 3, .52, .10, ov=.05); fenetre((.52, -.06, .36), 0, .13, .12, vitre='lampe')
def b_v02navire(k):
    eau_(.96); s = 1. if k == 2 else 1.06; c = coque(1.70*s, .40*s, .46, 'tuileb' if k == 2 else 'i_rouge', 'tuilef' if k == 2 else 'nuit', 'boisc', 'boisc', 'blanc', z=-.10, ck=.14, mur='boisc'); z = c['zd'](.4)
    box((.74, .44, .26), (-.20, 0, z+.13), 'blanc', bev=.025); box((.46, .36, .22), (-.18, 0, z+.36), 'blanc', bev=.025); box((.52, .42, .04), (-.18, 0, z+.48), 'tuilef', bev=.01, out=.009)
    for x in (-.42, -.20, .02): cyl(.045, .045, .02, (x, -.215, z+.14), 'nuit', rot=(pi/2, 0, 0), bev=0, out=.008)
    for x in (-.30, -.14, .0): box((.10, .02, .10), (x-.02, -.185, z+.37), 'glacef', bev=0, out=.007)
    for x in ((-.24,) if k == 2 else (-.34, -.08)): cyl(.10, .09, .34, (x, 0, z+.50), 'i_rouge' if k == 2 else 'or', seg=18, bev=.01); cyl(.105, .105, .08, (x, 0, z+.72), 'charb', seg=18, bev=.01)
    tube([(.46, 0, z), (.46, 0, z+.70)], .020, 'boisf', seg=8, out=.009); tube([(.46, 0, z+.66), (.74, 0, z+.18)], .008, 'charb', seg=5, out=0); caisse(.28, .06, z-.01, .15, .2); caisse(.44, -.14, z, .13, .5)
    if k == 3:
        guirlande((.46, 0, z+.70), (-.70, 0, z+.42), 8, .04); tube([(-.70, 0, z), (-.70, 0, z+.46)], .016, 'boisf', seg=8, out=.007); flanc(.46, 0, z+.56, .34, 'i_jaune', .22); etoile((.52, -.33, .30), .09, 'or', .03, (pi/2, 0, .35), out=.008)
        for t in (.30, .48): p = CUR['pt'](t, .80, .01); bouee(p, (pi/2, 0, 0), .07, .020)
