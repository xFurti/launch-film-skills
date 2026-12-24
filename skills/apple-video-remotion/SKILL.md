---
name: apple-video-remotion
description: >-
  Engineer Apple-style product videos in code using Remotion, React, CSS, GSAP,
  or Web Animations. Use when the user asks to code, scaffold, animate, or render
  a high-craft product launch video, UI motion showcase, or programmatic MP4 with
  strict brand tokens, eased overlapping transitions, BPM-locked timing, and
  static-still verification.
---

# Apple Video Remotion (Code-First Motion Engineering)

Translate minimal luxury product direction into deterministic, render-ready code—banning robotic linear easing, toy bounces, visual noise, and off-beat cuts.

## Optional Companion References & Scripts
This skill works 100% standalone. If the sibling core skill `apple-product-video` is also installed alongside it, start with `bash ../apple-product-video/scripts/new-project.sh <folder>` or copy `../apple-product-video/starter/launch/`, plan beat grids with `node ../apple-product-video/scripts/bpm-plan.mjs`, synthesize placeholder BPM beds/SFX with `python3 ../apple-product-video/scripts/generate-audio-kit.py`, and lint your code with `node ../apple-product-video/scripts/audit-remotion.mjs`.

---

## Engineering Protocol

### 0. Rule #0 — Zero Fake CSS Hardware & Cinema Post-Processing
- **Never draw physical products** (metal cards, speakers, watches, chips) as flat CSS boxes. Use the user's own photos/renders or real 3D (Blender, `@remotion/three`). Phones for app demos: use `starter/launch/Phone.tsx` (layered CSS 3D with thickness, rail and glare), always tilted, never a flat rounded rectangle.
- Put fine grain over dark plates to avoid banding (`Stage` has it). Build one world and move one camera over it
  (`worldCamera.ts`): objects survive scene changes instead of fading between layouts. Example: `KairoPilot.tsx`.

### 1. Create `brandTokens.ts` & Real Studio Speed-Graph Curves
- Enforce the **3-color ceiling** (quiet dark/light neutral plates + neutral ink opacity steps + **1 unapologetically vivid brand accent** — no timid 1px pastel lines, no rainbow multi-glows) and **max 2 typefaces**.
- **Use only the measured curves** (from Leo's AE speed graphs, `main_05`): `soft [0.34,0,0.66,1]`, `whip [1,0,0,1]`,
  `accelerate [0.99,0,0.67,1]`, `settle [0.04,0,0,1]` — shipped as `../apple-product-video/starter/launch/motion.ts`
  (`prog`, `tween`, `tweenVelocity`). Arrivals `settle`, exits `accelerate`, travel/re-frames `whip`, drifts `soft`.
  Springs only for physical props, critically damped (`damping >= 24`).

### 2. Anti-PowerPoint Choreography (Use Real Camera & Kinetic Patterns)
Never build a video out of tiny static boxes fading up/down. Combine real studio patterns:
- **Word-split portal**: Headline words split apart horizontally while a product card or pill expands right between them.
- **Macro Z-axis camera push (`1.6x–2.2x`) + depth-of-field blur**: Zoom straight onto a single active UI row or CTA inside a realistic bottom-anchored device mockup while blurring surrounding off-focus UI.
- **Color-orb / sweep plate flip**: A bold luminous brand orb or curved swoosh sweeps across the screen to flip cleanly between pure `#000000` black and `#FFFFFF` white.
- **Full-bleed color-flood hero stat**: Flood a bold frame with the single vivid brand color + giant high-contrast typography on peak beats (Apple `"24-hour"` style).
- **Vertical kinetic drum / rolling odometer / scanline wipe**: Use kinetic typography & rolling digit strips instead of static text swaps, with subtle velocity-coupled motion blur (`Math.sin(p * Math.PI) * maxBlur`) on whip peaks.

### 3. Lock Timeline Math to BPM (`motionGrid.ts`) & Overlap (`25–40%`)
Compute every shot boundary, whip peak, and audio cue from musical beats:
```ts
export const bpmGrid = (bpm: number, fps = 60) => {
  const framesPerBeat = (fps * 60) / bpm;
  return {
    beat: (n: number) => Math.round(n * framesPerBeat),
    bar: (n: number) => Math.round(n * 4 * framesPerBeat),
  };
};
```
Overlap incoming/outgoing motions (`25–40%`) so momentum never halts. When using `@remotion/transitions` `TransitionSeries`, subtract total overlap frames from total composition length to preserve exact bar alignment.

### 4. Stage Audio Cleanly in Decibels
- Place subtle tactile SFX 1 frame before visual lock (`beat(n) - 1`) for perceived sync.
- SFX `volume` 0.15–0.6, always under the music.
- Audit `<Audio>` count: strip redundant whooshes until only functional cues remain.

### 5. Mandatory Gate 2 & Render Verification
1. Run `npx tsc --noEmit`.
2. Render and visually inspect midpoint stills for **every shot** (`npx remotion still <entry> <CompId> out/still-01.png --frame=<mid>`) before rendering video. Fix any crowding, alignment, or contrast flaw in stills first.
3. Render the final MP4 and verify resolution, FPS, duration, and audio stream with `ffprobe`.
