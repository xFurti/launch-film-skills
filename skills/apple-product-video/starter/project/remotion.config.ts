import fs from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("angle-egl"); // macOS / Windows: use "angle"
// Use a system Chromium when there is one; otherwise Remotion downloads its own.
const local = ["/usr/bin/chromium", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));
if (local) Config.setBrowserExecutable(local);
