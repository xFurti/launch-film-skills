# Signature Apple & IntentlyBiz Micro-Craft Techniques

Reverse-engineered directly frame-by-frame from the two flagship reference montages in `@leomeethewoo`'s post (`main_00` Apple launch compilation + `main_01` IntentlyBiz fintech portfolio reel).

These 6 micro-craft patterns are what make a video **instantly read as a $100k studio production** rather than an AI/HTML template:

---

## 1. Breaking-the-Frame Liquid Glass Z-Pop (`intently_q4_dial` + `apple_q3_phone`)
Instead of trapping a UI card flatly inside a phone screen, **pop the active hero card OUT in Z-space wider than the phone bezel (`108%–114%` of phone width)**:
- Material: **Apple Liquid Glass** — translucent frosted glass (`backdropFilter: "blur(26px) saturate(180%)"`), subtle gradient tint, **curved double-inset specular rim** (`inset 0 1.5px 1px rgba(255,255,255,0.65), inset 0 -1px 1px rgba(255,255,255,0.22)`), and a realistic soft drop shadow (`0 28px 70px rgba(0,0,0,0.22)`) cast directly onto the phone bezel and dimmed rows beneath it.
- State transformation: Start in a quiet/locked frosted glass state (`🔒 Pending`), then unlock or snap into the vivid single brand accent on an exact musical beat.

## 2. Volumetric Additive Light Ribbons (`main_00` Apple Intelligence / Siri)
Never draw a single flat stroked line for light or AI energy. Layer **3–4 overlapping curved translucent gradients** with `mixBlendMode: "screen"` and staggered phase oscillation (`blur(16–28px)` soft outer bloom + sharp bright inner filament) so light behaves like real optical glass/plasma on pure `#000000` black.

## 3. Keynote / Figma Selection-Box Kinetic Type (`main_00` *"Take your design anywhere"*)
Frame a hero reveal word inside a razor-thin `1px` selection bounding box with **8 crisp micro square handles** (`6×6px` white/accent squares on corners & midpoints) that snaps tightly around the word on arrival, then expands seamlessly as the next word or viewport takes over.

## 4. 72-Tick Precision Radial Gauge + Orbiting Satellites (`main_01` *1000* Dial)
When visualizing a score, balance, or yield metric on a light plate:
- Render **60–72 radial precision tick bars** sweeping smoothly around a `260°–300°` arc with a soft warm radial halo behind the center.
- Place rolling `OdometerNumber` digits dead-center inside the gauge.
- Orbit **4–6 subtle floating micro-pill badges** (icon + 2-word label) around the perimeter with gentle counter-parallax—never a static bulleted list.

## 5. Extreme Macro Crop on One Interactive Control (`main_03` *V3* `↑` Button & `prequel_06` `Buy/Sell`)
Show the full `1px`-bordered UI pill for 1–1.5 seconds so the viewer understands context, then execute a **260%–300% whip camera push** straight onto the single circular submit CTA (`↑`)—cropping the rest of the pill boldly off-screen—and depress the button (`scale 1 → 0.84 → 1.04`) with a tactile `TouchRipple` right on the beat before the Hero Drop.

## 6. True 3D PBR Hardware Orbit + Smooth Filter-Sweep Drop
Never fake moving hardware with a static JPEG zoom. Render a **true 3D PBR Blender Cycles sequence** (`scripts/blender/legacy-hero-render.py`) with procedural brushed grain and gliding `AREA` lights, preceded by a **0.5–0.65s smooth low-pass audio filter sweep (`18kHz → 340Hz → 18kHz`) + subtle sub-bass impact** on the exact Hero Drop beat detected by `scripts/analyze-beats.py`.
