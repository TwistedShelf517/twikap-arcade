# Finition de ce qui traverse l'écran : lueur du nez rouge ou des flammes ; nom « trainee » : la traînée dorée. python3 decors_vol2d.py <nom> <dossier> <fichier de sortie sans .webp> [images 6]
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
NOM, SRC, SORTIE = sys.argv[1:4]; NB = int(sys.argv[4]) if len(sys.argv) > 4 else 6
def ecrit(a, q): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(SORTIE + '.webp', quality=q, method=6, alpha_quality=88)
if NOM == 'trainee': # poussière d'étoiles, de plus en plus dense vers l'avant (à droite)
    W, H = 640, 200; r = np.random.default_rng(3); b = np.zeros((H, W, 3), np.float32); xx = np.arange(W, dtype=np.float32) / W; yy = (np.arange(H, dtype=np.float32) - H / 2)[:, None]
    for i in range(520): x = 1 - r.random() ** 1.7; y = H / 2 + r.normal() * (10 + 40 * (1 - x)); X, Y = int(x * (W - 5)) + 2, int(np.clip(y, 3, H - 4)); b[Y, X] += np.array([(1, .93, .70), (1, .80, .35), (1, 1, 1)][i % 3], np.float32) * (.4 + 2.2 * r.random() ** 3) * (.15 + .85 * x)
    for i in range(34): # quelques étoiles à 4 branches
        x = 1 - r.random() ** 1.5; X, Y, L, k = int(x * (W - 30)) + 14, int(np.clip(H / 2 + r.normal() * (12 + 36 * (1 - x)), 14, H - 15)), r.integers(4, 11), .5 + .5 * x; d = np.maximum(0, 1 - np.arange(-L, L + 1).astype(np.float32).__abs__() / L) ** 2 * k; b[Y, X - L:X + L + 1] += d[:, None] * np.array([1, .95, .8]); b[Y - L:Y + L + 1, X] += d[:, None] * np.array([1, .95, .8])
    f = lambda a, s: np.stack([nd.gaussian_filter(a[..., c], s) for c in range(3)], -1); g = f(b, .7) * 1.6 + f(b, 3) * 5 + f(b, 9) * 9; g += (np.exp(-(yy / (5 + 20 * (1 - xx))) ** 2) * xx ** 2.2 * .5)[..., None] * np.array([1, .82, .42]); g *= (np.clip((1 - xx) / .16, 0, 1) ** 1.5 * np.clip(xx / .06, 0, 1))[None, :, None]; a = np.clip(g.max(-1), 0, 1); ecrit(np.concatenate([g / np.maximum(g.max(-1, keepdims=True), 1e-4), a[..., None]], -1), 78)
else:
    LUEUR = {'traineau': (1, .20, .22), 'fusee': (1, .72, .25), 'navette': (1, .45, .55)}.get(NOM)
    p = np.asarray(Image.open(f'{SRC}/{NOM}_bande.png').convert('RGBA'), np.float32) / 255; w = p.shape[1] // NB; F = []
    for i in range(NB):
        q = p[:, i * w:(i + 1) * w]; c, a = q[..., :3], q[..., 3]
        if not LUEUR: F.append(q); continue
        if NOM == 'traineau': k = np.clip((c[..., 0] - .93) / .05, 0, 1) * np.clip((c[..., 2] - .20) / .1, 0, 1) * np.clip((.62 - c[..., 1]) / .1, 0, 1) * np.clip((c[..., 2] - c[..., 1] + .08) / .05, 0, 1) * a; k[:, :int(w * .80)] = 0
        else: k = np.clip((c[..., 0] - .88) / .08, 0, 1) * np.clip((c[..., 1] - .55) / .1, 0, 1) * a; k[:, int(w * .42):] = 0; k *= .35
        g = np.clip(nd.gaussian_filter(k, 7) * 2.6 + nd.gaussian_filter(k, 17) * 5, 0, .85); al = a + g * (1 - a); F.append(np.concatenate([(c * a[..., None] + np.array(LUEUR) * (g * (1 - a))[..., None]) / np.maximum(al, 1e-4)[..., None], al[..., None]], -1))
    ecrit(np.concatenate(F, 1), 74)
