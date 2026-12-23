# Décors des thèmes, partie 2D : ciel et lointains derrière la scène 3D (decors.py), neige posée sur les cartes et la barre du bas, flocons.
# python3 decors2d.py <theme> <dossier des rendus> <dossier de sortie>
import sys, numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
TH, SRC, OUT = sys.argv[1:4]; W, H = 780, 1690; rng = np.random.default_rng(11)
def rgb(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
def degrade(st, n): y = np.linspace(0, 1, n); return np.stack([np.interp(y, [s[0] for s in st], [rgb(s[1])[c] for s in st]) for c in range(3)], -1).astype(np.float32)
def bruit1(n, oct, seed): # crête : somme de bruits lissés
    r = np.random.default_rng(seed); y = np.zeros(n, np.float32)
    for k in range(oct): m = 3 * 2 ** k + 2; y += np.interp(np.linspace(0, m - 1, n), np.arange(m), r.random(m) * 2 - 1) * .55 ** k
    return y
def flou(a, s): return np.stack([nd.gaussian_filter(a[..., c], s, mode='nearest') for c in range(a.shape[-1])], -1) if a.ndim == 3 else nd.gaussian_filter(a, s, mode='nearest')
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def etoiles(im, n, bas): # nettes et petites, quelques-unes plus grosses
    m = np.zeros((H, W), np.float32); x = rng.integers(2, W - 2, n); y = (rng.random(n) ** 1.3 * bas * H).astype(int) + 2; m[y, x] = rng.random(n) ** 2.2 * 1.5 + .15; g = rng.integers(0, n, n // 14); m[y[g], x[g]] = 6
    return im + (nd.gaussian_filter(m, .8) * 1.6 + nd.gaussian_filter(m, 3) * 2.2)[..., None] * rgb('#dfeaff')
def lune(im, cx, cy, r, c='#fff6dc', halo='#8fb4ff'):
    d = np.hypot(xx - cx * W, yy - cy * H); im = im + (np.exp(-d / (r * 2.6)) * .55)[..., None] * rgb(halo); a = np.clip((r - d) / 1.6, 0, 1)[..., None]; cr = sum(np.exp(-((xx - cx * W - dx * r) ** 2 + (yy - cy * H - dy * r) ** 2) / (2 * (s * r) ** 2)) * k * 2.1 for dx, dy, s, k in ((-.3, -.2, .22, .10), (.25, .3, .28, .09), (.35, -.35, .14, .08), (-.15, .45, .12, .07)))
    return im * (1 - a) + a * (rgb(c) * .94 - cr[..., None] * np.array([.8, .9, 1.1]))
def aurore(im, bandes):
    for c, y0, amp, ep, f, k, sd in bandes:
        b = nd.gaussian_filter1d(bruit1(W, 4, sd), 14) * amp + y0 * H; d = (yy - b[None, :]); ray = nd.gaussian_filter1d(np.random.default_rng(sd + 50).random(W), 5) * 1.6 + .2
        v = np.where(d > 0, np.exp(-(d / (ep * .18)) ** 2), np.exp(d / ep)); im = im + (v * ray[None, :] * k)[..., None] * rgb(c)
    return im
def monts(im, y0, amp, seed, c, ombre, brume, k, lisse=5): # chaîne enneigée, éclairée d'un côté, qui se perd dans la brume
    h = y0 * H - (np.abs(nd.gaussian_filter1d(bruit1(W, 6, seed), lisse)) * amp); a = np.clip(yy - h[None, :], 0, 1); pente = np.gradient(nd.gaussian_filter1d(h, 7)); t = np.clip(.5 + pente * .9, 0, 1)[None, :, None]; st = nd.gaussian_filter(np.random.default_rng(seed).random((H, W)).astype(np.float32), (9, 3)); st = np.clip((st - .5) * 9, -.5, .5)[..., None] * .10
    col = rgb(c) * t + rgb(ombre) * (1 - t) + st; f = np.clip((yy - h[None, :]) / (amp * 1.7), 0, 1)[..., None] * k; col = col * (1 - f) + rgb(brume) * f; return im * (1 - a[..., None]) + col * a[..., None]
def scene(im, bloom=.55, seuil=.80, bas='#0b1a3c'):
    a = Image.open(f'{SRC}/{TH}_3d.png').convert('RGBA'); a = a.resize((W, round(a.height * W / a.width)), Image.LANCZOS); p = np.asarray(a, np.float32) / 255; h = p.shape[0]; al = p[..., 3:]; im[H - h:] = im[H - h:] * (1 - al) + p[..., :3] * al
    lum = np.clip((im.max(-1) - seuil) / (1 - seuil), 0, 1) * np.clip((im[..., 0] - im[..., 2]) * 2.2, 0, 1); g = im * lum[..., None]; im = im + bloom * (flou(g, 7) * 1.3 + flou(g, 26) * 2.0 + flou(g, 70) * 1.6)
    v = np.clip((yy / H - .86) / .14, 0, 1)[..., None] * .45; return im * (1 - v) + rgb(bas) * v
def garde(im, nom, q=80): Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{OUT}/{nom}.webp', quality=q, method=6)

# ---------- matière posée sur le bord des cartes : gonflée comme de la vraie neige ----------
def gonfle(masque, ray, haut, bas, ombre, brille=.5, grain=0):
    m = nd.gaussian_filter(masque.astype(np.float32), 1.2); d = nd.distance_transform_edt(m > .5).astype(np.float32); t = np.clip(d / ray, 0, 1); z = nd.gaussian_filter(np.sqrt(1 - (1 - t) ** 2) * ray, 2.2); gy, gx = np.gradient(z); n = np.stack([-gx, -gy, np.ones_like(z) * 1.15], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    L = np.array([-.45, -.72, .62]); L = L / np.linalg.norm(L); l = np.clip((n * L).sum(-1), 0, 1); hh = L + np.array([0, 0, 1]); hh /= np.linalg.norm(hh); sp = np.clip((n * hh).sum(-1), 0, 1) ** 40; k = np.clip(l * 1.25 - .12, 0, 1)[..., None]; col = rgb(bas) * (1 - k) + rgb(haut) * k + sp[..., None] * brille
    if grain: s = np.random.default_rng(3).random(z.shape); col = col + nd.gaussian_filter((s > .9975).astype(np.float32), .7)[..., None] * grain
    a = np.clip(nd.gaussian_filter(masque.astype(np.float32), 1.0) * 1.5 - .25, 0, 1); om = nd.gaussian_filter(np.roll(masque.astype(np.float32), 7, 0), 5) * .42 * (1 - a); al = a + om; c = (np.clip(col, 0, 1) * a[..., None] + rgb(ombre) * om[..., None]) / np.maximum(al, 1e-4)[..., None]
    return np.concatenate([c, al[..., None]], -1)
def bord(w, h, ep, coule, pas, bouts, seed, plat=.34, per_=0): # ruban qui recouvre l'arête : bosses douces en haut, coulures arrondies en bas ; se répète en largeur si bouts = 0
    W0, w = w, per_ or w; r = np.random.default_rng(seed); x = np.arange(W0, dtype=np.float32) % w; per = lambda k, a: sum(a / (j + 1) * np.sin(2 * np.pi * (j + 1) * k * x / w + r.random() * 6.28) for j in range(3))
    top = h * plat - ep * .55 + per(2, 2.4) + per(5, 1.2); bot = h * plat + ep * .5 + 0 * x; n = max(3, round(w / pas)); c = (np.arange(n) + .5) * w / n + (r.random(n) - .5) * pas * .35; larg = pas * (.40 + .16 * r.random(n)); lon = coule * np.where(r.random(n) < .3, .12, .3 + .8 * r.random(n))
    for ci, li, lo in zip(c, larg, lon):
        for o in (-w, 0, w): u = np.clip(np.abs(x - ci - o) / li, 0, 1); bot = np.maximum(bot, h * plat + ep * .35 + lo * np.sqrt(1 - u ** 2) + 0 * u)
    y = np.arange(h, dtype=np.float32)[:, None]; m = (y > top[None, :]) & (y < bot[None, :])
    if bouts: q = np.arange(W0); e = np.minimum(q, W0 - 1 - q).astype(np.float32); u = np.clip(e / bouts, 0, 1); mid = h * plat + ep * .1; ht = np.sqrt(1 - (1 - u) ** 2); m &= (y > mid - (mid - top[None, :]) * ht[None, :]) & (y < mid + (bot[None, :] - mid) * ht[None, :])
    return m
def png(a, nom, q=88): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{OUT}/{nom}.webp', quality=q, method=6, alpha_quality=92)
def bordure(nom, sortie, larg): # guirlande ou couronne : on ajoute la lueur chaude des ampoules
    p = np.asarray(Image.open(f'{SRC}/{TH}_{nom}.png').convert('RGBA'), np.float32) / 255; c, a = p[..., :3] * p[..., 3:], p[..., 3:]; k = (np.clip((c[..., 0] - .93) / .07, 0, 1) * np.clip((c[..., 1] - .60) / .1, 0, 1) * np.clip((.80 - c[..., 2]) / .1, 0, 1))[..., None]
    g = (flou(k, 4) * 1.2 + flou(k, 11) * 2.0)[..., :1]; hal = np.clip(g, 0, 1) * rgb('#ffb347'); c = c + hal * (1 - .35 * k); a = np.clip(a + g * .75 * (1 - a), 0, 1); im = np.concatenate([np.clip(c, 0, 1) / np.maximum(a, 1e-3), a], -1)
    f = Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA'); f = f.resize((larg, round(f.height * larg / f.width)), Image.LANCZOS) if larg != f.width else f; f.save(f'{OUT}/{sortie}.webp', quality=84, method=6, alpha_quality=90)
def flocons(n, r0, r1, a0, a1, nom, t=384): # tuile qui se répète, pour faire tomber une vraie neige fine
    m = np.zeros((t, t), np.float32); r = np.random.default_rng(int(r1 * 10))
    for _ in range(n):
        x, y, q, k = r.random() * t, r.random() * t, r0 + (r1 - r0) * r.random() ** 2, a0 + (a1 - a0) * r.random(); Y, X = np.mgrid[0:t, 0:t]; dx = np.minimum(np.abs(X - x), t - np.abs(X - x)); dy = np.minimum(np.abs(Y - y), t - np.abs(Y - y)); m = np.maximum(m, k * np.clip(1.25 - np.hypot(dx, dy) / q, 0, 1))
    png(np.concatenate([np.ones((t, t, 3), np.float32), m[..., None]], -1), nom, 80)

def noel():
    im = np.broadcast_to(degrade([(0, '#070d2b'), (.22, '#0f1f55'), (.42, '#234a94'), (.56, '#5f8fd0'), (.66, '#b9d4f2'), (1, '#b9d4f2')], H)[:, None], (H, W, 3)).copy()
    im = etoiles(im, 620, .46); im = aurore(im, [('#27e0a0', .27, 74, 150, 3, .34, 5), ('#38bdf8', .33, 60, 120, 3, .24, 9), ('#a855f7', .20, 66, 130, 3, .20, 13)]); im = lune(im, .79, .115, 44)
    im = monts(im, .612, 120, 21, '#9db9ea', '#3d5ca6', '#7da4dd', .85, 16); im = monts(im, .650, 86, 34, '#c3d7f6', '#5476bd', '#9fc0ec', .85, 12); im = scene(im); garde(im, 'fond', 82)
    N = ('#ffffff', '#a9c8ec', '#0b1f4a'); g = lambda *a, **k: gonfle(bord(*a), 13, *N, .35, .5)
    png(g(720, 96, 26, 26, 62, 30, 4, .34, 480), 'carte'); png(g(1170, 120, 34, 30, 90, 0, 8), 'barre')
    bordure('guirlande', 'haut', 780); bordure('couronne', 'roue', 900)
    flocons(90, 1.3, 2.6, .55, .95, 'n1'); flocons(34, 2.6, 5.0, .5, .9, 'n2'); flocons(9, 7, 13, .16, .34, 'n3')
globals()[TH](); print('ok', TH)
