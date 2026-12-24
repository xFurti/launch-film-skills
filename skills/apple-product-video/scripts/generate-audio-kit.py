#!/usr/bin/env python3
"""
apple-product-video — Studio Foley & UI Sound-Design Kit v2 (Zero Dependencies)
Synthesizes 10 tactile, cinema-grade, -3 dB peak-normalized Apple-style SFX WAVs
(48kHz, stereo, rich physical transients + stereo micro-reverb — zero cheap 8-bit beeps)
plus optional offline fallback ambient music beds.

Generated Foley Library:
  1. sfx-snap-lock.wav       Crisp magnetic selection-box / UI detent click
  2. sfx-crown-ticks.wav     Apple Digital Crown / watch-escapement tick cascade (ease-out deceleration for rising gauges/odometers)
  3. sfx-keystrokes.wav      Damped MacBook scissor-switch typing cascade (for AI prompt bars / CLI)
  4. sfx-whip-whoosh.wav     Velvet resonant air whip-pan transition (band-pass swept, zero harsh hiss)
  5. sfx-glass-lift.wav      Crystalline frosted-glass harmonic lift shimmer (for Liquid Glass Z-Pop)
  6. sfx-scanline-sweep.wav  Clean optical laser-shimmer sweep (for ScanlineReveal)
  7. sfx-confirm-chime.wav   Apple Pay-inspired warm two-note glass confirmation chime (F5 -> C6)
  8. sfx-macro-riser.wav     Tight 0.78s cinematic pressure swell leading into macro button push / drop
  9. sfx-button-press.wav    Physical haptic micro-switch press & tactile release pop
 10. sfx-hero-impact.wav     Weighted CNC titanium sub-impact + subtle metallic air tail (Hero 3D Drop)

Usage:
  python3 scripts/generate-audio-kit.py --out ./public --sfx-only
  python3 scripts/generate-audio-kit.py --bpm 118 --duration 12 --mood kinetic --out ./public
"""

import argparse
import math
import os
import random
import struct
import wave

SR = 48000


def write_stereo_wav(path, left, right, peak_db=-3.0):
    n = min(len(left), len(right))
    peak = max(1e-6, max(max(abs(x) for x in left[:n]), max(abs(x) for x in right[:n])))
    target = 10.0 ** (peak_db / 20.0)
    scale = target / peak
    frames = bytearray()
    for i in range(n):
        l = max(-0.98, min(0.98, left[i] * scale))
        r = max(-0.98, min(0.98, right[i] * scale))
        frames += struct.pack("<hh", int(l * 32767), int(r * 32767))
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(frames)


def add_stereo_room(mono, wet=0.22, decay=0.45):
    """Lightweight studio room ambience (prime-tap stereo early reflections)."""
    n = len(mono)
    out_l = list(mono)
    out_r = list(mono)
    taps_l = [(int(0.011 * SR), 0.36), (int(0.023 * SR), 0.24), (int(0.041 * SR), 0.16), (int(0.067 * SR), 0.10)]
    taps_r = [(int(0.013 * SR), 0.35), (int(0.029 * SR), 0.23), (int(0.047 * SR), 0.15), (int(0.073 * SR), 0.09)]
    for d, g in taps_l:
        gw = g * wet * decay
        for i in range(d, n):
            out_l[i] += mono[i - d] * gw
    for d, g in taps_r:
        gw = g * wet * decay
        for i in range(d, n):
            out_r[i] += mono[i - d] * gw
    return out_l, out_r


def biquad_bandpass_noise(n, f_start, f_end, q=2.6, seed=42):
    """Smooth time-varying 2nd-order resonant bandpass filtered air noise."""
    rng = random.Random(seed)
    out = [0.0] * n
    x1 = x2 = y1 = y2 = 0.0
    for i in range(n):
        u = i / max(1, n - 1)
        freq = f_start * ((f_end / f_start) ** u)
        w0 = 2.0 * math.pi * max(40.0, min(14000.0, freq)) / SR
        alpha = math.sin(w0) / (2.0 * q)
        b0 = alpha
        b1 = 0.0
        b2 = -alpha
        a0 = 1.0 + alpha
        a1 = -2.0 * math.cos(w0)
        a2 = 1.0 - alpha
        x0 = rng.uniform(-1.0, 1.0)
        y0 = (b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
        x2, x1 = x1, x0
        y2, y1 = y1, y0
        out[i] = y0
    return out


def single_tactile_tick(pitch_hz=2400.0, body_hz=680.0, dur=0.022, rng_seed=1):
    """Ultra-crisp physical micro-click (Apple Taptic Engine / Digital Crown impulse)."""
    rng = random.Random(rng_seed)
    n = int(SR * dur)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        # Sharp 1.5ms micro-transient + damped woody/metallic body resonance
        trans = math.sin(2 * math.pi * pitch_hz * t) * math.exp(-t * 360.0)
        body = math.sin(2 * math.pi * body_hz * t) * math.exp(-t * 170.0) * 0.55
        air = rng.uniform(-1.0, 1.0) * math.exp(-t * 650.0) * 0.30
        buf[i] = (trans + body + air) * min(1.0, i / 12.0)
    return buf


def build_sfx_kit(out_dir):
    os.makedirs(out_dir, exist_ok=True)

    # 1. sfx-snap-lock.wav — Crisp magnetic selection-box / UI lock click
    n = int(SR * 0.16)
    m = [0.0] * n
    tick = single_tactile_tick(2950.0, 820.0, 0.032, rng_seed=11)
    for i, v in enumerate(tick):
        m[i] += v
    # Subtle 12ms secondary resonant settle ping
    off = int(0.014 * SR)
    for i in range(off, n):
        t = (i - off) / SR
        m[i] += math.sin(2 * math.pi * 1760.0 * t) * math.exp(-t * 42.0) * 0.22
    l, r = add_stereo_room(m, wet=0.25)
    write_stereo_wav(os.path.join(out_dir, "sfx-snap-lock.wav"), l, r, peak_db=-3.0)

    # 2. sfx-crown-ticks.wav — Apple Digital Crown / odometer rising tick cascade (ease-out deceleration over 0.95s!)
    dur = 1.05
    n = int(SR * dur)
    l_buf = [0.0] * n
    r_buf = [0.0] * n
    # 16 ticks spaced along an ease-out curve (fast -> silky deceleration -> final lock tick!)
    num_ticks = 16
    for k in range(num_ticks):
        u = k / (num_ticks - 1)
        t_pos = 0.02 + 0.88 * (1.0 - (1.0 - u) ** 2.35)
        start = int(t_pos * SR)
        # Subtle upward pitch progression as numbers rise!
        pitch = 2100.0 + 1150.0 * u
        body = 580.0 + 360.0 * u
        gain = 0.55 + 0.45 * u
        tk = single_tactile_tick(pitch, body, 0.020, rng_seed=100 + k)
        pan = 0.44 + 0.12 * math.sin(k * 0.7)
        for i, v in enumerate(tk):
            if start + i < n:
                l_buf[start + i] += v * gain * (1.0 - pan) * 1.4
                r_buf[start + i] += v * gain * pan * 1.4
    write_stereo_wav(os.path.join(out_dir, "sfx-crown-ticks.wav"), l_buf, r_buf, peak_db=-3.0)

    # 3. sfx-keystrokes.wav — Realistic damped MacBook scissor-switch typing burst (0.85s)
    dur = 0.90
    n = int(SR * dur)
    l_buf = [0.0] * n
    r_buf = [0.0] * n
    rng = random.Random(77)
    key_times = [0.02, 0.085, 0.145, 0.215, 0.275, 0.355, 0.415, 0.48, 0.55, 0.61, 0.68, 0.75]
    for idx, kt in enumerate(key_times):
        start = int(kt * SR)
        pitch = rng.uniform(1650.0, 2350.0)
        body = rng.uniform(320.0, 490.0)
        gain = rng.uniform(0.68, 1.0)
        tk = single_tactile_tick(pitch, body, 0.026, rng_seed=200 + idx)
        pan = rng.uniform(0.38, 0.62)
        for i, v in enumerate(tk):
            if start + i < n:
                l_buf[start + i] += v * gain * (1.0 - pan) * 1.4
                r_buf[start + i] += v * gain * pan * 1.4
    write_stereo_wav(os.path.join(out_dir, "sfx-keystrokes.wav"), l_buf, r_buf, peak_db=-3.0)

    # 4. sfx-whip-whoosh.wav — Velvet resonant camera whip-pan air sweep (0.42s, zero harsh hiss)
    dur = 0.44
    n = int(SR * dur)
    air_up = biquad_bandpass_noise(n, 220.0, 1450.0, q=2.4, seed=401)
    air_sub = biquad_bandpass_noise(n, 140.0, 460.0, q=1.8, seed=402)
    l_buf = [0.0] * n
    r_buf = [0.0] * n
    for i in range(n):
        u = i / (n - 1)
        # Asymmetric whip envelope peaking at u = 0.42
        env = math.sin(math.pi * (u ** 0.78)) ** 1.65
        tone = math.sin(2 * math.pi * (95.0 + 180.0 * u) * (i / SR)) * env * 0.26
        sig = (air_up[i] * 0.72 + air_sub[i] * 0.55) * env + tone
        # Subtle left-to-right stereo movement across camera whip!
        pan = 0.28 + 0.44 * u
        l_buf[i] = sig * (1.0 - pan) * 1.4
        r_buf[i] = sig * pan * 1.4
    write_stereo_wav(os.path.join(out_dir, "sfx-whip-whoosh.wav"), l_buf, r_buf, peak_db=-3.0)

    # 5. sfx-glass-lift.wav — Crystalline frosted-glass harmonic lift (for Liquid Glass Z-Pop, 0.52s)
    dur = 0.52
    n = int(SR * dur)
    air = biquad_bandpass_noise(n, 600.0, 2600.0, q=3.2, seed=505)
    m = [0.0] * n
    for i in range(n):
        t = i / SR
        u = t / dur
        swell = math.sin(math.pi * (u ** 0.72)) ** 1.4
        # Ethereal glass triad shimmer (F5, C6, G6)
        glass = (
            math.sin(2 * math.pi * 698.46 * t) * 0.35
            + math.sin(2 * math.pi * 1046.50 * t) * 0.28
            + math.sin(2 * math.pi * 1567.98 * t) * 0.16
        ) * math.exp(-t * 5.2) * min(1.0, t / 0.045)
        m[i] = air[i] * swell * 0.45 + glass
    l, r = add_stereo_room(m, wet=0.45, decay=0.7)
    write_stereo_wav(os.path.join(out_dir, "sfx-glass-lift.wav"), l, r, peak_db=-3.0)

    # 6. sfx-scanline-sweep.wav — Sleek Apple optical glass-beam sweep (silky high air + subtle crystalline halo, zero cartoon sine glide!)
    dur = 0.66
    n = int(SR * dur)
    air_hi = biquad_bandpass_noise(n, 1600.0, 5200.0, q=5.2, seed=606)
    air_mid = biquad_bandpass_noise(n, 520.0, 1400.0, q=3.0, seed=607)
    l_buf = [0.0] * n
    r_buf = [0.0] * n
    for i in range(n):
        t = i / SR
        u = i / (n - 1)
        env = math.sin(math.pi * u) ** 1.25
        # Soft constant crystal harmonic bed (C6 + G6) breathed gently across the stereo field
        crystal = (math.sin(2 * math.pi * 1046.5 * t) * 0.16 + math.sin(2 * math.pi * 1568.0 * t) * 0.10) * env
        beam = (air_hi[i] * 0.72 + air_mid[i] * 0.42) * env + crystal
        pan = 0.14 + 0.72 * u
        l_buf[i] = beam * (1.0 - pan) * 1.4
        r_buf[i] = beam * pan * 1.4
    write_stereo_wav(os.path.join(out_dir, "sfx-scanline-sweep.wav"), l_buf, r_buf, peak_db=-3.0)

    # 7. sfx-confirm-chime.wav — Apple Pay-style warm two-note crystalline confirmation ping (F5 -> C6)
    dur = 0.78
    n = int(SR * dur)
    m = [0.0] * n
    notes = [(0.0, 698.46, 0.72), (0.095, 1046.50, 1.0)]  # F5 -> C6 fifth interval
    for start_s, freq, gain in notes:
        s0 = int(start_s * SR)
        for i in range(s0, n):
            t = (i - s0) / SR
            atk = min(1.0, t / 0.006)
            env = atk * math.exp(-t * 6.4)
            bell = (
                math.sin(2 * math.pi * freq * t)
                + 0.26 * math.sin(2 * math.pi * freq * 2.0 * t) * math.exp(-t * 10.0)
                + 0.09 * math.sin(2 * math.pi * freq * 3.0 * t) * math.exp(-t * 16.0)
            )
            m[i] += bell * env * gain
    l, r = add_stereo_room(m, wet=0.52, decay=0.8)
    write_stereo_wav(os.path.join(out_dir, "sfx-confirm-chime.wav"), l, r, peak_db=-3.0)

    # 8. sfx-macro-riser.wav — Dark cinema reverse-air suction swell leading cleanly into macro button press / hero drop
    dur = 0.70
    n = int(SR * dur)
    air_low = biquad_bandpass_noise(n, 160.0, 1200.0, q=2.2, seed=808)
    air_hi = biquad_bandpass_noise(n, 700.0, 3800.0, q=3.4, seed=809)
    m = [0.0] * n
    for i in range(n):
        t = i / SR
        u = i / (n - 1)
        tail_cut = 1.0 if u < 0.96 else (1.0 - u) / 0.04
        env = (u ** 2.3) * tail_cut
        sub_swell = math.sin(2 * math.pi * (58.0 + 26.0 * u) * t) * 0.32
        m[i] = (air_low[i] * 0.72 + air_hi[i] * 0.48 + sub_swell) * env
    l, r = add_stereo_room(m, wet=0.32)
    write_stereo_wav(os.path.join(out_dir, "sfx-macro-riser.wav"), l, r, peak_db=-3.0)

    # 9. sfx-button-press.wav — Physical haptic micro-switch press & tactile pop
    dur = 0.18
    n = int(SR * dur)
    m = [0.0] * n
    down_click = single_tactile_tick(2200.0, 420.0, 0.028, rng_seed=901)
    up_pop = single_tactile_tick(3400.0, 980.0, 0.024, rng_seed=902)
    for i, v in enumerate(down_click):
        m[i] += v
    off = int(0.045 * SR)
    for i, v in enumerate(up_pop):
        if off + i < n:
            m[off + i] += v * 0.78
    # Subtle low haptic thump
    for i in range(n):
        t = i / SR
        m[i] += math.sin(2 * math.pi * (145.0 * math.exp(-t * 18.0) + 55.0) * t) * math.exp(-t * 32.0) * 0.55
    l, r = add_stereo_room(m, wet=0.20)
    write_stereo_wav(os.path.join(out_dir, "sfx-button-press.wav"), l, r, peak_db=-3.0)

    # 10. sfx-hero-impact.wav — Weighted CNC titanium sub-impact + subtle metallic air tail
    dur = 0.95
    n = int(SR * dur)
    air = biquad_bandpass_noise(n, 1600.0, 380.0, q=2.0, seed=1010)
    m = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SR
        atk = min(1.0, t / 0.005)
        freq = 115.0 * math.exp(-t * 9.5) + 42.0
        phase += 2 * math.pi * freq / SR
        sub = math.sin(phase) * math.exp(-t * 3.4) * atk
        punch = math.sin(2 * math.pi * 240.0 * t) * math.exp(-t * 38.0) * 0.45
        metal = (
            math.sin(2 * math.pi * 1180.0 * t) * 0.12 + math.sin(2 * math.pi * 2360.0 * t) * 0.06
        ) * math.exp(-t * 9.0)
        m[i] = sub * 0.85 + punch + metal + air[i] * math.exp(-t * 11.0) * 0.25
    l, r = add_stereo_room(m, wet=0.38, decay=0.65)
    write_stereo_wav(os.path.join(out_dir, "sfx-hero-impact.wav"), l, r, peak_db=-3.0)

    return [
        "sfx-snap-lock.wav",
        "sfx-crown-ticks.wav",
        "sfx-keystrokes.wav",
        "sfx-whip-whoosh.wav",
        "sfx-glass-lift.wav",
        "sfx-scanline-sweep.wav",
        "sfx-confirm-chime.wav",
        "sfx-macro-riser.wav",
        "sfx-button-press.wav",
        "sfx-hero-impact.wav",
    ]


def build_offline_bed(out_path, bpm, duration, mood):
    """Offline fallback continuous warm pad bed (prefer fetch-openverse-audio.py Jamendo when online)."""
    n = int(SR * duration)
    m = [0.0] * n
    beat_s = 60.0 / bpm
    chords = {
        "regal": [130.81, 164.81, 196.00, 246.94],      # Cmaj7
        "effortless": [174.61, 207.65, 261.63, 311.13], # Fm7
        "kinetic": [146.83, 174.61, 220.00, 261.63],    # Dm7
    }.get(mood, [174.61, 207.65, 261.63, 311.13])
    for i in range(n):
        t = i / SR
        pulse = 0.82 + 0.18 * math.sin(2 * math.pi * (t / beat_s))
        fade = min(1.0, t / 0.25) * min(1.0, (duration - t) / 0.65)
        sig = sum(math.sin(2 * math.pi * f * t) for f in chords) * 0.20 * pulse
        m[i] = sig * fade
    l, r = add_stereo_room(m, wet=0.45)
    write_stereo_wav(out_path, l, r, peak_db=-10.0)


def main():
    p = argparse.ArgumentParser(description="Generate 10-sound Apple Cinema Foley & UI SFX Kit (-3 dB normalized)")
    p.add_argument("--out", required=True, help="Output directory (e.g. ./public)")
    p.add_argument("--sfx-only", action="store_true", help="Generate only the 10 Foley/UI SFX WAVs (use with Jamendo music)")
    p.add_argument("--bpm", type=float, default=118.0)
    p.add_argument("--duration", type=float, default=12.0)
    p.add_argument("--mood", choices=["regal", "effortless", "kinetic"], default="effortless")
    args = p.parse_args()

    sfx_files = build_sfx_kit(args.out)
    print(f"Generated {len(sfx_files)} studio-normalized (-3 dB) Apple Foley SFX WAVs in {args.out}:")
    for fn in sfx_files:
        print(f"  - {fn}")
    if not args.sfx_only:
        bed_path = os.path.join(args.out, f"bed-{int(args.bpm)}bpm-{args.mood}.wav")
        build_offline_bed(bed_path, args.bpm, args.duration, args.mood)
        print(f"  - {os.path.basename(bed_path)} (offline fallback bed)")


if __name__ == "__main__":
    main()
