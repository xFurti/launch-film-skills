#!/usr/bin/env python3
"""Film sound from a cue sheet: every effect is tied to a frame where something visibly happens, over a small synthesised bed.

  event-sound.py cues.json public/sfx out.wav

cues.json (frames are 60ths of a second):
{ "frames": 300, "loop": false, "beat": 24, "bed_gain": 0.5,
  "bass":  [[beat, midi, beats], ...],  "kicks": [beat, ...],  "plucks": [[beat, midi], ...],
  "cues":  [{"f": 84, "file": "thud", "gain": 0.6, "rate": 0.9, "pan": 0, "max": 0.4, "why": "phone lands"}, ...],
  "ticks": [{"frames": [2, 3.5, ...], "hz": 2300, "to": 3800, "gain": 0.2, "why": "one per gauge line"}],
  "risers":[{"to": 210, "dur": 36, "gain": 0.3}],  "duck": [84, 210],
  "trails":[{"points": [[118, 980, 560], [120, 1010, 590], ...], "gain": 0.3, "why": "the stroke sweeps round the words"}],
  "pads":  [[beat, [midi, midi, midi], beats], ...],  "hats": [beat, ...],  "bed_levels": [[0, 0.2], [146, 1], [300, 0.4]],
  "score": {"at": 120, "step": 7.5, "windows": [[120, 240]], "tracks": [{"name": "Bills", "voice": "bass", "in": 150, "rows": ["x-..x-.."], "notes": [45]}]} }
- "score" = music played FROM THE DRAWING: the film draws the same rows (starter/launch/ScoreStack.tsx). x starts a note, - holds it. voice: kit (notes: kick, clap,
  hat), bass (one midi per row), stab (one chord per row), ping (one midi per row, small and insistent: the thing the viewer wants gone). A track sounds from its "in" frame; "windows" are when the groove plays: a gap is a breakdown.
  "trim": {"from": 480, "to": 10} = from that frame only the first 10 steps exist, on screen and in the music.
- Choose "beat" (frames per beat) so that the cuts land on beats: round(cut / beat) * beat should be the cut. bpm = 3600 / beat.
- "duck" = silence the bed for 50 ms before a hit: the hit reads twice as big. "rate" < 1 = lower, larger object.
- "trails" = air that follows a moving object: loud when it is fast, panned where it is. Points are [frame, x, y] on a 1920 px canvas.
- "bed_levels" shape the music like the story (near silence, groove, empty again). A bed with one level from start to end sounds pasted on.
- "why" is mandatory on cues: if you cannot name the visible event, delete the cue.
- Sound start is aligned to the recording's own attack. Nobody has listened to the result until a person does: say so.
Needs numpy + scipy and 16-bit/float WAV files.
"""
import json, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfilt
if len(sys.argv) != 4: sys.exit(__doc__)
q = json.load(open(sys.argv[1])); lib, out = sys.argv[2:]; SR = 48000; N = int(SR * q["frames"] / 60); rng = np.random.default_rng(3); BT = q.get("beat", 30)
fx, bed = np.zeros((N + SR * 3, 2)), np.zeros((N + SR * 3, 2)); T = lambda d: np.arange(int(SR * d)) / SR; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, k, fc: sosfilt(butter(2, fc, k, fs=SR, output="sos"), x, axis=0)
def put(bus, x, f, g=1., pan=0.):
    i = int(f / 60 * SR); th = (pan + 1) * np.pi / 4
    if not 0 <= i < N: sys.exit(f"frame {f} is outside the film")
    x = np.stack([x * np.cos(th), x * np.sin(th)], 1) * 1.414 if x.ndim == 1 else x; n = min(len(x), len(bus) - i); bus[i:i+n] += x[:n] * g
def load(name, rate, most):
    r, x = wavfile.read(f"{lib}/{name}.wav"); x = x.astype(float); x = x.mean(1) if x.ndim > 1 else x
    if r != SR: x = resample_poly(x, SR // np.gcd(SR, r), r // np.gcd(SR, r))
    x /= np.abs(x).max(); x = x[max(0, int(np.argmax(np.abs(x) > .12)) - 96):]; x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)[: int(most * SR)]
    k = min(len(x), int(.06 * SR)); x[-k:] *= np.linspace(1, 0, k); return x
for b, m, d in q.get("bass", []): t = T(d * BT / 60); put(bed, (np.sin(2*np.pi*hz(m)*t) + .25*np.sin(4*np.pi*hz(m)*t)) * np.minimum(1, t/.008) * np.minimum(1, (t[-1]-t)/.05), b * BT, .34)
for b in q.get("kicks", []): t = T(.32); put(bed, np.sin(2*np.pi*(48*t + 4.64*(1 - np.exp(-28*t)))) * np.exp(-t/.11) * np.minimum(1, t/.001), b * BT, .62)
for b, m in q.get("plucks", []): t = T(.9); f = hz(m); put(bed, (np.sin(2*np.pi*f*t)*np.exp(-t/.26) + .4*np.sin(4*np.pi*f*t)*np.exp(-t/.11) + .14*np.sin(10.8*np.pi*f*t)*np.exp(-t/.03)) * np.minimum(1, t/.002), b * BT, .14, rng.uniform(-.4, .4))
for b, ms, d in q.get("pads", []):
    t = T(d * BT / 60 + .6); x = np.stack([sum(2 * ((hz(m + dt) * t + rng.random()) % 1) - 1 for m in ms for dt in s) for s in ((-.07, .01), (.06, -.01))], 1) / len(ms)
    put(bed, filt(filt(x, "low", 1300), "low", 1300) * (np.minimum(1, t/.6) * np.minimum(1, (t[-1]-t)/.7))[:, None], b * BT, .11)
for b in q.get("hats", []): t = T(.1); put(bed, filt(rng.standard_normal(len(t)), "high", 7500) * np.exp(-t/.014), b * BT, .22, .2)
if q.get("bed_levels"): bed *= np.interp(np.arange(len(bed)) * 60 / SR, *zip(*q["bed_levels"]))[:, None]
def score(sc): # richer voices than the bed: these are the subject of the shot, not a background
    mus, kit = np.zeros_like(bed), np.zeros_like(bed); st = sc["step"]; duck = np.ones(len(bed)); noise = lambda d: rng.standard_normal(int(SR * d))
    def kick(): t = T(.36); return (np.sin(2*np.pi*(47*t + 5.2*(1 - np.exp(-26*t)))) * np.exp(-t/.13) * np.minimum(1, t/.0008) + .08*noise(.36)*np.exp(-t/.004)) * .95
    def clap(): t = T(.25); return filt(filt(noise(.25), "high", 900), "low", 7500) * (sum(np.exp(-np.maximum(0, t-d)/.006)*(t >= d) for d in (0, .011, .021))*.5 + np.exp(-np.maximum(0, t-.028)/.07)*(t >= .028)) * .38
    def hat(): t = T(.12); return filt(noise(.12), "high", 7500) * np.exp(-t/.025) * .34
    def bass(m, d):
        t = T(d); f = hz(m); s = 2*((f*t) % 1) - 1 + .8*np.sin(2*np.pi*f*t); w = np.exp(-t/.09); x = np.tanh(2.6*(filt(s, "low", 900)*w + filt(s, "low", 320)*(1-w)))
        return x * .27 * np.minimum(1, t/.004) * np.minimum(1, (t[-1]-t)/.02)
    def stab(ms, d):
        t = T(d + .16); o = np.stack([sum(2*((hz(m + e)*t + rng.random()) % 1) - 1 for m in ms for e in s) for s in ((-.09, .05), (.08, -.02))], 1)
        return filt(o, "low", 3000) / len(ms) * (np.exp(-t/(.12 + d*.4)) * np.minimum(1, t/.003) * np.minimum(1, (t[-1]-t)/.03))[:, None] * .24
    def ping(m): t = T(.22); f = hz(m); return (np.sin(2*np.pi*f*t + 1.6*np.exp(-t/.03)*np.sin(4*np.pi*f*t)) * np.exp(-t/.06) + .25*np.sin(6*np.pi*f*t)*np.exp(-t/.02)) * np.minimum(1, t/.001) * .3
    for tr in sc["tracks"]:
        n = len(tr["rows"][0])
        if any(len(r) != n for r in tr["rows"]) or len(tr["notes"]) != len(tr["rows"]): sys.exit(f"track {tr['name']}: every row needs {n} characters and one entry in notes")
        for a, b in sc["windows"]:
            for i in range(int(np.ceil((max(a, tr["in"]) - sc["at"]) / st - 1e-6)), int(np.ceil((b - sc["at"]) / st - 1e-6))):
                f, k = sc["at"] + i * st, i % n
                if tr.get("trim") and f >= tr["trim"]["from"] and k >= tr["trim"]["to"]: continue
                for r, note in zip(tr["rows"], tr["notes"]):
                    if r[k] != "x": continue
                    d = (1 + len(r[k+1:]) - len(r[k+1:].lstrip("-"))) * st / 60
                    if tr["voice"] == "kit":
                        put(kit, {"kick": kick, "clap": clap, "hat": hat}[note](), f, 1, .2 if note == "hat" else 0)
                        if note == "kick": j, m = int(f / 60 * SR), int(.26 * SR); duck[j:j+m] = np.minimum(duck[j:j+m], .4 + .6 * (np.arange(m) / m) ** .7)
                    elif tr["voice"] == "bass": put(mus, bass(note, d * 1.02), f)
                    elif tr["voice"] == "stab": put(mus, stab(note, d), f)
                    elif tr["voice"] == "ping": put(mus, ping(note), f, 1, .3)
                    else: sys.exit(f"voice {tr['voice']}: use kit, bass, stab or ping")
    return (mus * duck[:, None] + kit) * sc.get("gain", 1)
played = score(q["score"]) if q.get("score") else 0
for c in q.get("cues", []):
    if not c.get("why"): sys.exit(f"cue at frame {c['f']}: no 'why'")
    put(fx, load(c["file"], c.get("rate", 1), c.get("max", 1.5)), c["f"], c.get("gain", .4), c.get("pan", 0))
for s in q.get("ticks", []):
    n = len(s["frames"])
    for i, f in enumerate(s["frames"]): u = i / max(1, n - 1); t = T(.02); put(fx, np.sin(2*np.pi*(s["hz"] + (s.get("to", s["hz"]) - s["hz"])*u)*t)*np.exp(-t/.0035) + .5*rng.standard_normal(len(t))*np.exp(-t/.0012), f, s.get("gain", .2), -.5 + u)
for s in q.get("trails", []):
    if not s.get("why"): sys.exit("trail without 'why'")
    F, X, Y = np.array(s["points"], float).T
    if len(F) < 3 or (np.diff(F) <= 0).any(): sys.exit("a trail needs at least 3 points with increasing frames")
    n = int((F[-1] - F[0]) / 60 * SR); u = np.arange(n) * 60 / SR + F[0]; x = np.interp(u, F, X); mid = (F[1:] + F[:-1]) / 2
    v = np.clip(np.interp(u, mid, np.hypot(np.diff(X), np.diff(Y)) / np.diff(F)) / 45, 0, 1.3); w = rng.standard_normal(n)
    w = filt(filt(w, "high", 260), "low", 1100) * 1.1 * v + filt(filt(w, "high", 1200), "low", 7000) * .55 * v ** 2; a = (np.clip((x - 960) / 1100, -1, 1) + 1) * np.pi / 4
    put(fx, np.stack([w * np.cos(a), w * np.sin(a)], 1) * np.minimum(1, np.minimum(np.arange(n) / (.08 * SR), (n - np.arange(n)) / (.18 * SR)))[:, None] * 1.414, F[0], s.get("gain", .3))
for s in q.get("risers", []):
    t = T(s["dur"] / 60); x = filt(filt(rng.standard_normal((len(t), 2)), "high", 300), "low", 7000); put(fx, x / np.abs(x).max() * ((t / t[-1]) ** 2.4)[:, None], s["to"] - s["dur"], s.get("gain", .3))
for f in q.get("duck", []): i, n = int(f / 60 * SR), int(.05 * SR); bed[max(0, i-n):i] *= np.linspace(1, .15, n)[-min(i, n):, None]
bed = bed * q.get("bed_gain", .5) + played
buried = [] # an overall level hides a single lost click: compare every cue with the music under it, band by band, at its own frame
if q.get("cues"):
    bands = [[sosfilt(butter(3, (c / 1.41, c * 1.41), "band", fs=SR, output="sos"), v.mean(1)) for v in (bed, fx)] for c in (125, 250, 500, 1000, 2000, 4000, 8000)]
    for c in q["cues"]:
        w = slice(max(0, int(c["f"] / 60 * SR) - 400), int(c["f"] / 60 * SR) + 4800); e = [[(v[w] ** 2).mean() + 1e-9 for v in b] for b in bands]; top = max(b[1] for b in e)
        best = max(10 * np.log10(b[1] / b[0]) for b in e if b[1] > top * .03)
        if best < 3: buried.append(f"  frame {c['f']}: {c['why']} ({best:+.0f} dB)")
x = bed + fx; y = x[:N].copy()
if q.get("loop"): k = len(x) - N; y[:k] += x[N:N+N][:k][: len(y)] if k <= N else 0  # tails wrap round: no seam
else: k = int(.12 * SR); y[-k:] *= np.linspace(1, 0, k)[:, None]
y = np.tanh(1.15 * y); y *= .84 / np.abs(y).max(); wavfile.write(out, SR, (y * 32767).astype(np.int16))
db = lambda v: 20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-9); print(f"{out}: {N/SR:.2f}s, effects {db(fx) - db(bed):+.1f} dB against the bed, {3600/BT:.1f} bpm. Master with loudnorm to about -14 LUFS.")
print("every cue rises above the music" if not buried else "BURIED cues, raise their gain or move the music:\n" + "\n".join(buried))
