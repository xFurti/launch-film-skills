# 3D in Blender

## A. Studio kit: soft, tactile product scenes

[`scripts/blender/studio_kit.py`](../scripts/blender/studio_kit.py) builds bright studio scenes from code: letters with volume, objects, the app on a
phone with rows that stand out of the glass, the user's logo from its SVG. [`studio-example.py`](../scripts/blender/studio-example.py) is the pattern to copy.
Use it for the one or two moments of a film where a physical object, weight or light carries the meaning. Not for a precise replica of a real device.

**Flat is the default.** Inflated letters, toy objects and a floating phone in every shot look like a template, and the product disappears behind the props. Ask of each 3D shot: would it lose its meaning if it were flat? If not, make it flat. 3D buys light, weight and shadow. It does not fix a weak idea, and small UI text is still sharper in `FlatPhone`. A film can mix both:
render the 3D shots as PNG sequences, assemble them in Remotion, and keep one look (same plate colours, same font).

| Need | Call |
|---|---|
| Scene | `reset()`, `plate(colour)`, `studio()`, `camera(loc, target, width)` where width = subject width × 1.2 |
| Letters | `text("Coffee", 4, mat, font=brand_font, gaps={1: 3.5})`; `slot()` tells where the missing letter was |
| Objects | `lathe` (cups, bottles, fruit), `tube` (handles, cables, arcs), `puck`, `capsule`, `slab`, `disc`, `outline`; `join` + `fuse` melts parts into one skin |
| Shapes that change | `morph(build)` + `grow(obj, u)`: a stem that rises, a leaf that sags, a balloon that fills. `build(u)` must keep the same number of points |
| Water, glass | `material("#FFFFFF", .03, 0, clear=1)` |
| Logo | `svg("logo.svg", width, depth)` |
| App | `Phone("screen.png")`; `phone.place(obj, x, y, lift)` in 393×852 screen points. The screenshot must not already contain what you place in 3D, and it must include the Dynamic Island and status bar. `then=` + `swap()` = after state |
| Motion | `animate(obj, "location", fn, frames)`, `look(cam, loc, target, frames)`, `tween` / `ease` with the curves of `motion.ts` |
| Output | `still(path, frame)`, `sequence(folder, a, b)` with real shutter blur, resumable |

**Rules that made the difference**
- Render stills of every scene first, on one board. A still takes seconds; look at each one at full size and fix it before animating.
- An object that replaces a letter must have about the height of that letter and touch the same floor. Widen its gap until neither neighbour is covered. The word must still be readable.
- One object per shot is the hero. Build it so that its silhouette alone says what it is: cover the colours in your mind and check. A phone handset made of plain tubes read as plumbing.
- Words with g j p q y are lifted so their tails touch the floor; the other letters then float. For a word that must stand firmly, choose one without tails.
- Round everything: `fuse` for joined parts and organic shapes, `fillet(profile)` for turned objects with flat rims. Hard edges and curve bevels look like default 3D, and bevelled letters show dark specks in the corners.
- `plate(bleed=False)` keeps white objects white on a strong colour. Lights are neutral; the colour comes from the plate and the materials.
- Camera almost frontal, 1–4 units to the side. More makes words hard to read.
- Let the object arrive (`accelerate`), touch, tilt back and rest (`settle`) for at least 0.6 s. The camera drifts; words stand still while they are read.
- Text on coloured objects: `stand=False`, just in front of the surface (`lift` .05-.1): more lift gives a ghost shadow, less sinks. Under 24 screen points put it in the image instead.
- `camera(width)` is exact only at the target's depth. Anything nearer looks larger: aim at the front object or widen.
- **Make the product's effect happen in one shot, next to the product**: the plant stands up beside the phone while its card turns to "Watered". It explains more than any caption.
- Sample the plate in the still (`magick s.png -format "%[pixel:p{200,150}]" info:`) against the brand colour before showing it.
- Before a long render: 3 frames at the fastest moment, then the whole range. Give the user the measured time per frame × frames.

---

## B. Hardware and dark-studio renders (older script)

For precise devices on black or white only. Where it disagrees with section A (AgX, screen brightness, plates), section A wins for studio-kit scenes.

When a product video showcases a precise physical device (cards, phones, earbuds, laptops, watches) or optical 3D brand motion (refractive glass rings, architectural lenses), **never fake 3D hardware in CSS**. Use real path-traced Blender Cycles renders (`scripts/blender/legacy-hero-render.py`) composited seamlessly into Remotion at native `1920×1080 @ 60fps`.

This guide codifies the exact Octane/Redshift/Apple-studio lookdev secrets built into [`scripts/blender/legacy-hero-render.py`](../scripts/blender/legacy-hero-render.py).

---

## 1. Hardware Acceleration First (Native 60fps Path-Tracing)
Always auto-detect GPU raytracing (`OPTIX` → `CUDA` → `METAL` → `HIP`) before falling back to CPU:
- **NVIDIA RTX (`OPTIX` + `OPTIX` denoiser)**: Renders `1920×1080` at `36–48` adaptive samples (`adaptive_threshold = 0.015`) in **~0.3s/frame** — enabling true native `60fps` 3D sequences with zero frame-interpolation artifacts.
- **CPU Fallback**: Uses OpenImageDenoise (`OPENIMAGEDENOISE`) cleanly on headless CI or laptop CPU.

## 2. The #1 Secret of Expensive 3D Metal: LightPath Studio Light-Tent World
A metallic shader (`Metallic = 0.97`) inside a pure black `(0, 0, 0)` world reflects nothing and looks like dead dark plastic. Conversely, turning up world brightness ruins your pitch-black `#000000` Apple void.

**The Studio Fix — Split World Rays with `ShaderNodeLightPath`:**
- **`Is Camera Ray == 1`**: Feed pure pitch-black `#000000` (`Strength: 0.0`) for dark voids, or pure gallery white `#FFFFFF` (`Strength: 4.2` to stay pure white under `AgX`) for light plates.
- **`Is Camera Ray == 0` (Glossy + Transmission rays)**: Feed a **procedural curved studio light-tent** (`Generated Z` → B-Spline `ColorRamp` overhead softbox strip + warm accent horizon band, multiplied by `TexWave` vertical studio light cards) and **rotate its `Mapping.Rotation.Z` over time** so crisp specular reflection strips glide organically across brushed titanium and chamfer bevels!

## 3. Color Management & Real Optical Bloom
- **Color Management**: Use **`AgX`** with **`AgX - Medium High Contrast`** (or `High Contrast`) look. Never ship `Standard` sRGB renders — highlights clip harshly instead of rolling off smoothly like an ARRI Alexa.
- **Compositor Optical Bloom**: Add a subtle `CompositorNodeGlare` (`Type = 'Bloom'` / `'Fog Glow'`, `Threshold = 1.15–1.35`, `Strength = 0.34–0.45`) on dark-void scenes so specular chamfer glints, anodized accent edges, and refractive glass caustics bloom optically. Disable bloom on pure-white light plates so the `#FFFFFF` gallery background never halos.

## 4. Physically Accurate Super Retina OLED Display Shader (3D Phones/Laptops)
Never plug a UI screenshot into `Base Color` of a phone display — overhead studio softboxes will reflect diffusely off white UI pixels and wash out the screen text!
- Real OLEDs have a **black light-absorbing subpixel matrix**, **self-emissive RGB pixels**, and a **glossy sapphire/Ceramic Shield cover glass**:
  - `Base Color`: `(0.01, 0.01, 0.012, 1.0)` (optical black matrix — zero diffuse washout!)
  - `Emission Color`: UV-mapped Retina PNG **or live 60fps animated `.mp4` video** (`1080×2340`, auto-detected as `img.source = 'MOVIE'` with `use_auto_refresh = True` so balances roll and charts draw live inside the 3D phone!) at `Emission Strength: 1.5–1.65`
  - `Coat Weight`: `0.22–0.28`, `Coat Roughness`: `0.03` — catches a crisp, sweeping diagonal studio softbox reflection across the glass while keeping typography 100% razor-sharp!

## 5. Multi-Plane Depth Staging & Upright Macro-to-Hero Camera
1. **Never float one lone object in an empty void**: Pair the hero object with a **secondary shadow object** fanned slightly behind in `f/2.2` shallow bokeh + a **mirror-matte obsidian studio floor** (`Roughness: 0.14`) catching a whispered real-time reflection of the accent rim light.
2. **Macro-to-Hero Camera Choreography**: Start tight (`z ≈ 10.6`, skimming the CNC bevel, brushed grain & gold EMV chip with shallow `f/2.2` DOF), then pull back via `ease_snap_coast` (`1 - (1 - t)^3.2`) into a commanding 3/4 keynote orbit (`z ≈ 17.4`) with `≥30%` negative space and zero clipped corners.
3. **Strictly Upright Camera Basis**: Never use `to_track_quat("-Z", "Y")` when the camera crosses the `Z` axis (it causes sudden 90°/180° roll flips). Build an explicit orthonormal right-handed basis locked to `world_up = (0, 1, 0)`.

## 6. Five Ready-to-Render Parametric 3D Hero Models
[`scripts/blender/legacy-hero-render.py`](../scripts/blender/legacy-hero-render.py) ships 5 cinema-ready models selectable via `--model` (plus `--shot` and `--skip-existing` for resumable multi-hundred-frame GPU renders):

| `--model` | Best For | Visual Craft Included |
| :--- | :--- | :--- |
| **`glass-sculpture`** | Act 1 Keynote Intro / Brand Metamorphosis | Interlocking beveled smoked-glass torus lenses (`IOR 1.52`, `Transmission 0.96`), brushed titanium gyro ring, glowing anodized accent core, orbiting micro-spheres, `f/2.0` DOF, AgX bloom |
| **`iphone-16-pro`** | Act 3 Real 3D Hardware + Breaking-the-Frame Z-Pop | Exact CNC Grade-5 titanium chassis & chamfer, physical 3D Power/Action/Volume buttons, recessed matte Dynamic Island, UV-mapped **live animated `.mp4` OLED video screen** (`--screen`), `--shot macro` upper-78% Apple framing, sweeping Ceramic Shield glint |
| **`titanium-card`** | Act 5 Hero Drop / Fintech & Luxury Hardware | Dual CNC brushed Grade-5 titanium cards (hero + bokeh shadow card), optional **Apple `PRO`-style giant 3D brushed-chrome backdrop letters (`--backdrop-text "KAIRO"`)**, anodized accent inner core edge stripe, champagne-gold EMV chip, 3D NFC arcs, obsidian mirror-matte floor, macro-to-hero camera move |
| **`acoustic-speaker`** | Luxury Industrial Hardware (`--shot macro` & `--shot hero`) | Dieter Rams / Apple monolith CNC 6061 bead-blasted aluminum speaker, uniform cylindrical-UV laser-drilled acoustic micro-grille, glowing anodized vermilion acoustic ring, 36-flute knurled rotary volume dial, floating shadow foot & gallery shadow catcher |
| **`smartwatch`** | Wearables & Macro Finish Swaps (`--shot crown-starlight\|crown-gold\|crown-obsidian\|crown-bronze\|ceramic-hero\|rear-sensor`) | Rounded CNC smartwatch chassis, 36-flute knurled Digital Crown with polished cap, recessed side button & mic pinhole, **Studio Black Negative-Fill Reflection Flag** (`visible_camera=False`) for deep Cupertino metal contrast on pure white, curved jet-black ceramic crystal with flush gold numerals, and rear ceramic optical heart-rate dome with 3 emerald LEDs (`visible_glossy=False` point scatter — zero square specular reflections!) |

## 7. Zero Static 3D PNGs Law & Precision Hardware Lookdev Secrets (Verified 1:1)
Never substitute a single static 3D PNG scaled with CSS `transform: scale()` for real 3D camera choreography or rotating hardware. Always render **native 60fps animated Blender 3D video sequences** (`<OffthreadVideo>`) with live animated `.mp4` OLED textures where screens animate:
- **Zero Static 3D PNGs**: Real 3D parallax, sweeping studio reflections, rotating knurled Digital Crowns, fanning multi-device formations, and pulsing optical sensor arrays only read as authentic Apple commercials when rendered frame-by-frame in Cycles OptiX at `60fps` (`~0.35s–0.75s/frame` on RTX GPU).
- **Live Animated `.mp4` OLED Screen Textures**: Render scrolling watch/phone UI or pulsing `62 BPM` heartbeats into crisp `512×628` (or `1080×2340`) `60fps` MP4 clips first (using SVG + `rsvg-convert` → `ffmpeg`), then bind `img.source = 'MOVIE'` with `use_auto_refresh = True` into the OLED glass shader's `Emission Color` so the UI animates live beneath curved sapphire specular reflections!
- **Jewelry Half-Moon Crown Reflection Rig**: Never place a pure-black negative-fill card directly on the reflection vector of a flat metallic crown cap — it turns the cap into a dead black void. Pair a high-emission (`Strength = 9.5`) overhead-front `BrightCrescentCard` (`visible_camera = False`) with a lower dark horizon card (`DarkHorizonCard`) so the top half of every gold/silver/titanium crown catches a luminous half-moon specular crescent while the 36-flute knurling gleams.
- **Horizontal Cap-Edge-Only Bevel Rule**: When beveling extruded rounded slabs (`bmesh.ops.bevel`), **never bevel all edges** (`bm.edges[:]`) — beveling vertical corner-arc edges creates visible vertical shading ridges. Filter strictly to horizontal cap edges: `cap_edges = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 0.001]`.
- **Low-Profile 13° Titanium Rail + Giant Beveled Chrome Backdrop Typography**: For flagship `iPhone Pro` reveals, tilt the horizontal device at a sleek **`13°` low profile** (`camera y = -18.2, lens = 80mm`) showing the razor-thin machined front titanium rail + recessed side buttons + deep multi-element obsidian camera barrels (outer titanium ring → matte-black optical cavity → tiny glossy `Roughness = 0.015` inner glass dome — never flat bright-blue disks!) cleanly hovering in front of ultra-wide sculpted 3D chrome **`PRO`** letters rising dramatically above and below the chassis.
- **Always Run a 3-Frame `--preview` Check First**: Before launching a 150–200 frame `60fps` sequence, render 3 representative frames (e.g., frames `30, 95, 160` across finish swaps) and inspect them side-by-side (`~3s` total on RTX OptiX) to lock framing, camera distance, lens realism, and reflections before committing to the full render.

```bash
# Example: Render native 1080p60 RTX OptiX sequence and encode master clip
blender -b -P skills/apple-product-video/scripts/blender/legacy-hero-render.py -- \
  --model titanium-card --out ./frames --frames 192 --fps 60 --width 1920 --height 1080 --samples 40
ffmpeg -y -framerate 60 -i ./frames/frame_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 14 ./public/hero-3d.mp4
```
