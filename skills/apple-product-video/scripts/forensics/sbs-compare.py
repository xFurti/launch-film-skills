#!/usr/bin/env python3
"""Frame-locked side-by-side (REF | OURS | DIFF) sheet + SSIM per timestamp.

This is the only honest QA for a 1:1 recreation: same timestamp, same size, same crop,
next to each other, with a numeric score. Look at EVERY row before claiming parity.

usage:
  python3 -I sbs-compare.py --ref ref.mp4 --ours out.mp4 --times 0.2,0.5,1.0 --out sbs.png \
      [--ref-offset 0.0] [--ref-crop W:H:X:Y] [--tile 640] [--no-diff]
Requires ffmpeg + ImageMagick (magick). Stdlib only.
"""
import argparse, os, re, subprocess, tempfile
FONT = subprocess.run(["fc-match", "-f", "%{file}", "sans:bold"], capture_output=True, text=True).stdout.strip()

def grab(video, t, tile, crop, path):
    vf = (f"crop={crop}," if crop else "") + f"scale={tile}:{tile*9//16}:force_original_aspect_ratio=decrease,pad={tile}:{tile*9//16}:(ow-iw)/2:(oh-ih)/2"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0,t):.3f}", "-i", video, "-frames:v", "1", "-vf", vf, path], check=True)

def ssim(a, b):
    r = subprocess.run(["ffmpeg", "-i", a, "-i", b, "-lavfi", "[0]format=gray[x];[1]format=gray[y];[x][y]ssim", "-f", "null", "-"], capture_output=True, text=True)
    m = re.search(r"All:([0-9.]+)", r.stderr)
    return float(m.group(1)) if m else float("nan")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ref", required=True); ap.add_argument("--ours", required=True)
    ap.add_argument("--times", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--ref-offset", type=float, default=0.0); ap.add_argument("--ref-crop")
    ap.add_argument("--ours-crop"); ap.add_argument("--tile", type=int, default=640)
    ap.add_argument("--no-diff", action="store_true")
    a = ap.parse_args()
    times = [float(x) for x in a.times.split(",")]
    tmp = tempfile.mkdtemp(); rows = []; scores = []
    for i, t in enumerate(times):
        r, o, d = (os.path.join(tmp, f"{i:03d}_{k}.png") for k in "rod")
        grab(a.ref, t + a.ref_offset, a.tile, a.ref_crop, r)
        grab(a.ours, t, a.tile, a.ours_crop, o)
        s = ssim(r, o); scores.append(s)
        lab = lambda p, txt, col: subprocess.run(["magick", p, "-gravity", "NorthWest", "-fill", "#000a", "-draw", "rectangle 0,0 250,32", "-font", FONT,
                                                  "-fill", col, "-pointsize", "22", "-annotate", "+8+5", txt, p], check=True)
        cells = [r, o]
        if not a.no_diff:
            subprocess.run(["magick", r, o, "-compose", "difference", "-composite", "-colorspace", "gray", "-auto-level", "-fill", "#ff3b30", "-tint", "100", d], check=True)
            lab(d, f"DIFF  ssim {s:.3f}", "#ffcc00"); cells.append(d)
        lab(r, f"REF  {t + a.ref_offset:.2f}s", "white"); lab(o, f"OURS {t:.2f}s", "#7cf")
        row = os.path.join(tmp, f"{i:03d}_row.png")
        subprocess.run(["magick", *cells, "+append", row], check=True); rows.append(row)
    subprocess.run(["magick", *rows, "-append", a.out], check=True)
    for t, s in zip(times, scores): print(f"t={t:6.2f}s  ssim={s:.3f}")
    print(f"mean ssim={sum(scores)/len(scores):.3f}  -> {a.out}")

if __name__ == "__main__":
    main()
