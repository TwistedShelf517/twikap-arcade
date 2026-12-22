# NOTES « jeux » (Aventure, Astro, Lézard, Snake) — à relire après une coupure
Copie : /home/claude/twk-jeux (branche gfx-jeux) ; travail : /home/claude/work/jeux/ ; aperçu port 5212 (`apercu.sh jeux`).
## Blender (local, voir RENDU_LOCAL.md) : modules dans /home/claude/work/jeux/bl/
- jeux_0.py outils communs ; jeux_1.py Kap, gluants, Lumi ; jeux_2.py sols, blocs, pièces, drapeaux, château ; jeux_3.py Astro ; jeux_4.py Lézard + Snake
- images rendues : lots/jeux_01, jeux_02 (Aventure), jeux_03 (Astro) = bonnes ; lot4 (corrections Aventure + Astro) et lot4b (Lézard + Snake) lancés à 14 h 55 avec rendu.sh
## Méthode
- atlas webp par jeu dans app/public/g/, positions dans app/src/games/img/*.json (ou .js), outil app/src/games/atlas.js ; ancien dessin gardé en secours
## État (15 h 20)
- 4 jeux : code fini et testé (384×832, 360×640, paysage), secours testé en bloquant g/*.webp. Reste : images corrigées du lot jeux_04 (fini à 80 %), jeux_04c (têtes de lézard, ailes, cailloux, « ? »), puis refaire fab_plat, fab_astro, fab_vert.
- Puissance 4, Fioles, cube : code branché (p42d.js, fioles2d.js, cube.js), positions vides pour l'instant (img/p4.json, fioles.json, cube.json) ; images = lot jeux_05b (bl/lot5.json), puis fab_autres.py, essais t_autres.py p4 fioles cube [avant] [petit].
- Fin : `git reset --soft f344e81`, UN commit par jeu (main.js contient Snake + Astro + Fioles : le découper), planches.py, apercu.sh jeux build, message final.
- Flèches, console (CSS) et fonds pleine page : c'est le coordinateur, ne pas y toucher.
