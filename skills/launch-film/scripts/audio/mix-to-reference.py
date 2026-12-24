#!/usr/bin/env python3
"""Mix a music bed + sparse Foley cues under a rendered film and master it to the loudness MEASURED
from a reference film (or an explicit target). Stdlib + ffmpeg only.

Measured on the @leomeethewoo references (EBU R128 integrated): Apple 2x2 -15.8 LUFS, fintech 2x2 -19.3,
Based V3 -14.3, Watch -24.2 (LRA 7.3), AirPods -16.3, SPCX -8.4; Creator Studio and Paid-by-Cero are SILENT.
So "-14 LUFS everywhere" is wrong: match the genre/reference.

usage:
  python3 -I mix-to-reference.py --video out.mp4 --out out_av.mp4 [--bed bed.wav --bed-start 0 --bed-gain -3]
        [--cues cues.json] (--match-ref ref.mp4 | --target-lufs -19) [--tp -1.0] [--fade-out 0.4]
cues.json: [{"file": "public/sfx-real-click.wav", "t": 1.25, "gain_db": -12}, ...]
"""
import argparse, json, re, subprocess, sys

def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)

def loud(p):
    r = subprocess.run(["ffmpeg", "-i", p, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    s = r[r.rfind("Summary"):]
    I = float(re.search(r"I:\s+(-?[0-9.]+) LUFS", s).group(1))
    tp = re.search(r"Peak:\s+(-?[0-9.]+) dBFS", s)
    return I, float(tp.group(1)) if tp else None

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--bed"); ap.add_argument("--bed-start", type=float, default=0); ap.add_argument("--bed-gain", type=float, default=0)
    ap.add_argument("--cues"); ap.add_argument("--match-ref"); ap.add_argument("--target-lufs", type=float)
    ap.add_argument("--tp", type=float, default=-1.0); ap.add_argument("--fade-out", type=float, default=0.4)
    a = ap.parse_args()
    D = dur(a.video)
    target = a.target_lufs
    if a.match_ref:
        target, _ = loud(a.match_ref)
        print(f"reference integrated loudness: {target:.1f} LUFS")
        if target < -60:
            print("reference is silent -> output silent (copy video only)")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-an", "-c:v", "copy", a.out], check=True); return
    if target is None: sys.exit("need --match-ref or --target-lufs")
    inputs, chains, labels = [], [], []
    if a.bed:
        inputs += ["-ss", str(a.bed_start), "-i", a.bed]
        chains.append(f"[0:a]atrim=0:{D:.3f},asetpts=PTS-STARTPTS,volume={a.bed_gain}dB,afade=t=in:d=0.02,afade=t=out:st={max(0,D-a.fade_out):.3f}:d={a.fade_out}[b]"); labels.append("[b]")
    cues = json.load(open(a.cues)) if a.cues else []
    base = 1 if a.bed else 0
    for i, c in enumerate(cues):
        inputs += ["-i", c["file"]]; ms = int(round(c["t"] * 1000))
        chains.append(f"[{base+i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={c.get('gain_db', -12)}dB,adelay={ms}|{ms}[c{i}]"); labels.append(f"[c{i}]")
    if not labels: sys.exit("nothing to mix")
    mix = f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=0:{D:.3f},aformat=sample_rates=48000:channel_layouts=stereo[m]"
    tmp = a.out + ".premix.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(chains + [mix]), "-map", "[m]", tmp], check=True)
    # two-pass loudnorm to the measured target
    r = subprocess.run(["ffmpeg", "-i", tmp, "-af", f"loudnorm=I={target}:TP={a.tp}:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = json.loads(r[r.rfind("{"):r.rfind("}") + 1])
    ln = (f"loudnorm=I={target}:TP={a.tp}:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-i", tmp, "-filter_complex", f"[1:a]{ln},aresample=48000[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", a.out], check=True)
    I, tp = loud(a.out)
    print(f"master: {I:.1f} LUFS (target {target:.1f}), true peak {tp} dBFS -> {a.out}")

if __name__ == "__main__":
    main()
