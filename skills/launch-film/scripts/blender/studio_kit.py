"""Studio kit: soft, tactile 3D product scenes in Blender Cycles, from code. No downloaded models.

  blender -b --factory-startup -P my_scenes.py -- stills            (see studio-example.py)

Convention: x = right, z = up, the camera looks along +y, the floor is z = 0. Sizes are in units; a word is about 2-4 units tall.
Everything returns a Blender object you can move, rotate, scale and `animate`. Call `reset()` first in every scene.
"""
import bmesh, bpy, math, os
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
INTER = os.path.normpath(os.path.join(HERE, "../../starter/project/public/fonts/InterVariable.ttf"))
_scene = lambda: bpy.context.scene


# ---------- scene ----------
def rgb(hex_):
    v = [int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v)

def reset(size=(1920, 1080), samples=96, world="#FFFFFF", strength=.45):
    """Empty scene, Cycles on the best GPU found, neutral colour management (brand colours stay themselves)."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = _scene(); s.render.engine = "CYCLES"; c = s.cycles
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "METAL", "HIP", "ONEAPI"):
        try: prefs.compute_device_type = kind
        except TypeError: continue
        prefs.get_devices(); found = [d for d in prefs.devices if d.type == kind]
        if found:
            for d in prefs.devices: d.use = d.type == kind
            c.device = "GPU"; c.denoising_use_gpu = True; break
    c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .015
    c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 8; c.sample_clamp_indirect = 6
    s.render.resolution_x, s.render.resolution_y = size; s.render.fps = 60
    s.render.use_persistent_data = True; s.view_settings.view_transform = "Khronos PBR Neutral"
    w = bpy.data.worlds.new("world"); s.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]
    b.inputs[0].default_value = (*rgb(world), 1); b.inputs[1].default_value = strength

def add(obj): _scene().collection.objects.link(obj); return obj

def _mesh(bm, name, mat, smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if mat: me.materials.append(mat)
    for p in me.polygons: p.use_smooth = smooth
    return add(bpy.data.objects.new(name, me))

def group(*objs, name="group"):
    e = add(bpy.data.objects.new(name, None))
    for o in objs: o.parent = e
    return e

def material(color, rough=.32, coat=.2, metal=0., soft=0., pores=None, bump=.4, clear=0.):
    """Plastic by default. metal=.9 for rails; soft=.05-.25 lets light into skin, fruit, wax; pores=17 dimples the surface; clear=1 is water or glass."""
    m = bpy.data.materials.new("m" + color); m.use_nodes = True; t = m.node_tree; n = t.nodes["Principled BSDF"]; i = n.inputs
    i["Base Color"].default_value = (*rgb(color), 1); i["Roughness"].default_value = rough; i["Metallic"].default_value = metal
    i["Coat Weight"].default_value = coat; i["Coat Roughness"].default_value = .08
    if clear: i["Transmission Weight"].default_value = clear; i["IOR"].default_value = 1.33
    if soft: i["Subsurface Weight"].default_value = soft; i["Subsurface Radius"].default_value = (.35, .18, .1); i["Subsurface Scale"].default_value = .25
    if pores:
        co, vo, mr, b = (t.nodes.new("ShaderNode" + k) for k in ("TexCoord", "TexVoronoi", "MapRange", "Bump"))
        vo.inputs["Scale"].default_value = pores; mr.inputs["From Max"].default_value = .38; mr.interpolation_type = "SMOOTHSTEP"
        b.inputs["Strength"].default_value = bump; b.inputs["Distance"].default_value = .03
        t.links.new(co.outputs["Object"], vo.inputs["Vector"]); t.links.new(vo.outputs["Distance"], mr.inputs["Value"])
        t.links.new(mr.outputs[0], b.inputs["Height"]); t.links.new(b.outputs[0], i["Normal"])
    return m

def plate(color, back=7, bleed=False):
    """Seamless matt studio floor + wall in one colour. bleed=False: the plate does not tint white objects standing on it.
    The colour is pre-corrected for the view transform, which darkens the lowest channel of deep colours. Light still shades it: sample the still."""
    bm = bmesh.new(); R, W = 5, 60
    prof = [(-40, 0)] + [(back - R + R * math.sin(a * math.pi / 40), R - R * math.cos(a * math.pi / 40)) for a in range(21)] + [(back, 60)]
    L, Q = ([bm.verts.new((x, y, z)) for y, z in prof] for x in (-W, W))
    for a in range(len(prof) - 1): bm.faces.new((L[a], Q[a], Q[a + 1], L[a + 1]))
    mat = material(color, 1, 0); i = mat.node_tree.nodes["Principled BSDF"].inputs; c = rgb(color); m = min(c); up = (math.sqrt(m / 6.25) if m < .04 else m + .04) - m
    i["Base Color"].default_value = (*[min(1, v + up) for v in c], 1); i["Specular IOR Level"].default_value = 0   # no lamp blotches on dark walls
    o = _mesh(bm, "plate", mat); o.visible_diffuse = bleed; return o

def light(loc, target, size, power, color="#FFFFFF", height=None):
    d = bpy.data.lights.new("light", "AREA"); d.energy = power; d.color = rgb(color); d.shape = "RECTANGLE"; d.size = size; d.size_y = height or size
    o = add(bpy.data.objects.new("light", d)); o.location = loc; o.rotation_euler = _aim(loc, target); return o

def studio(k=1., at=(0, 0, 2)):
    """One soft window upper left (shape), a tall strip on the right (long highlights), a weak front fill (true colours), a wash that keeps the wall even."""
    light((-9, -8, 13), at, 5, 1450 * k); light((8, -10, 7), at, 1.2, 260 * k, height=9); light((0, -18, 5), at, 9, 620 * k); light((5, 0, 15), (5, 8, 4), 10, 420 * k)

def _aim(loc, target): return (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

def camera(loc, target, width, focus=None, fstop=2.5):
    """`width` = units visible across the frame at the target. Leave 10% margin: camera width = subject width x 1.2."""
    d = bpy.data.cameras.new("camera"); o = add(bpy.data.objects.new("camera", d)); o.location = loc; o.rotation_euler = _aim(loc, target)
    d.lens = 36 * (Vector(target) - Vector(loc)).length / width; d.dof.use_dof = True; d.dof.aperture_fstop = fstop
    d.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length; _scene().camera = o; return o


# ---------- shapes ----------
def fuse(obj, voxel=.02, smooth=14):
    """Melt overlapping parts into one skin with soft edges. The clean way to round letters and joints (curve bevels leave dark specks)."""
    r = obj.modifiers.new("fuse", "REMESH"); r.mode = "VOXEL"; r.voxel_size = voxel; r.use_smooth_shade = True
    q = obj.modifiers.new("smooth", "SMOOTH"); q.iterations = smooth; q.factor = .5; return obj

def fillet(profile, r=.05, n=6):
    """Round the corners of a `lathe` profile. Use this instead of `fuse` for turned objects with flat rims (fuse leaves dark steps there)."""
    P = [Vector(p) for p in profile]; out = [tuple(P[0])]
    for a, b, c in zip(P, P[1:], P[2:]):
        k = min(r, (a - b).length * .45, (c - b).length * .45); u, v = b + (a - b).normalized() * k, b + (c - b).normalized() * k
        out += [tuple(u * (1 - t) ** 2 + b * (2 * t * (1 - t)) + v * t * t) for t in (i / (n - 1) for i in range(n))]
    return out + [tuple(P[-1])]

def morph(build, steps=12):
    """A shape that bends, grows or melts. build(u) returns a kit object for u = 0..1, always with the same number of points
    (same lathe profile length, same tube point count). Play it with `animate(obj, "data.shape_keys.eval_time", lambda f: grow(obj, u))`. No `fuse` on it."""
    o = build(0); o.shape_key_add(name="0")
    for i in range(1, steps + 1):
        q = build(i / steps); co = [c for v in q.data.vertices for c in v.co]; bpy.data.objects.remove(q)
        if len(co) != 3 * len(o.data.vertices): raise ValueError("morph: build(u) must keep the same number of points for every u")
        o.shape_key_add(name=str(i)).data.foreach_set("co", co)
    K = o.data.shape_keys; K.use_relative = False
    for b in K.key_blocks: b.interpolation = "KEY_LINEAR"
    o["k"] = [K.key_blocks[0].frame, K.key_blocks[-1].frame]; K.eval_time = grow(o, 0); return o
def grow(obj, u): """eval_time for shape u (0..1) of a morph."""; a, b = obj["k"]; return a + (b - a) * u

def join(*objs):
    """Merge meshes into the first one (then `fuse` it)."""
    bpy.context.view_layer.update(); a = objs[0]; bm = bmesh.new()
    for o in objs:
        me = o.data.copy(); me.transform(a.matrix_world.inverted() @ o.matrix_world); bm.from_mesh(me)
    bm.to_mesh(a.data); bm.free()
    for o in objs[1:]: bpy.data.objects.remove(o)
    return a

def outline(loops, depth, mat, edge=.04):
    """Closed (x, z) outlines, holes included, as a slab `depth` thick facing the camera."""
    cu = bpy.data.curves.new("outline", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"
    cu.extrude = max(0, depth / 2 - edge); cu.bevel_depth = edge; cu.bevel_resolution = 5; cu.offset = -edge
    for l in loops:
        s = cu.splines.new("POLY"); s.points.add(len(l) - 1); s.use_cyclic_u = True
        for p, (x, z) in zip(s.points, l): p.co = (x, z, 0, 1)
    cu.materials.append(mat); o = add(bpy.data.objects.new("outline", cu)); o.rotation_euler = (math.pi / 2, 0, 0); return o

def rounded(w, h, r, n=16):
    return [(sx * (w / 2 - r) + r * math.cos(math.radians(a + 90 * i / n)), sz * (h / 2 - r) + r * math.sin(math.radians(a + 90 * i / n)))
            for sx, sz, a in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for i in range(n + 1)]
def slab(w, h, depth, r, mat, edge=.05): return outline([rounded(w, h, r)], depth, mat, edge)
def disc(r, depth, mat, edge=.03): return outline([[(r * math.cos(a * math.pi / 60), r * math.sin(a * math.pi / 60)) for a in range(120)]], depth, mat, edge)

def capsule(w, h, mat):
    """Upright pill, w wide and h tall, centred."""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=48, radius=w / 2)
    for v in bm.verts: v.co.z += (h - w) / 2 * (1 if v.co.z > 1e-5 else -1 if v.co.z < -1e-5 else 0)
    return _mesh(bm, "capsule", mat)

def puck(rx, rz, mat, square=3.2):
    """Fat rounded disc lying flat: square=2 is an ellipsoid, 4 is nearly a cylinder with soft rims."""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=64, radius=1)
    for v in bm.verts:
        q = math.hypot(v.co.x, v.co.y); f = (q ** square + abs(v.co.z) ** square) ** (-1 / square); v.co = (v.co.x * f * rx, v.co.y * f * rx, v.co.z * f * rz)
    return _mesh(bm, "puck", mat)

def lathe(profile, mat, seg=128):
    """Turn a (radius, z) profile around z: cups, bottles, fruit, lamps, wheels. Start and end at radius 0 to close it."""
    bm = bmesh.new(); rings = [[bm.verts.new((r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), z)) for k in range(seg)] if r > 1e-6 else [bm.verts.new((0, 0, z))] for r, z in profile]
    for a, b in zip(rings, rings[1:]):
        for k in range(seg):
            q = [a[k % len(a)], a[(k + 1) % len(a)], b[(k + 1) % len(b)], b[k % len(b)]]; f = list(dict.fromkeys(q))
            if len(f) > 2: bm.faces.new(f)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return _mesh(bm, "lathe", mat)

def tube(points, radius, mat, seg=32, flat=1.):
    """Round bar through 3D points; radius = number or list (one per point); flat > 1 widens it front to back."""
    bm = bmesh.new(); P = [Vector(p) for p in points]; R = radius if isinstance(radius, (list, tuple)) else [radius] * len(P); rings = []; up = Vector((0, 1, 0))
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = up if abs(d.dot(up)) < .95 else Vector((1, 0, 0)); a = d.cross(u).normalized(); b = d.cross(a)
        rings.append([bm.verts.new(p + a * R[i] * math.cos(2 * math.pi * k / seg) + b * R[i] * flat * math.sin(2 * math.pi * k / seg)) for k in range(seg)])
    for A, B in zip(rings, rings[1:]):
        for k in range(seg): bm.faces.new((A[k], B[k], B[(k + 1) % seg], A[(k + 1) % seg]))
    bm.faces.new(rings[0]); bm.faces.new(rings[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return _mesh(bm, "tube", mat)

def _to_mesh(o):
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); return me

def text(string, size, mat, font=INTER, weight=.022, depth=.22, spacing=1.02, gaps=None, stand=True):
    """One object per letter, starting at x = 0, baseline on z = 0. stand=True lifts words with g j p q y so that their tails touch the floor
    (`group["lift"]`: raise an object that replaces a letter by the same amount, or choose words without tails; stand=False for text on objects). `.width` on the group = advance width. `size` = em size.
    gaps = {index: width}: that letter is left out and the space is `width` units, for an object that stands in for it; `slot(group, i)` says where.
    font = the brand's font file. A variable font loads at its default weight: `weight` swells it (em per side); use 0 with a real bold file."""
    vf = bpy.data.fonts.load(font, check_existing=True)
    def curve(s):
        cu = bpy.data.curves.new("text", "FONT"); cu.font = vf; cu.body = s; cu.size = size; cu.space_character = spacing; return add(bpy.data.objects.new("text", cu))
    def adv(s):   # advance incl. kerning: distance to a trailing full stop
        o = curve(s + "."); bpy.context.view_layer.update(); r = o.bound_box[6][0]; bpy.data.objects.remove(o); return r
    zero = adv(""); xs = [adv(string[:i]) - zero for i in range(len(string) + 1)]; out = []; gaps = gaps or {}
    for i, w in gaps.items():
        d = w - (xs[i + 1] - xs[i]); xs = [x + d if j > i else x for j, x in enumerate(xs)]
    for i, ch in enumerate(string):
        if ch == " " or i in gaps: continue
        o = curve(ch); o.data.extrude = depth * size / 2; me = _to_mesh(o); bpy.data.objects.remove(o)
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.transform(Matrix.Rotation(math.pi / 2, 4, "X"))
        g = _mesh(bm, "letter_" + ch, None); g.data.materials.clear(); g.data.materials.append(mat); g.location.x = xs[i]
        fuse(g, .005 * size, 30)   # swelling after fusing: thickening the curve itself leaves spikes on tight corners
        if weight: d = g.modifiers.new("weight", "DISPLACE"); d.mid_level = 0; d.strength = weight * size; bpy.context.view_layer.objects.active = g; bpy.ops.object.modifier_move_to_index(modifier="weight", index=1)
        out.append(g)
    tail = .21 * size if stand and any(c in "gjpqyQ,;" for c in string) else 0.
    for g in out: g.location.z = tail
    e = group(*out, name="text"); e["lift"] = tail; e["xs"] = xs; e["width"] = xs[-1]; return e

def centre(obj, x=0, y=0, z=0):
    """Put a text group with its middle at x (labels on buttons, titles)."""
    obj.location = (x - obj["width"] / 2 * obj.scale.x, y, z); return obj

def slot(txt, i): """(centre x, width) of letter i, in the text's own units."""; return (txt["xs"][i] + txt["xs"][i + 1]) / 2, txt["xs"][i + 1] - txt["xs"][i]

def svg(path, width, depth, mat=None):
    """The user's own logo or icon (SVG paths) as a solid, centred on its origin. mat=None keeps the file's colours."""
    before = set(bpy.data.objects); bpy.ops.import_curve.svg(filepath=path); new = [o for o in bpy.data.objects if o not in before]; bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in new for c in o.bound_box]; lo = [min(p[k] for p in pts) for k in (0, 1)]; hi = [max(p[k] for p in pts) for k in (0, 1)]; k = width / (hi[0] - lo[0]); out = []
    for j, o in enumerate(new):
        o.data.extrude = depth / 2 / k; me = _to_mesh(o); me.transform(Matrix.Rotation(math.pi / 2, 4, "X") @ Matrix.Scale(k, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, 0)) @ o.matrix_world)
        if mat: me.materials.clear(); me.materials.append(mat)
        m = add(bpy.data.objects.new("svg", me)); m.location.y = -.002 * j; out.append(m); bpy.data.objects.remove(o)
    return group(*out, name="svg")


# ---------- phone ----------
class Phone:
    """Generic phone facing the camera, centred on `obj`. screen = image or video of the app, 393x852 points (render it at 1179x2556 from React).
    `place(obj, x, y, lift)` puts an object on the glass at a screen point, `lift` units in front: rows, buttons and cards that stand out.
    Draw the Dynamic Island and status bar in the screen image. `then="after.png"` + `swap(frame, frames)` changes the screen in one frame: hide it behind a move.
    3D text on the glass: 24 points or more; smaller text belongs in the image."""
    def __init__(self, screen, height=11., frames=1, then=None):
        k = self.k = height / 880; W = 421 * k
        rail = material("#2A2B31", .28, .2, metal=.9); body = slab(W, height, .4, 69 * k, rail, .07); glass = slab(W - 5 * k, height - 5 * k, .4, 66 * k, material("#050507", .12, .6), .03); glass.location.y = -.012
        bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, 0, z)) for x, z in rounded(393 * k, 852 * k, 56 * k)]); uv = bm.loops.layers.uv.new("uv")
        for l in f.loops: l[uv].uv = (l.vert.co.x / (393 * k) + .5, l.vert.co.z / (852 * k) + .5)
        f.normal_update()
        if f.normal.y > 0: f.normal_flip()
        m = bpy.data.materials.new("screen"); m.use_nodes = True; t = m.node_tree; n = t.nodes["Principled BSDF"]; im = t.nodes.new("ShaderNodeTexImage"); im.image = bpy.data.images.load(os.path.abspath(screen))
        if im.image.source == "MOVIE": im.image_user.frame_duration = frames; im.image_user.use_auto_refresh = True
        i = n.inputs; i["Base Color"].default_value = (.01, .01, .012, 1); i["Emission Strength"].default_value = .93; i["Roughness"].default_value = .25; i["Coat Weight"].default_value = .1; i["Specular IOR Level"].default_value = .25
        t.links.new(im.outputs[0], i["Emission Color"]); self.mix = None
        if then:
            b = t.nodes.new("ShaderNodeTexImage"); b.image = bpy.data.images.load(os.path.abspath(then)); a = self.mix = t.nodes.new("ShaderNodeMixRGB"); a.inputs[0].default_value = 0
            t.links.new(im.outputs[0], a.inputs[1]); t.links.new(b.outputs[0], a.inputs[2]); t.links.new(a.outputs[0], i["Emission Color"])
        face = _mesh(bm, "screen", m, False); face.location.y = -.228; keys = []
        for sx, y, h in ((-1, 169, 40), (-1, 239, 63), (-1, 321, 65), (1, 263, 95)):
            b = slab(.05, h * k, .12, .02, rail, .01); b.location = (sx * (W / 2 + .012), 0, (426 - y - h / 2) * k); keys.append(b)
        self.obj = group(body, glass, face, *keys, name="phone")
    def swap(self, frame, frames): animate(self.mix.inputs[0], "default_value", lambda f: float(f >= frame), frames)
    def place(self, obj, x, y, lift=.3): obj.parent = self.obj; obj.location = ((x - 196.5) * self.k, -.23 - lift, (426 - y) * self.k); return obj


# ---------- motion: same curves as starter/launch/motion.ts ----------
CURVE = dict(soft=(.34, 0, .66, 1), whip=(1, 0, 0, 1), accelerate=(.99, 0, .67, 1), settle=(.04, 0, 0, 1), travel=(.76, 0, .24, 1), ui=(.2, .8, .2, 1))
def ease(t, name="settle"):
    if t <= 0: return 0.
    if t >= 1: return 1.
    x1, y1, x2, y2 = CURVE[name]; b = lambda p, q, u: 3 * p * u * (1 - u) ** 2 + 3 * q * u * u * (1 - u) + u ** 3; lo, hi = 0., 1.
    for _ in range(40):
        m = (lo + hi) / 2
        if b(x1, x2, m) < t: lo = m
        else: hi = m
    return b(y1, y2, (lo + hi) / 2)
def tween(f, a, b, v0, v1, curve="settle"): return v0 + (v1 - v0) * ease((f - a) / (b - a), curve)

def animate(obj, prop, fn, frames):
    """Bake obj.prop = fn(frame) on every frame: fn returns a number or a tuple. Several overlapping tweens can live in one fn.
    prop: location, rotation_euler, scale, or a data path such as data.dof.focus_distance."""
    owner, _, name = prop.rpartition("."); target = obj.path_resolve(owner) if owner else obj
    for f in range(-1, frames + 1): setattr(target, name, fn(f)); target.keyframe_insert(name, frame=f)

def look(cam, loc, target, frames):
    """Camera move: loc(f) and target(f) -> points. Aim and focus follow the target."""
    animate(cam, "location", loc, frames); animate(cam, "rotation_euler", lambda f: _aim(loc(f), target(f)), frames)
    animate(cam, "data.dof.focus_distance", lambda f: (Vector(target(f)) - Vector(loc(f))).length, frames)


# ---------- output ----------
def bake():
    """Freeze modifiers into plain meshes, so letters and fused shapes are not rebuilt on every frame."""
    for o in [o for o in _scene().objects if o.type == "MESH" and o.modifiers and not o.data.shape_keys]:
        me = _to_mesh(o); o.modifiers.clear(); o.data = me

def still(path, frame=0):
    bake(); s = _scene(); s.frame_set(frame); s.render.image_settings.file_format = "PNG"; s.render.filepath = os.path.abspath(path); bpy.ops.render.render(write_still=True)

def sequence(folder, start, end, blur=.5, step=1):
    """PNG frames start..end with real shutter blur (.5 = 180 degrees). Skips frames already there, so it can be stopped and resumed."""
    bake(); s = _scene(); s.render.use_motion_blur = blur > 0; s.render.motion_blur_shutter = blur; s.render.motion_blur_position = "CENTER"
    s.render.use_overwrite = False; s.render.use_placeholder = True; s.render.image_settings.file_format = "PNG"
    s.frame_start, s.frame_end, s.frame_step = start, end, step; s.render.filepath = os.path.join(os.path.abspath(folder), "f_####"); bpy.ops.render.render(animation=True)
