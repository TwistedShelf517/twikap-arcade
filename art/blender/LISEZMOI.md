# Bâtiments de TwikapMaster (Blender 5.2)

- `twk_lib.py` + `twk_b1.py` à `twk_b8.py` : matières, contours et accessoires communs (`twk_b1` à `b5` : village 1, `twk_b6` : icônes des jeux).
- `twk_h1.py` : accessoires des villages 2 à 21 ; `twk_c1.py` : accessoires des villages 22 à 40.
- `villages/twk_vNN.py` : les 5 bâtiments du village NN. Étape 1 (chantier) et versions cassées fabriquées toutes seules par `faire()` dans `twk_b7.py`.
- `atelier.py` : Blender sans fenêtre qui prend les travaux d'un dossier et rend les images ; `twk_aide.py` : envoi des travaux et récupération.
- `finir40.py` puis `paquets.py` : ombre au sol, 384 px, puis un paquet de 30 images par village (`site/tm/b/NN.bin`, NN = numéro du village − 1).

Quand les images d'un village changent : refaire son paquet et augmenter son numéro dans `BV` (`app/src/tm.js`), sinon les téléphones gardent les anciennes.
