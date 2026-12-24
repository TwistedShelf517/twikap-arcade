# Noël, Aventure : petits décors et blocs
lib('jeux_2.py'); lib('noel_0.py')
def cadeau_f(x, w, h, c, r, y=0., z=0.):
    box((w, w*.6, h), (x, y, z+h/2), c, bev=w*.07); box((w*.20, w*.62, h*1.01), (x, y-.01, z+h/2), r, bev=.008, out=.006); box((w*1.01, w*.62, h*.20), (x, y-.01, z+h*.52), r, bev=.008, out=.006)
    for q in (-1, 1): tube([(x+w*(.02+.24*(1-cos(t))*.5*q)*1.0+q*w*.14*sin(t)*0, y, z+h+w*.02+w*.18*sin(t)) for t in [pi*i/8 for i in range(9)]], w*.055, r, seg=8, out=.012)
    ball(w*.09, (x, y-.02, z+h+w*.03), r, out=.012, u=12, v=8)
def deco_n(m, v):
    if (m, v) == (0, 0): # sapin
        cyl(.055, .055, .14, (0, 0, 0), 'j_boisf', seg=12, bev=0)
        for z, r, h in ((.10, .36, .34), (.32, .28, .32), (.54, .20, .30)): lathe([(0, 0), (r*.82, -.01), (r, .02), (r*.55, h*.55), (0, h)], 'j_vert', (0, 0, z), seg=22, angle=40); lathe([(r*.30, h*.62), (r*.42, h*.66), (r*.20, h*.86), (0, h*1.03)], 'j_neig', (0, 0, z), seg=22, out=.010)
        for x, z, c in ((-.18, .16, 'j_rouge'), (.10, .13, 'j_jaune'), (.20, .26, 'j_rouge'), (-.10, .37, 'j_jaune'), (.09, .42, 'j_rouge'), (-.03, .60, 'j_jaune')): ball(.045, (x, -.30+abs(x)*.6+z*.18, z), c, out=.010, u=12, v=8)
        etoile((0, -.02, .90), .115, 'j_or', .05, (pi/2, 0, 0), out=.014)
    elif (m, v) == (0, 1): # sucres d'orge
        for q in (-1, 1):
            P = courbe([(q*-.16, q*.03, 0), (q*.02, q*.03, .34), (q*.13, q*.03, .58), (q*.10, q*.03, .76), (q*.24, q*.03, .82), (q*.30, q*.03, .66)], 5); n = len(P)
            for i in range(0, n-1, 2): tube(P[i:i+3], .058, 'j_rouge' if (i//2) % 2 else 'j_blanc', seg=12, out=.014)
        ball(.075, (0, -.09, .30), 'j_vert', out=.012, u=12, v=8); [ball(.10, (q*.12, -.07, .31), 'j_vert', sq=(1.2, .5, .75), rot=(0, q*.3, 0), out=.014, u=14, v=8) for q in (-1, 1)]
    elif (m, v) == (1, 0): # bonhomme en pain d'épices
        c = 'j_orf' if 'TWK_j_orf' in bpy.data.materials else 'j_orange'; ball(.20, (0, 0, .66), 'j_boisf', sq=(1, .42, .96)); box((.30, .15, .34), (0, 0, .36), 'j_boisf', bev=.07); [tube([(q*.10, 0, .44), (q*.30, 0, .50)], .085, 'j_boisf', seg=12) for q in (-1, 1)]; [tube([(q*.08, 0, .24), (q*.13, 0, .08)], .095, 'j_boisf', seg=12) for q in (-1, 1)]
        [ball(.026, (q*.07, -.09, .70), 'j_blanc', out=0, u=10, v=6) for q in (-1, 1)]; tube([(-.07, -.088, .61), (0, -.095, .575), (.07, -.088, .61)], .015, 'j_blanc', seg=6, out=0); [ball(.030, (0, -.085, z), c2, out=.006, u=10, v=6) for z, c2 in ((.45, 'j_rouge'), (.35, 'j_vert'))]
        [tube([(q*.27+k*.03, -.082, .425+.04*k*q), (q*.27+k*.03, -.082, .555)], .012, 'j_blanc', seg=6, out=0) for q in (-1, 1) for k in (0,)]; [tube([(q*.05, -.09, .10), (q*.20, -.09, .125)], .014, 'j_blanc', seg=6, out=0) for q in (-1, 1)]
    elif (m, v) == (1, 1): cadeau_f(.17, .34, .30, 'j_vert', 'j_jaune', y=.05); cadeau_f(-.14, .40, .40, 'j_rouge', 'j_blanc', y=-.05)
    elif (m, v) == (3, 0): # réverbère sous la neige
        cyl(.14, .10, .08, (0, 0, 0), 'j_acierf', seg=18, bev=.01); tube([(0, 0, .05), (0, 0, .60)], .034, 'j_acierf', seg=10); box((.21, .18, .24), (0, 0, .72), 'j_feuj', bev=.03, out=.014); [tube([(q*.10, -.09, .61), (q*.10, -.09, .84)], .016, 'j_acierf', seg=6, out=.006) for q in (-1, 0, 1)]; lathe([(0, 0), (.16, 0), (.13, .06), (0, .12)], 'j_acierf', (0, 0, .84), seg=20); lathe([(.155, .02), (.165, .05), (.10, .13), (0, .16)], 'j_neig', (0, 0, .85), seg=20); ball(.085, (0, -.09, .52), 'j_rouge', sq=(1.3, .5, .8), out=.012, u=14, v=8)
    else: deco_p(3, 1); bonnet(Vector((-.02, .0, .30)), .165, -6, lat=.9, dos=.25)
def bloc_n(k):
    # cadeaux à la place des blocs « ? » et des caisses
    c, r = {'q': ('j_rouge', 'j_or'), 'p0': ('j_vert', 'j_or'), 'p1': ('j_cyan', 'j_blanc')}[k]; box((.97, .5, .97), (0, .25, .5), c, bev=.07)
    for q in ((.20, .06, .98), (.98, .06, .20)): box(q, (0, -.012, .5), r, bev=.012, out=.010)
    if k == 'q': [ball(.040, (x, -.02, z), 'j_blanc', sq=(1, .4, 1), out=0, u=12, v=8) for x, z in ((-.30, .30), (.30, .72), (-.30, .72), (.30, .28))]; lettre('?', .74, .05, 'j_lbl', (0.01, -.09, .515), out=.034)
    else:
        for q in (-1, 1): ball(.17, (q*.17, -.07, .56), r, sq=(1.15, .5, .72), rot=(0, q*-.35, 0), out=.014, u=18, v=10); ball(.07, (q*.18, -.10, .56), c, sq=(1.3, .3, .7), rot=(0, q*-.35, 0), out=0, u=12, v=8)
        ball(.085, (0, -.10, .53), r, out=.014, u=14, v=10)
