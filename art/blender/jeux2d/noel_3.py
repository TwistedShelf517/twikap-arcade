# Noël, Astro : vaisseaux en rennes, ennemis et boss avec un bonnet (vus de dessus, le haut de l'image est +y)
lib('jeux_3.py'); lib('noel_0.py')
def bonnet_haut(x, y, z, r, inc=0): # bonnet couché : sa pointe va vers le haut de l'image et retombe sur le côté
    n = len(CUR['list']); bonnet(Vector((0, 0, 0)), r, 0, dos=.22, lat=1., pt=.34); tourne(CUR['list'][n:], (0, 0, 0), (-68, 0, 0)); tourne(CUR['list'][n:], (0, 0, 0), (0, 0, inc)); [setattr(o, 'location', o.location+Vector((x, y, z))) for o in CUR['list'][n:]]
def coiffe_e(k=.30, bas=.30, inc=0): (x0, x1), (y0, y1), (z0, z1) = boite_englobante(); r = max(.13, min(.42, (x1-x0)*k*.5)); bonnet_haut((x0+x1)/2, y1-r*bas, z1+.15, r, inc)
def vaisseau_n(i):
    vaisseau(i); (x0, x1), (y0, y1), (z0, z1) = boite_englobante(); w = min(x1-x0, 1.6); ball(.115, (0, y1-.04, z1*.4+.05), 'j_rouge', out=.03, u=18, v=12); ball(.035, (-.035, y1, z1*.4+.16), 'j_blanc', out=0, u=8, v=6)
    for q in (-1, 1): # bois de renne derrière le nez
        b = Vector((q*.10, y1-.42, z1+.02)); P = [b, b+Vector((q*.17, .10, .05)), b+Vector((q*.30, .32, .05)), b+Vector((q*.27, .52, .05))]; tube(courbe(P, 4), [.052, .052, .050, .048, .046, .044, .042, .040, .037, .034, .030, .026, .020], 'j_chev', seg=10, out=.026); tube([P[1]+Vector((q*.04, .06, 0)), P[1]+Vector((q*.30, .10, 0))], [.042, .022], 'j_chev', seg=10, out=.026); tube([P[2]+Vector((q*-.02, .02, 0)), P[2]+Vector((q*.20, .16, 0))], [.040, .020], 'j_chev', seg=10, out=.026)
def ennemi_n(k): ennemi(k); coiffe_e({'drone': .62, 'fighter': .42, 'diver': .50, 'shooter': .46, 'cruiser': .36}[k], .55)
def boss_n(i): boss_(i); coiffe_e(.40, .55, (0, 6, -6)[i])
def bonus_n(i): # carreau devenu paquet : neige sur le dessus
    bonus(i); (x0, x1), (y0, y1), (z0, z1) = boite_englobante(); [ball(r, (x, y1-.03, z1), 'j_blanc', sq=(1.3, .75, .5), out=.02, u=16, v=8) for x, r in ((-.34, .17), (-.06, .21), (.24, .19), (.42, .12))]
