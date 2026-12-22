# TWIKAP Arcade

Mini arcade Android (Capacitor) : 13 jeux (Snake, 2048, Blocs, Astro, Flèches, Fioles, Bolide, Lézard, Aventure, Puissance 4, Block Blast, Carnage, Tongkitong), TwikapMaster, comptes, amis, discussions, classements (Firebase) et serveur Cloudflare Worker (`worker/`).

- Site et téléchargement : https://twistedshelf517.github.io/twikap-arcade/
- Version web jouable : https://twistedshelf517.github.io/twikap-arcade/play/

## Comment ça marche

Chaque envoi sur une autre branche lance les tests (`tests.yml`) : serveur, règles de la base, construction web et Android, sans rien publier.

Chaque envoi sur `main` lance GitHub Actions, qui :
0. relance les tests du serveur et des règles (`node tests/lance.mjs`) : si l'un rate, rien n'est publié ;
1. construit la version web (`app/` → `dist/`) ;
2. fabrique l'APK Android signé ;
3. publie le site (`site/`), l'APK, la version web, `version.json` et le paquet de mise à jour sur GitHub Pages.

L'appli lit `version.json` à chaque lancement : le contenu (jeux, interface) se met à jour tout seul ; si une nouvelle version Android est nécessaire (`native-version.json`), elle propose de télécharger l'APK.

## Fichiers utiles

- `app/src/main.js` : les jeux et l'interface
- `app/src/online.js` : Firebase (connexion, profils, amis, messages)
- `native-version.json` : à augmenter seulement quand la partie Android change (`min` force la mise à jour)
- `google-services.json` (à ajouter) : active la connexion Google dans l'APK
- `keystore/release.p12` : clé de signature, créée automatiquement, protégée par le secret `KEYSTORE_PASSWORD`

## Graphismes IA (Gemini / ChatGPT) — prêt, pas encore utilisé

- Secrets à ajouter soi-même dans GitHub > Settings > Secrets and variables > Actions : `GEMINI_API_KEY` (Google AI Studio) et/ou `OPENAI_API_KEY` (platform.openai.com).
- Lancer : onglet Actions > « Graphismes IA (Gemini / ChatGPT) » > Run workflow, choisir l'IA et décrire l'image.
- L'image est jointe au lancement (Artifacts) : rien n'est mis en ligne automatiquement.
- Code : `scripts/ai-art.mjs`, workflow : `.github/workflows/ai-art.yml`.
