# Grands jouets 3D du site
Cinq modèles affichés en direct par three.js sur 500 à 800 px : `voiture`, `tong`, `ile`, `heros`, `cochon`. Dans le site : `site/m/g-<nom>.glb`, montrés par `site-src/page/grands.js`.

- `./tout.sh` refait tout (environ une minute) ; `./tout.sh cochon` en refait un seul.
- Réglages : `SORTIE` (dossier des `.glb`, par défaut `/home/claude/work/lots/scene/`), `PY` (Python avec `bpy` 5.0), `GLTFPACK`, `ART` (dossier `art/blender` du dépôt, trouvé tout seul). Rien n'est écrit dans le dépôt.
- `grand.py` : outils communs. Il lit `site/cage.py` (formes simples) ; `voiture.py` lit aussi `twk_*.py` et `jeux3d/trois_*.py`.
- `-d` après un script affiche les triangles de chaque pièce. Limite visée : 22 000 par fichier, 220 Ko.

## Règles
- Travail : z en haut, face vers -y. Fichier : y en haut, face vers +Z, plus grande dimension 2, posé sur y = 0.
- Matières (noms seuls) : `plastique`, `laque`, `mat`, `metal`, `emis`. Couleur de sommet = teinte × ombre douce, en linéaire.
- Un jouet = des pièces `(nom, pivot, formes, parent)` données à `ecrit_grand`. `Peau` fond des formes entre elles ; `peau` en fait un maillage régulier ; `reduit` l'allège ; `ombres` calcule l'ombre et retire ce qui est caché.
- `normalise` dépend de tout ce qui dépasse : toucher à une pièce du bord (pare-chocs, palmes, mains, pièce du cochon) déplace les pivots.
- Cochon : `inc` règle l'inclinaison du cadre de la fente (24°), sans bouger la pièce.
- `voiture.glb` change de quelques octets d'une fois à l'autre (mêmes triangles, dimensions et pivots) ; les autres sont identiques.

## Photos
Copier `essai/` dans `/home/claude/work/app/essai3d_modeles/`, y mettre un lien `m` vers le dossier des `.glb`, puis :
- `cd /home/claude/work/app && npx vite essai3d_modeles --port 5475 --strictPort --host 127.0.0.1`
- `python3 photo.py planche planche.jpg`, ou `python3 photo.py tong t.jpg '[{"az":20,"tourne":{"machoire":[18,0,0]}}]'`
