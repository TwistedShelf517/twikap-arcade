# icônes des armes et des améliorations de Carnage (style commun : dessin animé, contour brun)
def mats_v():
    toon('t_acier', '#9aa6b8', var=.03, rvar=0, gloss=.7); toon('t_fer', '#4d5666', var=.03, rvar=0, gloss=.55); toon('t_noir', '#2a2a35', var=.02, rvar=0, gloss=.4); toon('t_rouge', '#e63a2e', var=.02, rvar=0, gloss=.6); toon('t_bleu', '#2f7df0', var=.02, rvar=0, gloss=.6); toon('t_laiton', '#f0b63a', var=.02, rvar=0, gloss=.7); toon('t_cuivre', '#d9743c', var=.03, rvar=0, gloss=.6); toon('t_huile', '#1d1a2b', var=.02, rvar=0, gloss=.95); toon('t_huilec', '#5b4f8f', var=0, rvar=0, gloss=.9); toon('t_blanc', '#f4f6fa', var=0, rvar=0, gloss=.4); toon('t_bois', '#a8643a', var=.07, rvar=0); toon('t_feu', '#ff7a1c', var=0, rvar=0, glow=.75); toon('t_feuj', '#ffd23a', var=0, rvar=0, glow=.9); toon('t_laser', '#54f0ff', var=0, rvar=0, glow=.95); toon('t_vert', '#46c25a', var=.02, rvar=0, gloss=.5)
def _inc(f, rot, piv=(0, 0, 0)): n = len(CUR['list']); f(); tourne(CUR['list'][n:], piv, rot)
Y = (pi/2, 0, 0); X = (0, pi/2, 0)
def a_mg():
    def f():
        box((.62, .30, .34), (-.42, 0, 0), 't_fer', bev=.05); box((.30, .34, .12), (-.52, 0, .22), 't_noir', bev=.03)
        for z in (-.075, .095): cyl(.062, .062, .98, (-.10, 0, z), 't_acier', rot=X, seg=16, bev=.01); cyl(.092, .092, .16, (.80, 0, z), 't_noir', rot=X, seg=16, bev=.02)
        box((.12, .22, .34), (.22, 0, .01), 't_fer', bev=.03); box((.20, .16, .34), (-.60, 0, -.30), 't_noir', (0, .25, 0), .04)
        for i in range(6): a = -.2-i*.16; cyl(.045, .045, .20, (-.28+.05*i, -.18, -.12-.115*i), 't_laiton', rot=(pi/2+.1, 0, 0), seg=12, bev=.008); cyl(.045, .010, .09, (-.28+.05*i, -.38, -.14-.115*i), 't_cuivre', rot=(pi/2+.1, 0, 0), seg=12, bev=0)
    _inc(f, (0, -24, 0))
def a_shotgun():
    def f():
        cyl(.115, .115, 1.05, (-.30, 0, .08), 't_acier', rot=X, seg=20, bev=.015); cyl(.075, .075, .02, (.755, 0, .08), 't_noir', rot=X, seg=16, bev=0, out=0); cyl(.075, .075, .92, (-.30, 0, -.10), 't_fer', rot=X, seg=16, bev=.01); box((.42, .22, .20), (.18, 0, -.11), 't_bois', bev=.06); box((.50, .22, .34), (-.42, 0, -.02), 't_fer', bev=.05); poly([(-.62, .10), (-1.12, -.06), (-1.12, -.36), (-.90, -.34), (-.60, -.16)], .18, 't_bois', (0, .09, 0), Y, bev=.04); tube([(-.44, 0, -.18), (-.40, 0, -.34), (-.24, 0, -.34), (-.20, 0, -.18)], .028, 't_fer', seg=8)
        etoile((.98, 0, .08), .30, 't_feu', .10); etoile((.98, -.08, .08), .17, 't_feuj', .06, out=.006)
    _inc(f, (0, -26, 0))
def a_rocket():
    def f():
        lathe([(0, 0), (.15, 0), (.215, .10), (.225, .52), (.20, .74), (.10, .98), (0, 1.08)], 't_blanc', (0, 0, -.42), seg=26); lathe([(.206, .72), (.10, .985), (0, 1.09)], 't_rouge', (0, 0, -.415), seg=26); lathe([(.232, .16), (.238, .20), (.238, .30), (.232, .34)], 't_rouge', (0, 0, -.42), seg=26, out=0)
        for a in (0, 120, 240): poly([(.18, .02), (.48, -.20), (.48, .10), (.20, .40)], .06, 't_rouge', (-.03*sin(rad(a+20)), .03*cos(rad(a+20)), -.42), (pi/2, 0, rad(a+20)), bev=.015)
        cyl(.13, .17, .10, (0, 0, -.51), 't_fer', seg=18); flamme((0, 0, -.48), 1.05, 't_feu', 't_feuj', rot=(pi, 0, 0))
    _inc(f, (0, 44, 0))
def a_mine():
    cyl(.66, .66, .20, (0, 0, .06), 't_fer', seg=30, bev=.05); cyl(.52, .40, .16, (0, 0, .26), 't_noir', seg=30, bev=.04); ball(.20, (0, 0, .43), 't_rouge', sq=(1, 1, .85)); ball(.055, (-.06, -.14, .52), 't_blanc', out=0)
    for i in range(8): a = 2*pi*i/8+.39; cyl(.075, 0, .20, (.62*cos(a), .62*sin(a), .16), 't_acier', rot=(0, pi/2-.35, a), seg=10, bev=0)
    for i in range(6): a = 2*pi*i/6; ball(.045, (.46*cos(a), .46*sin(a), .335), 't_laiton', out=.006)
def a_flame():
    def f():
        cyl(.17, .17, .52, (-.86, 0, .0), 't_rouge', rot=X, seg=22, bev=.06); cyl(.10, .10, .44, (-.36, 0, .0), 't_fer', rot=X, seg=18, bev=.01); cyl(.09, .17, .20, (.06, 0, .0), 't_noir', rot=X, seg=20, bev=.02); box((.16, .14, .34), (-.30, 0, -.22), 't_noir', (0, .2, 0), .04); tube([(-.62, 0, .16), (-.50, 0, .30), (-.24, 0, .26), (-.16, 0, .10)], .035, 't_laiton', seg=10)
        flamme((.26, 0, 0), 1.55, 't_feu', 't_feuj', rot=X); flamme((.26, .10, .10), 1.0, 't_feu', 't_feuj', rot=(0, pi/2-.45, 0)); flamme((.26, .10, -.10), 1.0, 't_feu', 't_feuj', rot=(0, pi/2+.45, 0))
    _inc(f, (0, -28, 0))
def a_homing():
    tube([(.62*cos(2*pi*i/40), .16, .62*sin(2*pi*i/40)) for i in range(40)], .060, 't_rouge', closed=True, seg=10)
    for a in range(4): b = pi/2*a; box((.30, .07, .09), (.66*cos(b), .16, .66*sin(b)), 't_rouge', (0, -b, 0), .02)
    def f():
        lathe([(0, 0), (.12, 0), (.15, .06), (.15, .66), (.10, .84), (0, .94)], 't_bleu', (0, 0, -.44), seg=22); lathe([(.112, .82), (.05, .92), (0, .955)], 't_blanc', (0, 0, -.44), seg=22); cyl(.157, .157, .07, (0, 0, -.10), 't_blanc', seg=22, bev=0, out=0)
        for a in (25, 145, 265): poly([(.12, .0), (.34, -.12), (.34, .08), (.13, .28)], .045, 't_blanc', (-.022*sin(rad(a)), .022*cos(rad(a)), -.44), (pi/2, 0, rad(a)), bev=.01); poly([(.13, .56), (.27, .50), (.13, .70)], .04, 't_blanc', (-.02*sin(rad(a)), .02*cos(rad(a)), -.44), (pi/2, 0, rad(a)), bev=.008)
        cyl(.10, .12, .06, (0, 0, -.49), 't_fer', seg=16); flamme((0, 0, -.47), .80, 't_feu', 't_feuj', rot=(pi, 0, 0))
    n = len(CUR['list']); f(); tourne(CUR['list'][n:], (0, 0, 0), (0, 42, 0), (-.02, -.18, -.02))
def a_oil():
    lathe([(0, 0), (.92, 0), (.98, .035), (.92, .07), (0, .085)], 't_huile', (.06, -.10, 0), seg=30); ball(.30, (.72, -.42, .02), 't_huile', sq=(1.2, .9, .22)); ball(.20, (-.80, -.36, .02), 't_huile', sq=(1.2, .9, .25)); ball(.20, (.30, -.52, .075), 't_huilec', sq=(1.6, .5, .10), out=0); ball(.10, (-.30, -.50, .075), 't_huilec', sq=(1.6, .5, .12), out=0)
    def f():
        cyl(.34, .34, .86, (0, 0, 0), 't_rouge', seg=28, bev=.02)
        for z in (.02, .28, .56, .82): tube([(.35*cos(2*pi*i/28), .35*sin(2*pi*i/28), z) for i in range(28)], .030, 't_rouge', closed=True, seg=8)
        cyl(.27, .27, .02, (0, 0, .85), 't_fer', seg=24, bev=0, out=.006); cyl(.08, .08, .04, (.14, 0, .86), 't_huile', seg=14, bev=0, out=.006); poly([(0, .20), (.10, .04), (.115, -.04), (.07, -.12), (0, -.15), (-.07, -.12), (-.115, -.04), (-.10, .04)], .02, 't_noir', (0, -.335, .43), Y, bev=.004, out=0)
    n = len(CUR['list']); f(); tourne(CUR['list'][n:], (0, 0, 0), (0, 58, 0), (-.50, .12, .34)); tube(courbe([(.30, .04, .62), (.42, -.02, .56), (.47, -.04, .30), (.48, -.06, .06)], 5), [.055, .06, .065, .07, .072, .074, .076, .078, .08, .083, .086, .09, .10, .11, .12, .13][:16], 't_huile', seg=12)
def a_laser():
    def f():
        box((.56, .32, .32), (-.46, 0, 0), 't_blanc', bev=.07); box((.30, .36, .12), (-.52, 0, .20), 't_bleu', bev=.04); cyl(.13, .11, .28, (-.20, 0, 0), 't_fer', rot=X, seg=20, bev=.01)
        for x in (-.10, .02, .14): tube([(x, .155*cos(2*pi*i/20), .155*sin(2*pi*i/20)) for i in range(20)], .032, 't_laser', closed=True, seg=8)
        cyl(.075, .055, .28, (.06, 0, 0), 't_acier', rot=X, seg=16, bev=.01); box((.18, .16, .32), (-.56, 0, -.26), 't_fer', (0, .25, 0), .04); cyl(.050, .050, .74, (.34, 0, 0), 't_laser', rot=X, seg=14, bev=0, out=.010); etoile((1.06, 0, 0), .26, 't_laser', .08); etoile((1.06, -.06, 0), .13, 't_blanc', .05, out=0)
    _inc(f, (0, -26, 0))
def u_engine():
    box((.92, .50, .42), (0, 0, .34), 't_fer', bev=.05); box((.98, .56, .10), (0, 0, .11), 't_noir', bev=.03)
    for x in (-.30, 0, .30): cyl(.115, .115, .22, (x, 0, .54), 't_acier', seg=18, bev=.02); lathe([(.07, 0), (.075, .10), (.125, .20), (.11, .20), (0, .06)], 't_laiton', (x, 0, .78), seg=18); tube([(x, -.24, .46), (x+.02, -.40, .44), (x+.10, -.44, .26), (x+.22, -.42, .14)], .052, 't_acier', seg=12)
    box((.96, .10, .14), (0, -.24, .56), 't_rouge', bev=.03); cyl(.17, .17, .08, (.50, 0, .34), 't_acier', rot=X, seg=22, bev=.015); cyl(.09, .09, .07, (.56, 0, .62), 't_acier', rot=X, seg=18, bev=.01); tube([(.60, .17*cos(a), .34+.17*sin(a)) for a in [pi+pi*i/10 for i in range(11)]]+[(.60, .09*cos(a), .62+.09*sin(a)) for a in [pi*i/8 for i in range(9)]], .022, 't_noir', closed=True, seg=6)
def u_turbo():
    P = [(.46*(1+.42*i/40)*cos(2*pi*i/40-pi/2), 0, .46*(1+.42*i/40)*sin(2*pi*i/40-pi/2)) for i in range(41)]; tube(P+[(.36, 0, -.655), (.72, 0, -.655)], [.13+.11*i/42 for i in range(43)], 't_acier', seg=16); cyl(.27, .27, .10, (.72, 0, -.655), 't_fer', rot=X, seg=22, bev=.02)
    cyl(.40, .40, .16, (0, .06, 0), 't_noir', rot=Y, seg=28, bev=.01); tube([(.37*cos(2*pi*i/32), -.14, .37*sin(2*pi*i/32)) for i in range(32)], .055, 't_bleu', closed=True, seg=10)
    for i in range(10): a = 2*pi*i/10; box((.27, .05, .10), (.185*cos(a), -.14, .185*sin(a)), 't_laiton', (.75, -a, 0), .012, out=.008)
    lathe([(.11, 0), (.10, .08), (0, .16)], 't_acier', (0, -.12, 0), Y, seg=18)
def u_brakes():
    cyl(.66, .66, .07, (0, 0, 0), 't_acier', rot=Y, seg=40, bev=.012); cyl(.34, .34, .10, (0, -.03, 0), 't_fer', rot=Y, seg=30, bev=.02); cyl(.14, .12, .10, (0, -.12, 0), 't_acier', rot=Y, seg=20, bev=.02)
    for i in range(5): a = 2*pi*i/5+.3; ball(.045, (.235*cos(a), -.14, .235*sin(a)), 't_laiton', out=.007)
    for i in range(14): a = 2*pi*i/14; r = .46 if i % 2 else .56; cyl(.030, .030, .012, (r*cos(a), -.07, r*sin(a)), 't_noir', rot=Y, seg=10, bev=0, out=0)
    n = len(CUR['list']); P = [(r*cos(a), r*sin(a)) for r, L in ((.78, range(-4, 5)), (.40, range(4, -5, -1))) for a in [.12*i for i in L]]; poly(P, .26, 't_rouge', (0, .10, 0), Y, bev=.04); box((.05, .02, .30), (.60, -.175, 0), 't_blanc', bev=.008, out=0); tourne(CUR['list'][n:], (0, 0, 0), (0, -38, 0))
def u_armor():
    P = [(-.52, .56), (-.18, .62), (0, .70), (.18, .62), (.52, .56), (.55, .10), (.44, -.28), (.22, -.56), (0, -.72), (-.22, -.56), (-.44, -.28), (-.55, .10)]; poly([(a*1.10, b*1.08) for a, b in P], .14, 't_fer', (0, .07, 0), Y, bev=.035); poly([(a*.90, b*.90) for a, b in P[:3]+[(0, -.72)]+P[9:]], .06, 't_acier', (0, -.06, 0), Y, bev=.015); poly([(a*.90, b*.90) for a, b in P[2:9]], .06, 't_bleu', (0, -.06, 0), Y, bev=.015)
    for a, b in ((-.50, .50), (.50, .50), (-.50, .06), (.50, .06), (-.30, -.42), (.30, -.42), (0, .66), (0, -.66)): ball(.052, (a, -.10, b), 't_laiton', out=.008, u=12, v=8)
    box((.86, .05, .13), (0, -.14, .10), 't_fer', (0, 0, 0), .02); etoile((0, -.17, .10), .23, 't_laiton', .06)
