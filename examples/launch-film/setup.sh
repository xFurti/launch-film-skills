#!/usr/bin/env bash
# A Remotion project with the launch film in it. Usage: bash examples/launch-film/setup.sh <new folder>
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; dest="${1:?usage: setup.sh <new folder>}"
bash "$here/../../skills/apple-product-video/scripts/new-project.sh" "$dest" >/dev/null
mkdir -p "$dest/src/film" "$dest/public/films"
cp "$here"/{LaunchFilm.tsx,launch.cues.json,wave.json} "$dest/src/film/"
cp "$here"/fonts/* "$dest/public/fonts/"
cp "$here"/../{trace,deposit,unlock,words,rhythm}.mp4 "$dest/public/films/"
cat > "$dest/src/index.ts" <<'TS'
import React from "react";
import { Composition, registerRoot } from "remotion";
import { LaunchFilm, LAUNCH_FRAMES } from "./film/LaunchFilm";
import { Root } from "./Root";
registerRoot(() => React.createElement(React.Fragment, null, React.createElement(Root),
  React.createElement(Composition, { id: "LaunchFilm", component: LaunchFilm, fps: 60, durationInFrames: LAUNCH_FRAMES, width: 1920, height: 1080 })));
TS
echo "Created $dest. Next: cd there, npm install, npx remotion render src/index.ts LaunchFilm out/launch.mp4"
