#!/usr/bin/env bash
# Split an NxM showcase grid (e.g. 3840x2160 2x2 reel) into standalone per-cell videos.
# usage: split-grid.sh input.mp4 out_prefix [cols=2] [rows=2]
set -euo pipefail
in=$1; pre=$2; c=${3:-2}; r=${4:-2}
read W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=' ' "$in")
w=$((W/c)); h=$((H/r)); i=0
for ((y=0;y<r;y++)); do for ((x=0;x<c;x++)); do
  ffmpeg -v error -y -i "$in" -vf "crop=$w:$h:$((x*w)):$((y*h))" -c:v libx264 -crf 12 -preset fast -an "${pre}_q$i.mp4"
  echo "${pre}_q$i.mp4 ${w}x${h}"; i=$((i+1)); done; done
