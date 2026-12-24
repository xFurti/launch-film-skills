#!/usr/bin/env bash
# Timestamped contact sheet: contact-sheet.sh video out.jpg step_s [cols=6] [tile_w=320] [start=0] [end=dur]
set -euo pipefail
v=$1; out=$2; step=$3; cols=${4:-6}; tw=${5:-320}; s=${6:-0}
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$v"); e=${7:-$d}
tmp=$(mktemp -d); i=0
for t in $(python3 -c "s,e,st=$s,$e,$step; n=int((e-s-0.01)/st)+1; print(' '.join('%.2f'%(s+i*st) for i in range(n)))"); do
  ffmpeg -v error -ss "$t" -i "$v" -frames:v 1 -vf "scale=$tw:-2,drawtext=text='$t':x=4:y=4:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.7" "$tmp/$(printf %04d $i).png"; i=$((i+1))
done
magick montage "$tmp"/*.png -tile "${cols}x" -geometry +2+2 -background '#444' "$out"; rm -rf "$tmp"; echo "$out"
