"""Example for studio_kit.py: a letter that becomes the thing it names, and an app with parts that stand out of the glass.

  blender -b --factory-startup -P studio-example.py -- stills out/ [screen.png]     two stills, a few seconds on a GPU
  blender -b --factory-startup -P studio-example.py -- word out/                    60 animated frames: the cup drops into the word
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio_kit import *
mode, out, *rest = sys.argv[sys.argv.index("--") + 1:]
CREAM, INK, RED = "#F3EDE2", "#1B1512", "#E8442E"

def cup(mat, inside):
    wall = [(0, 0), (.62, 0), (.74, .05), (.84, .25), (.92, .8), (.95, 1.5), (.93, 1.56), (.88, 1.56), (.86, 1.5), (.83, .8), (.74, .3), (0, .2)]
    body = lathe(wall, mat); a = [math.radians(-100 + 200 * i / 30) for i in range(31)]
    handle = tube([(.9 + .48 * math.cos(t), 0, .82 + .46 * math.sin(t)) for t in a], .11, mat, flat=1.25); c = fuse(join(body, handle), .02, 10)
    coffee = lathe([(0, 1.3), (.86, 1.3), (.86, 1.27), (0, 1.27)], inside); return group(c, coffee, name="cup")

def word(frames=60):
    reset(); plate(RED); studio(); white = material("#FFFFFF", .26, .4); t = text("Coffee", 4, white, gaps={1: 3.5}); x, w = slot(t, 1); W = t["width"]; t.location = (-W / 2, 0, .06)
    c = cup(material(CREAM, .24, .5), material("#3A1D10", .4, .1)); c.scale = (1.4,) * 3; X = x - W / 2 - .3
    animate(c, "location", lambda f: (X, -.2, tween(f, 4, 26, 9, .02, "accelerate") if f < 26 else .02), frames)
    animate(c, "rotation_euler", lambda f: (.30 - .3 * ease((f - 26) / 22) + .1, 0, -.6), frames)
    cam = camera((0, -20, 4), (0, 0, 1.5), W * 1.22); look(cam, lambda f: (tween(f, 0, frames, -2.6, -1.4, "soft"), -20, 5), lambda f: (0, 0, 1.75), frames)

def app(screen):
    reset(); plate(CREAM); studio(.9, (0, 0, 6)); p = Phone(screen); p.obj.location = (0, 0, 6.2); p.obj.rotation_euler = (-.08, 0, .16); k = p.k
    p.place(slab(361 * k, 92 * k, .3, 26 * k, material(RED), .1), 196.5, 330, .2); label = text("Your coffee is ready", 27 * k, material("#FFFFFF", .4, 0), depth=.12, stand=False); p.place(label, 40, 339, .36)
    camera((-3.6, -20, 7.4), (-.1, 0, 7.8), 14.5, focus=(0, -.6, 7.4), fstop=2.2)

os.makedirs(out, exist_ok=True)
if mode == "stills": word(); still(f"{out}/word.png", 59); app(rest[0]) if rest else None; rest and still(f"{out}/app.png")
if mode == "word": word(); sequence(out, 0, 59)
