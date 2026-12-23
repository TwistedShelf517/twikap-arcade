# Machine à pince de la page d'accueil
- `pince.py <jouets|fond|avant|trappe|cochon|tous> [échantillons]` : jouets, pince, décor, trappe en deux couches et tirelire (Cycles, bpy 5.0). `autos.py` + `autos.json` : voitures sans sol, avec `jeux3d/local.py`.
- `conv.py` : recadre et convertit les jouets en webp dans `site/m/`. `finir_don.py` : même chose pour `trappe`, `trappe_dos` (même cadrage pour les deux) et `cochon`.
- La page se modifie directement dans `site/index.html`.
- Un jouet : `--x --w --b --z` pour l'ordinateur, `--xm --wm --bm --zm` pour le téléphone ; `gp` / `gt` = en réserve sur ordinateur / téléphone.

## Modèles 3D de la machine (`cage.py`)
- `/home/claude/work/trois/py311/bin/python cage.py jouets|pince|cage|pupitre|tout` : `jouets.glb`, `pince.glb`, `cage.glb` et les images du pupitre (Cycles). Sortie : `SORTIE=/dossier/` (par défaut `work/lots/cage/`). Compression : `gltfpack` (chemin dans `GLTFPACK`). `DETAIL=tong` liste les triangles de chaque pièce.
- Face vers +Z, Y en haut, base des jouets à y = 0. Couleur de sommet = teinte × ombre douce, en linéaire (norme glTF : `vertexColors: true`, aucune conversion) ; les GLB de `c3d/`, eux, sont en racine carrée.
- Un jouet = une fonction `t_<identifiant du jeu>` qui rend (rotation, penché) ; la taille est ajustée ensuite. Les voitures viennent de `app/public/c3d/`.
- Pince : `doigt0..2.rotation.x` = -0,35 ouvert, 0 serré, 0,18 fermé à vide.
