# TWIKAP Arcade

Mini arcade Android (Capacitor) : Snake, 2048, Blocs, Astro, Flèches, Fioles, Bolide, avec comptes, amis, discussions privées et classements (Firebase).

- Site et téléchargement : https://twistedshelf517.github.io/twikap-arcade/
- Version web jouable : https://twistedshelf517.github.io/twikap-arcade/play/

## Comment ça marche

Chaque envoi sur `main` lance GitHub Actions, qui :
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
