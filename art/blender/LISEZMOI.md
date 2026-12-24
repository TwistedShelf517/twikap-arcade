# Bâtiments de TwikapMaster (Blender 5.2)

- `twk_lib.py` + `twk_b1.py` à `twk_b8.py` : matières, contours et accessoires communs (`twk_b1` à `b5` : village 1, `twk_b6` : icônes des jeux).
- `twk_h1.py` : accessoires des villages 2 à 21 ; `twk_c1.py` : accessoires des villages 22 à 40.
- `villages/twk_vNN.py` : les 5 bâtiments du village NN. Étape 1 (chantier) et versions cassées fabriquées toutes seules par `faire()` dans `twk_b7.py`.
- `atelier.py` : Blender sans fenêtre qui prend les travaux d'un dossier et rend les images ; `twk_aide.py` : envoi des travaux et récupération.
- `finir40.py` puis `paquets.py` : ombre au sol, 384 px, puis un paquet de 30 images par village (`site/tm/b/NN.bin`, NN = numéro du village − 1).

Quand les images d'un village changent : refaire son paquet et augmenter son numéro dans `BV` (`app/src/tm.js`), sinon les téléphones gardent les anciennes.

## Cartes, jeux 2D et jeux 3D (22/12/2026)
Rendus sans fenêtre avec le module Python `bpy` (Blender 5.0) : `rendu.sh <dossier> <lot> <travaux.json>` lance `rendu_local.py`. Les chemins `/home/claude/work` sont ceux de l'atelier d'origine, à adapter.
- `cartes/` : 171 cartes de TwikapMaster (séries 2 à 20) et 12 badges de saison. `monte.py` assemble les modèles et écrit les travaux, `finir.py` fabrique `site/tm/c/NN.bin` et `app/public/shop/g_sNN.webp`.
- `jeux2d/` : images d'Aventure, Astro, Lézard, Snake, Puissance 4, Fioles et des cubes ; `fab_*.py` fabriquent les planches de `app/public/g`.
- `jeux3d/` : véhicules, photos et icônes de Carnage, héros et objets de Tongkitong (`app/public/c3d`).

### Tongkitong et Carnage (branche `tong-carnage`, 22/12/2026)
- `jeux3d/glb.sh <module.py> <nom,…>` : fabrique et compresse un lot (module `bpy` 5.2 dans `/home/claude/work/trois/py`, gltfpack dans `gltf/`). Les fichiers de `art/blender/*.py` vont dans `/home/claude/work/lib`.
- `trois_basket.py` (tong-basket), `trois_zombies.py` (c-zombies), `trois_armes.py` (c-armes), `trois_garage.py` (c-garage).
- Décors de Carnage, en mètres réduits au 1/10 : `trois_commun.py` (c-com : débris de toutes les maps), `trois_ville.py` (c-imm, c-rue, c-vie : ville en ruines), `trois_fantome.py` (c-fant, c-dese), `trois_flammes.py` (c-tours, c-flam), `trois_banlieue.py` (c-pav, c-banl), `trois_usine.py` (c-usi, c-zone). Un nœud `xxx_l` est la version légère affichée au-delà de 95 m.
- Dans le jeu : `carnage/decor3d.js` (moteur commun : pose, rangées, clignotants, voiles de feu et de vapeur, lune, halos) et `carnage/maps3d.js` (une recette par map).
- `planche.py`, `icone.py` : photos d'une pièce dans le moteur du jeu. Banc d'essai : `scripts/ui-preview/banc.config.js`, page `/banc.html?jeu=tong|carnage`.
- Mesures : `tests/tong/` (parties simulées), `tests/carnage/` (`cpu.py` appels de dessin, `fps.py` temps d'une image, `oeil.py` et `jeu.py` photos, `bugs.py` preuves des bugs, `courses.py` IA, `fuite5.py` mémoire).

## Lieux de Noël du site
`python3 decors_site.py <partie> <dossier> 1400 36` : un lieu 3D par partie (carnage, twikapmaster, tongkitong, tickets, amis, don, installer, faq), 4 à 5 minutes chacun sans carte graphique, à enregistrer en WebP dans `site/noel/`. `python3 decors_site.py cadeaux <dossier>` : les paquets de la machine à pince (`site/m/cadeaux.glb`).

## Noël dans les jeux
Les jeux regardent `NOEL` (`app/src/games/noel.js`) : vrai seulement quand l'écran du jour est Noël et que le joueur garde « Décors de fête ». Mêmes règles, mêmes tailles, mêmes collisions : seules les images changent.
- 2D (Aventure, Snake, Lézard, Astro, Fioles, Puissance 4, cubes) : `jeux2d/noel_0.py` à `noel_5.py` refont les dessins, `noel_n*.json` sont les travaux pour `rendu_local.py`, `twk_photo.py` prend les photos. `noel_fab.py` garde les dessins d'origine, remplace ceux de Noël, enneige les sols et écrit `public/g/noel/<jeu>.webp` + `src/games/img/noel/<jeu>.json` (mêmes noms que l'original).
- 3D (Carnage, Tongkitong, Bolide) : `jeux3d/trois_noel.py` → `glb.sh trois_noel.py noel` → `c3d/noel.glb`. `noel3d.js` pose la neige par le shader, les flocons, les bonnets, les bois de renne et les objets.
- TwikapMaster : `app/src/noel-village.js` enneige les 40 îles et leurs bâtiments sur le téléphone, rien à télécharger.
- Essai : `/banc.html?jeu=carnage&fete=noel` ; dans l'appli, Paramètres › Décors de fête coupé = jeux d'origine.
