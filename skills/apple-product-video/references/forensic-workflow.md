# Reference-Locked Production Loop (ingest → measure → board → build → compare → iterate)

Why the previous outputs looked cheap: they were built from memory of a 540p reference, with invented values,
and "verified" by looking at a tiny collage. Real motion studios work against the reference frame-by-frame.
This loop is mandatory for any recreation, and strongly recommended for original films (use 1–3 reference films
from `reference-archetypes.md` as the "look target").

## 1. Ingest at native resolution
```bash
python3 -I scripts/forensics/fetch-x-media.py https://x.com/<user>/status/<id> --out ref/   # best variant of every media
bash scripts/forensics/split-grid.sh ref/00_<id>.mp4 ref/quads/main_00 2 2                  # 2x2 reels -> 4 native films
bash scripts/forensics/contact-sheet.sh ref/quads/main_00_q3.mp4 sheets/q3.jpg 0.25 6 320   # overview
```
Check duplicates (`ffmpeg ... -lavfi psnr` > 45 dB = same film) and resolution of every file before analysing.
For anything fast (type, transitions) make a second sheet at 0.05–0.1 s around the event.

## 2. Measure — never guess
| What | How |
|---|---|
| cut points / rhythm | `ffmpeg -i f.mp4 -vf "scdet=threshold=12,metadata=print:file=-" -f null -` |
| easing of a move | `track-easing.py` (dot/blob tracking + bezier fit) or track the element's bbox per frame and fit the same way |
| colours | sample 5×5 medians on still frames (numpy/opencv venv) — record hex, never eyeball |
| type size & position | threshold + bbox on a clean frame: text height % of frame, centre %, width % (see `motion-measured.md`) |
| per-word luminance timing | 99th-percentile luma per word column over time (example in `motion-measured.md` §6) |
| object paths | per-frame centroid of a thresholded/colour-keyed mask |
| 3D proportions | measure aspect ratio, corner radius / width, feature positions on the cleanest orthographic-ish frame |
Write every measured value into the shot table of the storyboard; code consumes the table.

## 3. Board in stills before motion
Render one still per 0.5 s (and every key pose) with `npx remotion still --frame=N`, put them next to the reference
with `sbs-compare.py`. Fix layout, type and colour on stills first — it's 50× cheaper than iterating on renders.

## 4. Build with real tools
- Hardware, photoreal coins (stylised ones: `CoinBurst`), chrome type, ribbons, clouds, smoke, glass objects → Blender (`scripts/blender/*.py`), RGBA
  sequences or separate front/back passes composited in Remotion. Never a CSS rectangle "phone".
- Optics (prism light, refraction, liquid glass, bloom, pixel/scanline, dispersion) → WebGL2 shaders or SVG filters
  (`starter/launch/GLQuad.tsx`), deterministic per frame. Render with `--gl=angle-egl`.
- Type → the real family class (see `typography-ui-system.md`), measured size/tracking, loaded fonts (no system fallback).
- UI → measured iOS/macOS tokens (radius, paddings, weights), real data density, no lorem.

## 5. Compare — honestly
```bash
python3 -I scripts/forensics/sbs-compare.py --ref ref/quads/main_01_q3.mp4 --ours out/ScoreUnlock.mp4 \
  --times 0.2,0.5,0.8,1.2,1.6,2.0,2.4,2.8,3.2,3.6 --out sbs/pass3.png --tile 640
```
Output rows = REF | OURS | DIFF (red = mismatch) + SSIM. Read the sheet at full size. After each pass write the
5 biggest visible differences, fix them, re-render. SSIM is a guard rail (layout/scale/timing errors show up as big
drops), not the judge: a frame can score 0.9 and still look cheap. The judge is: "at a glance, which one is the
original?" — if you can tell, it's not done.

### When the target is "as close as possible"
Sampled stills are not enough. This loop took one 3.9 s film from SSIM 0.77–0.88 (first shot only) to 0.945 over all its frames:
1. Find the cuts by eye (white-to-white cuts escape `scdet`) and check whether the film is a loop.
2. Recover the camera of every flat object: `track-plane.py track`, one run per shot → `<PlaneCamera m={…}>`. Lay the UI out flat, in points.
   Rectify a clean frame with the same matrix and read positions, sizes and colours from that, not from a tilted frame.
3. Measure counters and object scales every 3 frames and play them back with `keys()`. Do not fit an easing to them.
4. Render, run `match-check.py` (every frame). Fix the **offset** first with `track-plane.py refine`, then sizes, then colour, then effects.
5. Check the corrected camera did not gain jitter: compare its second differences with the raw track.
Matrices, timings and layout from such a study are a **private exercise**: never ship them, or the other brand's name and screens, in the
user's film. What carries over is the directing sheet and the modules.

```bash
python3 -I scripts/forensics/track-plane.py track --ref ref.mp4 --frames 70-179 --key 104 --size 393x852 --quad X,Y,X,Y,X,Y,X,Y --out track.json
python3 -I scripts/forensics/match-check.py --ref ref.mp4 --ours out/film.mp4 --shots 70,180
```

## 6. Known traps (each one happened)
- Stills perfect, video with black frames: too many SVG texts for a parallel render. Compare the **rendered video** with `match-check.py`; draw such frames on a canvas.
- Fitted shapes a few pixels too fat: the threshold had swallowed the glow. Threshold above the halo, or shrink by its width.
- Text blurry in a push-in: Chrome rasterised it small and scaled the bitmap. `PlaneCamera sharp` (layout zoom) fixes it.
- Fat gauge lines, icons too small, digits out of phase: all came from judging by eye instead of measuring.
- Tracking pulled off by a card that moves on its own: pass `--mask`.
- Studying a quadrant of a downscaled collage → wrong kerning, hairlines, glass.
- Scaling the whole UI ~20 % too small "for breathing room" → the reference is bolder; measure the frame coverage.
- Odometer digits as one translated strip with a hard mask → collisions/cut digits. Use per-column reels + vertical
  velocity blur + soft fade mask.
- SSIM falling on nearly black frames that look identical: it over-reacts to faint edges on black. Look at the pair before "fixing" anything; in the V3 study a drop from 0.95 to 0.80 was not a defect.
- A path meant to draw itself appearing complete at once: `strokeDasharray` with `vectorEffect="non-scaling-stroke"`. Build the path up to the current point instead.
- A hand-off that doubles the object for a few frames (old one still there, new one started): give the old one an end frame equal to the new one's first.
- Seam or outline placed by eye → off by 50–100 px. Take it from the pixels of that frame.
- Glass as `backdrop-filter: blur()` only → frosted plastic. Real liquid glass refracts (displacement), has a rim
  highlight and dispersion.
- Clouds from 2D noise → blotches. Use volumes (Blender) or raymarched density with lighting.
- Extruded system font for 3D type → stubby. Use the right wide display family + big rounded bevels + studio
  reflections.
- Placeholder avatars ("J" circle) where the reference has a photo → instantly fake. Use a real (CC0) photo.
- Every fast moment looks one step late although the values are right: the source holds its pictures (24 in 60 fps) and the frame→picture rounding is off by one, or the phase slips half-way. Fix the mapping, not the values.
- Whole-video SSIM much lower than SSIM on extracted stills: full-range against limited-range colour. Convert to the same range first, then test offsets −1, 0, +1 to prove the alignment.
- Checking effects: compare each effect with the music under it, per band, at its own frame (+3 dB in at least one band). An overall level does not tell you that one click is buried.
