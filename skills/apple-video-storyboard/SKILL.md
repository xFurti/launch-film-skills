---
name: apple-video-storyboard
description: >-
  Run design-first pre-production for an Apple-style product video before opening
  Figma, After Effects, or Remotion. Use when the user asks for a creative brief,
  Brand System Lock, frame-by-frame storyboard, shot list, BPM music brief, or
  minimalist sound design plan for a product launch or demo video.
---

# Apple Video Storyboard (Design-First Pre-Production)

Build the entire visual, rhythmic, and sonic blueprint **before anyone animates a single frame**. Great product videos start as great static design—never motion tricks.

## Optional Companion References
This skill works 100% standalone. If the sibling core skill `apple-product-video` is also installed in the same project, you may additionally read `../apple-product-video/references/apple-framework.md`, `../apple-product-video/references/after-effects-figma.md`, and run `node ../apple-product-video/scripts/bpm-plan.mjs` to compute exact frame tables.

---

## Required Pre-Production Deliverables

Produce these four artifacts in strict order:

### 1. Brand System Lock (Non-Negotiable Constraints)
- **Identity Statement**: One sentence describing how choosing this product should make the viewer *feel* (not a feature list).
- **Strict 3-Color Ceiling**:
  1. Quiet Plate (pure/deep black or crisp ceramic white void)
  2. Neutral Ink (with opacity steps for secondary text—never extra hues)
  3. Single Loud Accent (reserved for hero product, key state, or focal type—never bright-on-bright)
  - Optional: Specify one deliberate warm lifestyle contrast beat if applicable, snapping cleanly back to the quiet plate.
- **Typography Ceiling**: Max 2 brand typefaces (e.g., 1 geometric sans + 1 optional tabular mono for metrics) with locked weights and hierarchy across titles, UI labels, and footnotes.
- **Forbidden List**: Explicit list of cheap habits banned from this shoot/render (glows, particle dust, camera shake, crowded dashboards, linear zooms, loud whooshes, mismatched hype tracks).

### 2. Static-Frame Storyboard (`One Shot = One Idea`)
Design every shot as a finished keynote slide or billboard:
- Limit each shot to **one single product truth**. If a shot explains two features, split it.
- Enforce **≥30% quiet negative space** around a **centered hero anchor**.
- Keep the background dead-quiet so the product carries all visual energy.
- Specify exact copy (short, confident, zero filler) and visual focus per frame.

- **One world**: pick 2–3 objects that live through the whole film and write what each becomes (`payment → list row`,
  `card → plate → logo`). Every scene change needs a survivor; a fade between two layouts is not a transition.

### 3. Adaptive Rhythm & BPM Blueprint
Choose the exact musical tier first, then map shot durations to integer musical bars:
- `60–80 BPM` — Regal, cinematic, heritage (hardware, flagship prestige)
- `90–110 BPM` — Smooth, cool, effortless (modern apps, fintech, calm UX)
- `115–123 BPM` — Elite, kinetic, sophisticated (developer tools, crisp UI choreography)
- `>123 BPM` — High drive / hype (use selectively; easy to cheapen luxury feel)

Vary pacing across acts (e.g., **Establish Slow → Accelerate → Peak Kinetic → Hold Hero → Calm Resolve**). Never assign identical flat durations to every shot.

### 4. Minimalist SFX Brief (Pre-Subtraction)
- Assign SFX **only** to meaningful UI interactions or major physical settles (target ≤1 cue every 3–6 seconds).
- Explicitly mark quiet shots as **`None`** so the soundtrack and picture breathe.
- Note preferred transition continuity (shared-element morph, directional momentum, luminance dissolve) and ban unjustified hard cuts.
