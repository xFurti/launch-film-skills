#!/usr/bin/env bash
# Master render with real motion blur: renders N sub-frames per frame and averages them (a 360-degree shutter).
# The composition must read time through useFilmFrame() and accept an `fps` prop (see starter/project/src/Root.tsx).
# Usage: bash render-master.sh <composition> <out.mp4> [samples=8] [extra-props-json='{}']
set -euo pipefail
comp="${1:?composition}"; out="${2:?output}"; n="${3:-8}"; extra="${4:-{\}}"
fps=$((60 * n)); tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
props="$(node -e 'console.log(JSON.stringify({...JSON.parse(process.argv[1]),fps:+process.argv[2]}))' "$extra" "$fps")"
npx remotion render src/index.ts "$comp" "$tmp/sub.mp4" --props="$props" --crf=12 --concurrency="${CONCURRENCY:-50%}" --log=error
mkdir -p "$(dirname "$out")"
ffmpeg -v error -y -i "$tmp/sub.mp4" -vf "tmix=frames=$n,select='not(mod(n+1\,$n))',setpts=N/60/TB" -r 60 \
  -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart "$out"
echo "$out"
