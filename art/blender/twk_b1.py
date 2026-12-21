
def mats():
    ligne()
    toon('bois', '#b9743c', var=.10, rvar=.10, scale=3., stretch=(.6, 7, 7))
    toon('boisf', '#8a4f28', var=.10, rvar=.08, scale=3., stretch=(.6, 7, 7))
    toon('boisc', '#dba262', var=.08, rvar=.08, scale=3., stretch=(.6, 7, 7))
    toon('bambou', '#d9b25a', var=.07, rvar=.08, scale=3., stretch=(7, 7, .7))
    toon('bambouv', '#9fbf4a', var=.07, rvar=.08, scale=3., stretch=(7, 7, .7))
    toon('paille', '#e3b152', var=.05, rvar=0, scale=9., vcol=True)
    toon('corde', '#e8d3a2', var=.05)
    toon('mur', '#f08a3c', var=.05, rvar=0, scale=3.)
    toon('creme', '#fff0cf', var=.04)
    toon('blanc', '#fbfaf4', var=.02)
    toon('rouge', '#e2412f', var=.04, gloss=.35)
    toon('turq', '#1fb5b8', var=.04, gloss=.3)
    toon('bleu', '#2f7fd6', var=.04, gloss=.35)
    toon('jaune', '#ffc928', var=.04, gloss=.3)
    toon('rose', '#f65f9a', var=.04, gloss=.2)
    toon('vert', '#5fae35', var=.10, scale=6.)
    toon('vertf', '#3f8a2f', var=.10, scale=6.)
    toon('sable', '#f0d08a', var=.05, rvar=0, scale=7.)
    toon('pierre', '#a9a397', var=.10, rvar=.05, scale=5.)
    toon('pierref', '#7f7a72', var=.10, rvar=.05, scale=5.)
    toon('noir', '#3a2a26', var=.04, gloss=.2)
    toon('or', '#ffbf2e', var=.04, gloss=.7)
    toon('lampe', '#fff2a0', var=0, rvar=0, glow=.8)
    toon('flamme', '#ffb020', var=0, rvar=0, glow=.75)

TONG = [(-.10, -.30), (-.02, -.335), (.07, -.31), (.115, -.22), (.10, -.08), (.115, .06), (.15, .19), (.13, .29), (.05, .345), (-.05, .335), (-.125, .26), (-.14, .12), (-.12, -.04), (-.135, -.2)]
def tong(loc, rot, s, col='turq', bride='jaune'):
    q = [(x*s, y*s) for x, y in TONG]
    a = poly(q, .05*s, 'blanc', loc, rot, bev=.008*s); m = Euler(rot).to_matrix(); L0 = Vector(loc)
    poly([(x*.97, y*.97) for x, y in q], .035*s, col, L0+m@Vector((0, 0, .05*s)), rot, bev=.008*s)
    z = .085*s; pts = lambda sx: [m@Vector((sx*.115*s, -.02*s, z-.01*s))+L0, m@Vector((sx*.085*s, .07*s, z+.085*s))+L0, m@Vector((sx*.03*s, .16*s, z+.075*s))+L0, m@Vector((0, .215*s, z-.005*s))+L0]
    for sx in (-1, 1): tube(pts(sx), .021*s, bride, seg=8, out=.010)

def fleur(loc, col='rose', s=.09, rot=(0, 0, 0)):
    m = Euler(rot).to_matrix(); L0 = Vector(loc)
    for i in range(5):
        a = 2*pi*i/5; ball(s*.55, L0+m@Vector((cos(a)*s*.55, sin(a)*s*.55, 0)), col, sq=(1, .8, .35), rot=(Euler(rot).to_matrix()@Euler((0, 0, a)).to_matrix()).to_euler(), out=.008, u=10, v=6)
    ball(s*.28, L0+m@Vector((0, 0, s*.18)), 'jaune', out=.006, u=8, v=6)

def deck(r, h, mat='bois', n=9, seg=28):
    # plancher rond en planches
    w = 2*r/n
    for i in range(n):
        x = -r+w*(i+.5); L = 2*math.sqrt(max(.01, r*r-(abs(x)+w*.25)**2)); box((L, w*.95, h), (0, x, h/2), mat, bev=.014, out=.011)

def paillote(k, pos):
    s = {1: .80, 2: .92, 3: 1.02}[k]; begin('paillote_%d' % k, pos, yaw=0, s=s)
    door = rad(-90-24)
    if k == 1:
        deck(.82, .09)
        for i in range(6):
            a = 2*pi*i/6+rad(8); bamboo((.60*cos(a), .60*sin(a), .06), (.57*cos(a), .57*sin(a), .72), .045)
        tube([(.60*cos(2*pi*i/24), .60*sin(2*pi*i/24), .70) for i in range(24)], .032, 'bambou', closed=True)
        for i in range(6):
            a = 2*pi*i/6+rad(8); bamboo((.66*cos(a), .66*sin(a), .70), (0, 0, 1.24), .035, n=3)
        thatch_round(.86, .66, .06, 1.26, n=15, layers=2, skip=.30)
        for i in range(5): bamboo((-.62+.05*i, -.60-.03*i, .13+.055*(i % 2)), (.12+.05*i, -.86-.02*i, .13+.055*(i % 2)), .034, 'bambouv', n=3)
        for x in (-.30, .02): tube([(x, -.60, .20), (x+.03, -.76, .27), (x+.06, -.90, .16)], .016, 'corde', seg=6, out=.007)
        box((.26, .26, .24), (.58, -.52, .21), 'boisc', rot=(0, 0, .4)); box((.30, .05, .05), (.58, -.52, .35), 'boisf', rot=(0, 0, .4), out=.008)
        return
    deck(.90, .10)
    w = .60; H = .66
    cyl(w, w*.97, H, (0, 0, .09), 'mur', seg=32)
    for i in range(12):
        a = 2*pi*i/12+rad(6)
        if abs((a-door+pi) % (2*pi)-pi) < .30: continue
        bamboo(((w+.015)*cos(a), (w+.015)*sin(a), .09), ((w-.005)*cos(a), (w-.005)*sin(a), .09+H), .036)
    for z in (.16, .70): tube([((w+.045)*cos(2*pi*i/32), (w+.045)*sin(2*pi*i/32), z) for i in range(32)], .026, 'corde', closed=True, out=.010)
    d = Vector((cos(door), sin(door), 0)); rz = door+pi/2
    box((.36, .10, .56), d*(w-.01)+Vector((0, 0, .37)), 'boisf', rot=(0, 0, rz)); box((.27, .06, .49), d*(w+.045)+Vector((0, 0, .335)), 'bois', rot=(0, 0, rz))
    for j in (-1, 1): box((.012, .02, .47), d*(w+.078)+Vector((-sin(door), cos(door), 0))*j*.045+Vector((0, 0, .335)), 'boisf', rot=(0, 0, rz), bev=0, out=0)
    ball(.022, d*(w+.09)+Vector((-sin(door), cos(door), 0))*.09+Vector((0, 0, .33)), 'or', out=.007)
    box((.42, .20, .06), d*(w+.17)+Vector((0, 0, .13)), 'boisc', rot=(0, 0, rz))
    f = rad(-28); e = Vector((cos(f), sin(f), 0)); rf = f+pi/2; t = Vector((-sin(f), cos(f), 0))
    box((.27, .07, .25), e*(w+.02)+Vector((0, 0, .43)), 'boisf', rot=(0, 0, rf)); box((.19, .05, .17), e*(w+.05)+Vector((0, 0, .43)), 'lampe' if k == 3 else 'noir', rot=(0, 0, rf), out=0)
    box((.02, .02, .18), e*(w+.082)+Vector((0, 0, .43)), 'boisf', rot=(0, 0, rf), bev=0, out=0); box((.20, .02, .02), e*(w+.082)+Vector((0, 0, .43)), 'boisf', rot=(0, 0, rf), bev=0, out=0)
    if k == 3:
        for j in (-1, 1): box((.09, .035, .24), e*(w+.055)+t*j*.185+Vector((0, 0, .43)), 'turq', rot=(0, 0, rf))
    thatch_round(1.02, .62, .10, 1.42 if k == 2 else 1.34, n=20, layers=3)
    if k == 2:
        lathe([(0, 1.36), (.13, 1.36), (.12, 1.50), (.05, 1.62), (0, 1.63)], 'paille', out=.012); tube([(.125*cos(2*pi*i/16), .125*sin(2*pi*i/16), 1.44) for i in range(16)], .024, 'corde', closed=True, out=.009)
        lathe([(0, 0), (.13, 0), (.165, .10), (.165, .20), (.13, .30), (.11, .30), (.11, .27), (0, .27)], 'bois', (.70, -.52, .10)); 
        for z in (.07, .22): tube([(.70+.163*cos(2*pi*i/18), -.52+.163*sin(2*pi*i/18), .10+z) for i in range(18)], .014, 'pierref', closed=True, out=.006)
    else:
        cyl(.27, .25, .20, (0, 0, 1.26), 'mur', seg=20); thatch_round(.48, 1.38, .04, 1.78, n=13, layers=2)
        tube([(.07*cos(2*pi*i/12), .07*sin(2*pi*i/12), 1.77) for i in range(12)], .022, 'corde', closed=True, out=.008)
        bamboo((0, 0, 1.72), (0, 0, 2.16), .022, n=3)
        poly([(0, 0), (.40, .03), (.33, .13), (.40, .24), (0, .26)], .02, 'rouge', (.01, .01, 1.90), (pi/2, 0, 0)); tong((.15, -.025, 2.03), (pi/2, 0, .25), .26, 'jaune', 'turq')
        # planche de surf, fleurs, tongs devant la porte
        sf = [(.15*abs(sin(pi*i/14))**.8*(1 if i <= 14 else -1), -.58+1.16*(i/14 if i <= 14 else 2-i/14)) for i in range(0, 28)]
        sf = [(x if abs(x) > 1e-3 else 0, y) for x, y in sf]
        S = Vector((.86, -.30, .66)); ro = (rad(78), rad(-9), rad(52))
        poly(sf, .045, 'turq', S, ro, bev=.012); mm = Euler(ro).to_matrix(); poly([(-.022, -.50), (.022, -.50), (.022, .50), (-.022, .50)], .012, 'blanc', S+mm@Vector((0, 0, .045)), ro, out=0)
        for i, c in enumerate(('rose', 'jaune', 'blanc', 'rose')): fleur(d*(w+.12)+Vector((-sin(door), cos(door), 0))*(-.17+i*.113)+Vector((0, 0, .665-.03*(1-abs(i-1.5)))), c if c != 'jaune' else 'rouge', .06, rot=(pi/2, 0, rz))
        tong((-.42, -.80, .115), (0, 0, .25), .42, 'rose', 'blanc'); tong((-.27, -.82, .115), (0, 0, -.05), .42, 'rose', 'blanc')
        for (x, y) in ((-.70, -.42), (.52, -.72)):
            lathe([(0, 0), (.085, 0), (.115, .12), (.12, .14), (.09, .14), (0, .12)], 'rouge', (x, y, .10), out=.011)
            for i in range(6): a = 2*pi*i/6; ball(.075, (x+.05*cos(a), y+.05*sin(a), .28), 'vert', sq=(1, 1, .9), out=.009, u=10, v=6)
            fleur((x, y-.03, .37), 'jaune' if x < 0 else 'rose', .07, rot=(.5, 0, 0))
