#!/bin/sh
# Refait les cinq grands jouets (environ une minute). SORTIE = dossier des .glb, PY = Python avec bpy.
cd "$(dirname "$0")" || exit 1; export SORTIE="${SORTIE:-/home/claude/work/lots/scene/}"
for m in ${*:-voiture tong ile heros cochon}; do "${PY:-/home/claude/work/trois/py311/bin/python}" $m.py || exit 1; done
