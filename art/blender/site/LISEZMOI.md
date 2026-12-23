# Machine à pince de la page d'accueil
- `pince.py <jouets|fond|avant|trappe|cochon|tous> [échantillons]` : jouets, pince, décor, trappe en deux couches et tirelire (Cycles, bpy 5.0). `autos.py` + `autos.json` : voitures sans sol, avec `jeux3d/local.py`.
- `conv.py` : recadre et convertit les jouets en webp dans `site/m/`. `finir_don.py` : même chose pour `trappe`, `trappe_dos` (même cadrage pour les deux) et `cochon`.
- La page se modifie directement dans `site/index.html`.
- Un jouet : `--x --w --b --z` pour l'ordinateur, `--xm --wm --bm --zm` pour le téléphone ; `gp` / `gt` = en réserve sur ordinateur / téléphone.
