# Launch kit — parametric Remotion modules

From an empty folder:

```bash
bash scripts/new-project.sh my-film && cd my-film && npm install
npx remotion still src/index.ts KairoPilot out/test.png --frame=290
```

Start from `KairoPilot.tsx`: 10 s, one world, one camera, no cuts. Payments become rows, the balance becomes the app header,
the card becomes the plate and then the logo.

Everything is driven by a `Brand` object and by the product's own screens. Nothing is traced from another film.

| File | What it is | Adapt for a new product |
|---|---|---|
| `brand.ts` | `Brand` type (name, accent ×3, plate, ink, dim, tagline) + the `KAIRO` example | Write a new `Brand` from the brief |
| `fonts.tsx` | `<Fonts faces>` loader, `displayStyle(size, weight)` with optical size + tightening tracking | Pass the brand font file, `setDisplayFamily()` |
| `motion.ts` | Easing curves `settle` (arrivals), `accelerate` (exits), `whip` (travel), `soft` (drift), `ui`; `prog`, `tween`, `tweenVelocity` | — |
| `Stage.tsx` | Quiet plate: near-black, optional soft accent glow, vignette, film grain | `plate`, `glow`, `glowAt` |
| `Phone.tsx` | Generic modern phone in real CSS 3D (layered thickness, titanium rail, island, glare, contact shadow). Screen content is laid out in iOS points 393×852 | Children = your screen: a live React UI **or** `<Img src={staticFile("screens/home.png")} style={{width:393,height:852}}/>` |
| `Logo.tsx` | `AppIcon` + `Lockup` (placeholder "K" mark) | Replace the SVG mark with the user's logo |
| `screens/KairoScreens.tsx` | Example fintech UI (home, send, insights, Face ID) with animatable props (`balance`, `chart`, `draw`, `press`, `scan`) | Rebuild the user's real screens the same way, or use screenshots |
| `PhoneReveal.tsx` | Animated hero entrance: phone rises from the dark while untilting (`settle`), speed-coupled vertical motion blur, plate glow up, glare sweep, screen wakes, then a slow `soft` drift + dolly so the shot never freezes. `screen(f)` gets the local frame for UI animation | `screen`, `glow`, `rest` angles, `rise`, `wake` |
| `camera.ts` | Keyframed pose (`x y w rx ry rz`) for one object across scenes; each key has its own curve. Keeps the phone continuous so the middle of a film needs no cuts | Write keys per storyboard beat |
| `MotionBlur.tsx` | Directional blur proportional to px/frame velocity, off when still | `vx`, `vy` from `poseVelocity` |
| `KineticLines.tsx` | Display lines rising out of a mask with stagger (`settle`), leaving upward (`accelerate`) | `lines`, `at`, `out` |
| `Flood.tsx` | Accent colour growing out of / collapsing into a point (brand moment, logo hand-off) | `cx cy r` |
| `KairoPilot.tsx` | **The example to follow.** Timeline `T` on beats, camera keys `CAM`, shared objects | Choose your surviving objects first, then replace timeline, camera and screens |
| `worldCamera.ts` | One camera over the phone screen in iOS points; `toFrame` glues any object to the UI | Camera keys |
| `clock.ts` | `useFilmFrame()`: time in 60ths at any render fps. `held(f)`: 24 drawings a second, for flat graphic films | Always use it in new films |
| `Odometer.tsx` | A balance that rolls on events, digit by digit | `start`, `steps`, `prefix` |
| `LiquidSurface.tsx`, `GLQuad.tsx` | Hero card skin (WebGL): frosted glass flooding with the accent | `flood`, `light`, `colors` |
| `screens/KairoLight.tsx` | Light app home; `SLOTS` says where the shared objects sit | Rebuild with the user's UI |
| `KairoUnlock.tsx` + `kairo-unlock.cues.json` | **Second example**: 4.8 s, light plate, three shots, two hard cuts on the beat, with its sound sheet. Gauge → same gauge in the app → card unlocks → payoff | Structure, not shots |
| `planeCamera.tsx` | `keys` (smooth curve through measured or chosen values), `poseKeys`, `poseMat`, `<PlaneCamera>`: a flat UI seen by a real perspective camera, sharp in close-up. Also takes a camera measured on a reference | Camera keys, or a `track-plane.py` file |
| `FlatPhone.tsx` | Vector phone seen from the front, sharp at any size. `rim` = light on the body's edge, needed on a black plate. `bare` = only a white sheet with a hairline edge. `over` = things that leave the screen | `screen`, `ink`, children |
| `Gauge.tsx` | Half-circle meter with thin lines; `gaugeTicks` gives the frames for its ratchet sound; `arc` for progress rings | `fill`, colours |
| `GlassCard.tsx` | Locked card → frosted glass → unlock → colour spreads (58 frames, WebGL). `UNLOCK_CUES` = when it makes a sound | Colours, `title`, `icon`, `bezel` |
| `Rays.tsx` | Slow sunburst behind a hero | Colours, `r` |
| `KairoWords.tsx` + `kairo-words.cues.json` | **Third example**: 6.8 s, type only, black plate. Three verbs, the offer, everything included, the name. Each line does what it says | Verbs first, then the move that acts each one out |
| `SnapLine.tsx` | Scattered letters snap into a line, guides flash, line locks to centre. `snapCues` | `text`, `every`, `spread`, `seed` |
| `PixelScan.tsx` | Coarse pixels resolved by a scan line, hot in the accent then white | `text`, `accent`, `glow`, `dur`, `block` |
| `LetterFly.tsx` | `SwellLine`: word lands oversized with a wave of sizes. `LetterFly`: letters leave as extruded ribbons, one hits the lens. A way out of a word | `colors`, `hero` (index of the letter that hits the lens), `dur` |
| `GrowLine.tsx` | A short opening grows into the whole sentence; one word burns through the brand colours. `growCues` | `first`, `hot`, `colors`, `note` (legal line) |
| `NameDrum.tsx` | Names and icons on a rolling cylinder. `drumCues` = when each crosses the centre | `items` (5–10 real features), `dur` |
| `DressedLogo.tsx` | End lockup whose letters wear costumes, then turn plain one by one | `dress`: `cut`, `grid`, `burst`, `hue`, `neon`, `wheel` or your own drawing per letter |
| `KairoDeposit.tsx` + `kairo-deposit.cues.json` | **Fourth example**: 5.7 s, light plate. Promise → app → its button, pressed → money falls in. Takes `brand` and `line` | One action of the product: what is pressed, what it causes, what is left on screen |
| `KairoTrace.tsx` + `kairo-trace.cues.json` | **Fifth example**: 6.4 s, white → black. One piece of colour is a button, a flood, a ball, a brush stroke, then the spending line. Takes `brand` | The chain (what the accent object is in each shot), then words, `PATH`, `nodes` |
| `InkStroke.tsx` | Ball → brush stroke → even line along any path. `strokeAt` = where the head is (for sound and for gluing things), `strokeStop` = position of a control point | `PATH`, `head`, `tail`, `r`, `taper`, `soft` over time |
| `LandingWord.tsx` | A word lands too big and blurred; focus runs through its letters. Always creeping, cut anywhere | `text` (1–3 short words), `size` |
| `SpotLine.tsx` | A light reads a line of labels, letter by letter. `spotStops`, `spotEnd` | `light` from `keys()`, `reach`, `bar` |
| `LagNodes.tsx` | Details branch off a line, labels catch up late. `lagCues` | `nodes`, `every`, `lag` |
| `KairoRhythm.tsx` + `kairo-rhythm.cues.json` | **Sixth example**: 10.1 s, black. Subscriptions are money on a loop: letters → payments → four clips that play → "The one [Gym] you forgot." → the app, Cancel: its notes fall out and its sound stops → the saving → the icon. Takes `brand`, `drawings` (0 smooth, 24 held) | The `score` block (your real data, simplified), then two lines of copy |
| `Vano.tsx` + `vano.cues.json` | **Seventh example**: 9.5 s, light plate, blue and yellow, no cuts. Four calendars overlap, the one free hour lights up: it is the button, the booking and the slot in the logo. Plain SVG and one camera, own soundtrack in `scripts/audio/example-vano-sound.py` | `people` and `gap` in the cue sheet (real data with exactly one hole) |
| `ScoreStack.tsx` | Data drawn as clips with notes, played by `event-sound.py` from the same `score` block; notes light up as they sound. `solid` = loud or quiet clip: the stack keeps only the newest one loud. `viewed(score, 2)` draws two bars for a finer pattern. `clipRect`, `noteRect` to land things on them, `trim` | `rows`, `notes`, `voice` (each voice is drawn differently), `in`, `icons`; one bar, up to 4 rows a clip |
| `StemDrop.tsx` | A line keeps only its upright strokes, which fly off and land somewhere. Strokes are found in the real glyphs | `to` (one place each), `land`, `hover` |
| `InlineSlot.tsx` | A line opens and the product appears between two words; `slotAt` lets the same content grow into the next shot. `SelectBox`: editor selection with a pulled handle | `left`, `right`, `w`, `h`, `open`, `leave` |
| `Coins.tsx` | `CoinBurst`: 3D coins shoot up, tumble, are pulled into a point. Canvas, no Blender. `coinCues` = when each lands; `brandCoin(brand)` = metal in the brand's colour; `Coin` = one disc | `coins` (your mark as an SVG path, or a currency sign), `target`, `scale` |
| `GlowButton.tsx` | Pill button that lights up, same drawing small in the app and huge after a cut (`BigButton`, 78 frames, pressed at 33). `BUTTON_CUES` | `label`, `icon`, `colors`, `heat` |
| `ReelCounter.tsx` | A running value on mechanical reels; new digits open their own slot. `reelTicks` | `value`, `roll` (back to 0 at the end) |
| `HopLine.tsx` | A sentence steps in word by word like a staircase. `hopCues` | `text`, `every`, `out` |
| `EdgeFlame.tsx`, `ArrivalGlow.tsx` | Colour behind the lower phone edges; light inside the screen when something lands | Same matrix as the phone; `f` = frames since the landing |
| `SoftPlate.tsx` | Near-white plate warmed by the brand colour, tiny specks | `tint`, `strength` |
| `glyphs.tsx` | Base of the type and coin modules: `layoutLine` (real letter positions), `Glyph`, `WhenFonts`, `FrameCanvas`, `ramp` | — |
| `GradientOrbField.tsx` | Drifting accent orbs that merge into a plate | Colours, `lightOffset` (0 = concentric), `plateSpread` |
| `measure.tsx` | Real text widths, for exact centring | none |
| `Film.tsx`, `kairo.film.tsx`, `scenes/` | Older config-driven assembler. Fine as single scenes; **its cross-blur between scenes reads as slides** | Prefer the pilot's approach |
| `KairoBoard.tsx` | Storyboard stills: one finished frame per scene | Edit scenes to match the new storyboard |

## Rules the modules already follow
- One accent colour, used only on the hero element of each frame.
- Display type 96–150 px at 1080p, tight tracking, white with one grey/coloured line for emphasis.
- Whole phone in frame: tilt it 5–24°, never spinning. Flat-on only when the camera is so close that the UI is the shot.
- Screen content is legible: a still frame should read as a real app screenshot.

## Known limits (be honest with the user)
- The phone is CSS 3D, not a photoreal render: good at 400–1000 px wide, weak in extreme macro.
- `FlatPhone` has no thickness: keep it under about 10° of rotation, use `Phone` beyond that.
- `GlassCard` was tuned on light screens and a card about 367×111 pt; other shapes and dark screens need a look at the stills.
- The type modules need `<WhenFonts>` around them, colours as `#rgb`/`#rrggbb`, and one line of text that fits 1920 px (`NameDrum` shrinks long names, the others do not: lower `size`).
- Hundreds of glyphs in one frame as SVG text came out as black frames in a parallel render, while single stills were fine: use `FrameCanvas`, and check the rendered video, not only stills.
- `CoinBurst` coins are lit metal discs without real reflections: right for a stylised light film, not for a photoreal macro (Blender for that). More than 8 coins need their own `at`. No motion blur unless you use `render-master.sh`.
- `InkStroke` draws a shape with one accent light, not a shaded 3D tube. If the ball starts as a full plate, its first radius must reach the corners (1130 px or more from the centre).
- `LandingWord` arrives wider than the frame: more than about 12 letters are unreadable for the first 10 frames.
- `StemDrop` needs letters with upright strokes (b d f h i l m n r t u, most capitals); o, s, v, e just close. Hold about as many strokes as notes to land.
- `ScoreStack` music is one bar that repeats, with four simple synth voices: right for 5–15 s. Longer films need real music or changing rows.
- `GlowButton` labels are white on the accent: check contrast with pale brand colours (`hotInk`).
- The example logo mark is a placeholder.
