# Typography & UI System (measured on the references, implemented in `starter/launch/fonts.tsx`)

## 1. Typefaces — legal stand-ins that survive a side-by-side
SF Pro / SF Compact / SF Expanded are not redistributable and are not installed on render machines; any
`-apple-system` fallback silently becomes DejaVu/Liberation in headless Chromium — the #1 "cheap" tell.
The project template ships Inter Variable (OFL). Other faces below are suggestions: download them, put them in
`public/fonts/` and pass them to `<Fonts faces={…}/>`.

| Reference face | Where | Stand-in | Settings |
|---|---|---|---|
| SF Pro Display | Apple headlines, UI titles | **Inter Variable**, `opsz 32` (Inter Display cut) | `displayStyle(px, weight)`: tracking −0.028 em ≥ 80 px, −0.022 em ≥ 40 px, −0.012 em ≥ 20 px |
| SF Pro Text / SF Compact | UI body, watch UI, legal text | Inter Variable `opsz 14` | tracking ≈ −0.005 em, weight 400–590 |
| SF Pro Expanded / Monument-style wide | "PRO FURTHER.", "24-hour", "Stay connected…", "work of heart.", "WATCH" | **Anybody** `wdth 150`, wght 700–900 (or Archivo `wdth 125`) | `wideStyle(px, weight, width)` |
| fintech geometric sans | Based V3 ("Explore smarter", "Introducing") | **Urbanist** (closest in the overlay test; OFL, download it) | weight 540, tracking about 0 |
| editorial serif | "paid by" (Cero) | Instrument Serif | regular |
| mono / tabular | SPCX brackets, tickers, calendars | JetBrains Mono / Inter `tnum` | `fontVariantNumeric: tabular-nums` for every changing number |

Pick by **overlay test**: render the word in two candidates at the measured size, `sbs-compare.py` against the
reference crop, keep the one with the smaller diff on the glyph shapes (a, g, R, 2, 9 are the tells).

**Never stretch type to fit a width.** `lengthAdjust="spacingAndGlyphs"` or `scaleX` deforms the letters and is visible at once. Set the real size, and let tracking take up any
difference (a few %). Inter: `opsz 14` for UI rows even when a push-in makes them large on screen, 32 for headlines; the wrong cut looks like another font.

## 2. Measured type scale (1080p, ascender→descender block height)
| Line | Film | Height % of frame H | Width % W | Centre Y | Ink |
|---|---|---|---|---|---|
| "Your AI assistant." | main_00_q3 | 6.6 | 37.7 | 50.0 % | #EDEDED |
| "More personal. More powerful." | main_00_q3 | 7.7 | 38.6 | 50.6 % | white/#6D6D6D split |
| "Make a beat." | main_00_q0 | 11.9 | 54.2 | 48.8 % | #FBFBFB |
| "Edit a video." | main_00_q0 | 10.1 | 37.9 | 50.0 % | #FAF9FA |
| "Meme trading" | main_01_q1 | 16.1 | 65.5 | 50.0 % | #020202 on white |
| "Spend crypto as you go" | main_01_q2 | 6.7 | 44.1 | 49.5 % | #0B0909 |
| "Move it." | prequel_02 | 13.5 | 34.2 | 49.1 % | #FCFCFC |
| "Get it for $12.99/mo." | prequel_02 | 11.1 | 62.9 | 50.7 % | #FBFBFB |
| "Stay connected / and safe on the go" | main_07 | 11.3 (2 lines) | 38.4 | 46.6 % | #E4E4E4 |
| "work of heart." | main_07 | 7.8 | 52.7 | 45.6 % | #EEEEEE |

Take-aways: statements are big (7–16 % of frame height, i.e. 75–175 px cap+desc at 1080p), centred, never
pure #FFFFFF on black, never pure #000 on white unless it is a hero word. Disclaimers are tiny (≈ 9–13 px) and
low-contrast (#6E6E73 on black) at y ≈ 92 % — they make the film feel real; include them.

## 3. Emphasis = luminance
Covers and `main_00_q3` use a two-tone line: some words white, some #6D6D6D–#A1A1A6. Measured hand-off timing in
`motion-measured.md` §6. Never emphasise with a second colour or a heavier weight inside a sentence.

## 4. iOS / watchOS UI tokens (for screens rendered as textures)
- Status bar: time 17 px semibold (at 1179-px-wide device canvas ≈ 3x), Dynamic Island 126×37 pt pill.
- Corner radii: cards 20–26 pt, buttons/pills fully rounded, list rows 12 pt; continuous (squircle) corners —
  use SVG paths or `border-radius` with `corner-shape` fallbacks, never 4–8 px radii.
- Type: large title 34 pt bold, title 2 22 pt, body 17 pt, footnote 13 pt, caption 12 pt (SF Pro Text → Inter opsz 14).
- Numbers that change: tabular figures + odometer (`Odometer.tsx`).
- Liquid Glass surfaces: refraction + rim highlight + subtle dispersion (`LiquidSurface.tsx` over a `backdrop-filter`), not just `backdrop-filter`.
- Data density: real-looking, specific values ("$54.20", "7 Entries", "+73", "1h ago"); never lorem or round numbers.
