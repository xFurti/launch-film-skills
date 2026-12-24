#!/usr/bin/env python3
"""Recover the camera of a flat object (a phone screen, a card, a poster) from a reference film: one 3x3 matrix per frame.

The matrix maps the object's own units (e.g. an iPhone screen, 393x852 pt) to video pixels. In Remotion feed it to
<PlaneCamera m={track[f]}> (starter/launch/planeCamera.tsx) and lay the UI out flat, in points: perspective comes free.

  # 1. track. --quad = the 4 corners of the plane in the key frame, in px: TL TR BR BL. May lie outside the picture.
  track-plane.py track --ref ref.mp4 --frames 70-179 --key 104 --size 393x852 --quad 734,31,1187,30,1189,1010,737,1012 --out track.json [--mask=0,395,393,580]
  # 2. render, then remove what is left of the error by matching OUR render to the reference
  track-plane.py refine --ref ref.mp4 --ours out/film.mp4 --track track.json --out track2.json [--mask=0,395,393,580]

One run = one shot: never track across a cut. --mask is a rectangle in plane units to ignore (something that moves on its own).
A frame with few inliers is reported: look at it. Needs ffmpeg, numpy, scipy, opencv (python3 -I from a venv).
"""
import argparse, json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
from scipy.signal import savgol_filter

def frames(path, a, b):
    w, h = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", path], capture_output=True, text=True, check=True).stdout.strip().strip(",").split(","))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"trim=start_frame={a}:end_frame={b+1}", "-fps_mode", "passthrough", "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.uint8).reshape(-1, h, w)
    if len(x) != b - a + 1: sys.exit(f"{path}: wanted frames {a}-{b}, got {len(x)}")
    return x

def feats(img, mask=None): return cv2.SIFT_create(4000, contrastThreshold=.01).detectAndCompute(img, mask)
def pairs(fa, fb, ratio=.75):
    if fa[1] is None or fb[1] is None or len(fb[1]) < 2: return np.empty((0, 2), np.float32), np.empty((0, 2), np.float32)
    m = [p[0] for p in cv2.BFMatcher().knnMatch(fa[1], fb[1], k=2) if len(p) == 2 and p[0].distance < ratio * p[1].distance]
    return np.float32([fa[0][x.queryIdx].pt for x in m]).reshape(-1, 2), np.float32([fb[0][x.trainIdx].pt for x in m]).reshape(-1, 2)
def smooth(c, n):  # corners over time; the ends stay as measured because fast moves live there
    n = min(n, len(c) - (len(c) + 1) % 2)
    if n < 5: return c
    s = c.copy(); k = n // 2; s[k:-k] = savgol_filter(c, n, 2, axis=0)[k:-k]; return s
def save(path, a, size, q, corners, extra):
    out = []
    for c in corners:
        h = cv2.getPerspectiveTransform(q, c.astype(np.float32)); out.append([round(float(v), 8) for v in (h / h[2, 2]).ravel()])
    json.dump({"start": a, "size": size, **extra, "m": out}, open(path, "w")); print(f"{len(out)} frames -> {path}")

def track(o):
    a, b = map(int, o.frames.split("-")); W, H = map(float, o.size.split("x")); q = np.float32([[0, 0], [W, 0], [W, H], [0, H]])
    if not a <= o.key <= b: sys.exit("--key must be inside --frames")
    K = cv2.getPerspectiveTransform(q, np.float32([float(v) for v in o.quad.split(",")]).reshape(4, 2)); im = frames(o.ref, a, b)
    with ThreadPoolExecutor(8) as ex: F = dict(zip(range(a, b + 1), ex.map(feats, im)))
    C, lost, box = {o.key: np.eye(3)}, [], [float(v) for v in o.mask.split(",")] if o.mask else None
    for seq, d in ((range(o.key + 1, b + 1), 1), (range(o.key - 1, a - 1, -1), -1)):
        prev = o.key
        for n in seq:
            best = None
            for r in {prev, prev - 3 * d, o.key} & set(C):  # several anchors, so the chain does not drift
                A, B = pairs(F[r], F[n])
                if box and len(A):  # drop what sits on the independently moving part
                    u = cv2.perspectiveTransform(A[None], np.linalg.inv(C[r] @ K))[0]; k = ~((u[:, 0] > box[0]) & (u[:, 0] < box[2]) & (u[:, 1] > box[1]) & (u[:, 1] < box[3])); A, B = A[k], B[k]
                if len(A) < 12: continue
                h, k = cv2.findHomography(A, B, cv2.USAC_MAGSAC, 1.5, maxIters=8000)
                if h is not None and k.sum() >= 15 and (best is None or k.sum() > best[1] * 1.2): best = (h @ C[r], int(k.sum()))
            if best is None: lost.append(n); continue
            C[n] = best[0] / best[0][2, 2]; prev = n
            if best[1] < 40: print(f"frame {n}: only {best[1]} inliers, check it")
    if lost: print("LOST (interpolated from neighbours):", lost)
    ks = sorted(C); P = np.array([cv2.perspectiveTransform(q[None], C[n] @ K)[0] for n in ks])
    full = np.stack([np.stack([np.interp(range(a, b + 1), ks, P[:, i, j]) for j in (0, 1)], 1) for i in range(4)], 1)
    save(o.out, a, [W, H], q, smooth(full, 5), {})

def refine(o):
    t = json.load(open(o.track)); a = t["start"]; b = a + len(t["m"]) - 1; W, H = t["size"]; q = np.float32([[0, 0], [W, 0], [W, H], [0, H]])
    R, O = frames(o.ref, a, b), frames(o.ours, a - o.ours_offset, b - o.ours_offset)
    def one(i):
        M = np.array(t["m"][i]).reshape(3, 3); mk = np.full(R[i].shape, 255, np.uint8); c0 = cv2.perspectiveTransform(q[None], M)[0]
        if o.mask:
            x0, y0, x1, y1 = map(float, o.mask.split(",")); cv2.fillPoly(mk, [cv2.perspectiveTransform(np.float32([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]]), M)[0].astype(np.int32)], 0)
        B, A = pairs(feats(O[i], mk), feats(R[i], mk), .8); k = np.linalg.norm(A - B, axis=1) < o.reach; A, B = A[k], B[k]
        if len(A) < 12: return c0, np.zeros((4, 2)), 0, 0.
        # affine/similarity, not homography: corners outside the picture would explode
        C, inl = (cv2.estimateAffine2D if o.tilt else cv2.estimateAffinePartial2D)(B, A, ransacReprojThreshold=1.5)
        if C is None: return c0, np.zeros((4, 2)), 0, 0.
        return c0, (cv2.transform(c0[None], C)[0] - c0), int(inl.sum()), float(np.median(np.linalg.norm(A - B, axis=1)))
    with ThreadPoolExecutor(8) as ex: r = list(ex.map(one, range(len(t["m"]))))
    D = smooth(np.array([x[1] for x in r]), 15)
    print(f"offset before: median {np.median([x[3] for x in r]):.2f} px, worst {max(x[3] for x in r):.2f} px; frames without enough matches: {[a+i for i, x in enumerate(r) if not x[2]]}")
    save(o.out, a, t["size"], q, np.array([x[0] for x in r]) + D, {})

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest="cmd", required=True)
x = s.add_parser("track"); [x.add_argument(n, required=True) for n in ("--ref", "--frames", "--size", "--quad", "--out")]; x.add_argument("--key", type=int, required=True); x.add_argument("--mask")
x = s.add_parser("refine"); [x.add_argument(n, required=True) for n in ("--ref", "--ours", "--track", "--out")]; x.add_argument("--mask"); x.add_argument("--reach", type=float, default=25)
x.add_argument("--tilt", action="store_true", help="also correct skew (needs matches spread over the picture)"); x.add_argument("--ours-offset", type=int, default=0, help="reference frame number of OUR frame 0")
o = p.parse_args(); (track if o.cmd == "track" else refine)(o)
