"""Sound of the launch film. Silence is part of the idea: until the word "Sound." there are only hands and paper, no music.
  python3 launch-sound.py <folder of soundkit.py> <sfx folder> vano.wav out.wav"""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, sys.argv[1]); from soundkit import Kit, SR, fade, filt
q = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "launch.cues.json"))); t = q["T"]; k = Kit(q["frames"], sys.argv[2]); cues = []; R = np.random.default_rng(5)
def fx(x, f, why=None, **o):
    k.put("fx", x, f, **o)
    if why: cues.append((f, why))
keys = k.slices("foley-mech-type", .1)
def key(i, f, g, low, why=None, pan=0.): s = keys[(i * 5 + 1) % len(keys)]; fx(filt(np.interp(np.arange(0, len(s) - 1, R.uniform(.86, 1)), np.arange(len(s)), s), "low", low), f, why, gain=g * R.uniform(.8, 1), pan=pan, room=.15)
def click(f, why, pan=0., g=1.): fx(k.sample("foley-mouse-click", .92, .09), f, why, gain=g, pan=pan, room=.18); fx(k.bell(50, .16, .2, "wood"), f, gain=.7 * g, pan=pan)

# 1. a message, by hand
for i, c in enumerate(q["text"]): key(i, t["type"] + i * t["each"], .8 if c != " " else .55, 8500, "a key" if i % 6 == 0 else None, -.2 + .3 * i / 30); fx(k.bell(33, .14, .1, "wood"), t["type"] + i * t["each"], gain=.3)
click(t["send"], "send", .35, 1.1)
# 2. paper: six cards are dealt, a pencil works on each
pan = [-.6, 0, .6, -.6, 0, .6]
fx(k.air(.5, 500, 2400, .5, (1, 1.4)), t["deal"], "the field opens", gain=.5, room=.2)
for n, i in enumerate((0, 2, 3, 4, 5)): f = t["deal"] + 14 + 5 * n; fx(k.sample("foley-wipe-soft", 1.1 + .07 * n, .22), f, "a card is dealt" if n == 0 else None, gain=.55, pan=pan[i], room=.2); fx(k.sample("pop", .62 + .04 * n, .12, 1400), f + 14, gain=.4, pan=pan[i], room=.15)
for i in range(6):
    for j in range(7): fx(k.air(R.uniform(.07, .13), R.uniform(2200, 3200), R.uniform(3000, 4800), .38, (.5, .8)), t["idea"] + 4 + i * 6 + j * 6.4 + R.uniform(-1, 1), "a pencil line" if i == j == 0 else None, gain=.42, pan=pan[i], room=.1)
word = lambda f, m, why: (fx(k.bell(m, .5, .3, "wood"), f + 3, why, gain=.8, pan=-.4, room=.25), fx(k.bell(m - 12, .4, .1, "wood"), f + 3, gain=.7, pan=-.4))
word(t["idea"], 57, "An idea"); click(t["ok1"], "Approve", .5)
for i in range(6): fx(k.air(.3, 900, 5200, .5, (1.2, .9), (pan[i] - .25, pan[i] + .25)), t["stills"] + 6 * i, "colour wipes in" if i == 0 else None, gain=.5, room=.15); fx(k.bell((57, 61, 64, 69, 73, 76)[i], .9, .6), t["stills"] + 6 * i + 18, gain=.32, pan=pan[i], hall=.25)
word(t["stills"], 61, "Stills"); click(t["ok2"], "Approve again", .5)
fx(k.air(.75, 260, 1900, .6, (1.6, 1.2)), t["dive"], "the camera goes in", gain=.8, room=.15); word(t["motion"], 64, "Motion")
# 3. it moves and nothing is heard, except the reel running back
v = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[3], "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).reshape(-1, 2).astype(float)
back = v[int(2 * SR): int(3.5 * SR)][::-1]; back = np.stack([np.interp(np.linspace(0, len(back) - 1, int(.2 * SR)), np.arange(len(back)), back[:, c]) for c in (0, 1)], 1); fx(fade(filt(back, "high", 400), .02, .01), t["rewind"], "the reel runs back", gain=1.1, room=.1)
# 4. "Sound.": the real soundtrack of the film on screen
n = int((t["cuts"] - t["sound"]) / 60 * SR); k.put("film", fade(v[2 * SR: 2 * SR + n], .001, .02), t["sound"], 1.25)
# 5. the other films, one per beat, on the same tempo
A = {"A": (33, [57, 64, 69, 73, 76]), "D": (38, [57, 62, 66, 69, 76]), "E": (40, [56, 64, 68, 71, 76]), "F#": (42, [57, 61, 66, 69, 76])}
def hit(f, c, d=.42, g=1.): r, ch = A[c]; k.put("music", k.synth(ch, d, (450, 4600), .16, .003, .12, .1, 5), f, .95 * g, room=.15, hall=.22); k.put("bass", k.synth([r], d, (150, 900), .2, .004, .06, .04, 2, .3, .9), f, .8 * g)
kicks = []
def kick(f, g=.95): k.put("drums", k.kick(48, .36), f, g); kicks.append(f)
own = [k.air(.4, 700, 4200, .5, (.8, 1.4), (-.5, .7)), k.sample("click", .8, .15), k.sample("latch", .9, .25), k.air(.35, 3800, 8000, .45, (.3, 1.4), (0, .8)), k.sample("thud", 1.1, .3)]
for i, c in enumerate(("D", "E", "F#", "D", "E")):
    f = t["cuts"] + i * t["beat"]; kick(f); hit(f, c); k.put("drums", k.hat(.08, .02), f + 15, .8, pan=.3); fx(own[i], f + 1, q["cuts"][i][0], gain=(2.1, 1.4, 1.4, 2.6, 1.3)[i], room=.2)
    if i % 2: k.put("drums", k.clap(), f, .7, room=.25)
fx(k.air(.9, 3800, 420, .6, (.35, 1.8)), t["wall"], "all the films", gain=.75, hall=.2)
for b, c in enumerate(("A", "A", "F#", "E")):
    f = t["wall"] + b * 30; kick(f); hit(f, c, .4, 1 if b != 1 else .7); k.put("drums", k.hat(.08, .02), f + 15, .8, pan=.3)
    if b % 2: k.put("drums", k.clap(), f, .7, room=.25)
    for s in range(4): k.put("music", k.bell(A[c][1][(b * 3 + s * 2) % 5] + 12, .6, .8), f + s * 7.5, .5, pan=(-.6, .5, -.3, .7)[s], hall=.15)
for b in ("music", "bass", "drums"): k.tape_stop(b, t["fold"], .22)
# 6. six frames become one, one loud thing in it
for i in range(6): fx(k.air(.42, 500 + 90 * i, 5200, .5, (1.3, .5), (pan[i] * 1.5, 0)), t["fold"], gain=.5, room=.1)
M = t["mark"]; cues.append((t["fold"] + 14, "the frames fold")); fx(k.boom(41, 1.7), M, "the red dot lands", gain=.9); fx(k.sample("foley-mouse-click", .7, .1), M, gain=1.4, room=.3); fx(k.sample("thud", .85, .5), M, gain=1, room=.2)
k.put("music", k.synth([45, 57, 61, 64, 69, 76], 1.6, (400, 4600), .5, .004, 1., .1, 5), M, 1., hall=.4); k.put("music", k.pad([45, 57, 64, 69, 73], 2.2, (2400, 500), .05, .9), M, 1.3, hall=.4); k.put("bass", k.synth([33], 1.6, (120, 500), .4, .006, .8, .03, 2, 0, .8), M, .6)
fx(k.air(.45, 3000, 7000, .5, (.6, 1.6)), t["name"], "the name rises", gain=1.6, room=.2)
for i in range(0, 39, 2): key(i, t["cmd"] + 6 + i * 1.3, .5, 9000, "the command is typed" if i == 0 else None, -.3 + .6 * i / 39)
for i, m in enumerate((81, 85, 88)): fx(k.bell(m, 2., .3), t["cmd"] + 60 + 7 * i, "ready" if i == 0 else None, gain=.35, pan=(-.4, .4, 0)[i], hall=.55)

k.sidechain("music", kicks, .4); k.sidechain("bass", kicks, .5); k.audible(cues, against=("music", "bass", "drums", "film")); k.write(sys.argv[4], {"bass": .8}, end=.4)
