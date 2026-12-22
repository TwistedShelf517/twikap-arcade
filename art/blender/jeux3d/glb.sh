#!/bin/sh
# glb.sh <module.py> <nom,nom…> [dossier de sortie] : fabrique les modèles puis les compresse dans le jeu
cd /home/claude/work/trois; O=${3:-/home/claude/twikap-arcade/app/public/c3d}; mkdir -p "$O" glb
python3 -c "
import json,sys
json.dump([{'mod':sys.argv[1],'fn':'export_nd','key':n,'v':n,'libre':True,'glb':True} for n in sys.argv[2].split(',')],open('t_'+sys.argv[2].split(',')[0]+'.json','w'))" $1 $2
F=$(echo $2 | cut -d, -f1); rm -f ../lots/g/*.err.txt; py/bin/python local.py g t_$F.json 2>&1 | grep "^ok\|^ERREUR\|Error\|^  File"
for n in $(echo $2 | tr ',' ' '); do f=../lots/g/$n.glb; [ -f $f ] || continue; cp $f glb/; node gltf/node_modules/gltfpack/cli.js -i $f -o $O/$n.glb -kn -km -kv -vtf >/dev/null || node gltf/node_modules/.bin/gltfpack -i $f -o $O/$n.glb -kn -km -kv -vtf; python3 mini_glb.py $O/$n.glb; echo "$n $(stat -c %s $O/$n.glb) octets $(cut -c1-300 ../lots/g/$n.json)"; done
