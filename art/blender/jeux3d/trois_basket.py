# TONGKITONG : la basket qui casse les tonneaux (une pièce, pivot au milieu ; l'avant regarde vers -y)
lib('trois_tong.py')
def _pied(l, r, av, n=18, k=.30):
    # contour de pied : talon rond à l'arrière (+y), avant plus large ; l = longueur totale, r = demi-largeur, av = y de la pointe
    P = []
    for i in range(n):
        a = 2*pi*i/n; c, s = cos(a), sin(a); t = (1-s)/2; w = r*(.80+.26*t-.16*max(0, t-.78)/.22)
        P.append((w*(abs(c)**.8)*(1 if c > 0 else -1), av+l*(1+s)/2))
    return P
def basket():
    no = 'basket'
    # semelle blanche épaisse, liseré rouge, bout relevé
    empile([(_pied(.98, .200, -.52), -.34, 'gris2'), (_pied(1.02, .222, -.54), -.31, 'gris2'), (_pied(1.03, .228, -.545), -.29, 'blancm'), (_pied(1.03, .226, -.545), -.19, 'blancm'), (_pied(1.00, .212, -.53), -.175, 'bleu'), (_pied(.99, .208, -.525), -.155, 'bleu')], no, rot=(0, 0, 0), lisse=45)
    # tige : large à l'avant, elle recule vers la cheville
    empile([(_pied(.96, .200, -.51), -.155, 'rouge'), (_pied(.95, .200, -.50), -.06, 'rouge'), (_pied(.86, .186, -.41), .02, 'rouge'), (_pied(.70, .168, -.25), .09, 'rouge'), (_pied(.55, .152, -.10), .17, 'rouge'), (_pied(.48, .148, -.03), .28, 'rougef'), (_pied(.49, .154, -.035), .33, 'jaune'), (_pied(.43, .120, -.005), .33, 'noirm'), (_pied(.40, .100, .01), .24, 'noirm')], no, rot=(0, 0, 0), lisse=60)
    bl(.225, (0, -.335, -.185), 'blancm', (.95, .98, .78), 16, 9, no=no)                       # bout en caoutchouc
    bx((.17, .40, .035), (0, -.10, .155), 'blancm', (.60, 0, 0), .012, no=no)               # languette
    for i in range(4): y = -.235+i*.085; z = .075+i*.056; tb([(-.125, y+.02, z-.035), (-.05, y, z+.035), (.05, y, z+.035), (.125, y+.02, z-.035)], .019, 'jaune', 5, no=no)
    for s in (-1, 1):                                                                        # nœud et éclair de côté
        tb([(0, .035, .27), (s*.085, -.02, .315), (s*.10, -.055, .245), (0, .03, .255)], .016, 'jaune', 5, no=no)
        po([(-.20, -.02), (.02, .10), (.0, .035), (.21, .10), (.01, -.05), (.03, .01)], .03, 'jaune', (s*.192, .13, -.035), (pi/2, 0, pi/2), no=no)
    bx((.055, .02, .16), (0, .462, .19), 'jaune', b=.006, no=no)                             # tirette au talon
    return {no: (0, 0, 0)}
SUJETS['tong-basket'] = basket
