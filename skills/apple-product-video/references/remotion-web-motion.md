# Code-Based Product Video Guide (Remotion & Web Motion — Studio Grade)

Use this guide to build **cinematic, studio-grade** product videos in Remotion, React, CSS, or GSAP—avoiding flat "PowerPoint card fade" animations.

---

## 1. Real Studio Easing Curves (Match After Effects Speed Graphs)

Do **not** use `Easing.linear` **or** timid, floaty default eases (`0.4, 0, 0.2, 1`). Studio product videos rely on high-velocity contrast:

```ts
// Use the shipped kit — curves MEASURED from main_05 (see motion-measured.md), not guessed.
import { prog, tween, tweenVelocity } from "./launch/motion";
//   soft       [0.34, 0, 0.66, 1]  bell          — drifts, plate colour changes
//   whip       [1, 0, 0, 1]        needle spike  — travel, re-frames, scene swaps
//   accelerate [0.99, 0, 0.67, 1]  late peak     — exits
//   settle     [0.04, 0, 0, 1]     early peak    — arrivals (default)
const y = tween(frame, 12, 42, 80, 0, "settle");
```

### Velocity-Coupled Motion Blur
Blur must follow the real velocity of the curve, not a sine bump:

```ts
const v = tweenVelocity(frame, 12, 42, 0, 900, "whip");   // px per frame
const blurX = Math.min(24, Math.abs(v) * 0.35);           // SVG feGaussianBlur stdDeviation={`${blurX} 0`}
```

---

## 2. Anti-PowerPoint Cinematography Patterns (Mandatory)

Never build an entire video out of small centered rectangles that `translateY(20px -> 0)` and fade out. Start from the objects that survive the film (SKILL.md, Gate 2), then use the few patterns below that serve them:

### Pattern A — Word-Split Portal Transition
Split two headline words horizontally apart while expanding a product card, video clip, or UI pill right in the gap between them:
```ts
const splitP = interpolate(frame, [splitStart, splitEnd], [0, 1], {
  easing: ease("whip"),
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
});
const portalWidth = interpolate(splitP, [0, 1], [0, 420]);
const portalScale = interpolate(splitP, [0, 1], [0.2, 1]);
// Render: <span>Send</span> <div style={{ width: portalWidth, transform: `scale(${portalScale})` }}>...</div> <span>instantly.</span>
```

### Pattern B — Macro Camera Z-Push + Shallow Depth-of-Field
Instead of shrinking a full dashboard to fit the screen, **zoom the camera to `1.6x–2.2x`** straight onto the single active transaction row, CTA button, or hardware detail—while blurring the surrounding UI layers (`filter: blur(${bgBlur}px)`):
```ts
const pushP = interpolate(frame, [pushStart, pushEnd], [0, 1], {
  easing: ease("whip"),
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
});
const cameraScale = interpolate(pushP, [0, 1], [1.0, 1.85]);
const cameraY = interpolate(pushP, [0, 1], [0, -140]);
const offFocusBlur = interpolate(pushP, [0.2, 1], [0, 8], { extrapolateLeft: "clamp" });
```

### Pattern C — Color-Orb / Sweep Plate Flip (Dark ↔ Light)
Flip cleanly between `#000000` black and `#FFFFFF` white using a bold, fast-moving luminous brand shape (`scale 0.1 → 6.0` or curved wipe) on `whip`, swapping the underlying scene at peak coverage (`progress = 0.5`).

### Pattern D — Full-Bleed Color-Flood Hero Stat (Apple Battery Style)
When a headline metric deserves peak emphasis (e.g., `48-hour`, `142ms`, `0% FX`), let the **single loud brand color** fill a bold rounded frame or full viewport with dramatic oversized high-contrast typography—then whip cleanly back to quiet black or white.

### Pattern E — Vertical Kinetic Drum (Apple Creator Studio Style)
Ready-made: `starter/launch/NameDrum.tsx`. By hand:
Roll 3–5 feature labels vertically past a centered focal band:
- Active item (`distance === 0`): `scale(1.0)`, `opacity: 1`, `blur(0px)`, crisp ink/accent.
- Neighbor items (`|distance| >= 1`): `scale(0.84)`, `opacity: 0.28`, `blur(2.5px)`.

### Pattern F — Rolling Odometer Digits & Scanline Upgrade Wipe
- **Odometer**: Render vertical digit strips (`0–9`) inside `overflow: hidden` masks, animating `translateY` per column with staggered `settle` delays.
- **Scanline Wipe**: Layer the "before/pending" state under the "after/confirmed" state clipped by `clipPath: inset(0 ${100 - wipePct}% 0 0)` with a crisp `2px` glowing brand-accent scanline riding along `${wipePct}%`.

### Pattern G — Realistic Bottom-Anchored Device / Macro Hardware Framing
- Anchor mobile mockups **rising boldly from the bottom edge** (realistic titanium bezel, Dynamic Island, 9:41 status bar, inner UI rows) or crop hardware **edge-to-edge in macro** with specular rim lighting and subtle 3D tilt (`perspective(1400px) rotateX(...) rotateY(...)`).

---

## 3. Strict 3-Color Brand Tokens & BPM Timeline Math

```ts
export const BRAND = {
  // Strict 3-color ceiling: Quiet Plate(s) + Neutral Ink (opacity steps) + Single Loud Accent
  // Dark <-> Light neutral plate flips are allowed; never add extra competing hues.
  colors: {
    voidDark: "#040507",
    voidLight: "#F6F6F7",
    inkLight: "#F5F5F7",
    inkDark: "#0B0C0F",
    accent: "#FF5500", // One loud brand color — unapologetically vivid on hero beats
  },
  fonts: {
    display: "'Inter', sans-serif", // loaded by <Fonts/>
    mono: "'JetBrains Mono', monospace", // add the file to public/fonts
  },
} as const;

export function bpmGrid(bpm: number, fps = 60) {
  const framesPerBeat = (fps * 60) / bpm;
  return {
    beat: (n: number) => Math.round(n * framesPerBeat),
    bar: (n: number) => Math.round(n * 4 * framesPerBeat),
    framesPerBeat,
  };
}

export const dbToVolume = (db: number) => Math.pow(10, db / 20);
```

> **Note for `@remotion/transitions` (`TransitionSeries`)**: Subtract total overlap frames from total composition length (`totalFrames = sum(sceneDurations) - sum(transitionDurations)`) to keep exact bar alignment.

---

## 4. Verification Protocol (Midpoints + Transition Frames!)

1. Run `npx tsc --noEmit`.
2. Render and visually inspect **both midpoint stills AND transition frames** (e.g., mid-word-split, mid-camera-push, mid-plate-sweep) using `npx remotion still`:
   - Confirm every static midpoint looks like a finished keynote slide.
   - Confirm transitions show real spatial continuity and zero awkward dead-black crossfade gaps.
3. Render the MP4 and inspect output resolution, FPS, duration, audio stream, and extracted strip with `ffprobe` / `ffmpeg`.
