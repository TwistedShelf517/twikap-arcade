#!/bin/sh
# rendu.sh <dossier des modules> <lot> <travaux.json> : rend le lot ici, un seul rendu à la fois pour toute l'équipe ; planche /tmp/planche_<lot>.jpg à la fin
exec 9>/tmp/tw_rendu.lock; flock 9
nice -n 5 env LIBGL_ALWAYS_SOFTWARE=1 MODS=$1 xvfb-run -a /home/claude/work/trois/py311/bin/python /home/claude/work/rendu_local.py "$2" "$3" 2>&1 | grep "^ok\|^ERREUR"
