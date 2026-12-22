# Cartes TwikapMaster (assistant « cartes », branche gfx-cartes) — suivi
Lancer : `cd /home/claude/work/cartes && python3 monte.py t.json 01,02,s` (assemble base+outils+animaux+sNN_NN+badges en cartes_tout.py et écrit les travaux ; filtre = séries « NN » (indice de SER, 01 = Fruits fous … 19 = Labo secret), carte « NN_j » ou « s » = badges), puis `/home/claude/work/rendu.sh /home/claude/work/cartes <lot> /home/claude/work/cartes/t.json`. Vérifier sans rendu : `verif.py cartes_tout.py [cartes…]` avec `/home/claude/work/trois/py311/bin/python` sous xvfb-run. Vues (yaw, ev, marge) dans `vues.json`. Planche : `pl.py lot,lot colonnes taille [filtre]`.
## Fait (15 h 17)
- 183 modèles écrits et vérifiés sans erreur (171 cartes, 12 badges) : base.py, outils.py, animaux.py, s02_05, s06_09, s10_13, s14_17, s18_20, badges.
- c_1 (l1.json, 84 images : séries 01 à 08 + badges) en attente dans la file de rendu.
## Reste
- rendre 09-12 (t3.json), 13-16 (t4.json), 17-19 (t5.json) ; regarder les planches, corriger ; `finir.py` (200 px webp) ; paquets site/tm/c/NN.bin ; intégration tm.js ; tests écran ; build ; commits.
