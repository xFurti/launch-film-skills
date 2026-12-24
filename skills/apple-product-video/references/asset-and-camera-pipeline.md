# Cinema Studio Asset, 3D Camera & Narrative Pipeline

This is the difference between a **$5 HTML slideshow** and a **$100k Apple / IntentlyBiz product film**.

---

## Rule #0 — ZERO Fake CSS Hardware

**Never draw physical objects** (metal cards, speakers, watches, silicon chips, coins, bottles) using flat CSS `border-radius` boxes and `linear-gradient` backgrounds. Flat CSS hardware immediately betrays an amateur code video. The one exception is the phone that carries an app demo: `starter/launch/Phone.tsx`, never in extreme macro on its rail. Stylised coins on a light film may use `starter/launch/Coins.tsx`: they are shaded discs with real thickness, not CSS boxes.

Instead, follow the **Asset-First Pipeline**:

1. **Use Real Product Renders or Studio AI Photography** (via `image-generator`, Blender MCP, `@remotion/three`, or official product renders):
   - Always render physical hero objects on a **pure `#000000` pitch-black void** (for dark-plate films) or a **pure `#F6F6F7` / `#FFFFFF` seamless cyclorama** (for light-plate films).
   - **Strictly zero baked-in text, numbers, or logos** inside generated hero images—overlay crisp vector/HTML typography in Remotion/AE so text stays razor-sharp at 4K and animates independently in 3D space.
   - Match a **single consistent studio key light** (e.g., top-left softbox) + a **single brand-accent rim highlight** grazing the machined bevel/chamfer.
   - Composite into scenes using subtle radial edge-masking (`maskImage: radial-gradient(...)`) and `mixBlendMode: "lighten"` / `"multiply"` (when appropriate) so edges melt invisibly into the infinite void.
2. **Use Authentic, High-Density Real UI (Never Empty 2-Line Wireframes)**:
   - When showcasing software, capture real product screenshots or build pixel-faithful UI containing realistic typography, real metrics, status bars, icons, and micro-details—then shoot it with a **3D Macro Camera Flyover** (`180%–300%` crop + shallow depth-of-field rack focus) so the viewer sees **one focal element clearly** while feeling authentic engineering depth around it.

### Studio Render Prompt Formula (For `image-generator` / Flux / Midjourney)
```text
Ultra-photorealistic Apple keynote 3D studio product render of [PHYSICAL OBJECT + EXACT MATERIAL: e.g. CNC bead-blasted 6061 aluminum / Grade-5 brushed dark titanium / beveled matte-obsidian glass] floating at an elegant 3/4 editorial angle centered on a PURE SOLID [#000000 PITCH-BLACK | #F6F6F7 SEAMLESS WHITE] background with generous clean negative space all around. Dramatic top-left softbox studio key light, realistic micro-grain material truth, single razor-thin [BRAND ACCENT COLOR] rim reflection catching the machined chamfer edge. STRICTLY ZERO TEXT, ZERO LETTERS, ZERO NUMBERS, ZERO LOGOS. Medium format Hasselblad / Octane cinema lighting, ultra-sharp.
```

---

## 2. True 3D Camera Rig & IntentlyBiz Visual Motifs

Stop animating elements with flat 2D `translateY(20px -> 0)`. Move a **virtual 3D camera** over the scene:

- **3D Perspective Flyover (`worldCamera.ts` + `Phone` tilt)**: Combine `perspective(1200px)` with subtle `rotateX(18deg -> 4deg)`, `rotateY(-14deg -> 0deg)`, and `scale(1.0 -> 2.1)` driven by `whip`.
- **300% Macro Corner Crops**: Crop boldly onto a single corner of a 3D-tilted iPhone chassis (showing the curved metallic bezel catching a glowing light bead while a single active button or row glides into sharp focus).
- **Precision Viewfinder Brackets (`┌ ... ┘`)**: Frame key callouts or technical statements with ultra-thin `1px` L-shaped corner crop marks (`ViewfinderFrame`) and subtle orbital dotted arcs.
- **Match-Move Spatial Continuity**: When cutting from Shot A to Shot B, match the camera's velocity vector (if Shot A pushes forward in Z-depth, Shot B continues decelerating along the exact same Z-push trajectory).

---

## 3. Cinema Post-Processing Layer (Eliminate "Webpage Flatness")

Every dark-mode digital render suffers from sterile flatness and 8-bit gradient banding. Always add a disciplined **Cinema Post Layer** on top of the composition:

1. **Subtle Animated Film Grain (`2.5%–3.5%` opacity)**: Deterministic per-frame SVG/canvas noise (`Stage` grain) breaks up dark gradient banding and gives the image tactile ARRI/35mm depth.
2. **Optical Specular Sweeps**: One slow, clean softbox reflection ribbon gliding across glass/metal during hero holds (never cheap star-flares).
3. **Velocity-Coupled Shutter Blur (`whipBlurPx`)**: Peaks briefly (`4–8px`) at the midpoint of `whip` camera moves, dropping to `0px` at rest.
4. **Shallow Depth-of-Field Rack Focus**: Dynamically shift `filter: blur(0px <-> 9px)` between foreground CTA and background UI rows as the camera pushes in.

---

## 4. Apple Narrative Architecture (The Rule of Three & "The Hold")

Apple launch films never dump 8 random features in a flat list. Structure every 15–45s film around **The Rule of Three**:

```text
1. HOOK (Tease)          — Bold 1-sentence thesis or edge-to-edge macro silhouette (2–3s)
2. FEATURE #1            — Tease → Reveal → Macro Detail (kinetic beat)
3. FEATURE #2            — Plate Flip (Dark <-> Light) → Real UI 3D Flyover + Rack Focus
4. FEATURE #3            — Peak Proof / Full-Bleed Color Flood or Scanline Upgrade
5. SILENCE / BREATH GAP  — 0.35–0.65s audio drop/inhale right before the flagship reveal
6. HERO REVEAL + HOLD    — Photorealistic hero render settles into 2–3s of commanding stillness
7. OUTRO                 — Pure quiet void, crisp wordmark + URL, clean musical decay
```

### Sonic Foley Layering
- **Music Arc**: Sparse atmospheric intro → rhythmic lock during Features #1–#3 → **brief dropout/breath** before the Hero Reveal → warm resonant swell during the Hero Hold → decay to silence.
- **Tactile Foley (Material Truth)**: Every physical motion gets a matching micro-sound (`volume` 0.15–0.6, nudged `1–2 frames` early): brushed aluminum/titanium settle for hardware, subtle glass tap for UI switches, precision mechanical detent for confirmations, low-passed air shift for camera whips.
