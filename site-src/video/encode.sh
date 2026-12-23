#!/bin/sh
# encode.sh <dossier d'images 0000.jpg…> <id> <débit crf> <n° de l'image d'affiche> : écrit site/demo-video/<id>.mp4 et <id>.webp
# FILTRE=hqdn3d=2:2:5:5 enlève le grain du jeu, qui coûte cher en débit
set -e; R=$(cd "$(dirname "$0")/../.." && pwd); mkdir -p "$R/site/demo-video"
ffmpeg -v error -y -framerate 30 -i "$1/%04d.jpg" -vf "${FILTRE:+$FILTRE,}zscale=w=540:h=960:f=lanczos:min=170m:rin=full:m=709:r=limited,format=yuv420p,setsar=1" -an -c:v libx264 -preset veryslow -profile:v high -level 3.1 -crf "$3" -g 90 -bf 3 -x264-params aq-mode=3 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$R/site/demo-video/$2.mp4"
python3 -c "import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').resize((540,960),Image.LANCZOS).save(sys.argv[2],quality=80,method=6)" "$1/$(printf %04d $4).jpg" "$R/site/demo-video/$2.webp"
ls -l "$R/site/demo-video/$2".*; ffprobe -v error -show_entries stream=codec_name,profile,pix_fmt,width,height,r_frame_rate,duration,nb_frames -of csv=p=0 "$R/site/demo-video/$2.mp4"
