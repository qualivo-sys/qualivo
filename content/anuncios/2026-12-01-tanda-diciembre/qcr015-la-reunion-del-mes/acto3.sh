#!/bin/bash
# QCR-015 · prepara los dos clips compuestos del montaje final.   bash acto3.sh <carpeta de trabajo> <ext3 de origen (mp4)>
# 1) ext-mix-hd.mp4: prolongación 0–21,75 s con los dos gags sin sonido bajo la voz.
# 2) ext3p.mp4: la toma de la frase de Qualivo con un parche de mesa limpia sobre el texto que el modelo incrustó abajo (6,6–9,9 s).
set -e; cd "$1"; SRC="$2"
N="scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,fps=24,setsar=1,format=yuv420p"
ffmpeg -v error -y -i ext-hd.mp4 -i f1-hd.mp4 -i f2-hd.mp4 -filter_complex "[0:v]trim=0:13.3,setpts=PTS-STARTPTS,$N[a];[1:v]trim=4.0:5.8,setpts=PTS-STARTPTS,$N[b];[2:v]trim=2.3:4.0,setpts=PTS-STARTPTS,$N[c];[2:v]trim=4.0:6.8,setpts=PTS-STARTPTS,$N[d];[0:v]trim=19.6:21.75,setpts=PTS-STARTPTS,$N[e];[a][b][c][d][e]concat=n=5:v=1[v];[0:a]atrim=0:21.75,asetpts=PTS-STARTPTS[au]" -map "[v]" -map "[au]" -c:v libx264 -crf 12 -c:a aac -b:a 192k ext-mix-hd.mp4
ffmpeg -v error -y -ss 6.3 -i "$SRC" -frames:v 1 -vf "$N,crop=1080:230:0:1690" parche.png
ffmpeg -v error -y -i "$SRC" -loop 1 -i parche.png -filter_complex "[0:v]$N[b];[1:v]format=yuva420p,geq=lum='lum(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='255*min(1,Y/40)'[p];[b][p]overlay=0:1690:enable='between(t,6.55,9.95)':shortest=1[v]" -map "[v]" -map 0:a -c:v libx264 -crf 12 -c:a aac -b:a 192k -t 19 ext3p.mp4
