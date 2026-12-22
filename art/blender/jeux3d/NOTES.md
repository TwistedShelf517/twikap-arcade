# trois : modèles 3D de Carnage, Tongkitong, Bolide (branche gfx-trois, copie /home/claude/twk-trois)
Méthode : Blender en module Python (py311) : `./glbs.sh <lot> <voitures,…>` = export + gltfpack + mini_glb.py → app/public/c3d/<nom>.glb ; `v3.py <modèles> <sortie.jpg> "w=&h=&a=av,ar,cote,course"` = planche dans le moteur du jeu (page app-trois/app/v3.html, port 5213) ; `poids.py <voiture>` = pièces les plus lourdes ; `photos.sh` = photos du garage (Cycles, 40 s chacune).
Outils : trois_outils.py (formes, ombres cuites, export, studio), trois_voitures.py (carrosserie, habitacle, roues, pièces), trois_autos.py (les 14 véhicules).
Version non compressée de chaque GLB : work/trois/glb/.

## Fait
- Carnage : 14 véhicules (GLB ≤ 64 Ko), chargeur carFromGLB (cars3d.js) avec l'ancienne voiture en code en secours ; commit « en cours » 518af40.
- Carnage : index.js/style.js : photos dans le garage et le menu, icônes d'armes/améliorations, points de saison (__ptsFin).
## En cours
- photos du garage (lots/trois_ph/*.png → c3d/v-<id>.webp 320×200) ; icônes i-<arme|amélioration>.webp (module trois_icones.py, rendu.sh)
## Reste
- tester Carnage (menu, garage, course) puis commit ; Tongkitong (héros, tong géante, objets) ; Bolide (véhicule par zone, pilote) ; build ; message final.
