#!/bin/sh
# photos du garage, une par une, dans la file partagée des rendus
exec 9>/tmp/tw_rendu.lock; flock 9
cd /home/claude/work/trois; nice -n 8 py311/bin/python local.py trois_ph ph.json 2>&1 | grep "^ok\|ERR\|Error\|File"
