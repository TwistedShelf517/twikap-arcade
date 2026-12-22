#!/bin/sh
# glbs.sh <lot> <nom,nom…> : exporte les voitures avec le Blender local, compresse et range dans ma copie du dépôt
cd /home/claude/work/trois; mkdir -p glb; python3 - "$2" <<'P'
import json,sys
json.dump([{"mod":"trois_voitures.py","fn":"export","key":n,"v":n,"libre":True,"glb":True} for n in sys.argv[1].split(',')],open('/home/claude/work/trois/t.json','w'))
P
rm -f ../lots/$1/*.err.txt; py311/bin/python local.py $1 t.json 2>&1 | grep "^ok\|^ERREUR\|Error\|^  File" 
for n in $(echo $2 | tr ',' ' '); do f=../lots/$1/$n.glb; [ -f $f ] || continue; cp $f glb/$n.glb; node /tmp/gltf/node_modules/.bin/gltfpack -i $f -o /home/claude/twk-trois/app/public/c3d/$n.glb -kn -km -kv -vtf >/dev/null; python3 mini_glb.py /home/claude/twk-trois/app/public/c3d/$n.glb; mkdir -p ../app-trois/app/public/c3d; cp /home/claude/twk-trois/app/public/c3d/$n.glb ../app-trois/app/public/c3d/; echo "$n $(stat -c %s /home/claude/twk-trois/app/public/c3d/$n.glb) octets $(cat ../lots/$1/$n.json)"; done
