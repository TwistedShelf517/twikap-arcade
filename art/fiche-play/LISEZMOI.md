# Fiche Play Store : textes et images

Faits le 25/12/2026. Textes dans `textes/` (titre 30 caractères, courte 80, longue 4000). Règles de Google sur les fiches : aide 9866151 et 9898842 (pas d'emoji, pas de « gratuit », « meilleur » ou « télécharge », texte sur 20 % de l'image au plus).

Les scripts travaillent dans `/home/claude/fiche` et lisent le dépôt dans `/home/claude/twistedshelf517/twikap-arcade` : changer ces deux chemins si besoin.

1. Lancer les trois serveurs : aperçu (`scripts/ui-preview/vite.config.js`, port 5399), banc 3D (`banc.config.js`, port 5400), studio (`studio/vite.config.js`, port 5410).
2. `python3 final.py en` puis `accueil.py en` : écrans de l'appli, avec de faux amis. `tongf.py '' 2.504 en` : Tongkitong. `carnage.py en 2 ce 0:42,2:16,3:24` : courses (carte:secondes ; le résultat change à chaque fois, en faire plusieurs et choisir).
3. Titres, phrases et images de chaque langue : `cartes.json`, puis `python3 cartes.py en`. Bannière : `photo.py "http://127.0.0.1:5410/banniere.html?video" sortie.png 1024 500 2`, à réduire à 1024 × 500 (`?video` : centre libre pour le bouton lecture du Play Store).

Toujours en thème normal (`arc_nodeco` = 1), sans la roue ni la machine à sous. « Block Blast » et « Puissance 4 » ne sont ni dans les textes ni sur les images.
