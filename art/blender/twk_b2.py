
def clump(bm, lay, A, B, nrm, side, w1, w2, t, tint, tip=.22):
    # touffe de paille : bords sombres, milieu clair, bout effile
    ln = B-A; rows = []; ed = (.60, .80, 1.08, .86, .60)
    for f, w, k in ((0, w1, .62), (.35, w1+(w2-w1)*.4, .86), (.80, w2, 1.04), (1., w2*tip, 1.12)):
        c = A + ln*f + nrm*(t*.35*sin(pi*min(f*1.1, 1)))
        row = [c-side*w/2-nrm*t*.4, c-side*w*.36+nrm*t*.35, c+nrm*t*.75, c+side*w*.36+nrm*t*.35, c+side*w/2-nrm*t*.4]; vs = []
        for p, q in zip(row, ed):
            v = bm.verts.new(p); g = k*q; v[lay] = (tint[0]*g, tint[1]*g*(.94+.06*q), tint[2]*g*(.86+.14*q), 1); vs.append(v)
        rows.append(vs)
    for a, b in zip(rows, rows[1:]):
        for i in range(5): bm.faces.new((a[i], a[(i+1) % 5], b[(i+1) % 5], b[i]))
    bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1])
def tints():
    k = R.uniform(.92, 1.16); return (k, k*R.uniform(.95, 1.0), k*R.uniform(.80, 1.0))
_tr0 = thatch_round
def thatch_round(r0, z0, r1, z1, n=30, layers=4, over=1.5, t=.06, mat='paille', loc=(0, 0, 0), skip=0., curve=.0):
    bm = bmesh.new(); lay = bm.verts.layers.float_color.new('Col')
    for L in range(layers):
        f0 = L/layers; f1 = min(1, f0+over/layers); nn = max(9, int(n*(1-.45*f0)))
        for i in range(nn):
            if R.random() < skip: continue
            a = 2*pi*(i+(L % 2)*.5+R.uniform(-.16, .16))/nn; d = Vector((cos(a), sin(a), 0)); s = Vector((-sin(a), cos(a), 0))
            rb, zb = r0+(r1-r0)*f0+R.uniform(-.02, .05), z0+(z1-z0)*f0-R.uniform(0, .09)+curve*(1-f0); rt, zt = r0+(r1-r0)*f1, z0+(z1-z0)*f1
            A = d*rt+Vector((0, 0, zt)); B = d*rb+Vector((0, 0, zb)); ln = (B-A).normalized(); nr = s.cross(ln).normalized()
            if nr.z < 0: nr = -nr
            j = nr*(.016*(layers-L)+R.uniform(0, .014)); clump(bm, lay, A+j, B+j, nr, s, 2*pi*max(rt, .06)/nn*1.35, 2*pi*rb/nn*1.25, t, tints())
    return fin('chaume', bm, mat, loc, out=.008, angle=60)
def thatch_slope(p0, p1, q0, q1, n=14, layers=4, over=1.5, t=.06, mat='paille'):
    p0, p1, q0, q1 = map(Vector, (p0, p1, q0, q1)); bm = bmesh.new(); lay = bm.verts.layers.float_color.new('Col'); s = (p1-p0).normalized()
    for L in range(layers):
        f0 = L/layers; f1 = min(1, f0+over/layers); w = (p1-p0).length+((q1-q0).length-(p1-p0).length)*f0; nn = max(3, int(n*w/(p1-p0).length+.5))
        for i in range(nn):
            u = min(1, max(0, (i+.5+(L % 2)*.3+R.uniform(-.14, .14))/nn)); lo = p0.lerp(p1, u); hi = q0.lerp(q1, u); B = lo.lerp(hi, f0); A = lo.lerp(hi, f1); B.z -= R.uniform(0, .09)
            ln = (B-A).normalized(); nr = s.cross(ln).normalized()
            if nr.z < 0: nr = -nr
            j = nr*(.016*(layers-L)+R.uniform(0, .014)); clump(bm, lay, A+j, B+j, nr, s, max((q1-q0).length/nn, .05)*1.35, w/nn*1.28, t, tints())
    return fin('chaume', bm, mat, out=.008, angle=60)
def shot(name, path, res=640, q=92, ev=30., vc=.80, dist=9., size=2.8):
    sc = bpy.data.scenes['TWIKAP village 1']; r = bpy.data.objects['R_'+name]; co = sc.camera; e = rad(ev)
    tgt = Vector(r.location)+Vector((0, 0, vc/cos(e))); co.location = tgt+Vector((0, -cos(e), sin(e)))*dist; co.rotation_euler = (pi/2-e, 0, 0)
    co.data.clip_start = dist-3.; co.data.clip_end = dist+3.2; co.data.ortho_scale = size
    sc.render.resolution_x = sc.render.resolution_y = res; sc.render.resolution_percentage = 100
    im = sc.render.image_settings; im.file_format = 'WEBP'; im.color_mode = 'RGBA'; im.quality = q; sc.render.filepath = path
    bpy.ops.render.render(write_still=True, scene=sc.name)

def mats2():
    mats()
    toon('paille', '#f0bd55', var=.05, rvar=0, scale=9., vcol=True); toon('pailleu', '#dca548', var=.08, rvar=0, scale=9.)
    toon('mur', '#f7863a', var=.05, rvar=0, scale=3.); toon('bois', '#c07a3e', var=.10, rvar=.12, scale=3., stretch=(.6, 7, 7)); toon('bambou', '#e3bd62', var=.07, rvar=.08, scale=3., stretch=(7, 7, .7))
    toon('verre', '#e6f7ff', var=0, rvar=0, gloss=.5); toon('jus', '#ff8a1f', var=0, rvar=0, gloss=.55, grad=((0., '#f0372c'), (.45, '#ff7a1c'), (1., '#ffd23a')))
    toon('jusc', '#ffdf6b', var=0, rvar=0); toon('orange', '#ff8f1f', var=.03, gloss=.2); toon('orangec', '#ffc55a', var=.03)
    toon('eau', '#38c4e8', var=.10, rvar=0, scale=4., gloss=.5); toon('mousse', '#effcff', var=0, rvar=0); toon('vitre', '#bdeeff', var=0, rvar=0, gloss=.6)
    toon('peau', '#b3aa9b', var=.12, rvar=0, scale=6.); toon('brique', '#b8503a', var=.10, rvar=0, scale=6.); toon('sable', '#f7d992', var=.05, rvar=0, scale=7.); toon('sablef', '#e6bd6e', var=.06, rvar=.05, scale=7.)

def tonneau(loc, r=.18, h=.42):
    x, y, z = loc; lathe([(0, 0), (r*.82, 0), (r*.96, h*.22), (r, h*.5), (r*.96, h*.78), (r*.82, h), (r*.70, h), (r*.70, h*.93), (0, h*.93)], 'bois', loc)
    for f in (.2, .8): rr = r*.985; tube([(x+rr*cos(2*pi*i/20), y+rr*sin(2*pi*i/20), z+h*f) for i in range(20)], .016, 'pierref', closed=True, out=.006)

def paillote(k, pos):
    s = {1: .84, 2: .92, 3: 1.}[k]; begin('paillote_%d' % k, pos, s=s); door = rad(-90-22)
    if k == 1:
        deck(.82, .09)
        for i in range(6): a = 2*pi*i/6+rad(8); bamboo((.60*cos(a), .60*sin(a), .06), (.57*cos(a), .57*sin(a), .88), .046)
        tube([(.60*cos(2*pi*i/24), .60*sin(2*pi*i/24), .85) for i in range(24)], .032, 'bambou', closed=True)
        for i in range(8): a = 2*pi*i/8+rad(8); bamboo((.74*cos(a), .74*sin(a), .80), (0, 0, 1.46), .032, n=3)
        for zz, rr in ((1.03, .50), (1.23, .27)): tube([(rr*cos(2*pi*i/20), rr*sin(2*pi*i/20), zz) for i in range(20)], .022, 'bambouv', closed=True, out=.009)
        thatch_round(.82, .80, .08, 1.46, n=26, layers=3, skip=.42)
        for i in range(5): bamboo((-.62+.05*i, -.62-.03*i, .13+.055*(i % 2)), (.10+.05*i, -.86-.02*i, .13+.055*(i % 2)), .034, 'bambouv', n=3)
        for x in (-.32, .0): tube([(x, -.62, .20), (x+.03, -.78, .27), (x+.06, -.90, .16)], .016, 'corde', seg=6, out=.007)
        box((.26, .26, .24), (.56, -.50, .21), 'boisc', rot=(0, 0, .4)); box((.30, .05, .05), (.56, -.50, .35), 'boisf', rot=(0, 0, .4), out=.008); return
    deck(.90, .10); w = .56; H = .84
    cyl(w, w*.97, H, (0, 0, .09), 'mur', seg=36)
    for i in range(12):
        a = 2*pi*i/12+rad(6)
        if abs((a-door+pi) % (2*pi)-pi) < .34: continue
        bamboo(((w+.015)*cos(a), (w+.015)*sin(a), .09), ((w-.005)*cos(a), (w-.005)*sin(a), .09+H), .034, n=5)
    for z in (.17,): tube([((w+.045)*cos(2*pi*i/32), (w+.045)*sin(2*pi*i/32), z) for i in range(32)], .026, 'corde', closed=True, out=.010)
    d = Vector((cos(door), sin(door), 0)); rz = door+pi/2; td = Vector((-sin(door), cos(door), 0))
    box((.40, .10, .64), d*(w-.01)+Vector((0, 0, .41)), 'boisf', rot=(0, 0, rz)); deb('porte'); box((.30, .06, .56), d*(w+.045)+Vector((0, 0, .375)), 'boisc', rot=(0, 0, rz))
    for j in (-1, 1): box((.012, .02, .54), d*(w+.078)+td*j*.05+Vector((0, 0, .375)), 'boisf', rot=(0, 0, rz), bev=0, out=0)
    ball(.024, d*(w+.09)+td*.10+Vector((0, 0, .36)), 'or', out=.007); fing('porte'); box((.46, .22, .06), d*(w+.17)+Vector((0, 0, .13)), 'boisc', rot=(0, 0, rz))
    f = rad(-34); e = Vector((cos(f), sin(f), 0)); rf = f+pi/2; te = Vector((-sin(f), cos(f), 0)); zw = Vector((0, 0, .52))
    box((.30, .07, .30), e*(w+.02)+zw, 'boisf', rot=(0, 0, rf)); box((.22, .05, .22), e*(w+.05)+zw, 'lampe' if k == 3 else 'noir', rot=(0, 0, rf), out=0)
    box((.022, .02, .22), e*(w+.082)+zw, 'boisf', rot=(0, 0, rf), bev=0, out=0); box((.22, .02, .022), e*(w+.082)+zw, 'boisf', rot=(0, 0, rf), bev=0, out=0)
    if k == 3:
        for j in (-1, 1): box((.10, .035, .29), e*(w+.055)+te*j*.205+zw, 'turq', rot=(0, 0, rf))
    thatch_round(.90, .86, .10, 1.62 if k == 2 else 1.54, n=32, layers=4)
    if k == 2:
        lathe([(0, 1.54), (.12, 1.54), (.11, 1.68), (.05, 1.80), (0, 1.81)], 'pailleu', out=.012); tube([(.12*cos(2*pi*i/16), .12*sin(2*pi*i/16), 1.62) for i in range(16)], .024, 'corde', closed=True, out=.009); tonneau((.66, -.50, .10))
        return
    deb('haut'); cyl(.25, .23, .22, (0, 0, 1.40), 'mur', seg=20); thatch_round(.42, 1.56, .04, 1.98, n=19, layers=3)
    tube([(.07*cos(2*pi*i/12), .07*sin(2*pi*i/12), 1.97) for i in range(12)], .022, 'corde', closed=True, out=.008); bamboo((0, 0, 1.92), (0, 0, 2.38), .022, n=3)
    poly([(0, 0), (.44, .03), (.36, .15), (.44, .28), (0, .30)], .02, 'rouge', (.01, .01, 2.07), (pi/2, 0, 0)); tong((.17, -.025, 2.22), (pi/2, 0, .25), .32, 'jaune', 'turq'); fing('haut')
    sf = [(.15*abs(sin(pi*i/14))**.8*(1 if i <= 14 else -1) if i % 14 else 0, -.58+1.16*(i/14 if i <= 14 else 2-i/14)) for i in range(28)]
    deb('surf'); S = Vector((.80, -.34, .66)); ro = (rad(80), rad(-10), rad(44)); poly(sf, .045, 'turq', S, ro, bev=.012); mm = Euler(ro).to_matrix(); poly([(-.024, -.50), (.024, -.50), (.024, .50), (-.024, .50)], .012, 'blanc', S+mm@Vector((0, 0, .045)), ro, out=0); fing('surf')
    for i, c in enumerate(('rose', 'rouge', 'blanc', 'rose', 'rouge')): fleur(d*(w+.12)+td*(-.20+i*.10)+Vector((0, 0, .78-.035*(1-abs(i-2)/2))), c, .065, rot=(pi/2, 0, rz))
    tong((-.44, -.82, .115), (0, 0, .25), .46, 'rose', 'blanc'); tong((-.27, -.84, .115), (0, 0, -.05), .46, 'rose', 'blanc')
    for (x, y) in ((-.74, -.38), (.44, -.76)):
        lathe([(0, 0), (.085, 0), (.115, .12), (.12, .14), (.09, .14), (0, .12)], 'rouge', (x, y, .10), out=.011)
        for i in range(6): a = 2*pi*i/6; ball(.075, (x+.05*cos(a), y+.05*sin(a), .28), 'vert', sq=(1, 1, .9), out=.009, u=10, v=6)
        fleur((x, y-.03, .37), 'jaune' if x < 0 else 'rose', .07, rot=(.5, 0, 0))

def cocktail(loc, s, ombre=True, pied=True):
    x, y, z = loc; P = lambda a, b, c: (x+a*s, y+b*s, z+c*s); o = max(.007, .015*min(1, s*1.1))
    if pied: lathe([(0, 0), (.17*s, 0), (.17*s, .025*s), (.03*s, .05*s), (.026*s, .19*s), (0, .19*s)], 'verre', loc, out=o)
    lathe([(0, 0), (.09*s, .01*s), (.165*s, .10*s), (.175*s, .20*s), (.155*s, .32*s), (.175*s, .47*s), (.215*s, .60*s), (0, .60*s)], 'jus', P(0, 0, .18), out=o)
    cyl(.195*s, .195*s, .012*s, P(0, 0, .785), 'jusc', bev=0, out=0); tube([(x+.215*s*cos(2*pi*i/24), y+.215*s*sin(2*pi*i/24), z+.79*s) for i in range(24)], .02*s, 'verre', closed=True, out=o*.6)
    pts = [(.02, .04, .70), (.055, .05, .85), (.09, .06, 1.0), (.125, .07, 1.13), (.21, .08, 1.19), (.29, .085, 1.215)]
    for i in range(5): tube([P(*pts[i]), P(*pts[i+1])], .027*s, 'rouge' if i % 2 == 0 else 'blanc', out=o*.7)
    r = (rad(90), 0, rad(-14)); q = Vector(P(-.215, -.05, .83)); m = Euler(r).to_matrix()
    cyl(.15*s, .15*s, .04*s, q, 'orange', rot=r, bev=.006*s, out=o); cyl(.122*s, .122*s, .008*s, q+m@Vector((0, 0, .04*s)), 'jusc', rot=r, bev=0, out=0)
    for i in range(6): a = pi*i/3; g = m@Vector((cos(a)*.066*s, sin(a)*.066*s, .048*s)); ball(.047*s, q+g, 'orange', sq=(1, .72, .2), rot=(m@Euler((0, 0, a)).to_matrix()).to_euler(), out=0, u=10, v=6)
    if ombre:
        c = Vector(P(.17, -.10, 1.03)); ro = Euler((rad(12), rad(20), 0)); n = 8; bm = bmesh.new(); top = bm.verts.new((0, 0, .09*s)); ring = [bm.verts.new((.17*s*cos(2*pi*i/n), .17*s*sin(2*pi*i/n), 0)) for i in range(n)]
        for i in range(n): f = bm.faces.new((ring[i], ring[(i+1) % n], top)); f.material_index = i % 2
        fin('ombrelle', bm, ['rose', 'blanc'], c, ro, out=o*.8); tube([P(.10, -.06, .72), c+ro.to_matrix()@Vector((0, 0, .10*s))], .012*s, 'boisc', seg=6, out=o*.5)

def bouteille(loc, col, s=1.):
    lathe([(0, 0), (.045*s, 0), (.05*s, .02*s), (.05*s, .13*s), (.02*s, .18*s), (.018*s, .235*s), (.024*s, .24*s), (.024*s, .26*s), (0, .26*s)], col, loc, out=.008, seg=14)

def bar(k, pos):
    s = {1: .90, 2: .92, 3: .96}[k]; begin('bar_%d' % k, pos, yaw=-24, s=s)
    if k == 1:
        for i in range(6): box((1.42+R.uniform(-.05, .05), .165, .08), (0, -.44+i*.17, .04), 'bois', bev=.014, out=.011)
        for x in (-.40, .40): tonneau((x, -.04, .08), .20, .46)
        for y in (-.17, -.02, .13): box((1.36, .145, .06), (0, y, .57), 'boisc', bev=.014, out=.011)
        cocktail((-.12, -.05, .60), .72); lathe([(0, 0), (.10, .02), (.13, .10), (.11, .17), (.075, .19), (0, .16)], 'boisf', (.36, -.06, .60), out=.011); cyl(.07, .07, .01, (.36, -.06, .775), 'blanc', bev=0, out=0); tube([(.36, -.04, .74), (.42, -.02, .93)], .014, 'rose', seg=6, out=.006)
        box((.34, .28, .18), (.02, -.50, .17), 'boisc', bev=.014)
        for i in range(5): ball(.075, (-.08+.05*i, -.52+.08*(i % 2), .27+.03*(i % 2)), 'orange' if i % 2 else 'jaune', out=.009, u=12, v=8)
        return
    for i in range(8): box((1.72+R.uniform(-.05, .05), .165, .09), (0, -.60+i*.17, .045), 'bois', bev=.014, out=.011)
    for x in (-.68, .68):
        for y in (-.34, .46): bamboo((x, y, .08), (x, y, 1.20), .045, n=5)
    box((1.36, .05, .72), (0, .47, .46), 'mur'); box((1.20, .16, .045), (0, .38, .62), 'boisc', bev=.01, out=.010)
    for i, c in enumerate(('turq', 'rouge', 'vert', 'jaune', 'bleu', 'rose')): bouteille((-.46+i*.18, .37, .64), c)
    box((1.24, .30, .46), (0, -.30, .32), 'boisf')
    for i in range(13): bamboo((-.57+i*.095, -.465, .10), (-.57+i*.095, -.465, .54), .040, 'bambou' if i % 2 else 'bambouv', n=2)
    deb('plan'); box((1.42, .46, .065), (0, -.31, .585), 'boisc'); fing('plan')
    for x in (-.36, .30): 
        deb('tab')
        for a in (0, 1, 2): b = 2*pi*a/3+.5; tube([(x+.10*cos(b), -.80+.10*sin(b), .08), (x+.03*cos(b), -.80+.03*sin(b), .36)], .016, 'boisf', seg=6, out=.007)
        cyl(.125, .115, .06, (x, -.80, .35), 'rouge', seg=18); fing('tab')
    ex, ey, z0, z1 = .90, .72, 1.12, 1.56; qx = .40; y0 = .05
    deb('toit'); thatch_slope((-ex, y0+ey, z0), (-ex, y0-ey, z0), (-qx, y0, z1), (-qx, y0, z1), n=12); thatch_slope((ex, y0-ey, z0), (ex, y0+ey, z0), (qx, y0, z1), (qx, y0, z1), n=12)
    thatch_slope((ex, y0+ey, z0), (-ex, y0+ey, z0), (qx, y0, z1), (-qx, y0, z1), n=15); thatch_slope((-ex, y0-ey, z0), (ex, y0-ey, z0), (-qx, y0, z1), (qx, y0, z1), n=15)
    tube([(-qx-.08, y0, z1+.03), (-.15, y0, z1+.055), (.15, y0, z1+.055), (qx+.08, y0, z1+.03)], .062, 'pailleu', seg=10, out=.010); fing('toit')
    if k == 2: cocktail((-.30, -.34, .615), .50); lathe([(0, 0), (.08, .02), (.10, .08), (.08, .14), (0, .13)], 'boisf', (.20, -.36, .615), out=.010); cyl(.055, .055, .01, (.20, -.36, .745), 'blanc', bev=0, out=0); return
    cocktail((0, y0-.02, 1.44), .78, pied=False); cocktail((-.42, -.36, .615), .34, False)
    lathe([(0, 0), (.075, .01), (.10, .09), (.085, .18), (0, .21)], 'jaune', (.42, -.34, .615), out=.010)
    for i in range(7): a = 2*pi*i/7; tube([(.42, -.34, .81), (.42+.05*cos(a), -.34+.05*sin(a), .90), (.42+.11*cos(a), -.34+.11*sin(a), .95)], [.022, .018, .004], 'vert', seg=5, out=.007)
    deb('lampes'); pts = [(-.90+1.8*i/24, y0-ey-.06, 1.04-.09*abs(sin(pi*i/6))) for i in range(25)]; tube(pts, .010, 'noir', seg=5, out=0)
    for i in range(2, 24, 3): x, y, z = pts[i]; ball(.045, (x, y, z-.045), ('lampe', 'rose', 'turq', 'jaune')[(i//3) % 4], out=.009, u=12, v=8)
    fing('lampes')
