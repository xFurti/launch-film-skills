#!/usr/bin/env python3
"""Compare the shape of two soundtracks, second by second: overall level and four bands (low 20-150, mid 150-600, high 600-2500, air 2.5-10k Hz).

  compare-sound.py reference.(mp4|wav) mine.(mp4|wav)

Each file is levelled to its own average first, so you compare structure, not volume. Look for: is my intro as empty as theirs, does the
groove start at the same point of the story, does the end empty out. Use it to borrow a structure, never to copy a melody.
Needs ffmpeg, numpy, scipy. It says nothing about whether the music is good: a person has to listen.
"""
import subprocess, sys
import numpy as np
from scipy.signal import stft
if len(sys.argv) != 3: sys.exit(__doc__)
SR = 22050; B = ((20, 150), (150, 600), (600, 2500), (2500, 10000))
def shape(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32)
    if len(x) < SR: sys.exit(f"{p}: no audio, or under a second")
    f, t, S = stft(x, SR, nperseg=2048, noverlap=1536); P = np.abs(S) ** 2; n = int(np.ceil(len(x) / SR)); db = lambda v: 10 * np.log10(v + 1e-9)
    E = np.array([[P[(f >= a) & (f < b)][:, (t >= k) & (t < k + 1)].sum(0).mean() for k in range(n)] for a, b in B])
    return np.vstack([db(E.sum(0)), db(E)]) - db(E.sum(0).mean())
a, b = map(shape, sys.argv[1:]); names = ("all", "low", "mid", "high", "air"); print("sec | reference" + " " * 22 + "| mine   (dB against each file's own average)\n    |" + ("".join(f"{n:>6}" for n in names) + " |") * 2)
for k in range(max(a.shape[1], b.shape[1])): print(f"{k:3} |" + " |".join("".join(f"{v:6.0f}" for v in m[:, k]) if k < m.shape[1] else " " * 30 for m in (a, b)))
