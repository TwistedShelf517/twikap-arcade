# Twikapp — compte rendu technique du 19 décembre 2026

## État général

- Branche de correction : `audit/fixes-2026-12-19`.
- Pull request #44 fusionnée dans `main`.
- Commit de fusion : `03a21f511eb9d22f4ab5b0f0a2970bd801873e9d`.
- Version Android générée : **2.9**, `versionCode 24`.
- Version Web intégrée à l'AAB Play : `1.0.95-play`.
- Version du site Web déployée par le workflow général : `1.0.174`.

## Modifications de sécurité fusionnées

1. Les réactions de messages sont échappées avant insertion dans le HTML, pour empêcher qu'un contenu utilisateur soit interprété comme du code HTML.
2. Les messages d'état TwikapMaster sont affichés comme du texte avec `textContent`, plutôt que comme du HTML.
3. Les opérations d'administration sont bloquées si le limiteur de débit requis est absent ou échoue (comportement fail-closed).
4. La suppression du compte est interrompue si le nettoyage prévu échoue, au lieu de supprimer malgré tout l'identité Firebase.
5. Le téléchargement des APK est limité à l'URL GitHub Pages officielle.
6. L'APK téléchargé fait l'objet d'une vérification de signature dédiée et d'une vérification SHA-256 avant installation.
7. L'ancienne signature OTA est conservée séparément afin de ne pas casser la vérification des mises à jour Web des anciennes APK.
8. Le workflow Play ne doit plus être déclenché par de simples changements Web/JS ou par le plugin de mise à jour APK hors Play. Les changements natifs nécessaires continuent de déclencher le build Android.

## Éléments explicitement préservés

- Le mécanisme de mise à jour Google Play reste distinct de la mise à jour intégrée aux APK hors Play.
- La version Play est construite sans enregistrer le plugin d'installation/mise à jour d'APK intégré.
- Le système de mise à jour OTA historique reste vérifié avec son ancienne clé.
- Aucune refonte d'interface n'a été introduite dans cette série de corrections.
- Les pubs récompensées de la roue n'ont pas été ciblées par ces corrections.

## Résultats de compilation vérifiés

### Workflow Play — réussi

Run GitHub Actions : https://github.com/TwistedShelf517/twikap-arcade/actions/runs/50475978345

- Dépendances installées : succès.
- Build Web destiné à l'AAB : succès.
- Préparation Android Play : succès.
- Secret de signature : disponible.
- Construction de l'AAB et de l'APK : succès.
- Signature de l'AAB avec la clé d'importation Play : succès.
- Publication des fichiers dans la release GitHub `store` : succès.
- Archive d'artefacts `twikap-arcade-play.zip` créée : succès.
- L'AAB extrait de l'artefact a été vérifié localement avec `jarsigner -verify` : **jar verified**. Le certificat est auto-signé, ce qui produit un avertissement de chaîne de confiance ; la vérification cryptographique du fichier a néanmoins réussi.

### Workflow site et APK indépendant — réussi

Run GitHub Actions : https://github.com/TwistedShelf517/twikap-arcade/actions/runs/50475978374

- Build Web : succès.
- Préparation Android et signature : succès.
- Construction de l'APK indépendant : succès.
- Assemblage du site : succès.
- Étape Cloudflare / serveur de notifications : succès.
- Préparation des règles Firestore : succès.
- Déploiement GitHub Pages : succès.

## Fichiers générés

La release GitHub `store` reçoit les fichiers suivants :

- `twikap-arcade-store.apk` — APK Android indépendant.
- `twikap-arcade-store.aab` — AAB destiné aux stores.
- `twikap-arcade-play.aab` — AAB Play signé avec la clé d'importation.

Release : https://github.com/TwistedShelf517/twikap-arcade/releases/tag/store

Artefact AAB du workflow : https://github.com/TwistedShelf517/twikap-arcade/actions/runs/50475978345/artifacts/17304309329

## Points non validés : ne pas confondre compilation et recette complète

1. L'installation et la mise à jour depuis une ancienne 2.8 doivent encore être testées sur un vrai appareil Android.
2. Les parcours de connexion, notifications, appels, roue et pubs doivent faire l'objet d'une recette fonctionnelle sur appareil. La compilation seule ne prouve pas que chaque parcours fonctionne.
3. La suppression de compte n'effectue pas encore une purge exhaustive de toutes les sous-collections et données référencées dans les conversations, groupes et appels. La correction empêche surtout de supprimer l'identité Firebase lorsque le nettoyage prévu échoue.
4. La présence réelle du secret Cloudflare `ADMIN_KEY` n'a pas pu être vérifiée depuis le dépôt. Le mécanisme de secours existant n'a donc pas été retiré.
5. Aucun envoi ni déploiement sur la fiche Google Play Console n'a été effectué par ces workflows. Les fichiers ont été construits et déposés dans la release GitHub ; la publication Play reste une action distincte.

## Conclusion opérationnelle

**Les builds Android 2.9 / code 24 sont générés et les workflows sont au vert.** L'AAB a passé la vérification de signature locale. Le site a été déployé. La version est prête pour une phase de test réel sur appareil, mais elle ne doit pas être annoncée comme entièrement validée ni comme publiée sur Google Play avant la recette Android et la soumission Play.


## Correctif bandeau publicitaire — 19/12/2026 (web, sans changement natif)

### Symptôme rapporté
- Sur Android natif 2.9 (build 24), le bandeau apparaît réellement pendant moins de deux secondes puis disparaît.
- Le panneau d'administration indiquait « affiché mode test », « chargé » et « demandé à Unity » au même instant.
- Le SDK peut donc charger/afficher le bandeau ; le « No fill » observé sur d'autres tentatives reste un échec distinct de remplissage publicitaire.

### Analyse du code
- `app/src/main.js` évalue `bnWant()` toutes les 1,5 secondes et transmet le résultat à `bannerSet()`.
- `bnWant()` dépend de l'état de navigation, de l'onglet social et de plusieurs overlays DOM. Un état transitoire pendant le rendu/navigation pouvait renvoyer `false` pendant un seul sondage.
- Avant correctif, un seul `false` déclenchait immédiatement `bnHide()`, qui appelle `Unity.hideBanner()` et détruit la vue native. Cela correspond au symptôme de disparition rapide.

### Modification appliquée
- Fichier : `app/src/ads.js`.
- Ajout de `BN_HIDE_DEBOUNCE = 3500` ms et d'un horodatage `bnFalseSince`.
- Un état `show=false` doit maintenant persister 3,5 secondes avant de masquer le bandeau.
- Si le prochain sondage revient à `show=true`, le délai est annulé et le bandeau reste affiché.
- Un masquage réellement demandé par une exclusion d'écran continue donc de se produire, avec un délai maximal d'environ 3,5 secondes.
- Aucun changement de design/UX, aucun changement Android natif, aucune modification du placement Unity ou des publicités récompensées.

### Commit
- `0a78a4a9cd1f00dc1879019d77333f3c1d5a9dff`
- Message : `Prevent transient banner hide during screen-state polling`.

### Validation / limites
- Modification enregistrée sur `main` via GitHub.
- Pas encore de test runtime Android effectué après ce commit : le correctif n'est pas déclaré validé tant que l'application n'a pas été rechargée et le bandeau observé.
- Le changement est dans le code web partagé. Il ne nécessite pas de nouvel AAB Android si le site sert bien le bundle web à jour et que l'application native charge ce bundle distant/actualisé. Si l'APK/AAB embarque les assets web localement, il faudra reconstruire cette version Android pour intégrer le changement.
- Prochain test : relancer Twikapp, rester sur l'accueil sans ouvrir d'overlay, observer le bandeau au-delà de 10 secondes ; puis ouvrir un écran explicitement exclu et vérifier qu'il se masque après confirmation. Consigner les heures « demandé », « chargé », « affiché » et « masquage confirmé ».


## Suivi du bandeau — disparition après ~6 secondes

### Nouveau retour de test
- L'utilisateur constate que le bandeau reste visible environ 6 secondes puis disparaît.
- Cela indique que le délai anti-faux-positif de 3,5 s n'a pas suffi : la condition d'éligibilité semble rester à false, plutôt qu'être un simple faux négatif très bref.

### Instrumentation ajoutée (web)
- `app/src/main.js` : `bnWant()` conserve désormais la raison exacte de l'exclusion dans `window.__bnReason` (sans pub, jeu Tongkitong/Carnage actif, surcouche active avec classe/id, onglet social exclu, écran exclu).
- L'appel périodique transmet cette raison à `bannerSet(show, reason)`.
- `app/src/ads.js` : le journal de diagnostic consigne la raison lors du début du masquage différé et lors du masquage confirmé.
- But : identifier précisément quelle condition reste vraie pendant les 6 secondes, sans toucher au natif Android ni à l'UX.

### Commits
- `f730c6f989fa906ae461d291a3ff83d5d1af32ba` — journaliser la raison exacte du masquage.
- `10512b012e958b0e8c00cf69ef7e24a20a064927` — exposer la raison d'exclusion dans le diagnostic.

### Prochain contrôle
- Après rechargement du bundle web, lire le panneau Admin > Bandeau pub. Le journal doit afficher `masquage en attente : ...` puis `masquage confirmé : ...`.
- Corriger ensuite la condition fautive identifiée. Ne pas reconstruire l'AAB tant que le bundle web est bien mis à jour à distance ; vérifier la stratégie de chargement des assets Android avant toute conclusion.


## Correctif de détection des surcouches — 19/12/2026

### Diagnostic confirmé
- Le journal du téléphone indiquait `masquage confirmé : surcouche active : whl-ov wscreen /`.
- `bnWant()` utilisait `document.querySelector(...)`, qui détecte un élément présent dans le DOM même lorsqu'il est masqué et ne recouvre plus l'écran. Cela pouvait donc maintenir à tort l'exclusion du bandeau.

### Modification appliquée
- Fichier : `app/src/main.js`.
- La recherche examine maintenant les éléments correspondant aux sélecteurs d'exclusion et ne retient que ceux dont le style calculé n'est ni `display:none` ni `visibility:hidden`, et qui possèdent une boîte de rendu (`getClientRects().length > 0`).
- Le journal indique désormais `surcouche visible` pour distinguer cette condition de l'ancienne détection par simple présence dans le DOM.
- Les exclusions restent en place lorsqu'une surcouche est réellement visible. Les pubs récompensées de la roue et les règles de placement n'ont pas été modifiées.

### Commit et validation
- Commit : `36b91fe53a34a5909c570ee814a02282cdc33b4e` — `Only suppress banner for visible overlays`.
- Correction limitée au JavaScript web ; aucun changement natif et aucun nouvel AAB demandé.
- Le test réel sur Android reste nécessaire. Vérifier que le bandeau tient sur l'accueil sans surcouche, et qu'il se masque bien lorsqu'une fenêtre exclue est réellement ouverte. La correction n'est pas déclarée validée avant ce test.


## Exclusion du bandeau pendant l'écran de démarrage — 19/12/2026

- Demande produit : ne jamais afficher le bandeau pendant l'écran de chargement initial (`#splash`).
- `app/src/main.js`, `bnWant()` : ajout d'une exclusion prioritaire tant que `#splash` existe, n'a pas la classe `hide` et possède une boîte de rendu. La raison de diagnostic est `écran de chargement actif`.
- Une fois le splash masqué/retiré, l'éligibilité normale est réévaluée ; les autres règles et exclusions sont inchangées.
- Commit : `60fab422b1a1e9835db9d21a667badf417bb4fd6` — `Keep banner hidden during startup splash screen`.
- Correctif JavaScript uniquement, aucun changement UX visible hors absence du bandeau pendant le chargement, aucun changement Android natif.
- Validation réelle au lancement à effectuer après déploiement/rechargement du bundle.
