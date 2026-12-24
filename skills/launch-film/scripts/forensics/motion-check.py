"""Does the film actually move? Measures the rendered pixels, not the code.

Usage: python3 motion-check.py film.mp4 [reference.mp4 ...]      (needs ffmpeg and numpy)
       add --drawings 24 for a film held at 24 pictures per second on purpose (repeated frames are then not counted as stillness)

still     share of frames where almost nothing changes (under 0.3 % of pixels)
moving    average share of pixels that change per frame, sampled at 30 fps
coverage  share of the frame that stands out from the plate (high contrast)
frozen    longest near-still stretch in seconds
Measured on the studied films: fintech UI films 1-4 % still, 5.6-14 % moving, 6-13 % coverage; type-only Apple spot 33 % still.
These are guard rails: a film can pass and still be ugly. Look at the frames.
"""
import subprocess
import sys

import numpy as np

W, H = 320, 180


args = sys.argv[1:]
RATE = 30
if "--drawings" in args:
    i = args.index("--drawings")
    RATE = float(args[i + 1])
    del args[i : i + 2]


def measure(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={RATE},scale={W}:{H}", "-pix_fmt", "gray", "-f", "rawvideo", "-"],
        capture_output=True, check=True,
    ).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
    changed = (np.abs(np.diff(a, axis=0)) > 6).mean((1, 2))
    plate = np.median(a.reshape(len(a), -1), axis=1)[:, None, None]
    coverage = (np.abs(a - plate) > 40).mean()
    still = changed < 0.003
    run = best = 0
    for s in still:
        run = run + 1 if s else 0
        best = max(best, run)
    return len(a) / RATE, still.mean(), changed.mean(), coverage, best / RATE


for p in args or sys.exit(__doc__):
    d, still, moving, cov, frozen = measure(p)
    flag = "  <- reads as slides" if still > 0.25 or frozen > 1.2 else ""
    print(f"{p.split('/')[-1]:28s} {d:5.1f}s  still {still:4.0%}  moving {moving:5.1%}  coverage {cov:5.1%}  frozen {frozen:.1f}s{flag}")
