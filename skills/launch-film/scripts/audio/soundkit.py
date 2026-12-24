"""Sound bench for short product films: instruments, foley, space, mix. Import it from a small score script per film (example: example-vano-sound.py).

Times are film frames (60 per second). Everything goes to a named bus with its own room / hall sends, so effects and music share one space.
  k = Kit(frames, sfx_folder)
  k.put("fx", k.sample("click"), 90, gain=.8, pan=.3, room=.2)             # recorded sound, starts on its own attack
  k.put("fx", k.air(.6, 300, 2400, pan=(-.8, .8)), 210, hall=.2)            # moving air: noise with a moving band and a moving place
  k.put("music", k.synth([40, 47], 1.2, cut=(300, 2400)), 210, hall=.15)    # band-limited saws, the filter is an envelope
  k.tape_stop("music", 450, .4)                                            # the band halts with the picture
  k.sidechain("music", kick_frames)
  k.audible([(frame, "why"), ...])                                         # is every cue louder than the music in at least one octave?
  k.write("out.wav", lufs=-14)
Needs numpy, scipy, ffmpeg. Nobody has heard the result until a person listens: say so.
"""
import json, re, subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, istft, resample_poly, sosfilt, stft

SR = 48000
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(SR * d)) / SR
def filt(x, kind, fc, order=2): return sosfilt(butter(order, fc, kind, fs=SR, output="sos"), x, axis=0)
def place(x, pan=0.):
    """mono or stereo to stereo, equal power; pan may be (from, to)"""
    p = np.linspace(pan[0], pan[1], len(x)) if isinstance(pan, tuple) else np.full(len(x), float(pan)); th = (p + 1) * np.pi / 4; g = np.stack([np.cos(th), np.sin(th)], 1) * 1.414
    return (np.stack([x, x], 1) if x.ndim == 1 else x) * g
def fade(x, a=.002, r=.02):
    n, m = max(1, int(a * SR)), max(1, int(r * SR)); x = x.copy(); s = (slice(None), None) if x.ndim > 1 else slice(None)
    x[:n] *= np.linspace(0, 1, n)[s][: len(x)]; x[-m:] *= np.linspace(1, 0, m)[s][-len(x):]; return x

class Kit:
    def __init__(k, frames, sfx, seed=3):
        k.N, k.n, k.lib, k.rng, k.bus, k.cache = int(SR * frames / 60), int(SR * (frames / 60 + 6)), sfx, np.random.default_rng(seed), {}, {}
        k.ir = {"room": k._ir(.42, 6500, .004), "hall": k._ir(2.4, 5200, .022)}
    def _ir(k, rt, bright, pre):
        """space: decorrelated noise that darkens as it decays, plus a few early reflections"""
        t = T(rt * 1.1); x = k.rng.standard_normal((len(t), 2)) * np.exp(-6.9 * t / rt)[:, None]; w = np.clip(t / rt * 2.2, 0, 1)[:, None]; x = filt(x, "low", bright) * (1 - w) + filt(x, "low", bright * .3) * w * 1.5
        for _ in range(7): x[int(k.rng.uniform(.003, .035) * SR), k.rng.integers(2)] += k.rng.uniform(.5, 1.4)
        x = filt(np.concatenate([np.zeros((int(pre * SR), 2)), x]), "high", 180); return x / np.sqrt((x ** 2).sum(0).mean())
    def put(k, bus, x, f, gain=1., pan=0., room=0., hall=0.):
        i = int(f / 60 * SR); x = place(x, pan) * gain
        if not 0 <= i < k.N: raise SystemExit(f"frame {f} is outside the film")
        for name, g in ((bus, 1), (bus + ":room", room), (bus + ":hall", hall)):
            if g: b = k.bus.setdefault(name, np.zeros((k.n, 2))); m = min(len(x), k.n - i); b[i:i + m] += x[:m] * g
    # ---- recorded
    def sample(k, name, rate=1., most=1.5, low=None, high=None):
        if name not in k.cache:
            r, x = wavfile.read(f"{k.lib}/{name}.wav"); x = x.astype(float); x = x.mean(1) if x.ndim > 1 else x; g = np.gcd(SR, r); k.cache[name] = resample_poly(x, SR // g, r // g) / np.abs(x).max()
        x = k.cache[name]; x = x[max(0, int(np.argmax(np.abs(x) > .12 * np.abs(x).max())) - 72):]; x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)[: int(most * SR)]
        if low: x = filt(x, "low", low)
        if high: x = filt(x, "high", high)
        return fade(x, .0005, min(.06, len(x) / SR / 3))
    def slices(k, name, length=.11, gap=.07):
        """cut a recording of many hits (typing, steps) into single hits of similar loudness"""
        k.sample(name); x = k.cache[name]; e = filt(np.abs(x), "low", 60); n = int(gap * SR); out = []; i = 0; d = np.maximum(0, np.diff(e)); th = np.percentile(d, 97)
        while i < len(d) - int(length * SR):
            if d[i] > th:
                j = max(0, i - 240); j += int(np.argmax(np.abs(x[j: j + 1200]) > .4 * np.abs(x[j: j + 1200]).max())); s = x[max(0, j - 60): j + int(length * SR)]; p = int(np.argmax(np.abs(s) > .5 * np.abs(s).max())); s = s[max(0, p - 60):]; out.append(fade(s / (np.abs(s).max() + 1e-9), .0005, .03)); i += n
            i += 24
        return out
    # ---- made here
    def air(k, d, f0, f1, width=.55, shape=(.6, 1.6), pan=0., tone=0.):
        """moving air. shape = rise and fall exponents around the loudest moment; the band travels from f0 to f1"""
        x = k.rng.standard_normal((int(SR * d) + 2048, 2)); f, t, S = stft(x, SR, nperseg=1024, noverlap=768, axis=0); u = np.clip(t / d, 0, 1); c = f0 * (f1 / f0) ** (u * u * (3 - 2 * u))
        M = np.exp(-.5 * (np.log2(np.maximum(f, 20)[:, None] / c[None]) / width) ** 2) * (c[None] / 1000) ** -.35; _, y = istft(S * M[:, None, :], SR, nperseg=1024, noverlap=768, time_axis=2, freq_axis=0); y = y.T if y.shape[0] == 2 else y
        y = y[: int(SR * d)]; v = np.linspace(0, 1, len(y)); pk = shape[0] / (shape[0] + shape[1]); env = (v / pk) ** shape[0] * ((1 - v) / (1 - pk)) ** shape[1]; y = y / (np.sqrt((y ** 2).mean()) + 1e-9) * .2 * env[:, None]
        return place(y, pan)
    def synth(k, notes, d, cut=(300, 1800), close=.5, a=.01, r=.12, detune=.09, voices=3, res=0., sub=0.):
        """saws summed harmonic by harmonic, so the filter is a real moving envelope and nothing aliases. cut = (rest, peak) in Hz, close = seconds"""
        t = T(d + r); fc = cut[0] + (cut[1] - cut[0]) * np.exp(-t / close); y = np.zeros((len(t), 2))
        for m in notes:
            for v in range(voices):
                f = hz(m + (detune * (2 * v / max(1, voices - 1) - 1) if voices > 1 else 0)); p = (2 * v / max(1, voices - 1) - 1) * .85 if voices > 1 else 0; x = np.zeros(len(t))
                for h in range(1, min(48, int(min(16000, max(cut) * 3.2) / f)) + 1): q = h * f / fc; x += np.sin(2 * np.pi * h * f * t + k.rng.random() * 6.28) / h / np.sqrt(1 + q ** 6) * (1 + res * np.exp(-((q - 1) / .22) ** 2))
                y += place(x, p)
            if sub: y += place(np.sin(2 * np.pi * hz(m) * t) * sub)
        env = np.minimum(1, t / a) * np.minimum(1, (d + r - t) / r) ** 1.5; return y * env[:, None] / (len(notes) * voices) ** .6 * .3
    def pad(k, notes, d, cut=(500, 500), a=.8, r=1.2):
        """slow chord; cut = filter at the start and at the end"""
        t = T(d + r); fc = np.geomspace(cut[0], cut[1], len(t)); y = np.zeros((len(t), 2))
        for m in notes:
            for v, p in ((-.08, -.9), (.05, .9), (.0, 0)):
                f = hz(m + v); w = 1 + .1 * np.sin(2 * np.pi * k.rng.uniform(.15, .4) * t + k.rng.random() * 6); x = sum(np.sin(2 * np.pi * h * f * t + k.rng.random() * 6.28) / h ** 1.15 / np.sqrt(1 + (h * f / fc) ** 4) for h in range(1, min(26, int(max(cut) * 3 / f) + 2))); y += place(x * w, p)
        return y * (np.minimum(1, t / a) ** 1.4 * np.minimum(1, (d + r - t) / r) ** 1.6)[:, None] / len(notes) ** .7 * .12
    def bell(k, m, d=1.4, hard=.5, kind="glass"):
        """struck tone: glass (soft bell) or wood (marimba)"""
        t = T(d); f = hz(m); parts = ((1, 1, 1), (2.0, .35, .6), (2.76, .3 * hard, .32), (5.4, .16 * hard, .14), (8.9, .08 * hard, .07)) if kind == "glass" else ((1, 1, .5), (3.93, .3 * hard, .12), (9.2, .14 * hard, .05))
        x = sum(g * np.sin(2 * np.pi * f * q * t + (0 if q == 1 else k.rng.random())) * np.exp(-t / (d * .3 * c)) for q, g, c in parts if f * q < 17000); return fade(x * np.minimum(1, t / .0012) * .3, .0008, .05)
    def kick(k, f=46, d=.42, click=.25): t = T(d); return fade((np.sin(2 * np.pi * (f * t + 5.4 * (1 - np.exp(-30 * t)))) * np.exp(-t / .15) + click * filt(k.rng.standard_normal(len(t)), "high", 1800) * np.exp(-t / .003)) * .9, .0006, .05)
    def clap(k, d=.3): t = T(d); x = k.rng.standard_normal((len(t), 2)); e = sum(np.exp(-np.maximum(0, t - q) / .005) * (t >= q) for q in (0, .010, .021)) * .5 + np.exp(-np.maximum(0, t - .03) / .075) * (t >= .03); return filt(filt(x, "high", 950), "low", 9000) * e[:, None] * .3
    def hat(k, d=.09, tau=.022): t = T(d); s = sum(np.sign(np.sin(2 * np.pi * q * t)) for q in (4127, 5419, 6473, 7919, 8831)) * .15 + k.rng.standard_normal(len(t)) * .6; return filt(s, "high", 7800, 4) * np.exp(-t / tau) * .4
    def boom(k, f=38, d=1.6): t = T(d); return fade((np.sin(2 * np.pi * (f * t + 3.2 * (1 - np.exp(-9 * t)))) * np.exp(-t / (d * .3)) + .5 * filt(k.rng.standard_normal(len(t)), "low", 220) * np.exp(-t / .12)) * .9, .001, .2)
    # ---- mix
    def tape_stop(k, bus, f, d=.4):
        """from frame f the bus slows to a halt; what was playing after it is removed (write later music after calling this)"""
        for b in [q for q in k.bus if q.split(":")[0] == bus]: x = k.bus[b]; i, n = int(f / 60 * SR), int(d * SR); u = np.arange(n) / n; pos = i + n * (u - u ** 2 / 2); y = np.stack([np.interp(pos, np.arange(k.n), x[:, c]) for c in (0, 1)], 1) * ((1 - u) ** .8)[:, None]; x[i:] = 0; x[i:i + n] = y
    def sidechain(k, bus, frames, depth=.6, back=.24):
        g = np.ones(k.n); m = int(back * SR); s = 1 - depth * (1 - (np.arange(m) / m) ** .8)
        for f in frames: i = int(f / 60 * SR); g[i:i + m] = np.minimum(g[i:i + m], s[: k.n - i])
        for b in k.bus:
            if b.split(":")[0] == bus: k.bus[b] = k.bus[b] * g[:, None]
    def stem(k, bus):
        if bus not in k.bus and not any(b.startswith(bus + ":") for b in k.bus): return np.zeros((k.n, 2))
        y = k.bus.get(bus, np.zeros((k.n, 2))).copy()
        for s, ir in k.ir.items():
            if f"{bus}:{s}" in k.bus: y += np.stack([fftconvolve(k.bus[f"{bus}:{s}"][:, c], ir[:, c])[: k.n] for c in (0, 1)], 1)
        return y
    def audible(k, cues, fx="fx", against=("music",), need=3.):
        """a cue is heard if, in its first 80 ms, it beats the music by `need` dB in at least one octave from 125 Hz to 8 kHz"""
        A = k.stem(fx).mean(1); B = sum(k.stem(b) for b in against).mean(1); n = int(.08 * SR); fr = np.fft.rfftfreq(n, 1 / SR); bad = []
        for f, why in cues:
            i = int(f / 60 * SR); P, Q = (np.abs(np.fft.rfft(x[i:i + n] * np.hanning(n))) ** 2 for x in (A, B)); tot = P.sum() + Q.sum()
            best = max((10 * np.log10((P[s].sum() + 1e-12) / (Q[s].sum() + 1e-12)) for c in (125, 250, 500, 1000, 2000, 4000, 8000) for s in [(fr >= c / 1.41) & (fr < c * 1.41)] if P[s].sum() > tot * 2e-4), default=-99) if P.sum() > 1e-9 else -99
            if best < need: bad.append(f"  frame {f:g}: {why} ({best:+.0f} dB)")
        print("BURIED cues:\n" + "\n".join(bad) if bad else f"all {len(cues)} cues can be heard over the music")
    def write(k, path, gains=None, lufs=-14., end=.35):
        mix = sum(k.stem(b) * (gains or {}).get(b, 1.) for b in sorted({q.split(":")[0] for q in k.bus}))[: k.N]; mix = filt(mix, "high", 28); mix = fade(mix, .001, end); mix /= np.abs(mix).max() / .7; tmp = path + ".raw.wav"; wavfile.write(tmp, SR, mix.astype(np.float32))
        run = lambda af, out: subprocess.run(["ffmpeg", "-hide_banner", "-y", "-i", tmp, "-af", af, *out], capture_output=True, text=True).stderr
        lim = "aresample=192000,alimiter=limit=0.72:level=0:attack=3:release=80,aresample=48000"; g = 0.
        for _ in range(4): i = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", run(f"volume={g}dB,{lim},ebur128", ["-f", "null", "-"]))[-1]); g += lufs - i
        run(f"volume={g}dB,{lim}", ["-c:a", "pcm_s24le", path]); subprocess.run(["rm", tmp]); print(f"{path}: {k.N / SR:.2f}s, about {lufs} LUFS, peaks limited with oversampling")
