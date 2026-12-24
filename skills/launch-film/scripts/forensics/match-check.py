#!/usr/bin/env python3
"""How close is our render to the reference? Every frame, not a few samples.

  match-check.py --ref ref.mp4 --ours out/film.mp4 [--frames 0-233] [--shots 0,70,125,180] [--ours-offset 0]

Per shot: SSIM (1 = identical), mean colour difference /255, the median offset in px between matching details (alignment), and
the worst frames to open first. Offset is the number to fix first: SSIM only climbs once things sit in the right place.
SSIM is a guard rail: 0.94 can still look cheap. Needs ffmpeg, numpy, opencv.
"""
import argparse, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("--ref", required=True); p.add_argument("--ours", required=True); p.add_argument("--frames"); p.add_argument("--shots", default=""); p.add_argument("--ours-offset", type=int, default=0)
o = p.parse_args(); W, H = 1920, 1080
def reader(path, a):
    q = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", f"trim=start_frame={a},scale={W}:{H}", "-fps_mode", "passthrough", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    try:
        while len(b := q.stdout.read(W * H * 3)) == W * H * 3: yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
    finally: q.kill()
def score(t):
    n, r, u = t; a, b = (cv2.cvtColor(x, cv2.COLOR_BGR2GRAY) for x in (r, u)); x, y = a.astype(np.float32), b.astype(np.float32); g = lambda v: cv2.GaussianBlur(v, (11, 11), 1.5)
    m, k = g(x), g(y); s = (((2*m*k + 6.5) * (2*(g(x*y) - m*k) + 58.5)) / ((m*m + k*k + 6.5) * (g(x*x) - m*m + g(y*y) - k*k + 58.5))).mean(); off = np.nan
    if n % 6 == 0:
        z = cv2.SIFT_create(1500, contrastThreshold=.01); (ka, da), (kb, db) = z.detectAndCompute(a, None), z.detectAndCompute(b, None)
        if da is not None and db is not None and len(da) > 2:
            d = [np.hypot(ka[c.trainIdx].pt[0] - kb[c.queryIdx].pt[0], ka[c.trainIdx].pt[1] - kb[c.queryIdx].pt[1]) for c, e in cv2.BFMatcher().knnMatch(db, da, k=2) if c.distance < .8 * e.distance]
            d = [v for v in d if v < 25]; off = np.median(d) if len(d) > 15 else np.nan
    return n, float(s), float(np.abs(r.astype(np.int16) - u).mean()), off
a, b = map(int, o.frames.split("-")) if o.frames else (o.ours_offset, 10**9); R = []
src = zip(range(a, b + 1), reader(o.ref, a), reader(o.ours, a - o.ours_offset))
with ThreadPoolExecutor(8) as ex:
    while chunk := [t for _, t in zip(range(24), src)]: R += ex.map(score, chunk)
if not R: sys.exit("no frames in common")
cuts = sorted({a, *(int(v) for v in o.shots.split(",") if v), R[-1][0] + 1})
for u, v in [*zip(cuts, cuts[1:]), (a, R[-1][0] + 1)][: None if len(cuts) > 2 else 1]:
    q = [r for r in R if u <= r[0] < v]
    if q: off = [r[3] for r in q if r[3] == r[3]]; print(f"{u:5d}-{v-1:<5d} SSIM {np.mean([r[1] for r in q]):.3f}  colour diff {np.mean([r[2] for r in q]):5.2f}  offset {np.median(off) if off else float('nan'):.2f} px  worst", [(r[0], round(r[1], 3)) for r in sorted(q, key=lambda r: r[1])[:3]])
