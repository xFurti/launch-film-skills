---
name: apple-video-audit
description: >-
  Audit, score, and refactor an existing product video, storyboard, script, or
  Remotion/web-motion codebase so it looks minimal, intentional, and expensive.
  Use when the user asks to review, critique, roast, polish, or "make look more
  like Apple" an existing product video, animation code, or launch deck.
---

# Apple Video Audit (Expensive-Look QA & Subtraction Pass)

Diagnose why a product video feels amateur, noisy, or "AI-generated", score it objectively out of **18 points**, and deliver a ruthless **Subtraction Pass** plus concrete rewrites or code patches.

## Optional Companion References & Automated Linter
This skill works 100% standalone. If the sibling core skill `apple-product-video` is also installed, run `node ../apple-product-video/scripts/audit-remotion.mjs <src-dir>` first to get an automated line-by-line violation report before your manual creative review.

---

## Audit Workflow

### Step 1 — Inspect Before Critiquing
- **If auditing code (Remotion / React / CSS)**: Read the composition, styling, easing curves, transition timing, and `<Audio>` layers. Look immediately for `Easing.linear`, low-damping bouncy springs (`damping < 18`), multi-color glow gradients, crowded multi-panel shots, uniform shot durations, and SFX spam.
- **If auditing a storyboard, script, or rendered video/frames**: Inspect each scene's static frame clarity, negative space, copy density, contrast discipline, transition flow, BPM energy fit, and sound clutter.

If there is a render, also run `python3 ../apple-product-video/scripts/forensics/motion-check.py <film.mp4>` and list, for each
scene change, which object survives it. Few survivors or over 25 % still frames is the main finding, whatever the score says.

### Step 2 — Score Against the 5 Pillars (18-Point Scorecard)
Score every pillar explicitly and report the total (`X / 18`):
1. **Branding & Intention (`3 pts`)**: Strict 3-color ceiling, deliberate font/background choices, zero cheap tropes.
2. **Design & Composition (`6 pts`)**: One shot = one idea, `≥30%` breathing room, centered hero, quiet background, *"one loud thing, quiet everything else"*, consistent typography.
3. **Animation & Pacing (`4 pts`)**: Zero linear primary motion, 25–40% overlapping keyframes, invisible continuous transitions, adaptive rhythm.
4. **Music & Tempo Lock (`2 pts`)**: Appropriate BPM register (`60–80`, `90–110`, `115–123`) and beat-locked cuts.
5. **Sound Design Subtraction (`3 pts`)**: Functional SFX only, restrained loudness (`volume` 0.15–0.6, always under the music), dedicated subtraction check.

Verdict tiers:
- **`17–18 / 18`**: No rule broken. Not proof of quality: compare the frames with a reference film before calling it done.
- **`13–16 / 18`**: Solid structure; tighten curves, subtract visual/audio noise, vary rhythm.
- **`< 13 / 18`**: Stop animating—lock the brand system and redesign static frames first.

### Step 3 — Run the Ruthless Subtraction Pass
Ask *"What feels loud, accidental, cluttered, or cheap?"* and produce a **Prioritized Subtraction List** grouped into:
1. **Remove Immediately** (glows, particles, extra widgets, competing backgrounds, excessive copy, whoosh spam).
2. **Smooth & Re-Time** (replace linear motion with Apple bezier/critically damped spring curves, add 25–40% overlap, vary shot durations on a BPM grid).
3. **Lock & Simplify Palette/Type** (collapse palette to 3 intentional colors and max 2 brand typefaces).

### Step 4 — Apply Concrete Fixes (When Working on Code or Drafts)
Do not stop at vague advice ("make it cleaner"). Provide exact rewritten scene specs or apply targeted code patches directly—and summarize every cut made in a final **Subtraction Log**.
