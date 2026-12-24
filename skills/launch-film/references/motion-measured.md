# Measured Motion — curves, rhythm and blur taken from the references (not invented)

Everything here was measured from the native-resolution references with the scripts in `scripts/forensics/`.
If you need a value that is not here, measure it the same way; never write "exact" next to a guess.

## 1. The four speed-graph curves (`main_05`, tracked with `track-easing.py`)

`main_05` shows four AE value graphs, each driving a white dot over the same distance in 1.73–1.93 s.
Fitted cubic-béziers (RMSE of position vs time < 0.001):

| Token | Bezier | Velocity shape | Use for |
|---|---|---|---|
| `soft` | `0.34, 0, 0.66, 1` | symmetric bell (≈33 % influence both sides) | slow camera drifts, plate colour changes, holds that still breathe |
| `whip` | `1, 0, 0, 1` | needle spike in the middle (100 % influence both sides) | element-to-element travel, small re-frames. Spends ~45 % of the time nearly still at each end |
| `accelerate` | `0.99, 0, 0.67, 1` | late peak | exits: things leaving the frame, layers being pushed away |
| `settle` | `0.04, 0, 0, 1` | early peak, long tail | arrivals: words, cards, numbers landing. The default for anything entering |

Remotion: `starter/launch/motion.ts` → `prog(frame, a, b, "settle")`, `tween(...)`, `tweenVelocity(...)`.
CSS: `cubic-bezier(1,0,0,1)` etc. AE: whip = 100 % in/100 % out influence; settle = 0 % out / 100 % in on the
arrival key with high incoming speed.

The old skill's `whipCenter (0.85,0,0.15,1)` and `snapCoast (0.05,0.9,0.1,1)` were guesses; `snapCoast`
in particular overshoots the visible velocity of every reference arrival. Do not use them.

### Duration rule (measured)
Same distance, same duration (≈1.8 s at 30 fps for a 1000 px move): the expensive feel comes from the
velocity shape, not from speed. Typical measured move durations at 1080p:
- word / card arrival: 0.35–0.6 s (`settle`)
- camera re-frame between UI regions: 0.5–0.8 s (`whip`)
- full-screen plate transition: 0.4–0.5 s (`whip`, with directional blur)
- holds: 0.8–1.6 s on statements; never < 0.5 s on anything that must be read.

### Exception: `travel` (chosen by eye, not measured)
`whip` puts most of a move into one or two frames at 60 fps. On a small element that is a snap; on a camera re-frame or a
plate it becomes a cut, and in the blurred master a stack of ghost copies. For anything crossing more than about a third of the
frame use `travel [0.76, 0, 0.24, 1]`.

## 2. Rhythm (measured with `ffmpeg scdet`)
| Film | Duration | Hard cuts | Notes |
|---|---|---|---|
| `main_01` Megapot / Meme / Spend | 10.4 s each | **0** | ~5 s loops, all continuous transitions |
| `main_01` Score | 3.9 s loop | **2** (1.17, 3.00) | white to white, so `scdet` reports 0; the hero object is on both sides of each cut |
| `prequel_02` Creator Studio | 6.5 s | **3** (0.93, 1.77, 2.50) | black to black, so `scdet` reports 0; 7 beats, type stays the same size and place across the cuts |
| `prequel_06` SPCX | 9.4 s | **0** | pixel-block and layout-guide transitions |
| `main_00_q3` iPhone 18 Pro | 9.4 s | 4 (3.10, 5.10, 5.93, 7.97) | cuts only between chapters |
| `main_07` Watch | 22.2 s | 6 | cuts between features, every 1–3 s |
| `prequel_01` AirPods | 43.9 s | 15 | ~1 cut / 2.9 s, chaptered with a progress rule |

Rules derived:
- Fintech / UI films: mostly **no hard cuts**, and only where the same object is on both sides (Score). Otherwise every change is a transition (type camera, shared-element morph,
  plate flip, Z-pop, pixel blocks, scanline).
- Product films: cut only on chapter changes and on the beat; inside a chapter, move the camera.
- Adaptive rhythm = vary hold lengths (0.5 s → 1.6 s) and transition durations, not speed of easing.

## 3. Motion blur
- Blur is **directional and proportional to velocity** (px/frame from `tweenVelocity`), zero when still.
  In the references it is clearly visible on: odometer reels (vertical), whip pans (horizontal), coins/tokens
  (along the trajectory), shard wipes.
- Implementation: (a) SVG `feGaussianBlur stdDeviation="0 N"` for vertical / "N 0" for horizontal,
  N ≈ 0.35 × |velocity px/frame|, capped ~24; (b) for the final, `scripts/render-master.sh` renders 8 sub-frames per frame and averages them,
  so everything blurs correctly; do not add (a) on top of it. Blender: enable motion blur (shutter 0.5) on every moving prop.

## 4. Type camera (`main_01_q1`)
"Meme trading" → "is" → "is now" → "instant": measured text block height 16.1 % → 11.5 % → 8.5 % of frame.
The camera scales the text plane to frame each new phrase; the font-size never changes. Implement as one
text layout in a container whose `scale` is driven by `whip` between phrase frames.

## 5. Odometer (`main_01_q3`)
Every digit column is a reel. Columns start together but run different distances (units spin most),
neighbouring digits are visible above/below with vertical blur, a soft vertical fade mask (≈20 % of the
digit height top and bottom) and they land with `settle` — no overshoot past the target digit.

**Mechanical variant** (`main_01_q2`): one value drives all the reels. Reel position = value / 10^k, a digit is centred half way through its value, pitch about 1.3 digit heights, comma and first digit still.
Bring the turning to zero at the end or the money cannot be read. Module: `ReelCounter`; use `Odometer` when separate events each add an amount.

## 6. Word luminance hand-off (`main_00_q3`, measured per word, 99th-percentile luma 0–255)
"More personal." → "More personal. More powerful." (t = 2.03–3.10 s):
- New words fade in **from black** (not from grey) with no position motion: 2nd "More" 58 → 136 → 197 → 241
  in 0.27 s; "powerful." slower, 36 → 125 → 209 → 223 in 0.7 s (the last word lands last).
- At the same time the first "More" dims 254 → 109 (≈ #6D6D6D) over 0.75 s: emphasis is *handed over* by
  luminance, the line ends as a two-tone statement (grey / white), exactly like the article covers.
- Before the cut the whole line dims ~25 % in 0.13 s (2.90 → 3.03 s), then hard cut at 3.10 s.

## 7. Landing word and catching-up label (`main_03`, every 2 frames at 60 fps)
- **Size** of a landing word relative to where it is after 48 frames: 0 → 5.6 (off frame), 4 → 2.35, 6 → 1.95, 10 → 1.62, 16 → 1.38, 24 → 1.23, 36 → 1.09, 48 → 1. It never stops, so the cut
  can come at any time. Not a bezier: play it back with `keys()`. **Blur** of the last letter 34 px → 0 in 24 frames; the first letter is sharp from the start.
- **Label behind its dot:** distance = 60–100 px × exp(−t / 9), opacity 0 → 1 in 6 frames, neighbours 5–7 frames apart.
- **Ball to stroke:** radius 170 → 66 px while the first quarter of the path is covered, edge blur 26 → 4 px in the same time. Modules: `LandingWord`, `LagNodes`, `InkStroke`.

## 8. Held drawings and assembled layers (`main_00_q0`, every drawing)
- **Cadence:** 24 pictures per second inside 60 fps: each picture stays 2 or 3 frames. It gives blocks and type a dry, stop-motion snap. Use `held(f)` from `clock.ts`, once, for a film made of type, blocks and cuts.
  Not for camera moves over UI, 3D or footage, and not together with `render-master.sh` (a held picture has no motion to blur). The sound stays on the real clock. Check it with `motion-check.py --drawings 24`.
- **A layer slides out from under the previous one:** overlap 51 → 33 → 23 → 15 → 9 → 5 → 2 → 0 px, one value per drawing: 0.3 s, no overshoot, no fade.
- **Leftover strokes:** they jump up in about 6 drawings, hang while the grid opens below, and drop into their cell in 1 or 2 drawings. The wait makes the landing an event.
- **When comparing with a held source,** find which frame starts each drawing before measuring anything: a phase error of one drawing looks like bad animation everywhere.
