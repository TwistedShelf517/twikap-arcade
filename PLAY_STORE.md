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
4. Questionnaires : classification du contenu (tout public / 12+ à cause du chat), sécurité des données (compte, messages, photos, audio, identifiants d'appareil ; pas de partage, chiffrement en transit, suppression possible), public cible.
5. Test fermé : ajouter **au moins 12 testeurs** (leurs adresses Gmail) pendant **14 jours** d'affilée, en envoyant l'AAB dans « Test fermé ».
6. Après les 14 jours : demander l'accès à la production, puis publier.

## Bon à savoir
- La signature : accepter « Signature d'application Play » ; la clé `keystore/release.p12` sert de clé d'importation.
- Le numéro de version vient de `native-version.json` (il faut l'augmenter à chaque nouvel envoi sur le Play Store).
- Le bouton de dons Ko-fi est accepté tant qu'il ne débloque rien dans l'appli.
