---
name: apple-product-video
description: >-
  Plan, storyboard, build (Remotion) and review a premium, Apple-keynote-style launch video for the user's own
  product: app/SaaS UI demos, fintech, dev tools, hardware. Use when the user asks for a product launch video,
  app promo, feature film, UI motion piece or wants an existing product video to look minimal and expensive.
---

# Launch film: brief → board → modules → film

The goal is a video of **the user's product** that looks intentional and expensive. It is built from reusable,
parametric modules (`starter/launch/`) driven by a brand object and the product's own screens — never by copying
another film frame by frame.

Work in gates. **Show the user the output of each gate and wait for approval before the next one.** Most bad
videos come from animating before the stills are good.

## Files
| Need | File |
|---|---|
| Brief questions | [templates/product-brief.md](./templates/product-brief.md) |
| Brand lock worksheet | [templates/brand-lock.md](./templates/brand-lock.md) |
| Storyboard + rhythm sheet | [templates/storyboard-beat-sheet.md](./templates/storyboard-beat-sheet.md) |
| New project (template + modules + font + CC0 sounds) | [scripts/new-project.sh](./scripts/new-project.sh) |
| Remotion modules | [starter/launch/](./starter/launch/README.md) |
| Worked example: 10 s, one world, no cuts | [starter/launch/KairoPilot.tsx](./starter/launch/KairoPilot.tsx) |
| Worked example: 4.8 s, light plate, two cuts on the beat, sound sheet | [starter/launch/KairoUnlock.tsx](./starter/launch/KairoUnlock.tsx) |
| Worked example: 6.8 s, type only, each line acts out its verb, sound sheet | [starter/launch/KairoWords.tsx](./starter/launch/KairoWords.tsx) |
| Worked example: 5.7 s, light plate, button pressed → coins fall into the app → balance runs, sound sheet | [starter/launch/KairoDeposit.tsx](./starter/launch/KairoDeposit.tsx) |
| Worked example: 6.4 s, one coloured object changes job in every shot and ends as the result, sound sheet | [starter/launch/KairoTrace.tsx](./starter/launch/KairoTrace.tsx) |
| Worked example: 10 s, the picture is the score: subscriptions play a loop, cancelling one silences it | [starter/launch/KairoRhythm.tsx](./starter/launch/KairoRhythm.tsx) |
| Worked example: 9.5 s, another product and look: data stacks up, the gap in it becomes button, booking and logo; full soundtrack | [starter/launch/Vano.tsx](./starter/launch/Vano.tsx) |
| How a good film is directed, shot by shot | [references/reference-archetypes.md](./references/reference-archetypes.md) (start from B3, "Directing sheet") |
| Easing curves and motion notes | [references/motion-measured.md](./references/motion-measured.md) |
| Type and UI tokens | [references/typography-ui-system.md](./references/typography-ui-system.md) |
| Story / brand principles | [references/apple-framework.md](./references/apple-framework.md) |
| 3D moments in Blender, only where the storyboard gives a reason: objects, letters, phone, logo | [scripts/blender/studio_kit.py](./scripts/blender/studio_kit.py), example [studio-example.py](./scripts/blender/studio-example.py), guide [references/blender-3d-lookdev.md](./references/blender-3d-lookdev.md) (also for hardware) |
| Final QA | [references/review-checklist.md](./references/review-checklist.md) |
| Audio tools | [scripts/](./scripts/) (`bpm-plan.mjs`, `analyze-beats.py`, `fetch-openverse-audio.py`, `generate-audio-kit.py`, `audio/event-sound.py`) |
| Code lint | [scripts/audit-remotion.mjs](./scripts/audit-remotion.mjs) |
| Does it move? (measures the rendered video) | [scripts/forensics/motion-check.py](./scripts/forensics/motion-check.py) |
| Master with real motion blur | [scripts/render-master.sh](./scripts/render-master.sh) |
| Studying a reference film (optional) | [references/forensic-workflow.md](./references/forensic-workflow.md), [scripts/forensics/](./scripts/forensics/) |

## Gate 1 — Brief
Fill [product-brief.md](./templates/product-brief.md) with the user. Use only their assets (logo, screenshots,
colours, font, music). If something is missing, state the stand-in you will use. Never download other brands'
logos, renders or device photos.

**The user gives a repository or a live app?** Read it before inventing anything: README and marketing copy (their claim, in their words), changelog (the newest feature is usually the film), the real components
(labels, button names, status names and colours, limits), the logo as paths, one signature texture of the product. Read only, do not run its code. Then look for the one thing the product does that its logo or main screen already draws:
that is the ending. Numbers in the film obey the product's own limits (if the product allows five users, the film never shows six). Rebuild the screens as live UI with the real labels; never invent a feature.
Other companies' marks appear only where the product's own interface shows them, and you say so to the user.

## Gate 2 — Storyboard (text)
5–8 scenes, 20–40 s (for a 10–15 s film: 4–5 scenes of 2–3 s, same shape, one feature). Shape: **title → product reveal → 2–4 features (one idea each) → brand moment → end card.**
For each scene: time, the single idea, what is on screen, ≤ 4 words of copy, the motion, and **what survives into the
next scene**.

**One world, not a slideshow.** Choose 2–3 objects that live through the whole film (a number, a card, the phone, the logo)
and write what each one becomes: *payment → row in the app; card → full-screen plate → logo*. If nothing survives between
two scenes, redesign them before going on. A fade, blur or push between two unrelated layouts does not count as a transition.

**Direct it before you design it.** Weak films from this skill failed on idea, framing and pacing, not on tools. Pick one studied film as
the directing model (default for apps: B3 in [reference-archetypes.md](./references/reference-archetypes.md)) and write for every shot: what causes
what; framing at the first and last frame (px per UI point); where the camera is fast; the frame of the event; what is on both sides of
the cut. Borrow the structure, never the shots, layout or copy. A shot that starts at rest, or shows the whole phone for over a second, needs a reason.
No good screens yet, or a 5–8 s teaser? Use the type-only model (archetype I, `KairoWords`): 2–3 verbs of the product, each acted out by its own move
(gather → `SnapLine`, clarify → `PixelScan`, send → `LetterFly`), then offer → `NameDrum` → `DressedLogo`.
The film is about one action in the app (pay, top up, send)? Use the gesture model (`KairoDeposit`): promise → the app, one button lights up → that button fills the frame and is pressed →
the effect of the press, and a last second at rest where the result can be read. The film asks a question the product answers, or strings several features together? Use the thread model (archetype C, `KairoTrace`): one accent-coloured object is never faded out, it changes job
(button → flood → ball → stroke → the chart, symbol or wire that shows the answer). Write that chain before anything else; if a link has no meaning, shorten the chain.
The product has categories, tracks, layers or anything that adds up over time? Use the score model (archetype A0, `KairoRhythm`): the product's data is drawn as notes, each new layer brings its own instrument,
a hard cut stops the music, and the user's edit is seen and heard at the same moment. Write the `score` block first; it is the storyboard of the sound. The metaphor must already be true of the product (a subscription *is* a loop): a first version, "Feel your month", was only poetic and was rejected.
A move that does not mean its word is decoration: cut it.

**Three questions before anything is drawn.** Answer them in the storyboard, in one sentence each; a clever transformation that skips them was rejected.
1. *In the first two seconds, how does a stranger know what this product is?* Show the product being used (the app recording, the button, the counter), not an abstract shape.
2. *What changed by the end?* The last product shot shows the result of the first one, on the same object.
3. *Does any shot really need 3D?* The default is no: the interface, type and colour carry the film (Remotion modules). Use Blender for one or two moments at most,
   where weight, light or a physical object says something flat motion cannot, and write that reason next to the shot. A whole film in 3D only when the user asks for it or the product is a physical object.
   When flat work looks thin, first fix the idea, framing, type, rhythm and sound. Changing technique is not a fix.

Fill [storyboard-beat-sheet.md](./templates/storyboard-beat-sheet.md). Get approval.

## Gate 3 — Stills board
Run `bash scripts/new-project.sh <folder>` (or copy `starter/launch/` into an existing Remotion project), write a `Brand` from the brief, build the product's screens (live React
UI or the user's screenshots inside `<Phone>`), and render **one finished still per scene**
(`npx remotion still … --props='{"scene":N}'`). Tile them into one board image and look at it at full size:
- the hero fills the frame or bleeds off it at least twice in the film; a small phone alone on an empty plate is not a shot;
- one loud thing per frame, everything else quiet; accent colour only on the hero element;
- display type 96–150 px at 1080p, real fonts loaded (no system fallback);
- nothing clipped (descenders, numbers, buttons), UI legible as a real screenshot;
- no CSS rectangles pretending to be hardware, no letter-in-circle avatars, no emoji icons.

**If a shot is 3D:** render its still with `studio_kit.py` (a few seconds), in the same colours and font as the flat ones, and tile them together: `magick montage s*.png -tile 2x -geometry 1280x+12+12 board.jpg`.

Fix what fails, then show the board to the user. **Do not animate until the board is approved**, including when a rejected film is being redone:
new look, new board. When the user rejects a film, ask which of look, rhythm, sound, story failed; if it is most of them, start again from the story, do not polish and do not just switch to 3D.

## Gate 4 — Animate, one segment at a time
The film is one composition. Animate a stretch of 3–6 s, render only that range (`--frames=0-240`), show it, then the next. Motion rules:
- Only the curves in `motion.ts`: arrivals `settle`, exits `accelerate`, small travel `whip`, whole-frame moves `travel`, drifts `soft`, UI taps `ui`.
- Build the world once and move one camera over it (`worldCamera.ts`); place shared objects with `toFrame`. Read time from
  `useFilmFrame()`.
- Every movement has a cause on screen: a payment lands and *then* the balance rolls.
- Overlap outgoing/incoming motion 25–40 %. Nothing moves linearly; nothing bounces.
- Move the camera/object, not opacity: reveals are tilt + rise + light sweep, transitions are push-throughs, match
  cuts or shared elements. Hard cuts only on a beat, with the same object on both sides.
- Close-ups of UI: `FlatPhone` inside `PlaneCamera`, so text stays sharp. Start shots already in motion.
- UI acts like a real app: numbers count with tabular figures, charts draw, buttons press (scale 0.96 + brighten).
- Vary holds (0.5–1.6 s), but a hold is a slow drift, never a frozen frame.

## Gate 5 — Assemble, sound, render
Once every segment is approved, watch the whole composition. Music: one continuous licensed or royalty-free track, BPM by feel (90–110 for apps,
60–80 for hardware). Cut on the beat grid (`scripts/bpm-plan.mjs`). For short films without a track, write a cue
sheet for `scripts/audio/event-sound.py`: each effect names its visible event, moving objects get a `trails` sound that follows them, and `bed_levels` gives the music the shape of the story
(near silence → groove from a content event → empty again). When something on screen repeats or stacks up (payments, tasks, messages, layers), let it play the music: one `score` block drives both `ScoreStack` and the sound. Check the shape with `scripts/forensics/compare-sound.py`. You cannot hear: tell the user the mix needs their ears. SFX only on
meaningful hits (tap, confirm, logo land), `volume` 0.15–0.6: audible, always under the music. Draft with a normal render;
final with `scripts/render-master.sh` (8 sub-frames per frame, so about 8 times slower). 1920×1080 60 fps, around −14 LUFS.

**The sound is judged as much as the picture.** `event-sound.py` is a quick sketch. For a film that will be shown, write a score script on [scripts/audio/soundkit.py](./scripts/audio/soundkit.py) (example:
[example-vano-sound.py](./scripts/audio/example-vano-sound.py)). What lifts it: real recordings for physical things (keyboard, mouse), never beeps; one shared room and hall for effects and music; width (sides 3 to 7 dB under the middle in the studied films, dry synths give 11);
a chord that changes every bar under the same rhythm; notes of the effects taken from the chord; loudness that follows the camera distance; a stop that sounds like a stop (`tape_stop`); the last hit as the only full, resolved chord. Check sync per cue: a recording can carry a late or double attack.

**A film led by a voice:** record or generate the voice first and time every shot from its real words, never the reverse. Use the user's recording, or a voice they have the
right to use: check the voice model's licence and say so (many open models forbid commercial use), never clone a person without their consent. Check with a speech
recogniser that every word survives the mix. Keep music out until the voice is done.

## Gate 6 — Review honestly
1. `node scripts/audit-remotion.mjs src/` (linear easing, toy springs, missing fonts). It reads code: a clean result says
   nothing about how the film looks.
2. `python3 scripts/forensics/motion-check.py out/film.mp4` (needs numpy; try `/usr/bin/python3` if yours lacks it): over 25 % still frames, or a freeze over 1.2 s, reads as slides.
3. Contact sheet every 0.5 s; watch once at full size with sound; `ffprobe` the master.
4. Go through [review-checklist.md](./references/review-checklist.md).
5. Report what works, what is still weak (with timestamps) and what is a stand-in (fonts, logo, CSS phone).
   Never claim quality you did not check by looking at frames.
