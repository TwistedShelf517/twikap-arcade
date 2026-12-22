# Mettre TWIKAP Arcade sur le Google Play Store

Tout ce qui dépend du code est prêt. Il reste les étapes côté compte Google.

## Déjà prêt
- **Page de confidentialité** : https://twistedshelf517.github.io/twikap-arcade/confidentialite.html
- **Suppression du compte dans l'appli** : Social › Profil › Supprimer mon compte (obligatoire pour le Play Store).
- **Version Play** sans auto-installation d'APK (le Store gère les mises à jour ; les mises à jour du contenu continuent automatiquement).
- **Fichier AAB** : GitHub › Actions › « Version Google Play (AAB) » › Run workflow, puis télécharger `twikap-arcade-play` dans « Artifacts ».

## À faire (une seule fois)
1. Créer un compte développeur sur https://play.google.com/console (25 $ une fois, pièce d'identité demandée).
2. Créer l'appli « TWIKAP Arcade » (gratuite, jeu), langue française.
3. Remplir la fiche : icône 512×512 (`app/public/icon-512.png`), image de présentation 1024×500, 4 captures d'écran minimum, description courte et longue.
4. Questionnaires : classification du contenu (tout public / 12+ à cause du chat), sécurité des données (compte, messages, photos, audio, identifiants d'appareil ; **identifiant publicitaire collecté par Unity Ads pour la publicité et la lutte contre la fraude** ; journaux de plantage sans identifiant ; achats ; pas de vente, chiffrement en transit, suppression possible), **« Contient des annonces : Oui »** (bandeau, pub plein écran toutes les 4 parties, vidéos facultatives de la roue), **« Achats dans l’appli : Oui »**. Classification : décrire TwikapMaster tel qu’il est (machine à sous sans argent réel, tours et coffres au hasard payés en Éclats, Éclats en vente). Public cible : à choisir selon la classification obtenue.
5. Test fermé : ajouter **au moins 12 testeurs** (leurs adresses Gmail) pendant **14 jours** d'affilée, en envoyant l'AAB dans « Test fermé ».
6. Après les 14 jours : demander l'accès à la production, puis publier.

## Bon à savoir
- La signature : accepter « Signature d'application Play » ; la clé `keystore/release.p12` sert de clé d'importation.
- Le numéro de version vient de `native-version.json` (il faut l'augmenter à chaque nouvel envoi sur le Play Store).
- Le bouton de dons Ko-fi est accepté tant qu'il ne débloque rien dans l'appli.


## Publicité (AdMob, désactivé sur Android : les pubs passent par Unity Ads)
- Identifiants dans `app/src/admob.json` (appli `ca-app-pub-8408151690753308~9835188957`, bloc « Roue » avec récompense `ca-app-pub-8408151690753308/2284001993`). Mettre `"test": true` pour revenir aux pubs de test.
- Validation côté serveur (SSV) : `https://twikap-push.twikap-arcade.workers.dev/ssv`. Quand les pubs tournent bien, passer `SSV = "1"` dans `worker/wrangler.toml` : un tour « pub » ne sera accordé que si Google confirme la vidéo regardée.
- Après la publication sur le Play Store : lier l'appli au Play Store dans AdMob (Applications › Paramètres › Ajouter un store), puis mettre le fichier `app-ads.txt` à la racine du site déclaré dans la fiche Play Store.
