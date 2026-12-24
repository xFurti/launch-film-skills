# Expensive-Look QA & Subtraction Audit Checklist

Run this audit before finalizing any storyboard, Remotion composition, or rendered product video. Every item should be a clear **PASS** or explicitly justified.

---

## 1. Branding & Intention
- [ ] **Brand System Lock defined**: Strict 3-color ceiling (quiet dark/light plate + neutral ink + 1 bold accent), max 2 fonts, documented before scene 1.
- [ ] **No accidental choices**: Every color flood, plate flip, typeface weight, and motion has a clear purpose.
- [ ] **Zero cheap tropes**: No rainbow multi-glow gradients, floating particle spam, toy bouncy springs (`damping < 18`), or mismatched hype tracks.

- [ ] **First two seconds**: a stranger can say what the product does. **Last product shot**: it shows the result of the first one.

## 2. Design, Scale & Composition (Inspect Stills First)
- [ ] **One shot = one idea**: No scene forces two features or competing dashboards into a single frame.
- [ ] **Bold physical presence (Anti-PowerPoint check)**: Hardware and UI mockups feel physical and bold (macro-cropped hardware, bottom-anchored realistic device frames, or commanding display typography)—never timid tiny cards floating in empty void.
- [ ] **Room to breathe**: Clean negative space (`≥30%`) around focal elements without looking sparse or unfinished.
- [ ] **Controlled contrast**: *"One loud thing, quiet everything else"* — dead-quiet pure black or crisp white plates paired with unapologetically vivid single-accent hero moments; zero bright-on-bright collisions.
- [ ] **3D is earned**: at most one or two 3D moments, each with a written reason (unless the user asked for a 3D film or the product is physical).
- [ ] **3D shots**: the hero object is recognisable from its silhouette; words with an object inside are still readable; whites are white; no specks on letter corners; nothing sinks into the floor or another part.
- [ ] **Typography discipline**: Same 1–2 brand typefaces across headlines, UI, `tabular-nums` counters, and footnotes.
- [ ] **Depth & focus hierarchy**: Macro UI shots use selective blur/dimming on off-focus layers so the active row or CTA pops immediately.

## 3. Studio Animation & Transitions (Inspect Transition Frames!)
- [ ] **One world**: name the object that survives each scene change. No name = slideshow, go back to the storyboard.
- [ ] **The accent has a job**: say what the accent-coloured object is in each shot and what it was in the one before. If it fades out and another one fades in, join them.
- [ ] **Hand-offs checked frame by frame**: export the 10 frames around each one. No doubled object, no gap, no colour jump, flood really covers the corners.
- [ ] **It moves**: `motion-check.py` on the render shows under 25 % still frames and no freeze over 1.2 s.
- [ ] **Studio speed-graph curves**: Zero `Easing.linear` and zero floaty default eases; every move uses one of the four MEASURED curves (`soft`, `whip`, `accelerate`, `settle` — `starter/launch/motion.ts`) chosen by role: arrivals settle, exits accelerate, travel whips.
- [ ] **Overlapping keyframes**: Adjacent properties and scene handoffs overlap cleanly (`25–40%`) with zero dead stops.
- [ ] **Physical transitions (No lazy crossfades)**: Scenes connect via word-split portals, macro Z-pushes, color-orb/sweep plate flips, vertical kinetic drums, scanline wipes, or shared-element morphs—not generic opacity fade-outs.
- [ ] **Adaptive rhythm**: Tempo visibly shifts across acts (crisp establish → kinetic showcase → lingering hero hold → calm resolve).

## 4. Music, Continuity & Tempo Lock
- [ ] **Intentional BPM tier**: Track BPM matches target register (`60–80` regal, `90–110` effortless, `115–123` elite/kinetic, `>123` selective hype).
- [ ] **Zero start-stop / loop-seam continuity**: Music bed comes from one unbroken phrase of a full-length studio track (`>= 45s` via `--source jamendo --auto-groove`), never a looped 3–10s sample that fades out and restarts. Verified by Continuity QA (`max_dip <= 8.5 dB` across mid-track 0.5s RMS windows) and direct ear check.
- [ ] **Whip peaks & cuts locked to tempo**: Major camera pushes, plate flips, and UI snaps land cleanly on detected musical beats/bars (`analyze-beats.py`).

## 5. Sound Design
- [ ] **Functional sound only**: a cue exists because something visible happens (tap, unlock, landing). Quiet shots may have none.
- [ ] **Level**: SFX `volume` 0.15–0.6, on top of the bed: the event-sound report must name no buried cue (each one at least +3 dB over the music in one band, at its own frame); master peak ≤ -1 dBFS.
- [ ] **The music has a shape**: it is nearly empty somewhere and full somewhere else, and it changes when the story does (`compare-sound.py` against a reference, or `bed_levels`).
- [ ] **Subtraction logged**: Dedicated audit pass performed removing any cue that feels generic, loud, or unmotivated by a real visual event.
- [ ] If the picture shows a rhythm, notes or layers: what is drawn is what is heard, and an edit on screen changes the sound at the same frame.
- [ ] The number, label or object that changes is fully inside the frame while it changes (push-ins crop it easily).
- [ ] The metaphor is literally true of the product and the first line says what it is about; if it needs explaining, change it before polishing.
- [ ] **One loud thing at a time**: of several coloured items, only the one being talked about is saturated; the others keep their hue on a dark body. Four full colours together look like a toy.
- [ ] **Fine, not coarse**: patterns, waveforms and grids are dense enough to read as a real tool (two bars, two channels), with thin lit edges. Few big shapes look like a mock-up.
- [ ] **The big colour arrives with the user's decision** (the press), not before: a plate that is already coloured has nothing left to say.
- [ ] When the total matters ("8 of 8 done"), the camera is close enough to read it and it stays at least 0.6 s.
- [ ] Sound peak measured on the final mp4 (`ebur128=peak=true`), not on the wav. Limit oversampled, `aresample=192000,alimiter=limit=0.7:level=0,aresample=48000`: a plain `alimiter` let peaks through to -0.2 dBFS.
- [ ] A dark device on a dark plate has a light on its edge, and the light behind it is a clear colour, not a brown haze.

---

## Verdict
The checklist finds mistakes; it cannot certify quality. Put the contact sheet next to a reference film and say, shot by shot,
which one looks more expensive and why. If any shot is clearly weaker, it is not done.
