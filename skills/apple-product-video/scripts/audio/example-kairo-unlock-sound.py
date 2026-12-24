"""A score script for KairoUnlock (4.8 s), as a pattern for your own film. Frames and reasons come from the film's cue sheet, so picture and sound cannot drift apart.
  python3 scripts/audio/example-kairo-unlock-sound.py out.wav        (from the skill folder; needs numpy, scipy, ffmpeg)"""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here); root = os.path.join(here, "..", ".."); from soundkit import Kit
q = json.load(open(f"{root}/starter/launch/kairo-unlock.cues.json")); k = Kit(q["frames"], f"{root}/starter/project/public/sfx"); B = q["beat"]; at = {c["why"]: c["f"] for c in q["cues"]}; cues = []
def fx(x, f, why=None, **o):
    k.put("fx", x, f, **o)
    if why: cues.append((f, why))
phone, opens, card = at["cut to the phone"], at["lock opens"], at["cut to the unlocked card"]

# 1. three payments land, each from its own side; the gauge is a real mechanism, one small tick per line
CH = [(0, 38, [62, 65, 69]), (phone, 34, [62, 65, 70]), (6 * B, 31, [62, 67, 70]), (8 * B, 33, [61, 64, 69]), (card, 38, [62, 66, 69])]      # the chord moves, the last one is the only major one
for i, w in enumerate(("salary lands", "refund lands", "round-ups land")): fx(k.sample("pop", .85 + .12 * i, .25), at[w], w, gain=.7, pan=(-.6, .6, 0)[i], room=.25); fx(k.bell(74 + (0, 3, 7)[i], 1.1, .5), at[w], gain=.3, pan=(-.6, .6, 0)[i], hall=.35)
keys = k.slices("foley-mech-type", .05)
for group in q["ticks"]:
    for i, f in enumerate(group["frames"]): fx(keys[i % len(keys)], f, gain=.2 + .1 * (i % 4 == 0), pan=-.4 + .8 * i / len(group["frames"]), room=.1)
fx(k.sample("latch", 1.1, .2), at["gauge reaches the last line"], "gauge reaches the last line", gain=.5, room=.2)

# 2. the cut to the phone has weight; a pulse waits for the lock
fx(k.boom(44, .8), phone, "cut to the phone", gain=.6); fx(k.sample("thud", 1, .4), phone, gain=.7, room=.2)
for i, (f, base, ch) in enumerate(CH):
    d = ((CH[i + 1][0] if i < 4 else q["frames"]) - f) / 60; k.put("music", k.pad(ch, d, (500, 1400) if i < 4 else (2600, 900), .12 if i < 4 else .01, .3), f, .9, hall=.3)
    k.put("bass", k.synth([base], d * .8, (120, 700), .2, .005, .1, .04, 2, 0, .8), f, .6)
kicks = [b * B for b in q["kicks"]]
for f in kicks: k.put("drums", k.kick(), f, .7)
fx(k.sample("click", 1, .15), at["lock lights up"], "lock lights up", gain=.8, room=.2); fx(k.sample("latch", .9, .3), opens, "lock opens", gain=1., room=.3)
for i, m in enumerate((74, 78, 81)): fx(k.bell(m, 1.5, .5), opens + 3 * i, gain=.35, pan=(-.3, 0, .3)[i], hall=.4)
fx(k.air(.62, 300, 6000, .5, (2.4, .3), (-.5, 0)), card - 37, gain=.4)

# 3. the unlocked card: the biggest hit and the full chord, then the money lands on its total
fx(k.boom(37, 1.3), card, "cut to the unlocked card", gain=.9); fx(k.sample("thud", .75, .6), card, gain=1.6, room=.25); fx(k.sample("click", .7, .15), card, gain=1.1, room=.3)
k.put("music", k.synth([50, 57, 62, 66, 69], .9, (400, 4000), .4, .004, .4, .1, 5), card, 1., hall=.35)
f = at["money reaches the total"]; fx(k.bell(86, .5, .6), f, "money reaches the total", gain=.6, hall=.3); fx(k.sample("pop", 1.3, .2), f, gain=.6)

k.sidechain("music", kicks, .4); k.audible(cues, against=("music", "bass", "drums")); k.write(sys.argv[1], {"bass": .8}, end=.12)
