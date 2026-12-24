# Reference Archetype Catalog — every shot of every video in the @leomeethewoo posts

Source posts: the X article "Make your product videos look expensive (Apple Framework)"
(`x.com/leomeethewoo/status/2103529310208606701`) and its prequel article "How Apple makes their
product videos look expensive (Steal it)" (`x.com/leomeethewoo/status/2098032450731720823`).

Forensics facts (do not repeat the old mistakes):
- The posts contain **15 media items, 11 unique videos + 4 images**. The previous audit called them "13 videos"
  but `prequel_00` is the same file as `main_00` and `prequel_05` is the same as `main_07` (PSNR > 55 dB).
  `prequel_04` is the long cut of the `main_00` top-left quadrant.
- X serves several variants. The 2x2 reels exist as **3840x2160** masters (so each quadrant is a native
  1920x1080@60 film), Watch / Paid by Cero / Creator Studio / DAW / SPCX exist at **1920x1080**, V3 at
  **1920x1920**. The old analysis used 1920x1080 grids (= 960x540 per film) and 1280x720 variants:
  kerning, hairlines, grain and refraction were literally invisible. Always run
  `scripts/forensics/fetch-x-media.py` first and split grids with `scripts/forensics/split-grid.sh`.
- Measured with `ffmpeg scdet` (threshold 12): the fintech films (`main_01` x4, Creator Studio, SPCX) show
  **zero hard cuts** in 9–10 s to scdet — but scdet misses cuts between two white or two black plates: B3 has two per loop, Creator Studio three (see there). Check by eye. The Apple films cut roughly every 2–3 s and only
  between "chapters" (`main_00_q3`: cuts at 3.10, 5.10, 5.93, 7.97 s; `main_07`: 5.23, 7.23, 8.27, 9.17,
  12.10, 14.53 s).
- Measured headline scale (text block ascender→descender as % of frame height, 1080p): Apple dark-plate lines
  6.6–7.8 % ("Your AI assistant.", "work of heart."), Apple statement words 10–13.5 % ("Make a beat.",
  "Move it."), fintech hero words up to 16 % ("Meme trading"). Headlines sit at 49–51 % vertical centre;
  width 34–65 % of frame. Ink is never pure white on dark: #EDEDED–#FBFBFB; "grey" words ≈ #5A5A5E.
- The four AE speed graphs in `main_05` were tracked dot-by-dot and fitted (RMSE < 0.001): see
  [motion-measured.md](./motion-measured.md). They are the only easing curves in this skill.

Legend: **Build with** names the technique. Only these exist as code in `starter/launch/`: `Odometer`,
`GradientOrbField`, `Gauge`, `GlassCard`, `Rays`, `PlaneCamera`, `LiquidSurface` (for `LiquidGlass`), `worldCamera`. Every other name has to be built for the film.

---

## A. `main_00` — Apple 2x2 reel (3840x2160@60, 9.43 s)

### A0 top-left — "Make a beat. / Edit a video. / Take your design anywhere." (long cut = `prequel_04`)
| t (s) | Shot | Technique | Build with |
|---|---|---|---|
| 0.0–1.3 | Dock of 4 app icons expands to 10 icons; centre icon pops larger (macOS magnification) | horizontal list reflow, icons scale with cos falloff around a focus index, glassy dock plate | `NameDrum` (horizontal mode) + SVG squircle icons |
| 1.4–2.0 | "Make a beat." — letters drop out downward, leaving beat ticks | per-glyph exit with stagger, glyphs become tick marks | per-glyph split (`layoutLine` + `Glyph`, as `SnapLine` does, played in reverse) |
| 2.0–3.9 | MIDI clip → green drum track → purple MIDI → waveform tracks stack | DAW tracks build as stacked rounded bars, notes as ticks, glow on active track | SVG tracks, `settle` curve, 6-frame stagger |
| 4.2–4.9 | "Edit a" (purple) over grey "video." with caret | colour = active word; caret blink 2 Hz | `WordLuminanceReveal` |
| 5.25–5.6 | "Edit a [filmstrip] video." | an inline video filmstrip opens between words, words push apart | inline media slot |
| 5.9–6.3 | filmstrip expands into a MacBook screen playing the clip | shared-element morph: inline thumbnail → device screen | 3D laptop render + screen texture |
| 6.3–8.0 | "Take" huge → Figma selection boxes around each word, words rearrange | Figma selection-box typography (1 px blue box + 4 square handles), words reflow inside laptop | `SelectionBoxType` |
| 8.0–10.5 | laptop morphs into iPad; plate gradient magenta→purple→lime; Apple Pencil + hand enter | device morph + gradient blob background inside the screen | Blender iPad + gradient plate |

**Directing sheet of A0** (rebuilt as a private study: 225 drawings compared one by one, mean SSIM 0.96 on a mostly black frame, which flatters the score):
- **The cause of the music is on screen.** The word "beat" loses its letters; four leftover strokes wait above the grid and drop into its empty cells, one every 20 to 27 frames. Each new clip slides out from
  under the one above and is a new instrument. Nothing in the sound arrives without something arriving in the picture.
- **Every new clip is bright, then calms down** as the next one comes: glow 0.8 → 0.1 in about 30 frames. Two of the four tracks have a nearly black body with notes in their own colour: loud and quiet alternate. The whole stack shrinks a step each time (100 % → 88 % → 74 % → 61 %), so the frame is always full.
- **A hard cut is a breath.** The full arrangement (frame 240) is replaced by one line of type on black and half a second later the groove stops: level −8 dB, bass −27 dB against the average, back after about 1.7 s. It returns with the next idea, "Take".
- **The line opens and shows the product.** "Edit a [filmstrip] video.": the slot opens in about 10 frames, stays 0.4 s, the words leave (letters next to the slot go dark first) and the same strip becomes the laptop screen.
- **The typing is the edit.** "Take" changes weight and width four times, 5 to 8 frames each, then gets a selection box: the tool is demonstrated on the headline itself.
- **Held at 24 drawings per second** inside a 60 fps file (see [motion-measured.md](./motion-measured.md) §8).
- Black plate all the way; colour belongs to the clips and screens only. Structure of the sound: 120 bpm, full groove 0–4.6 s, breakdown, groove again from 6.3 s, a tonal tail.
Modules: `StemDrop`, `ScoreStack`, `InlineSlot`, `SelectBox`, `held()`; worked example with another story and data: `KairoRhythm`. The study itself stays private.

### A1 top-right — Apple Watch hook (complements `main_07`)
| 0.0–1.0 | Siri glass sphere orb (refractive ball with a spectral smile inside) sweeps over a giant red "09" watch face | refractive sphere (IOR 1.45) magnifying the face behind, inner spectral arc | WebGL refraction sphere / Blender glass |
| 1.0–2.9 | "with Siri AI" → "and Audio Intelligence" over a curved planet-horizon glow (blue → amber) with fine legal text | `PrismHorizon` with blue/amber palette, low arc |
| 3.0–8.1 | Watch Siri Rewind UI, "Stay connected and safe on the go", 3 watches (call / message / fall detection) | see `main_07` |
| 8.2–9.4 | "UP TO 24-hour BATTERY LIFE" neon green | see `main_07` |

### A2 bottom-left — iPhone 18 + Siri
| 0.0–0.9 | iPhone (copper/orange) Home Screen, full device centred, then push-in | Blender phone + live UI texture |
| 1.0–1.9 | camera pushes to the Dynamic Island; a liquid-glass lens bubble grows out of it over widgets | `LiquidGlass` (circular) with real refraction of the widgets |
| 2.0–4.4 | glass orb becomes the Siri wave: three additive ribbons (blue #0027C1, red #FF0000, yellow #FFFA00 — Leo's own palette callout) twisting, white-hot overlaps | `SiriWave` (WebGL additive ribbons) |
| 4.5–7.4 | Lock Screen "Wed Apr 1 / 9:41" with giant glass numerals; Siri answer card ("Here, I found the door code…") rises in Liquid Glass over the numerals | big refractive numerals + glass card |
| 7.5–9.4 | weather card "San Francisco 63° Sunny" (blue gradient) slides in | iOS widget tokens |

### A3 bottom-right — iPhone 18 Pro (benchmark `AppleProV2`)
| 0.0–1.0 | "Siri AI" on anamorphic prismatic horizon (white-hot core, spectral fringe) | `PrismHorizon` (WebGL) |
| 1.0–3.1 | "Your AI assistant." → "More personal." → "More personal. More powerful." | `WordLuminanceReveal`, disclaimer 13 px #6E6E73 at y≈92 % |
| 3.1–5.1 | plum iPhone top-half close-up, Notes answer + "Action Items from Email" card | Blender `iphone_pro.py` + UI texture |
| 5.1–5.9 | "PRO FURTHER." extended black type inside dark volumetric clouds | Blender volume clouds, Anybody wdth150 |
| 5.9–9.0 | 3D "PRO" smoked-chrome letters with the phone lying through them; black → blue (with smoke) → plum (prismatic chrome) | Blender `chrome_type.py` |
| 9.0–9.4 | Apple logo | glyph + soft glow |

## B. `main_01` — fintech 2x2 on white (3840x2160@60, 10.45 s, 0 hard cuts each, ~5 s loops)

### B0 top-left — Megapot "$1,100,000" (Cero)
| 0.0–1.0 | iPhone rises from bottom (status 23:59, "1 pack left"); a lime foil pack (3D, embossed "cero") lifts out of the screen | screen-to-world pop (object breaks the device frame) | Blender pack + phone |
| 1.0–2.0 | pack rotates in 3D, tears open | Blender |
| 2.0–3.4 | explosion of 3D prizes (lime supercar, basketball, watch, banknotes, ticket) with lime ray burst background; ticket "$1,100,000 MEGAPOT" flies to camera | motion-blurred 3D props, radial lime rays (conic gradient, 14–18 rays) | Blender props + `RayBurst` |
| 3.4–4.4 | "MEGAPOT $1,100,000" chunky 3D lime extruded numerals, odometer-roll | 3D extruded type with bevel | `chrome_type.py` (lime plastic preset) |

### B1 top-right — "Meme trading is now instant"
| 0.5–1.9 | "Meme trading" → "is" → "is now" — a **type camera**: each new word re-frames the camera (text height 16 % → 11.5 % → 8.5 % of frame) | camera zoom on a text plane, not font-size tweens |
| 2.0–2.6 | "instant" in electric blue (#1F2BFF-ish) with 3D tokens (lime coin, chrome coin, dark logo coin) flying around in depth | Blender tokens with DoF |
| 2.6–5.0 | phone with token search (Recents, Trending Tokens list), keyboard slides up, typing | iOS list/keyboard tokens |

### B2 bottom-left — "Spend crypto as you go" (peach/orange plate)
| 0.0 | "Track" orange pill button |
| 0.5–1.0 | words arrive with a wave: baseline offsets per word (`you` lower, `go` lower) settling flat | per-word y-offset with `settle` |
| 1.5–2.0 | portfolio phone "Net Worth $1,132" with orange flame glow behind | odometer |
| 2.5–3.5 | macro "Deposit" pill (blurred → sharp rack focus) | rack focus = animated blur radius on `settle` |
| 4.0–4.5 | orange 3D coins burst from the button over the phone | `CoinBurst` (stylised) or Blender coins (photoreal) |

### B3 bottom-right — "Score 1000" + Liquid Glass credit unlock (benchmark `ScoreUnlockV2`)
| 0.0–1.2 | radial tick dial + 6 data-source badges counting; centre odometer 7xx → 1000 with vertical motion blur | `Odometer`, `Gauge` |
| 1.3–2.0 | **hard cut** to the app, already close and pulling back | `FlatPhone`, `PlaneCamera` |
| 2.2–2.8 | Credit line card lifts in Z as Liquid Glass, padlock opens, lime spreads from it | `GlassCard` |
| 3.0–4.0 | lime ray burst, push-in on unlocked credit line $200→$322 / $500 | `Rays`, number |

**Directing sheet of B3** (measured on every frame; the loop is 234 frames, 3.9 s). This, more than any effect, is why it looks expensive:
- Three shots, 1.2 + 1.8 + 0.9 s. Two hard cuts, at frames 70 and 180. The same object is on both sides of each cut: the gauge with "1000", then the card.
- One idea per shot: sources add up to a score → the score lives in the app → it unlocks money.
- The camera never rests. Shot 1: zooms out 1.22 → 1.0 in 0.65 s, then faster at the end, *into* the cut. Shot 2: starts very close, ~80 % of the pull-back is done in 10 frames, short rest on the whole phone, then a slow push-in for 1.2 s. Shot 3: very close, drifts.
- The event starts while the camera is still moving in, never after it has stopped.
- Counters run through the shot and slow down (47 % done at the first frame): the viewer arrives while things are already happening.
- White or near-white plate, one accent. The whole phone is visible for less than 0.7 s; the rest is close-up.
- No camera motion blur. Only the number reels blur, vertically.

**Directing sheet of B2, "Spend crypto as you go"** (`main_01_q2`, 5.1 s, measured on every frame, rebuilt to mean SSIM 0.98 on a mostly white frame, which flatters the score):
- **Four shots, three hard cuts** (76, 66, 78, 84 frames): sentence → app → the button alone → coins into the app. Each shot starts already moving fast.
- **The button is the hinge.** Small in the app it lights up over 30 frames, then the cut makes it 4 times larger with the same colours: the eye does not search. Pressed 33 frames after the cut (scale 0.91, back in 8, tiny overshoot).
- **Sentence:** words enter every 5 to 8 frames from about 1.5 letter heights below, 60% of the way in 6 frames, the rest in 40. They look like a staircase that levels out. No fade.
- **Phone:** enters tilted back about 24°, flat in 15 frames while it rises. No body, only a white sheet with a hairline edge; colour licks out behind the lower edges (cycle 40 frames, going up).
- **Coins:** up from below with an exponential stop (90% in 20 frames), hang and tumble for about 20, then each needs 24 frames to be pulled in, 1 to 2 frames apart. They never pause and never go in together.
- **Counter:** stays still until the first coins go in, runs while they land, slows for 25 frames. Reels turn like a mechanical counter.
- **Light last:** a ring opens inside the screen as the last coin lands and the inner edge of the phone warms up for 20 frames.
Modules: `HopLine`, `EdgeFlame`, `GlowButton`/`BigButton`, `CoinBurst`, `ReelCounter`, `ArrivalGlow`, `SoftPlate`, `FlatPhone bare`; worked example `KairoDeposit`.

## C. `main_03` — Based V3 / Infinity AI (1920x1920@30, 25.05 s, Figma "Design Layout / Result" capture)
Rebuilt shot by shot as a private study (all 1503 frames compared). Three colours, one accent: orange, black, white. What makes it work, in order of weight:

### Directing sheet: the thread
**One coloured object is never faded out, it changes job.** Two orbs → they collide and become the plate → the plate splits and uncovers the version name →
(white product shots) → a round button in the feed → it swells until it is the plate → the plate shrinks to a ball behind a word → the ball stretches into a brush
stroke that goes round the words → the stroke ends as the feature's symbol → the send button → the dot on a wire → three sources. Ask of every shot: *what is the accent
object now, and what did it use to be?*

| Pattern | How it is built | Module |
|---|---|---|
| A word lands | Arrives 3–5× too big and blurred. Size halves in about 6 frames, then keeps creeping for 40. Focus runs from the first letter to the last in about 24 frames | `LandingWord` |
| Light reads a line | Each letter's grey depends on its own distance from a moving light (about 250 px each side). Nothing jumps from word to word | `SpotLine` |
| Flood and back | A real UI element (the button) grows 20× and goes soft. The next shot starts from the same colour shrinking, with the word already on it | `InkStroke` + `LandingWord` |
| Ball → stroke → line | Tail stays, head leaves; soft while big (40–50 px), sharp when thin (2 px); hot head, paler belly | `InkStroke` |
| Label lags its dot | The dot stops, the label is still 60–100 px away and closes the gap with exp(−t/9 frames). Neighbours start 5–7 frames apart | `LagNodes` |
| Orbs that touch | They flatten against each other before merging; the light is concentric, the rim is a different hue (magenta), never a darker orange | `GradientOrbField lightOffset={0}` |
| Press | Button 128 → 103 px radius in 14 frames, brighter at the bottom of the press, back out past rest. Text of the bar stays still | `GlowButton` |

**Rhythm:** 1–2 words per beat in the type shots, then 2–4 s on real product UI. White product shots sit between black type shots, so each change of plate is an event.
**UI shots:** macro first (3 rows fill the frame), then pull back to show the whole list. The data is specific and typed live; nothing else moves meanwhile.

### Sound (measured)
105.5 bpm, grid starts at frame 0, −14.3 LUFS. The music follows the story in three states: **nearly empty for 8 s** (about 15 dB under the groove), a one-second
breath in, **groove from 9.1 to 17.5 s** starting on a content event, then **empty again** with one deep note while the question is typed. A level bed from start to end is what
makes a soundtrack feel pasted on. In the kit: `bed_levels`, `pads`, `trails` in `event-sound.py`; compare structures with `scripts/forensics/compare-sound.py`.

Worked example with another story and layout: `KairoTrace`. The study itself (copy, data, brand names, measured tracks) stays private.

## D. `main_04` — Figma storyboard (2198x1080@30, 14.8 s)
Leo's team boards **every animation frame** as Figma frames in horizontal rows per scene ("Scene 1 – Hook",
"Scene 2 – Explore tab – Macro", "Scene 3 – AI Integration", "Scene 4", "Scene 5", "Scene 6 – Off-Ramp / Utility",
"Scene 7 – Outro"), each row 10–25 frames. Every frame is already a finished billboard. Rule for agents: produce
the storyboard as rendered stills (one row per scene, ≥1 still per 0.5 s) and get them right BEFORE animating
(`npx remotion still` grid → `contact-sheet.sh`).

## E. `main_05` — After Effects speed graphs (1300x500@30, 6.36 s)
Four dots, same distance, same ~1.8 s, different velocity shapes → see [motion-measured.md](./motion-measured.md).

## F. `main_06` — "Paid by Cero" (1920x1080@60, 2.18 s, benchmark `PaidByCeroV2`)
0.00–0.22 lime 3D coin flips across a sky between buildings (worm's-eye photo plate) and whips into camera →
hard cut at 0.22 → coin lands in the phone ("Flip the coin to reveal cashback"), flips flat into a "100%" disc →
"Your purchase is covered!" → a 3D lime ribbon orbits the phone with true Z-occlusion while the camera pushes in →
McDonald's row "-18.39" becomes "FREE" pill + "-$0.00" with iridescent shimmer, "paid by cero." (serif + wordmark),
lime speed streaks. Build with Blender `coin.py`, `orbit_ribbon.py` + `OrbitRibbon` sandwich compositor.

## G. `main_07` — Apple Watch Series 12 (1920x1080@60, 22.19 s, benchmark `WatchV2`)
Persistent footer: 3-line legal text (~9 px) + thin audio waveform bar. Siri Rewind UI on watch → "Stay connected
and safe on the go" (extended type) → 1 watch → 3 watches (Julia call with photo / Elena message / fall
detection) → neon green "UP TO 24-hour BATTERY LIFE" inside a glowing battery outline → "and" → "fast charging"
bolt → squircle bolt → bolt in circle → white cyc "Stunning finishes" macro Digital Crown across 4 finishes →
"Tougher than any smartwatch glass" → "It's a / work of heart." → heart-rate UI | " WATCH SERIES 12" | sensor back
with green LEDs → Apple logo + legal. Build with Blender `smartwatch.py`, `NeonGlyphGlow`, watch UI kit.

## H. `prequel_01` — AirPods 5 (1600x1080@60, 43.9 s)
Chapter footer: a thin progress rule with labels "Hook · Feature #1 … Feature #7 · Outro" (chaptered film).
Shots: "AirPods 5" inside concentric soft rings (purple/orange/red gradient, radial) → white dome → "Discover the
magic of Active Noise Cancellation." (purple→blue gradient text on white) → extreme macro of the stem mesh grille
and the speaker → bud pair on white → **blue horizon light band** "Noise Cancellation / Hearing" → dancer silhouette
against the light (silhouette + rim light) → orange plate with two dancers mirrored → "Transparency. Hear the world
around you." concentric amber rings → magenta/purple "Personalized Spatial Audio. Sound that surrounds you." with
3D tilted concentric discs → Siri orb + "Siri AI. More personal. More powerful." → macro bud + "Live Translation.
Communicate across languages." "你好" ↔ "Hello" swap (Hello in rainbow gradient) → case (grey) → green bolt "Up to
5 hours of listening time with ANC." → bud stems macro → buds → open case → Apple logo + legal (with a lilac apple
glow). Techniques: concentric-ring sound visualisation (`ConcentricRings`), silhouettes on saturated plates,
gradient text, macro product photography on #F2F2F2 cyc.

## I. `prequel_02` — Apple Creator Studio (1920x1080@30, 6.53 s, 196 frames, silent)
"Move it." scattered letters assemble → "Upscale it." pixel mosaic → sharp with a vertical scanline + lime fringe → "Share it." bloom + blue →
letters fly at the camera as extruded ribbons (blue, violet, cyan, magenta, green) → "Get it for $12.99/mo." with colour-cycling digits →
vertical drum of app names + icons → lockup whose letters pass through one drawing per app.

**Directing sheet of I** (measured on every frame, rebuilt to mean SSIM 0.975 on a mostly black frame, which flatters the score):
- **The verb is the animation.** Move = letters move, Upscale = pixels resolve, Share = letters leave towards you. No effect is there for style.
- **Three hard switches** (frames 28, 53, 75) on black, same type size and place on both sides: they read as one line changing its mind. `scdet` misses them.
- **Times (30 fps frames):** verb lines 28 / 25 / 22 frames, price 44 (the only long hold, 1 s: it must be read), drum 43 for ten names, logo 34.
- **Rhythm = slow then sudden.** Letters wait and snap one by one in 2–4 frames; the scan crawls over 4 letters in 12 frames, then crosses the rest in 5; the drum gives the first name 12 frames and the later ones 2 each.
- **Words are never placed, they lock:** the finished line steps to the centre while two hairline guides flash for 2 frames.
- **Held frames:** the source is 24 fps in a 30 fps file. Same in A0. It suits flat graphic films only: `held()`, see motion-measured §8.
- Colour only while something happens; every line ends plain white (or one blue).
Modules: `SnapLine`, `PixelScan`, `SwellLine`/`LetterFly`, `GrowLine`, `NameDrum`, `DressedLogo`; worked example `KairoWords`.

## J. `prequel_06` — SPCX dark trading 2x2 (1920x1080@30, 9.38 s, 0 cuts)
Dark navy/black UI with **Figma-like layout guides** (thin grid lines, selection boxes, crosshair `+` marks).
Quadrants: (1) "SPCX SpaceX" macro ticker + chart → "$47,383.31 +$31,552.64" position card with blue gradient;
(2) "( Don't guess )" → "( Verify )" in mono brackets with a 3D perspective matrix of `+` marks flying in depth;
(3) "GOOD TRADE +21 bps better effective output than Binance" — **pixel-block transitions** (square cells flip
in/out), "You received 0.42 more SOL"; (4) iPhone bottom crop with giant red "Sell" / green "Buy" buttons
(macro). Techniques: `PlusFieldMatrix` (3D point field), pixel-block dissolve, mono bracket type, blue gradient cards.

## K. Images
- `main_img_branding.jpg` — moodboard collage (Dior, Mercedes, Chanel, Ralph Lauren, Nike, Gucci, Prada, Ferrari):
  premium = identity and consistency, not effects.
- prequel article image (Colour Palette section) — Siri wave with Apple's palette callouts **#0027C1, #FF0000, #FFFA00**: the colour
  lives in one hero element on black.
- covers — (1) plum iPhone camera-plateau macro on black + "Make your product videos look expensive." in SF-like
  light/regular with a **luminance split** (some words #FFFFFF, some #A1A1A6); (2) hand holding a foldable on #ECECEE with
  "How Apple makes their product videos look expensive" — black/grey word split again. The two-tone headline is a
  house style: emphasis by luminance, never by bold or colour.
