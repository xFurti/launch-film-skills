# Figma & After Effects Studio Production Spec

Use this companion guide when directing or executing the Apple Product Video Framework in **Figma + After Effects** (or Rive / Motion / Premiere), matching the exact studio workflow shown in `@leomeethewoo`'s `@IntentlyBiz` breakdowns (`main_04` & `main_05`).

---

## 1. Figma Storyboard Architecture (Before Opening After Effects)

Never jump straight into animation. Design the entire film as a **frame-by-frame horizontal storyboard in Figma**:

- **Artboard Size**: `1920 × 1080` (`16:9`) or `1080 × 1920` (`9:16`).
- **Row-per-Act Layout**: Organize each act as a horizontal strip of 4–8 frames (Act 1 Establish, Act 2 Kinetic UI, Act 3 Hero Hold, Act 4 Resolve). Include **in-between transition keyframes** (e.g., orb sweep at 50%, word-split open, macro zoom crop) so motion designers never guess how Shot A becomes Shot B.
- **Figma Component Hygiene**:
  - Build real mobile mockups with clean auto-layout layers, Dynamic Island, status bar, and isolated active rows so After Effects can import individual layers (via Overlord / AEUX) for selective depth-of-field blur.
  - Lock **Variables / Styles** strictly to the 3-color Brand System Lock and max 2 brand typefaces.

---

## 2. After Effects Speed Graphs (measured from Leo's own graphs, `main_05`)

Leo shows four speed graphs on the same move. Tracking the dots frame-by-frame and fitting gives
(RMSE < 0.001, see `motion-measured.md`):

| Token | CSS / Remotion | AE keyframe influence | Use |
| :--- | :--- | :--- | :--- |
| `soft` | `cubic-bezier(0.34, 0, 0.66, 1)` | out 33 % / in 33 % (yes: Easy Ease is one of Leo's four) | drifts, colour changes |
| `whip` | `cubic-bezier(1, 0, 0, 1)` | out 100 % / in 100 % | travel, camera re-frames, scene swaps |
| `accelerate` | `cubic-bezier(0.99, 0, 0.67, 1)` | out 100 % / in 33 % | exits |
| `settle` | `cubic-bezier(0.04, 0, 0, 1)` | out ~0 % with high speed / in 100 % | arrivals (default) |

### Layer Overlap & Motion Blur Rules
- **Keyframe overlap**: Stagger secondary properties (`Scale`, `Opacity`, `Blur`) 4–8 frames behind primary `Position` keys; overlap outgoing and incoming pre-comps by **25–40%** of the exit duration.
- **Motion blur**: Enable Motion Blur with **Shutter Angle `180°`** (`Shutter Phase -90°`) on whip pre-comps and null camera rigs so rapid bursts glide cinematically.

---

## 3. Signature AE Effect Recipes

1. **Macro UI Depth-of-Field**: Parent the full iPhone comp to a 2D/3D **Null Camera**. Scale the Null from `100% → 205%` using **Whip Center**. Duplicate/isolate the focal transaction row above an **Adjustment Layer** with `Camera Lens Blur` (`0 → 14px`) affecting everything underneath.
2. **Word-Split Portal**: Place Left Word and Right Word on separate text layers linked to a slider (`PortalWidth`); center a rounded shape layer with an **Alpha Track Matte** between them expanding simultaneously on **Whip Center**.
3. **Scanline Upgrade Wipe**: Stack the upgraded crisp layer above the blurred/pending layer, animate a `Linear Wipe` (`Transition Completion 100% → 0%`), and link a `3px` glowing solid + `Deep Glow` / `Glow` directly to the wipe edge.

---

## 4. Audio Mix & Loudness Targets

- **Master Integrated Loudness**: `-14 LUFS` (web/social standard), True Peak `≤ -1.0 dBTP`.
- **Music Bed**: Pick exact BPM tier first (`60–80` Regal, `90–110` Effortless, `115–123` Elite/Kinetic); place timeline markers (`*`) on every bar and major downbeat before animating.
- **Tactile SFX**: Keep it audible but under the music bed, nudged **1–2 frames early** for crisp perceived sync, then run a dedicated mute/solo **Subtraction Pass** to delete any loud or redundant sound.
