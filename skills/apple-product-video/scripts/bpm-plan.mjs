#!/usr/bin/env node
/**
 * apple-product-video — BPM Timeline & Adaptive Rhythm Planner
 * Computes exact musical beat/bar frame boundaries, overlap frames, and a ready-to-paste TS grid.
 *
 * Usage:
 *   node scripts/bpm-plan.mjs --bpm 100 --fps 60 --duration 24
 */

const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? Number(args[idx + 1]) : fallback;
};

const bpm = getArg("--bpm", 100);
const fps = getArg("--fps", 60);
const durationSec = getArg("--duration", 24);

function getTier(b) {
  if (b <= 85) return { label: "Regal / Cinematic / Heritage (60–80 BPM)", mood: "regal", exitSec: 0.55 };
  if (b <= 112) return { label: "Smooth / Cool / Effortless (90–110 BPM)", mood: "effortless", exitSec: 0.46 };
  if (b <= 124) return { label: "Elite / Kinetic / Sophisticated (115–123 BPM)", mood: "kinetic", exitSec: 0.38 };
  return { label: "High Drive / Hype (>123 BPM — use cautiously)", mood: "hype", exitSec: 0.32 };
}

const tier = getTier(bpm);
const framesPerBeat = (fps * 60) / bpm;
const framesPerBar = framesPerBeat * 4;
const totalBars = Math.max(4, Math.round((durationSec * bpm) / 240));
const totalFrames = Math.round(totalBars * framesPerBar);
const exactDuration = totalFrames / fps;
const exitFrames = Math.round(tier.exitSec * fps);
const overlapFrames = Math.round(exitFrames * 0.36);

// Adaptive 5-act bar weights (Establish -> Accelerate -> Peak Kinetic -> Hero Hold -> Resolve)
const weights = [0.22, 0.16, 0.12, 0.30, 0.20];
const actNames = ["shot01Establish", "shot02Accelerate", "shot03PeakKinetic", "shot04HeroHold", "shot05Resolve"];
let cursorBeat = 0;
const totalBeats = totalBars * 4;
const shots = actNames.map((name, idx) => {
  const beats =
    idx === actNames.length - 1
      ? totalBeats - cursorBeat
      : Math.max(2, Math.round((totalBeats * weights[idx]) / 2) * 2);
  const startBeat = cursorBeat;
  const endBeat = Math.min(totalBeats, cursorBeat + beats);
  cursorBeat = endBeat;
  return {
    name,
    startBeat,
    endBeat,
    bars: ((endBeat - startBeat) / 4).toFixed(2),
    startFrame: Math.round(startBeat * framesPerBeat),
    endFrame: Math.round(endBeat * framesPerBeat),
  };
});

console.log(`\n=== Apple Product Video — BPM Rhythm Plan ===`);
console.log(`BPM:            ${bpm} BPM → ${tier.label}`);
console.log(`FPS:            ${fps} fps`);
console.log(`Beat / Bar:     ${framesPerBeat.toFixed(2)} f/beat | ${framesPerBar.toFixed(2)} f/bar`);
console.log(`Snapped Length: ${totalBars} bars (${totalBeats} beats) = ${totalFrames} frames (${exactDuration.toFixed(2)}s)`);
console.log(`Overlap Spec:   EXIT_DURATION=${exitFrames}f | OVERLAP_FRAMES=${overlapFrames}f (36%)\n`);

console.log(`// Paste directly into src/motion/motionGrid.ts`);
console.log(`export const VIDEO_CONFIG = { bpm: ${bpm}, fps: ${fps}, durationInFrames: ${totalFrames} } as const;`);
console.log(`export const OVERLAP = { exitFrames: ${exitFrames}, overlapFrames: ${overlapFrames} } as const;`);
console.log(`export const SHOTS = {`);
for (const s of shots) {
  console.log(
    `  ${s.name.padEnd(18)}: { start: ${String(s.startFrame).padStart(4)}, end: ${String(s.endFrame).padStart(4)} }, // ${s.bars} bars (beats ${s.startBeat}–${s.endBeat})`
  );
}
console.log(`} as const;\n`);
