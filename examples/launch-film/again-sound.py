"""Sound of "Again.". The cheap video has a cheap jingle; then hands and silence; then one instrument more for every film the camera falls into; everything together on the code.
  python3 again-sound.py <folder of soundkit.py> <sfx folder> out.wav"""
import json, os, sys
import numpy as np
sys.path.insert(0, sys.argv[1]); from soundkit import Kit, SR, fade, filt
q = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "again.cues.json"))); t = q["T"]; k = Kit(q["frames"], sys.argv[2], 11); cues = []; R = np.random.default_rng(8)
def fx(x, f, why=None, peak=0, **o):
    """peak: seconds until a swelling sound is at its loudest, which is where it has to be heard"""
    k.put("fx", x, f, **o)
    if why: cues.append((f + peak * 60, why))
keys = k.slices("foley-mech-type", .1)
def key(i, f, g, why=None, pan=0., low=9000): s = keys[(i * 5 + 1) % len(keys)]; fx(filt(np.interp(np.arange(0, len(s) - 1, R.uniform(.8, .95)), np.arange(len(s)), s), "low", low), f, why, gain=g * R.uniform(.85, 1), pan=pan, room=.22); fx(k.bell(33, .16, .15, "wood"), f, gain=.5 * g, pan=pan)

# 1. the jingle nobody asked for: glockenspiel, claps, a smiling chord on every beat
for b in range(4):
    f = b * 30
    if f < t["freeze"]:
        ch = [[60, 64, 67, 72], [67, 71, 74, 79], [69, 72, 76, 81], [65, 69, 72, 77]][b]
        k.put("jingle", k.synth(ch, .3, (900, 5200), .12, .004, .08, .06, 3), f, .9); k.put("jingle", k.synth([ch[0] - 24], .3, (300, 1200), .2, .004, .06, .02, 2), f, .8); k.put("jingle", k.kick(52, .25), f, .6)
        if f + 15 < t["freeze"]: k.put("jingle", k.clap(), f + 15, .9, room=.2)
        for s in range(4):
            if f + s * 7.5 < t["freeze"]: k.put("jingle", k.bell(ch[[0, 2, 3, 2][s]] + 12, .5, .9), f + s * 7.5, .55, pan=(-.3, .3)[s % 2], hall=.12)
for i in range(3): fx(k.sample("pop", 1 + .14 * i, .15), 26 + i * 15, "a sticker pops in" if i == 0 else None, gain=1., pan=-.5 + .5 * i)
k.tape_stop("jingle", t["freeze"], .3); fx(k.sample("thud", .8, .5), t["freeze"], "the picture stops", gain=1.1, room=.25)
# 2. the verdict, by hand
for i in range(6): key(i, t["type"] + i * t["each"], 1.1, "Cheap" if i == 0 else None, -.4 + .08 * i)
for i in range(6): key(i + 7, t["again"] + i * t["each"], 1.2, "Again" if i == 0 else None, -.4 + .08 * i)
key(3, t["enter"], 2., "Enter", .1, 7000); fx(k.sample("thud", .7, .4), t["enter"], gain=1., room=.3)
# 3. it pours into the dot, then nothing
fx(k.air((t["dot"] - t["enter"]) / 60, 300, 5200, .6, (3.2, .25), (-.5, .15)), t["enter"], "the video is sucked in", .48, gain=1.5)
fx(k.sample("pop", .5, .25, 1600), t["dot"], "the dot has it all", gain=1.6, room=.3)
fx(k.air((t["fall"] - t["drop"]) / 60, 160, 3600, .7, (2.6, .2)), t["drop"], "the camera lets go", .3, gain=1.5)
# 4. the fall: A minor, a new instrument at every landing
A = {"Am": (33, [57, 60, 64, 69, 76]), "F": (29, [57, 60, 65, 69, 72]), "C": (36, [55, 60, 64, 67, 76]), "G": (31, [55, 59, 62, 67, 74])}
kicks = []
def kick(f, g=1.): k.put("drums", k.kick(46, .4, .3), f, g); kicks.append(f)
def bass(f, c, d=.22, g=.8, up=0): k.put("bass", k.synth([A[c][0] + up], d, (180, 1300), .22, .003, .05, .05, 2, .3, .9), f, g)
def stab(f, c, d=.35, g=1., hall=.22): k.put("music", k.synth(A[c][1], d, (500, 5200), .16, .003, .1, .1, 5), f, g, room=.15, hall=hall)
def land(f, why, g=1.): fx(k.boom(39, 1.1), f, why, gain=.85 * g); fx(k.sample("thud", .75, .4), f, gain=.8 * g, room=.25); fx(k.air(.5, 5200, 500, .6, (.3, 1.8)), f, gain=.9 * g, hall=.2)
at = [f for _, f in q["falls"]] + [t["flash"]]; prog = ["Am", "Am", "F", "C", "G", "Am"]
for n in range(6):
    a, b, c = at[n], at[n + 1], prog[n]; land(a, "into " + q["falls"][n][0], .8 + .05 * n); stab(a, c, .5)
    for f in range(a, b, 30):
        kick(f); bass(f, c); bass(f + 15, c, .16, .6, 12 if n > 2 else 0)
        if n >= 1: k.put("drums", k.hat(.07, .018), f + 15, .8, pan=.3); k.put("drums", k.hat(.05, .012), f + 22.5, .45, pan=-.3)
        if n >= 2 and (f - at[2]) % 60 == 30: k.put("drums", k.clap(), f, .8, room=.25)
        if n >= 3: k.put("music", k.synth([A[c][1][(f // 30) % 5] + 12], .14, (900, 6200), .1, .002, .05, .08, 3), f + 7.5, .55, pan=-.4, hall=.12); k.put("music", k.synth([A[c][1][(f // 30 + 2) % 5] + 12], .14, (900, 6200), .1, .002, .05, .08, 3), f + 22.5, .5, pan=.4, hall=.12)
        if n >= 4: stab(f + 15, c, .16, .5, .1)
    s = (.4, .36, .42, .42, .42, 1)[n]; z = a + (b - a) * s
    if n < 5: fx(k.air((b - z) / 60, 240 + 60 * n, 4200 + 500 * n, .6, (2.6, .2)), z, "the next fall", (b - z) / 60 * .8, gain=1.25)
# what each film does while we pass
for i, d in enumerate((8, 14, 20)): fx(k.bell(76 + 5 * i, .5, .9), at[0] + d, "nodes pop" if i == 0 else None, gain=.8, pan=(-.5, 0, .4)[i], room=.2)
fx(k.sample("click", .8, .15), at[1] + 6, "the button", gain=1.5, room=.2)
fx(k.sample("latch", .85, .3), at[2] + 12, "the card unlocks", gain=1.6, room=.2)
for i in range(5): fx(k.bell(50 + 2 * i, .2, .4, "wood"), at[3] + 6 + 4 * i, "letters fall in" if i == 0 else None, gain=.9, pan=-.4 + .2 * i)
fx(k.sample("pop", .8, .2), at[4] + 8, "the clip opens the line", gain=1.4)
fx(k.sample("foley-mouse-click", .85, .1), at[5] + 40, "booked", gain=1.6, room=.2)
for i in range(4): f = t["flash"] + 15 * i; kick(f, 1.); stab(f, ("Am", "F", "C", "G")[i], .2, 1.1); bass(f, ("Am", "F", "C", "G")[i], .2, .9); fx(k.sample("foley-camera-shutter" if os.path.exists(sys.argv[2] + "/foley-camera-shutter.wav") else "click", .9 + .06 * i, .2), f, "a cut" if i == 0 else None, gain=1.3, room=.2); [k.put("drums", k.clap(), f + 7.5 * j, .35 + .12 * i, room=.2) for j in (0, 1)]
for b in ("music", "bass", "drums"): k.tape_stop(b, t["black"], .05)
# 5. black: two hits, nothing else
for f, m, w in ((t["nocam"], 33, "No camera"), (t["nofoot"], 28, "No footage")): fx(k.boom(44 if m == 33 else 36, 1.), f, w, gain=1.2, hall=.12); fx(k.sample("thud", .65, .5), f, gain=1.3, room=.35)
fx(k.air(.2, 200, 3000, .6, (2.4, .2)), t["macro"], "a letter", .14, gain=1.1)
# 6. just code: the whole band, and the letters rushing past
land(t["wall"], "the camera flies back", 1.35)
fx(k.air(1.5, 5200, 260, .65, (.3, 1.6), (-.6, .6)), t["wall"], gain=1.2, hall=.2)
for i in range(34): u = i / 34; key(i, t["wall"] + 2 + 74 * u ** .72, .75 * (1 - .5 * u), "letters rush past" if i == 0 else None, float(np.sin(i * 2.1)) * .7)
lead = [76, 76, 74, 72, 74, 76, 79, 76, 72, 72, 74, 76]
for n in range(6):
    f, c = t["wall"] + 30 * n, ("Am", "Am", "F", "F", "C", "G")[n]; kick(f); stab(f, c, .42, 1.15, .3); bass(f, c, .24, 1.); bass(f + 15, c, .16, .8, 12); k.put("drums", k.hat(.08, .02), f + 15, .9, pan=.3); k.put("drums", k.hat(.05, .012), f + 7.5, .4, pan=-.3); k.put("drums", k.hat(.05, .012), f + 22.5, .5, pan=-.3)
    if n % 2: k.put("drums", k.clap(), f, .95, room=.3)
    for s in range(2): k.put("music", k.synth([lead[n * 2 + s], lead[n * 2 + s] + 12], .22, (900, 7000), .16, .003, .08, .09, 4), f + 15 * s, .8, hall=.3)
    k.put("music", k.pad(A[c][1], .7, (1400, 1700), .05, .25), f, 1.1, hall=.3)
fx(k.boom(48, .7), t["just"] + 2, "Just code", gain=1.1); fx(k.sample("thud", .7, .4), t["just"] + 2, gain=1.9, room=.3); fx(k.sample("latch", .7, .3), t["just"] + 2, gain=1.8, room=.2)
for b in ("music", "bass", "drums"): k.tape_stop(b, t["fold"], .16)
fx(k.air((t["pen"] - t["fold"]) / 60, 300, 5600, .6, (2.6, .2), (.4, -.4)), t["fold"], "the wall folds into the dot", .36, gain=1.6); fx(k.sample("pop", .55, .25, 1800), t["pen"] - 2, "the dot", gain=1.5, room=.3)
# 7. the pen, on paper; the open chord only when it lets go
d = (t["lift"] - t["pen"]) / 60; n = int(d * SR); tt = np.arange(n) / SR; ink = filt(filt(k.rng.standard_normal(n), "high", 1500), "low", 5200) * (.35 + .65 * np.abs(np.sin(2 * np.pi * 2.6 * tt)) ** .7); fx(fade(ink * .16, .02, .05), t["pen"], "the pen writes", gain=1.9, pan=(-.35, .3), room=.12)
for i, m in enumerate((57, 60, 64, 69, 71, 76)): k.put("music", k.bell(m + 12, 1.2, .35), t["pen"] + 8 + i * 14, .4 + .05 * i, pan=-.4 + .15 * i, hall=.45)
L = t["lift"]; fx(k.sample("pop", 1.2, .15), L, "the dot lets go", gain=1.5, room=.3); fx(k.boom(33, 1.8), L, gain=.9)
k.put("music", k.synth([45, 57, 60, 64, 71, 76], 2., (500, 5600), .5, .004, 1.1, .1, 5), L, 1.1, hall=.45); k.put("music", k.pad([45, 57, 64, 67, 71], 2.3, (2600, 500), .04, .9), L, 1.4, hall=.4); k.put("bass", k.synth([33], 1.8, (140, 600), .4, .006, .9, .03, 2, 0, .8), L, .8)
fx(k.air(.4, 2600, 7000, .5, (.6, 1.6)), t["name"], "the name rises", .08, gain=1.2, room=.2)
for i in range(10): key(i, t["cmd"] + i * 1.4, .45, "the command" if i == 0 else None, -.3 + .06 * i)
# 8. your turn: hands again
fx(k.air(.3, 3200, 700, .5, (.8, 1.2), (.4, -.6)), t["turn"] - 14, "the dot becomes a cursor", .08, gain=1.2, room=.15)
for i in range(10): key(i + 2, t["turn"] + 8 + i * 5, 1.15 if i != 4 else .7, "Your turn" if i == 0 else None, -.5 + .09 * i)
fx(k.bell(45, .9, .2, "wood"), t["turn"] + 53, "full stop", gain=1., room=.3, hall=.2)
k.sidechain("music", kicks, .45); k.sidechain("bass", kicks, .5); k.audible(cues, against=("music", "bass", "drums", "jingle")); k.write(sys.argv[3], {"bass": .8}, end=.3)
