#!/usr/bin/env bash
# Start a film project from nothing: template + launch modules + font + CC0 sound effects.
# Usage: bash scripts/new-project.sh <empty-or-new-folder>
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
dest="${1:?usage: new-project.sh <folder>}"
if [ -e "$dest" ] && [ -n "$(ls -A "$dest")" ]; then echo "Refusing: $dest is not empty" >&2; exit 1; fi
mkdir -p "$dest"
cp -R "$here/starter/project/." "$dest/"
cp -R "$here/starter/launch" "$dest/src/launch"
echo "Created $dest. Next: cd there, npm install, npx remotion still src/index.ts KairoPilot out/test.png --frame=60"
