exec(open(os_.path.join(os_.environ['TEMP'], 'twk_atelier', 'lib', 'twk_c1.py'), encoding='utf-8').read())

VIL = {27: ('v27machine', 'v27chapeau', 'v27train', 'v27horloge', 'v27cle')}
YAW = dict(v27machine=-20, v27chapeau=-10, v27train=-28, v27horloge=-24, v27cle=-12)
_o = dict(bois='laiton', coupe='cuivre')
OPT = dict(v27machine=dict(_o, pen=7, feu=True), v27chapeau=dict(_o, pen=11, cote=-1), v27train=dict(_o, pen=9, bas=.10), v27horloge=dict(_o, pen=9), v27cle=dict(_o, pen=13))
def sol(k, seg=8):
    dalle(.92, .12, 'brun', seg); g = 'laiton' if k == 2 else 'or'; anneau(.78 if seg < 12 else .85, .122, .022, g); [ball(.026, (.86*cos(a), .86*sin(a), .125), g, out=.006, u=8, v=6) for a in [2*pi*i/seg for i in range(seg)]]
def tuyau(P, r=.05, c='cuivre', g='laiton', n=6):
    Q = courbe(P, n); tube(Q, r, c, seg=12)
    for a, b in ((Q[0], Q[1]), (Q[len(Q)//2], Q[len(Q)//2+1]), (Q[-1], Q[-2])): bague(a, b-a, r*1.12, r*.34, g, out=.007)
def vapeur(x, y, z, s=1.):
    for a, b, q in ((0, 0, .075), (.05, .13, .10), (-.05, .25, .12), (.10, .30, .085)): ball(q*s, (x+a*s, y, z+b*s), 'blanc', out=.010, u=14, v=10)
def cadran(x, y, z, r, rot=(pi/2, 0, 0), g='laiton', h1=2.3, h2=.7):
    m = Euler(rot).to_matrix(); L = Vector((x, y, z)); cyl(r, r, .05, L, 'creme', rot=rot, seg=30, bev=.008); tube([L+m@Vector((r*1.02*cos(a), r*1.02*sin(a), .045)) for a in [2*pi*i/30 for i in range(30)]], r*.10, g, closed=True, seg=8, out=.009)
    for i in range(12): a = pi*i/6; box((r*.16, r*.05, .012), L+m@Vector((r*.80*cos(a), r*.80*sin(a), .052)), 'encre', rot=(m@Euler((0, 0, a)).to_matrix()).to_euler(), bev=0, out=0)
    for a, l, w in ((h1, .46, .085), (h2, .68, .06)): box((r*l, r*w, .014), L+m@Vector((r*l*.45*cos(a), r*l*.45*sin(a), .062)), 'encre', rot=(m@Euler((0, 0, a)).to_matrix()).to_euler(), bev=0, out=0)
    ball(r*.09, L+m@Vector((0, 0, .065)), g, out=.005, u=10, v=6)
def cheminee(x, y, z, hh, c='cuivre', g='laiton', r=.10): cyl(r, r*.85, hh, (x, y, z), c, seg=18, bev=.01); lathe([(r*.80, 0), (r*1.35, r*.8), (r*1.35, r*1.1), (r*.9, r*1.1), (0, r*.7)], c, (x, y, z+hh-.02), seg=18); anneau(r*1.0, z+hh*.35, r*.18, g, n=20, loc=(x, y), out=.007)
def b_v27machine(k):
    sol(k); g = 'laiton' if k == 2 else 'or'; H = 1.02 if k == 2 else 1.16; box((1.26, .36, H), (0, .30, .12+H/2), 'boisf', bev=.02)
    for z in (.16, .12+H): box((1.36, .44, .09), (0, .30, z), g, bev=.015)
    for s in (-1, 1): box((.09, .44, H), (s*.63, .30, .12+H/2), g, bev=.015)
    engrenage((-.24, .12, .74 if k == 2 else .80), .40, 12, .10, 'laiton' if k == 2 else 'or'); engrenage((.37, .12, .46), .26, 8, .10, 'cuivre', a0=.2); engrenage((.38, .12, .92 if k == 2 else 1.0), .20, 7, .09, 'acier', a0=.35, centre='laiton'); tuyau([(-.62, .34, .30), (-.86, .30, .40), (-.88, .30, .80), (-.62, .34, .98)]); tuyau([(.62, .34, .40), (.86, .34, .50), (.88, .34, .86), (.62, .34, 1.02)], .042)
    cyl(.12, .12, .05, (-.50, -.40, .40), 'acier', rot=(pi/2-.35, 0, 0), seg=20); tube([(-.50, -.34, .12), (-.50, -.38, .38)], .035, 'acier', seg=10); cyl(.09, .09, .012, (-.50, -.447, .417), 'creme', rot=(pi/2-.35, 0, 0), seg=20, bev=0, out=0); tube([(-.50, -.466, .42), (-.45, -.470, .47)], .010, 'i_rouge', seg=5, out=0)
    if k == 2: cheminee(.30, .32, 1.16, .36)
    else:
        cheminee(.44, .32, 1.30, .46, 'cuivre', 'or', .11); cheminee(.12, .36, 1.30, .28, 'cuivre', 'or', .09); vapeur(.44, .32, 1.94, .55); vapeur(.12, .36, 1.74, .42); engrenage((-.34, .40, 1.32), .34, 12, .12, 'or'); engrenage((.54, -.46, .25), .17, 8, .08, 'cuivre', (rad(62), 0, 0)); tube([(.16, -.42, .12), (.24, -.42, .46)], .026, 'acier', seg=8); ball(.065, (.25, -.42, .50), 'i_rouge', out=.009, u=12, v=8); box((.22, .16, .06), (.16, -.42, .15), 'acier', bev=.01)
        for x in (-.80, .80): lampadaire(x, -.24, .62, 'laiton', .10)
def b_v27chapeau(k):
    sol(k, 10); r = .47 if k == 2 else .50; H = 1.08 if k == 2 else 1.26; y0 = .10; hautforme((0, y0, .12), r, H, 'nuit' if k == 2 else 'v27_vel', 'tissur' if k == 2 else 'or'); g = 'laiton' if k == 2 else 'or'; z = .72 if k == 2 else .94; yf = y0-r*.97; anneau(r*.985, z, .040, 'brun', loc=(0, y0), out=.009)
    for s in (-1, 1): bague((s*.17, yf-.02, z), (s*.25, 1, 0), .135, .040, g, out=.010, seg=10); ball(.118, (s*.17, yf-.015, z), 'i_cyan', sq=(1, .35, 1), out=0, u=16, v=10); ball(.030, (s*.17-.04, yf-.06, z+.045), 'i_blanc', out=0, u=8, v=6)
    box((.07, .05, .05), (0, yf-.04, z), g, bev=.01, out=.008); [flanc_ for flanc_ in ()]
    if k == 2: engrenage((.27, yf+.03, .37), .14, 8, .05, 'cuivre'); feuille((-.40, y0-.16, .40), 2.6, .60, .10, 'i_vert', 1.35, .10)
    else:
        porte_((0, yf-.02, .17), 0, .24, .42, 'boisf', 'or'); ball(.03, (0, yf-.09, .74), 'lampe', out=.006, u=8, v=6)
        for s in (-1, 1): bague((s*.32, y0-.37, .46), (s*.75, -1, 0), .085, .024, 'or', out=.008); ball(.075, (s*.32, y0-.365, .46), 'lampe', sq=(1, .5, 1), out=0, u=12, v=8)
        tuyau([(.30, y0+.05, 1.30), (.32, y0+.05, 1.56), (.40, y0+.05, 1.66), (.56, y0+.05, 1.68)], .055, 'cuivre', 'or'); vapeur(.64, y0+.05, 1.72, .5); feuille((-.42, y0-.16, .46), 2.6, .72, .12, 'i_rouge', 1.35, .10); feuille((-.42, y0-.12, .46), 2.2, .60, .10, 'i_jaune', 1.30, .10); engrenage((-.24, y0+.02, 1.38), .24, 10, .08, 'or'); [box((.34-.04*i, .13, .06), (0, yf-.40+.12*i, .10+.05*i), 'cuivre', bev=.01, out=.009) for i in range(2)]; lampadaire(-.72, -.46, .56, 'laiton', .10); lampadaire(.72, -.46, .56, 'laiton', .10)
def mats_v(): toon('v27_vel', '#4a2c6e', var=.05, rvar=0, gloss=.35)
def b_v27train(k):
    box((1.90, .92, .07), (0, 0, .035), 'pierref', bev=.02); g = 'laiton' if k == 2 else 'or'; c1 = 'i_rouge' if k == 2 else 'i_vertf'
    for i in range(8): box((.11, .82, .05), (-.82+i*.234, 0, .09), 'boisf', bev=.01, out=.010)
    for s in (-1, 1): tube([(-.94, s*.27, .14), (.94, s*.27, .14)], .026, 'acier', seg=8)
    z = .165
    for s in (-1, 1):
        for x, r in ((-.52, .22), (-.04, .22), (.36, .14), (.68, .14)):
            y = .30 if s > 0 else -.23; cyl(r, r, .08, (x, y+.04, z+r), 'i_rouge' if k == 3 else 'charb', rot=(pi/2, 0, 0), seg=24, bev=.012); bague((x, y-.042 if s < 0 else y+.042, z+r), (0, 1, 0), r*.92, .018, g, out=.006); cyl(r*.26, r*.26, .10, (x, y+.05, z+r), g, rot=(pi/2, 0, 0), seg=12, bev=0, out=.007)
            if s < 0: [box((r*1.7, .012, .030), (x, y-.043, z+r), g, rot=(0, a, 0), bev=0, out=0) for a in (0, pi/3, 2*pi/3)]
    tube([(-.52, -.345, z+.14), (-.04, -.345, z+.14)], .022, 'metal', seg=8, out=.008); box((1.62, .44, .12), (.04, 0, .46), 'charb', bev=.02); cyl(.27, .27, 1.02, (-.28, 0, .78), c1, rot=(0, pi/2, 0), seg=30, bev=.02); cyl(.285, .285, .16, (.64, 0, .78), 'charb', rot=(0, pi/2, 0), seg=30, bev=.02); cyl(.20, .17, .05, (.79, 0, .78), g, rot=(0, pi/2, 0), seg=24, bev=.01); ball(.045, (.86, 0, .78), 'charb', out=.007, u=10, v=8)
    for x in (-.02, .20, .42): bague((x, 0, .78), (1, 0, 0), .275, .020, g, out=.007)
    lathe([(0, 0), (.09, 0), (.08, .20), (.17, .34), (.17, .39), (.12, .39), (0, .30)], 'charb' if k == 2 else 'or', (.56, 0, 1.03), seg=22); lathe([(0, 0), (.12, 0), (.12, .06), (.08, .14), (0, .17)], g, (.12, 0, 1.02), seg=20); box((.12, .14, .12), (.74, 0, 1.12), 'charb', bev=.02, out=.010); ball(.062, (.80, 0, 1.12), 'lampe', sq=(.5, 1, 1), out=.008, u=12, v=8)
    box((.52, .62, .68), (-.56, 0, .84), c1, bev=.025); box((.56, .66, .06), (-.56, 0, .52), g, bev=.01, out=.009); fenetre((-.56, -.315, .96), 0, .28, .24, g, 'nuit', False); poly([(-.40, 0), (.40, 0), (.34, .09), (.16, .14), (-.16, .14), (-.34, .09)], .68, 'charb', (-.90, 0, 1.18), (pi/2, 0, pi/2), bev=.015); poly([(0, 0), (.24, 0), (0, .24)], .56, g, (.84, .28, .15), (pi/2, 0, 0), bev=.015)
    if k == 3:
        vapeur(.56, 0, 1.50, 1.0); etoile((-.56, -.33, .68), .09, 'or', .02, out=.007); [flanc(.86, s*.20, .52, .34, c, .16) for s, c in ((-1, 'i_jaune'), (1, 'i_rouge'))]; ball(.06, (.34, 0, 1.12), 'or', out=.009, u=12, v=8); tube([(-.96, -.34, .0), (-.96, -.34, 1.30)], .024, 'charb', seg=8, out=.009); box((.12, .10, .26), (-.96, -.34, 1.36), 'charb', bev=.02, out=.010); ball(.040, (-.96, -.40, 1.42), 'n_vert', out=0, u=10, v=8); ball(.040, (-.96, -.40, 1.31), 'i_rouge', out=0, u=10, v=8); caisse(-.62, -.62, 0, .22, .3); box((.26, .14, .18), (-.32, -.64, .09), 'tissur', rot=(0, 0, .2), bev=.02); sac_or((.10, -.66, 0), .34)
def b_v27horloge(k):
    z = marches(1.34, 1.16, 2, .09, 'pierre', ret=.12); g = 'laiton' if k == 2 else 'or'; W = .66; H = 1.10 if k == 2 else 1.24; box((W, .54, H), (0, 0, z+H/2), 'boisf', bev=.02)
    for a in (-1, 1):
        for b in (-1, 1): cyl(.050, .050, H, (a*W/2, b*.27, z), g, seg=14)
    for q in (.03, H-.02): box((W+.12, .66, .07), (0, 0, z+q), g, bev=.012, out=.010)
    zd = z+H-.33; cadran(0, -.27, zd, .25, g=g); poly([(-.16, 0), (.16, 0), (.16, .40), (-.16, .40)], .02, 'nuitf', (0, -.265, z+.12), (pi/2, 0, 0), out=.009); tube([(0, -.30, z+.48), (.06, -.30, z+.24)], .012, g, seg=6, out=.004); cyl(.070, .070, .02, (.065, -.295, z+.22), g, rot=(pi/2, 0, 0), seg=18, bev=0, out=.007)
    engrenage((W/2+.05, 0, z+H*.62), .20, 9, .06, 'cuivre', (pi/2, 0, pi/2)); zt = z+H+.02; lathe([(0, 0), (.60, 0), (.57, .06), (.20, .32), (.16, .44), (0, .46)], 'cuivre', (0, 0, zt), (0, 0, pi/4), seg=4, angle=20)
    if k == 2: ball(.06, (0, 0, zt+.50), g, out=.010, u=12, v=8)
    else:
        engrenage((0, .04, zt+.60), .20, 10, .07, 'or'); tube([(0, 0, zt+.40), (0, 0, zt+.50)], .03, 'or', seg=8)
        for s in (-1, 1): cyl(.15, .14, .80, (s*.60, .02, z-.09), 'cuivre', seg=18, bev=.01); anneau(.152, z+.62, .020, 'or', loc=(s*.60, .02)); lathe([(0, 0), (.20, 0), (.12, .12), (.03, .30), (0, .34)], 'v27_vel', (s*.60, .02, z+.71), seg=18); ball(.035, (s*.60, .02, z+1.06), 'or', out=.008, u=10, v=8); cadran(s*.60, -.125, z+.44, .085, g='or'); bougie(s*.52, -.52, .09, .16, .05)
        lathe([(0, 0), (.10, 0), (.085, .05), (.06, .13), (0, .16)], 'or', (0, -.36, z+H+.06), seg=18); ball(.02, (0, -.36, z+H+.05), 'charb', out=.005, u=8, v=6)
def ecrou(x, y, z, r, c='laiton', rot=(0, 0, 0)): m = Euler(rot).to_matrix(); cyl(r, r, r*.62, (x, y, z), c, rot=rot, seg=6, bev=.01, out=.010); cyl(r*.50, r*.50, .008, Vector((x, y, z))+m@Vector((0, 0, r*.62)), 'charb', rot=rot, seg=16, bev=0, out=0)
def cle_(c='metal', H=1.15, r=.25, d=.11):
    w = .105 if c == 'metal' else .080; P = [(-w, .06), (w, .06), (w, H-r*.92)]+[(r*cos(a), H+r*sin(a)) for a in [rad(-66+130*i/9) for i in range(10)]]+[(r*.40, H+r*.82), (r*.40, H-.02), (-r*.40, H-.02), (-r*.40, H+r*.82)]+[(r*cos(a), H+r*sin(a)) for a in [rad(116+130*i/9) for i in range(10)]]+[(-w, H-r*.92)]
    poly(P, d, c, (0, d/2, 0), (pi/2, 0, 0), bev=.022); cyl(.165, .165, d*1.05, (0, d*.525, .06), c, rot=(pi/2, 0, 0), seg=24, bev=.02); cyl(.080, .080, .01, (0, -d*.52, .06), 'charb', rot=(pi/2, 0, 0), seg=6, bev=0, out=0); box((.055, .012, H*.52), (0, -d*.5, H*.45), 'acier' if c != 'or' else 'laiton', bev=0, out=0)
def b_v27cle(k):
    sol(k, 10); n = len(CUR['list']); cle_('metal' if k == 2 else 'or', 1.30, .36 if k == 2 else .29, .15 if k == 2 else .11); L = CUR['list'][n:]; tourne(L, (0, 0, 0), (0, 10 if k == 2 else 24, 0), (-.10 if k == 2 else -.30, .02, .22))
    if k == 2: [ecrou(*q) for q in ((-.48, -.26, .12, .22, 'laiton', (0, 0, .3)), (.40, -.36, .12, .20, 'cuivre', (0, 0, .1)), (-.06, -.56, .12, .17, 'acier'), (.48, .10, .12, .16, 'laiton', (.3, .2, 0)), (-.30, .34, .12, .16, 'cuivre'), (-.44, -.24, .22, .13, 'acier', (0, 0, .8)))]; cyl(.07, .07, .36, (.62, -.36, .20), 'acier', rot=(0, pi/2, 2.5), seg=14); ecrou(.62, -.36, .20, .12, 'acier', (0, -pi/2, 2.5))
    else:
        n = len(CUR['list']); tube([(0, .14, .10), (0, .14, 1.36)], .058, 'boisc', seg=12); box((.52, .24, .24), (0, .14, 1.44), 'acier', bev=.04); box((.10, .27, .27), (.22, .14, 1.44), 'cuivre', bev=.02); L = CUR['list'][n:]; tourne(L, (0, 0, 0), (0, -24, 0), (.34, .06, .10))
        box((.86, .40, .30), (0, -.36, .28), 'i_rouge', bev=.03); box((.90, .44, .07), (0, -.36, .44), 'i_rouge', bev=.02); tube([(-.18, -.36, .46), (-.16, -.36, .58), (.16, -.36, .58), (.18, -.36, .46)], .028, 'or', seg=10); [box((.09, .03, .10), (x, -.575, .40), 'or', bev=.01, out=.008) for x in (-.28, .28)]; etoile((0, -.565, .28), .09, 'or', .02, out=.007)
        ecrou(-.64, -.30, .12, .15, 'or', (0, 0, .3)); ecrou(.66, -.26, .12, .14, 'laiton'); ecrou(.60, -.48, .12, .11, 'cuivre', (0, 0, .4)); engrenage((0, .46, .62), .46, 14, .10, 'cuivre'); lampadaire(-.74, .22, .80, 'laiton', .10); lampadaire(.74, .22, .80, 'laiton', .10)
