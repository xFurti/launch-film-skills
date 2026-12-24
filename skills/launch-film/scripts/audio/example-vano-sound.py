"""The soundtrack of the Vano film (9.5 s), as a pattern for your own. The calendars are the score: every busy block is a note, the free hour is the only silence.
  python3 scripts/audio/example-vano-sound.py out.wav        (from the skill folder; needs numpy, scipy, ffmpeg)"""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here); root = os.path.join(here, "..", ".."); from soundkit import Kit
q = json.load(open(f"{root}/starter/launch/vano.cues.json")); T = q["T"]; k = Kit(q["frames"], f"{root}/starter/project/public/sfx"); cues = []
def fx(x, f, why=None, **o):
    k.put("fx", x, f, **o)
    if why: cues.append((f, why))
ROW = [81, 76, 73, 69]; PAN = [-.5, .5, -.25, .25]      # one pitch per person, A major

# 1. the question, then four calendars slide in
for i in range(5): fx(k.bell(57 + (0, 4, 7, 12, 16)[i], .5, .4, "wood"), 5 * i + 1, "a word lands" if i in (0, 4) else None, gain=.5, pan=-.4 + .2 * i, room=.2)
k.put("music", k.pad([45, 57, 64, 69], 3.3, (180, 900), .5, .3), 0, .7, hall=.3)
for i in range(4):
    f = T["rows"] + T["every"] * i; fx(k.air(.34, 2600, 500, .55, (.8, 1.7), (.8, PAN[i])), f, "a calendar slides in", gain=.6, room=.15)
    fx(k.sample("pop", .8 + .09 * i, .2), f + 12, gain=.5, pan=PAN[i], room=.2); fx(k.bell(ROW[3 - i] - 12, .7, .6, "wood"), f + 12, gain=.45, pan=PAN[i], room=.2)

# 2. the playhead reads the week: blocks play, the kick walks, and both stop in the free hour
kicks = [f for f in range(T["scan"], T["stack"], 15) if not q["gap"][0] <= 9 + (f - T["scan"]) * 9 / T["scanLen"] < q["gap"][1]]
for f in kicks: k.put("drums", k.kick(50, .3), f, .75)
for i, p in enumerate(q["people"]):
    for a, b, title in p["busy"]:
        f = T["scan"] + (a - 9) * T["scanLen"] / 9; fx(k.bell(ROW[i], .5 + .25 * (b - a), .8, "wood"), f, f"{p['name']}: {title}", gain=.75, pan=PAN[i], room=.25); k.put("music", k.synth([ROW[i] - 24, ROW[i] - 12], (b - a) * .14, (260, 1700), .1, .004, .08, .06, 3), f, .55, pan=PAN[i], room=.2)

# 3. four become one, everything holds its breath, one clear note for the gap
for i in range(4): fx(k.air(.62, 300 + 60 * i, 2600, .5, (2.2, .5), (PAN[i] * 1.6, 0)), T["stack"] - 1, "the calendars stack up" if i == 0 else None, gain=.36, room=.1)
fx(k.sample("thud", 1.15, .3), T["stack"] + 26, "they are one", gain=.8, room=.2)
for i, m in enumerate((88, 93)): fx(k.bell(m, 2.2, .35), T["found"] + 3 + 6 * i, "the gap lights up" if i == 0 else None, gain=.55, pan=.15 * i, hall=.6)
k.put("music", k.pad([62, 69, 73, 76], 1.05, (300, 1800), .6, .1), T["found"], .75, hall=.35)

# 4. pressed: colour fills the frame
fx(k.sample("foley-mouse-click", .92, .09), T["press"], "Book for everyone", gain=1.1, room=.2); fx(k.boom(37, 1.0), T["press"] + 2, gain=.7); fx(k.air(.8, 400, 4200, .7, (.7, 1.8)), T["press"], gain=.7, hall=.2)
k.put("music", k.synth([57, 64, 69, 73, 76], .8, (500, 4200), .35, .004, .3, .1, 5), T["press"] + 15, .95, hall=.35); k.put("bass", k.synth([33], .8, (120, 600), .3, .005, .15, .04, 2, 0, .9), T["press"] + 15, .7); fx(k.bell(69, 1.2, .5), T["press"] + 15, "Booked", gain=.5, hall=.3)

# 5. it lands in every calendar, the calendars close into the mark
fx(k.air(.7, 3800, 400, .6, (.5, 1.8)), T["reopen"], "back out to the week", gain=.65, room=.15)
for i in range(4): fx(k.sample("pop", 1 + .1 * i, .2), T["reopen"] + 14 + 5 * i, "in every calendar" if i == 0 else None, gain=.6, pan=PAN[i], room=.2); fx(k.bell(ROW[3 - i] + 12, .9, .5), T["reopen"] + 14 + 5 * i, gain=.35, pan=PAN[i], hall=.3)
L = T["mark"] + 20; fx(k.air(.4, 500, 3000, .5, (2.2, .4)), T["mark"] - 3, gain=.4); fx(k.boom(41, 1.3), L, "the mark closes", gain=.8); fx(k.sample("latch", .8, .25), L, gain=.7, room=.3); fx(k.sample("thud", .85, .5), L, gain=.8, room=.2)
k.put("music", k.synth([45, 57, 61, 64, 69, 76], 1.0, (400, 4200), .5, .004, .6, .1, 5), L, 1., hall=.4); k.put("music", k.pad([45, 57, 64, 69, 73], 1.0, (2200, 500), .05, .6), L, 1.2, hall=.4)
fx(k.air(.45, 1500, 6000, .5, (1, 1.6), (-.2, .5)), T["name"] + 1, gain=.5, room=.2)
for i, m in enumerate((81, 85, 88)): fx(k.bell(m, 1.8, .3), T["tag"] + 6 * i, "the tagline" if i == 0 else None, gain=.3, pan=(-.4, .4, 0)[i], hall=.55)

k.sidechain("music", kicks, .4); k.audible(cues, against=("music", "bass", "drums")); k.write(sys.argv[1], {"bass": .8}, end=.25)
