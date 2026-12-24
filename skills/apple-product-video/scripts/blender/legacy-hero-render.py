#!/usr/bin/env python3
"""
apple-product-video — Cinema Studio 3D PBR Renderer (Blender 4.x / 5.x)
Auto-detects NVIDIA RTX OptiX / CUDA / Metal / HIP GPU (falls back cleanly to CPU + OIDN).

Features Apple / Octane-grade lookdev out of the box:
  - Procedural Studio Light-Tent World Shader (LightPath split: camera sees pure #000/#FFF,
    metals & glass reflect crisp overhead softbox strips + rim kickers)
  - AgX High Contrast color management + Compositor Optical Bloom (Blender 5.x & 4.x)
  - Physical Camera Depth of Field (f/2.0 - f/2.8) + Macro-to-Hero camera choreography
  - 3 parametric cinema-grade 3D hero models:
      1. --model titanium-card    Dual CNC Grade-5 brushed titanium card + orange core chamfer
                                  + gold EMV chip + NFC arcs + macro-to-hero orbit + studio floor
      2. --model iphone-16-pro    Real 3D CNC titanium iPhone 16 Pro + side buttons + Dynamic Island
                                  + UV-mapped live OLED screen (--screen) + Ceramic Shield reflection sweep
      3. --model glass-sculpture  Apple Keynote refractive smoked-glass lenses + anodized accent core
                                  + orbiting brushed-titanium rings for 3D motion-graphics intros

Usage:
  blender -b -P scripts/blender-hero-render.py -- --model titanium-card --out ./frames --frames 180 --fps 60 --width 1920 --height 1080 --samples 48
  blender -b -P scripts/blender-hero-render.py -- --model iphone-16-pro --screen ./kairo-screen.png --theme light --out ./frames --frames 150 --fps 60
  blender -b -P scripts/blender-hero-render.py -- --model glass-sculpture --out ./frames --frames 120 --fps 60
"""

import bpy
import bmesh
import math
import os
import sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def get_arg(flag, default=None):
    if flag in argv:
        idx = argv.index(flag)
        if idx + 1 < len(argv):
            return argv[idx + 1]
    return default


model_name = get_arg("--model", "titanium-card")
out_dir = get_arg("--out", "/tmp/blender_hero_frames")
total_frames = int(get_arg("--frames", "120"))
fps = int(get_arg("--fps", "60"))
res_x = int(get_arg("--width", "1920"))
res_y = int(get_arg("--height", "1080"))
samples = int(get_arg("--samples", "48"))
brand_text = get_arg("--brand", "K A I R O")
accent_hex = get_arg("--accent", "#FF5A1F").lstrip("#")
theme = get_arg("--theme", "dark")  # dark | light
shot_mode = get_arg("--shot", "hero")  # hero | macro
screen_path = get_arg("--screen", None)
backdrop_text = get_arg("--backdrop-text", None)
font_path = get_arg("--font", None)
single_frame = get_arg("--still", None)
force_cpu = "--cpu" in argv
skip_existing = "--skip-existing" in argv

accent_rgb = tuple(int(accent_hex[i : i + 2], 16) / 255.0 for i in (0, 2, 4))
os.makedirs(out_dir, exist_ok=True)


# ---------------------------------------------------------------------------
# 1. Reset Scene + Auto-Configure RTX OptiX / CUDA / Metal / CPU Cycles
# ---------------------------------------------------------------------------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"

active_device = "CPU"
if not force_cpu:
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for dev_type in ("OPTIX", "CUDA", "METAL", "HIP", "ONEAPI"):
            try:
                prefs.compute_device_type = dev_type
                prefs.get_devices()
                gpu_devs = [d for d in prefs.devices if d.type == dev_type]
                if gpu_devs:
                    for d in prefs.devices:
                        d.use = d.type == dev_type
                    scene.cycles.device = "GPU"
                    active_device = dev_type
                    break
            except Exception:
                continue
    except Exception:
        pass

if active_device == "CPU":
    scene.cycles.device = "CPU"

scene.cycles.samples = samples
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.015
scene.cycles.use_denoising = True
if active_device == "OPTIX":
    try:
        scene.cycles.denoiser = "OPTIX"
    except Exception:
        pass
scene.cycles.max_bounces = 8 if model_name == "glass-sculpture" else 6
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 5
scene.cycles.transmission_bounces = 8 if model_name == "glass-sculpture" else 4
scene.cycles.transparent_max_bounces = 6
scene.cycles.sample_clamp_indirect = 8.0

scene.render.resolution_x = res_x
scene.render.resolution_y = res_y
scene.render.resolution_percentage = 100
scene.render.fps = fps
scene.frame_start = 1
scene.frame_end = total_frames
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.compression = 15

# AgX High Contrast Color Management (Apple Keynote cinema curve)
avail_vt = [i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items]
if "AgX" in avail_vt:
    scene.view_settings.view_transform = "AgX"
    avail_looks = [i.identifier for i in scene.view_settings.bl_rna.properties["look"].enum_items]
    for desired in ("AgX - Medium High Contrast", "AgX - High Contrast", "AgX - Punchy"):
        if desired in avail_looks:
            scene.view_settings.look = desired
            break
elif "Filmic" in avail_vt:
    scene.view_settings.view_transform = "Filmic"

scene.view_settings.exposure = 0.25 if theme == "dark" else 0.05

print(f"[blender-hero-render] model={model_name} device={active_device} {res_x}x{res_y}@{fps}fps samples={samples}")


# ---------------------------------------------------------------------------
# 2. Compositor Optical Bloom (Blender 5.x compositing_node_group & 4.x)
# ---------------------------------------------------------------------------
def setup_optical_bloom(threshold=1.35, strength=0.38, size=0.62):
    if theme == "light":
        # Keep pure #FFFFFF studio plate crisp without blooming white backgrounds
        return
    try:
        if hasattr(scene, "compositing_node_group"):
            ng = bpy.data.node_groups.new("AppleCinemaBloom", "CompositorNodeTree")
            scene.compositing_node_group = ng
            ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
            rl = ng.nodes.new("CompositorNodeRLayers")
            glare = ng.nodes.new("CompositorNodeGlare")
            out = ng.nodes.new("NodeGroupOutput")
            if "Type" in glare.inputs:
                try:
                    glare.inputs["Type"].default_value = "Bloom"
                except Exception:
                    glare.inputs["Type"].default_value = "Fog Glow"
            if "Quality" in glare.inputs:
                glare.inputs["Quality"].default_value = "High"
            if "Threshold" in glare.inputs:
                glare.inputs["Threshold"].default_value = threshold
            if "Strength" in glare.inputs:
                glare.inputs["Strength"].default_value = strength
            if "Size" in glare.inputs:
                glare.inputs["Size"].default_value = size
            ng.links.new(rl.outputs["Image"], glare.inputs["Image"])
            ng.links.new(glare.outputs["Image"], out.inputs[0])
        else:
            scene.use_nodes = True
            nt = scene.node_tree
            nt.nodes.clear()
            rl = nt.nodes.new("CompositorNodeRLayers")
            glare = nt.nodes.new("CompositorNodeGlare")
            glare.glare_type = "FOG_GLOW"
            glare.quality = "HIGH"
            glare.threshold = threshold
            glare.size = 7
            comp = nt.nodes.new("CompositorNodeComposite")
            nt.links.new(rl.outputs["Image"], glare.inputs["Image"])
            nt.links.new(glare.outputs["Image"], comp.inputs["Image"])
    except Exception as e:
        print(f"[blender-hero-render] bloom skipped: {e}")


setup_optical_bloom(
    threshold=1.15 if model_name == "glass-sculpture" else 1.35,
    strength=0.45 if model_name == "glass-sculpture" else 0.34,
    size=0.68,
)


# ---------------------------------------------------------------------------
# 3. Procedural Studio Light-Tent World Shader (The Secret to Expensive Metal!)
#    Camera rays see pure #000000 (dark) or #FFFFFF (light);
#    Reflection/Transmission rays see crisp graduated studio softbox bands!
# ---------------------------------------------------------------------------
world = bpy.data.worlds.new("AppleStudioLightTent")
scene.world = world
world.use_nodes = True
wn = world.node_tree.nodes
wl = world.node_tree.links
wn.clear()

w_out = wn.new("ShaderNodeOutputWorld")
w_mix = wn.new("ShaderNodeMixShader")
lp = wn.new("ShaderNodeLightPath")

# Camera backdrop (100% pure studio void or pure Apple gallery #FFFFFF under AgX!)
bg_cam = wn.new("ShaderNodeBackground")
if theme == "light":
    bg_cam.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    bg_cam.inputs["Strength"].default_value = 4.2
else:
    bg_cam.inputs["Color"].default_value = (0.0, 0.0, 0.0, 1.0)
    bg_cam.inputs["Strength"].default_value = 0.0

# Procedural Studio Softbox Reflection Dome (for Glossy & Glass rays only!)
tex_c = wn.new("ShaderNodeTexCoord")
w_map = wn.new("ShaderNodeMapping")
sep = wn.new("ShaderNodeSeparateXYZ")
# Overhead softbox band + warm accent horizon strip
ramp_env = wn.new("ShaderNodeValToRGB")
cr = ramp_env.color_ramp
cr.interpolation = "B_SPLINE"
cr.elements[0].position = 0.0
cr.elements[0].color = (0.015, 0.018, 0.024, 1.0) if theme == "dark" else (0.72, 0.75, 0.80, 1.0)
cr.elements[1].position = 0.42
cr.elements[1].color = (0.06, 0.068, 0.082, 1.0) if theme == "dark" else (0.94, 0.95, 0.97, 1.0)
e2 = cr.elements.new(0.58)
e2.color = (
    (accent_rgb[0] * 0.55, accent_rgb[1] * 0.55, accent_rgb[2] * 0.55, 1.0)
    if theme == "dark"
    else (1.0, 1.0, 1.0, 1.0)
)
e3 = cr.elements.new(0.76)
e3.color = (0.85, 0.90, 1.0, 1.0) if theme == "dark" else (0.92, 0.94, 0.98, 1.0)
e4 = cr.elements.new(0.92)
e4.color = (1.35, 1.40, 1.50, 1.0) if theme == "dark" else (1.50, 1.52, 1.58, 1.0)

# Multiply Z with subtle X wave so metallic cylinders/chamfers catch crisp vertical studio strips
wave = wn.new("ShaderNodeTexWave")
wave.wave_type = "BANDS"
wave.bands_direction = "X"
wave.inputs["Scale"].default_value = 2.4
wave.inputs["Distortion"].default_value = 0.0
ramp_wave = wn.new("ShaderNodeValToRGB")
ramp_wave.color_ramp.elements[0].position = 0.25
ramp_wave.color_ramp.elements[0].color = (0.28, 0.28, 0.28, 1.0) if theme == "dark" else (0.75, 0.75, 0.75, 1.0)
ramp_wave.color_ramp.elements[1].position = 0.78
ramp_wave.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)

mix_col = wn.new("ShaderNodeMix")
mix_col.data_type = "RGBA"
mix_col.blend_type = "MULTIPLY"
mix_col.inputs["Factor"].default_value = 0.65

bg_refl = wn.new("ShaderNodeBackground")
bg_refl.inputs["Strength"].default_value = 1.15 if theme == "dark" else 0.95

wl.new(tex_c.outputs["Generated"], w_map.inputs["Vector"])
wl.new(w_map.outputs["Vector"], sep.inputs["Vector"])
wl.new(sep.outputs["Z"], ramp_env.inputs["Fac"])
wl.new(w_map.outputs["Vector"], wave.inputs["Vector"])
wl.new(wave.outputs["Fac"], ramp_wave.inputs["Fac"])
wl.new(ramp_env.outputs["Color"], mix_col.inputs["A"])
wl.new(ramp_wave.outputs["Color"], mix_col.inputs["B"])
wl.new(mix_col.outputs["Result"], bg_refl.inputs["Color"])

wl.new(lp.outputs["Is Camera Ray"], w_mix.inputs["Fac"])
wl.new(bg_refl.outputs["Background"], w_mix.inputs[1])
wl.new(bg_cam.outputs["Background"], w_mix.inputs[2])
wl.new(w_mix.outputs["Shader"], w_out.inputs["Surface"])


# ---------------------------------------------------------------------------
# 4. Shared Geometry, Font & Material Helpers
# ---------------------------------------------------------------------------
def resolve_font():
    candidates = [
        font_path,
        os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../starter/project/public/fonts/InterVariable.ttf"),
        "/usr/share/fonts/truetype/inter/Inter-SemiBold.ttf",
        "/usr/share/fonts/TTF/Inter-SemiBold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]
    for p in candidates:
        if p and os.path.exists(p):
            try:
                return bpy.data.fonts.load(p)
            except Exception:
                continue
    return None


def make_rounded_slab(name, width, height, radius, thickness, arc_steps=16, bevel_w=0.022, bevel_segs=5):
    mesh = bpy.data.meshes.new(f"{name}Mesh")
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    bm = bmesh.new()
    hw, hh = width * 0.5, height * 0.5
    corners = [
        (hw - radius, hh - radius, 0.0, math.pi * 0.5),
        (-(hw - radius), hh - radius, math.pi * 0.5, math.pi),
        (-(hw - radius), -(hh - radius), math.pi, math.pi * 1.5),
        (hw - radius, -(hh - radius), math.pi * 1.5, math.pi * 2.0),
    ]
    ring = []
    for cx, cy, a0, a1 in corners:
        for i in range(arc_steps + 1):
            a = a0 + (a1 - a0) * (i / arc_steps)
            ring.append(bm.verts.new((cx + math.cos(a) * radius, cy + math.sin(a) * radius, -thickness * 0.5)))
    base_face = bm.faces.new(ring)
    ret = bmesh.ops.extrude_face_region(bm, geom=[base_face])
    extruded_verts = [g for g in ret["geom"] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=extruded_verts, vec=(0.0, 0.0, thickness))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    if bevel_w > 0:
        bv = obj.modifiers.new("ChamferBevel", "BEVEL")
        bv.width = bevel_w
        bv.segments = bevel_segs
        bv.limit_method = "ANGLE"
        bv.angle_limit = math.radians(35)
        wn_mod = obj.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL")
        wn_mod.keep_sharp = False

    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()
    obj.select_set(False)
    return obj


def make_brushed_titanium_mat(name, base_rgb=(0.14, 0.148, 0.162), rough_lo=0.14, rough_hi=0.30, brush_axis="X"):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nodes, links = nt.nodes, nt.links
    nodes.clear()
    out_n = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (*base_rgb, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.97
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.28
        bsdf.inputs["Coat Roughness"].default_value = 0.09

    tc = nodes.new("ShaderNodeTexCoord")
    mp = nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (3.0, 260.0, 3.0) if brush_axis == "X" else (260.0, 3.0, 3.0)
    ns = nodes.new("ShaderNodeTexNoise")
    ns.inputs["Scale"].default_value = 4.2
    ns.inputs["Detail"].default_value = 9.0
    ns.inputs["Roughness"].default_value = 0.62

    rmp = nodes.new("ShaderNodeValToRGB")
    rmp.color_ramp.elements[0].position = 0.28
    rmp.color_ramp.elements[0].color = (rough_lo, rough_lo, rough_lo, 1.0)
    rmp.color_ramp.elements[1].position = 0.74
    rmp.color_ramp.elements[1].color = (rough_hi, rough_hi, rough_hi, 1.0)

    bmp = nodes.new("ShaderNodeBump")
    bmp.inputs["Strength"].default_value = 0.025
    bmp.inputs["Distance"].default_value = 0.0035

    links.new(tc.outputs["Object"], mp.inputs["Vector"])
    links.new(mp.outputs["Vector"], ns.inputs["Vector"])
    links.new(ns.outputs["Fac"], rmp.inputs["Fac"])
    links.new(rmp.outputs["Color"], bsdf.inputs["Roughness"])
    links.new(ns.outputs["Fac"], bmp.inputs["Height"])
    links.new(bmp.outputs["Normal"], bsdf.inputs["Normal"])
    links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])
    return mat


def add_area_light(name, loc, target_loc, energy, color, sx, sy, spread_deg=85):
    ldata = bpy.data.lights.new(name=name, type="AREA")
    ldata.energy = energy
    ldata.color = color
    ldata.shape = "RECTANGLE"
    ldata.size = sx
    ldata.size_y = sy
    if hasattr(ldata, "spread"):
        ldata.spread = math.radians(spread_deg)
    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    scene.collection.objects.link(lobj)
    lobj.location = loc
    direction = Vector(target_loc) - Vector(loc)
    lobj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return lobj


def aim_object_at(obj, target_pt):
    # Strictly upright world-+Y camera/light basis (zero 180-deg roll flips near Z axis!)
    from mathutils import Matrix
    forward = (Vector(target_pt) - obj.location).normalized()
    world_up = Vector((0.0, 1.0, 0.0))
    if abs(forward.dot(world_up)) > 0.99:
        world_up = Vector((0.0, 0.0, 1.0))
    right = forward.cross(world_up).normalized()
    up = right.cross(forward).normalized()
    rot_mat = Matrix((
        (right.x, up.x, -forward.x),
        (right.y, up.y, -forward.y),
        (right.z, up.z, -forward.z),
    ))
    obj.rotation_euler = rot_mat.to_euler()


def ease_snap_coast(t):
    return 1.0 - math.pow(1.0 - max(0.0, min(1.0, t)), 3.2)


def ease_in_out_cubic(t):
    t = max(0.0, min(1.0, t))
    return 4 * t * t * t if t < 0.5 else 1 - math.pow(-2 * t + 2, 3) / 2


# ---------------------------------------------------------------------------
# 5. MODEL 1: DUAL CNC GRADE-5 TITANIUM CARD (Macro-to-Hero + Floor Reflection)
# ---------------------------------------------------------------------------
def build_titanium_card_scene():
    # Primary Hero Card (4.28 x 2.70 x 0.12)
    card = make_rounded_slab("TitaniumCardHero", 4.28, 2.70, 0.24, 0.12, arc_steps=16, bevel_w=0.024, bevel_segs=5)
    mat_ti = make_brushed_titanium_mat("Grade5Titanium", (0.15, 0.156, 0.172), 0.13, 0.29)
    card.data.materials.append(mat_ti)

    # Machined Anodized Signal-Orange Inner Core Edge Stripe (visible on the 3D chamfer edge!)
    core_stripe = make_rounded_slab("AnodizedOrangeCore", 4.292, 2.712, 0.242, 0.022, arc_steps=16, bevel_w=0.004, bevel_segs=2)
    mat_core = bpy.data.materials.new("AnodizedCoreMat")
    mat_core.use_nodes = True
    cbsdf = mat_core.node_tree.nodes.get("Principled BSDF")
    cbsdf.inputs["Base Color"].default_value = (*accent_rgb, 1.0)
    cbsdf.inputs["Metallic"].default_value = 0.85
    cbsdf.inputs["Roughness"].default_value = 0.18
    if "Emission Color" in cbsdf.inputs:
        cbsdf.inputs["Emission Color"].default_value = (*accent_rgb, 1.0)
        cbsdf.inputs["Emission Strength"].default_value = 1.65
    core_stripe.data.materials.append(mat_core)
    core_stripe.parent = card

    # Precision Champagne-Gold EMV Chip + Micro-Contact Grooves
    mat_chip = bpy.data.materials.new("ChampagneGoldChip")
    mat_chip.use_nodes = True
    chbsdf = mat_chip.node_tree.nodes.get("Principled BSDF")
    chbsdf.inputs["Base Color"].default_value = (0.76, 0.64, 0.44, 1.0)
    chbsdf.inputs["Metallic"].default_value = 0.99
    chbsdf.inputs["Roughness"].default_value = 0.16
    if "Coat Weight" in chbsdf.inputs:
        chbsdf.inputs["Coat Weight"].default_value = 0.35
        chbsdf.inputs["Coat Roughness"].default_value = 0.06

    chip = make_rounded_slab("EMVChip", 0.60, 0.46, 0.06, 0.016, arc_steps=10, bevel_w=0.006, bevel_segs=3)
    chip.location = (-1.32, 0.06, 0.060)
    chip.data.materials.append(mat_chip)
    chip.parent = card

    mat_groove = bpy.data.materials.new("ChipGrooveDark")
    mat_groove.use_nodes = True
    gbsdf = mat_groove.node_tree.nodes.get("Principled BSDF")
    gbsdf.inputs["Base Color"].default_value = (0.02, 0.02, 0.025, 1.0)
    gbsdf.inputs["Roughness"].default_value = 0.55

    for gx, gy, sx, sy in [
        (-1.42, 0.06, 0.012, 0.43),
        (-1.22, 0.06, 0.012, 0.43),
        (-1.52, 0.16, 0.19, 0.012),
        (-1.52, -0.04, 0.19, 0.012),
        (-1.12, 0.16, 0.19, 0.012),
        (-1.12, -0.04, 0.19, 0.012),
    ]:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(gx, gy, 0.069))
        g = bpy.context.active_object
        g.scale = (sx, sy, 0.004)
        bpy.ops.object.transform_apply(scale=True)
        g.data.materials.append(mat_groove)
        g.parent = card

    # Laser-Etched Contactless NFC Wave Arcs next to EMV Chip
    mat_etch = bpy.data.materials.new("LaserEtchedSilver")
    mat_etch.use_nodes = True
    ebsdf = mat_etch.node_tree.nodes.get("Principled BSDF")
    ebsdf.inputs["Base Color"].default_value = (0.86, 0.88, 0.92, 1.0)
    ebsdf.inputs["Metallic"].default_value = 0.94
    ebsdf.inputs["Roughness"].default_value = 0.18

    for r_idx, rad in enumerate((0.10, 0.16, 0.22)):
        curve_data = bpy.data.curves.new(f"NFCArc_{r_idx}", "CURVE")
        curve_data.dimensions = "3D"
        curve_data.bevel_depth = 0.007
        curve_data.bevel_resolution = 3
        spline = curve_data.splines.new("POLY")
        pts = 12
        spline.points.add(pts - 1)
        for i in range(pts):
            ang = math.radians(-42 + 84 * (i / (pts - 1)))
            spline.points[i].co = (-0.86 + math.cos(ang) * rad, 0.06 + math.sin(ang) * rad, 0.064, 1.0)
        arc_obj = bpy.data.objects.new(f"NFCArcObj_{r_idx}", curve_data)
        scene.collection.objects.link(arc_obj)
        arc_obj.data.materials.append(mat_etch)
        arc_obj.parent = card

    # Laser-Etched 3D Brand Wordmark (using Inter font!)
    loaded_font = resolve_font()
    bpy.ops.object.text_add(location=(-1.66, 0.88, 0.062))
    txt = bpy.context.active_object
    txt.data.body = brand_text
    txt.data.size = 0.24
    txt.data.extrude = 0.005
    txt.data.bevel_depth = 0.002
    if loaded_font:
        txt.data.font = loaded_font
    txt.data.materials.append(mat_etch)
    txt.parent = card

    # Micro-Etched Titanium Spec Line at bottom-left
    bpy.ops.object.text_add(location=(-1.66, -1.04, 0.062))
    sub = bpy.context.active_object
    sub.data.body = "GRADE-5 TITANIUM  ·  TREASURY 001"
    sub.data.size = 0.085
    sub.data.extrude = 0.003
    if loaded_font:
        sub.data.font = loaded_font
    sub.data.materials.append(mat_etch)
    sub.parent = card

    # Recessed Glowing Sapphire Signal-Orange Dot
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.068, depth=0.016, location=(1.68, 0.94, 0.060))
    dot = bpy.context.active_object
    mat_dot = bpy.data.materials.new("SapphireAccentDot")
    mat_dot.use_nodes = True
    dbsdf = mat_dot.node_tree.nodes.get("Principled BSDF")
    dbsdf.inputs["Base Color"].default_value = (*accent_rgb, 1.0)
    dbsdf.inputs["Roughness"].default_value = 0.08
    if "Emission Color" in dbsdf.inputs:
        dbsdf.inputs["Emission Color"].default_value = (*accent_rgb, 1.0)
        dbsdf.inputs["Emission Strength"].default_value = 4.8
    dot.data.materials.append(mat_dot)
    dot.parent = card

    # Secondary Obsidian Shadow Card fanned behind in shallow bokeh!
    card_back = make_rounded_slab("TitaniumCardShadow", 4.28, 2.70, 0.24, 0.11, arc_steps=14, bevel_w=0.022, bevel_segs=4)
    mat_back = make_brushed_titanium_mat("ObsidianCarbonCard", (0.045, 0.048, 0.055), 0.20, 0.36)
    card_back.data.materials.append(mat_back)

    # Optional Apple "iPhone 18 PRO"-style Giant Architectural 3D Metallic Backdrop Letters spanning BEYOND both sides of the card!
    backdrop_obj = None
    if backdrop_text:
        bpy.ops.object.text_add(location=(0.0, -0.95, -3.4))
        backdrop_obj = bpy.context.active_object
        backdrop_obj.data.body = backdrop_text
        backdrop_obj.data.align_x = "CENTER"
        backdrop_obj.data.size = 3.25
        backdrop_obj.data.space_character = 1.32
        backdrop_obj.data.extrude = 0.28
        backdrop_obj.data.bevel_depth = 0.036
        backdrop_obj.data.bevel_resolution = 5
        if loaded_font:
            backdrop_obj.data.font = loaded_font
        mat_bd = make_brushed_titanium_mat("AppleProBackdropMetal", (0.36, 0.38, 0.42), 0.14, 0.26)
        backdrop_obj.data.materials.append(mat_bd)
        # Dedicated sculptural grazing rim light illuminating the giant 3D letters cleanly
        add_area_light("BackdropSculptRim", (0.0, 5.2, 0.6), (0.0, -0.1, -3.4), 1650, (0.94, 0.96, 1.0), 15.0, 1.4, 72)
        add_area_light("BackdropWarmEdge", (5.5, -1.8, -1.2), (0.0, -0.2, -3.4), 920, accent_rgb, 6.0, 2.2, 75)

    # Subtle Mirror-Matte Obsidian Studio Floor catching real-time orange rim reflection!
    bpy.ops.mesh.primitive_plane_add(size=45.0, location=(0.0, -2.55, 0.0))
    floor = bpy.context.active_object
    floor.rotation_euler = (math.radians(90), 0.0, 0.0)
    mat_floor = bpy.data.materials.new("ObsidianStudioFloor")
    mat_floor.use_nodes = True
    fbsdf = mat_floor.node_tree.nodes.get("Principled BSDF")
    fbsdf.inputs["Base Color"].default_value = (0.008, 0.009, 0.012, 1.0)
    fbsdf.inputs["Metallic"].default_value = 0.25
    fbsdf.inputs["Roughness"].default_value = 0.14
    floor.data.materials.append(mat_floor)

    # 5-Light Apple Studio Rig (Crisp overhead grazing strip + dual orange bevel kickers + cool rim)
    key_strip = add_area_light("KeyOverheadStrip", (-4.8, 4.2, 6.2), (0, 0, 0), 620, (0.97, 0.98, 1.0), 8.5, 1.8, 70)
    rim_top = add_area_light("OrangeTopKicker", (0.0, 4.0, 1.4), (0, 0.5, 0), 1150, accent_rgb, 6.8, 0.28, 65)
    rim_right = add_area_light("OrangeRightKicker", (4.6, 0.4, 1.0), (1.0, 0, 0), 780, accent_rgb, 0.32, 4.2, 70)
    rim_cool = add_area_light("CoolLeftEdge", (-4.8, -2.2, 2.2), (-0.5, 0, 0), 260, (0.76, 0.86, 1.0), 3.6, 0.8, 80)
    chip_spark = add_area_light("GoldChipSpark", (-2.6, 1.8, 4.8), (-1.3, 0.1, 0), 180, (1.0, 0.94, 0.84), 1.4, 1.4, 55)

    # 85mm Cinema Camera with Physical f/2.2 Depth of Field!
    cam_data = bpy.data.cameras.new("CinemaCam")
    cam_data.lens = 85.0
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = 2.2
    cam_obj = bpy.data.objects.new("CinemaCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def set_pose(f):
        t = (f - 1) / max(1, total_frames - 1)
        p = ease_snap_coast(t)
        # Macro-to-Hero Camera Choreography (100% upright, zero clipped corners!):
        # Starts close over the chamfer/EMV chip (z=10.6) -> sweeps back to commanding 3/4 hero (z=17.4)
        cam_x = -1.25 * (1.0 - p) + 0.08 * math.sin(t * math.pi)
        cam_y = -0.18 * (1.0 - p) + 0.04 * p
        cam_z = 10.6 * (1.0 - p) + 17.4 * p
        cam_obj.location = (cam_x, cam_y, cam_z)
        look_target = Vector((-0.65 * (1.0 - p), -0.02, 0.0))
        aim_object_at(cam_obj, look_target)
        cam_data.dof.focus_distance = (cam_obj.location - Vector((-0.85 * (1.0 - p), 0.0, 0.06))).length

        # Hero Card smooth keynote orbit (upright readable typography!)
        card.rotation_euler = (
            math.radians(18.0 * (1.0 - p) + 5.5 * p + 2.0 * math.sin(t * math.pi)),
            math.radians(-34.0 * (1.0 - p) + 11.0 * p),
            math.radians(6.0 * (1.0 - p) - 1.5 * p),
        )
        card.location = (0.0, 0.08 * math.sin(t * math.pi), 0.0)

        # Secondary shadow card fanned cleanly behind in shallow bokeh
        card_back.location = (0.85 * p + 0.38, -0.28 * p - 0.12, -1.45)
        card_back.rotation_euler = (
            math.radians(12.0 * (1.0 - p) + 7.5 * p),
            math.radians(-20.0 * (1.0 - p) + 18.0 * p),
            math.radians(-9.0 * p - 3.5),
        )

        # Physical studio softbox & world light-tent rotation glide across brushed metal!
        key_strip.location = (-5.8 + 11.6 * t, 4.2 - 1.6 * t, 6.2)
        aim_object_at(key_strip, (0.0, 0.0, 0.0))
        rim_top.location.x = -2.6 + 5.2 * t
        chip_spark.location.x = -3.4 + 4.8 * t
        w_map.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(-28 + 62 * t))

    return set_pose


# ---------------------------------------------------------------------------
# 6. MODEL 2: TRUE 3D CNC TITANIUM iPHONE 16 PRO (Live OLED Screen + Glass Sweep)
# ---------------------------------------------------------------------------
def build_iphone_scene():
    # Exact iPhone 16 Pro proportions (2.15 x 4.48 x 0.255)
    phone = make_rounded_slab("iPhone16ProChassis", 2.15, 4.48, 0.34, 0.255, arc_steps=18, bevel_w=0.042, bevel_segs=6)
    mat_frame = make_brushed_titanium_mat(
        "NaturalTitaniumFrame",
        (0.24, 0.245, 0.258) if theme == "light" else (0.17, 0.176, 0.19),
        0.15,
        0.28,
        brush_axis="Y",
    )
    phone.data.materials.append(mat_frame)

    # Dark anodized inner display bezel
    bezel = make_rounded_slab("DisplayBezel", 2.02, 4.35, 0.29, 0.028, arc_steps=16, bevel_w=0.008, bevel_segs=3)
    bezel.location = (0.0, 0.0, 0.120)
    mat_bezel = bpy.data.materials.new("DeepBlackBezel")
    mat_bezel.use_nodes = True
    bbsdf = mat_bezel.node_tree.nodes.get("Principled BSDF")
    bbsdf.inputs["Base Color"].default_value = (0.006, 0.007, 0.009, 1.0)
    bbsdf.inputs["Roughness"].default_value = 0.06
    if "Coat Weight" in bbsdf.inputs:
        bbsdf.inputs["Coat Weight"].default_value = 1.0
        bbsdf.inputs["Coat Roughness"].default_value = 0.02
    bezel.data.materials.append(mat_bezel)
    bezel.parent = phone

    # 3D Physical Side Buttons (Power on right; Action + Vol Up + Vol Down on left)
    for bname, bx, by, bh in [
        ("PowerButton", 1.088, 0.42, 0.62),
        ("ActionButton", -1.088, 1.18, 0.24),
        ("VolUpButton", -1.088, 0.68, 0.44),
        ("VolDownButton", -1.088, 0.12, 0.44),
    ]:
        btn = make_rounded_slab(bname, 0.055, bh, 0.020, 0.075, arc_steps=8, bevel_w=0.008, bevel_segs=3)
        btn.location = (bx, by, 0.0)
        btn.data.materials.append(mat_frame)
        btn.parent = phone

    # Live OLED Display Mesh with clean 0..1 planar UVs!
    sw, sh, sr = 1.93, 4.24, 0.25
    scr_mesh = bpy.data.meshes.new("OLEDScreenMesh")
    scr = bpy.data.objects.new("OLEDScreen", scr_mesh)
    scene.collection.objects.link(scr)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    hw, hh = sw * 0.5, sh * 0.5
    corners = [
        (hw - sr, hh - sr, 0.0, math.pi * 0.5),
        (-(hw - sr), hh - sr, math.pi * 0.5, math.pi),
        (-(hw - sr), -(hh - sr), math.pi, math.pi * 1.5),
        (hw - sr, -(hh - sr), math.pi * 1.5, math.pi * 2.0),
    ]
    verts = []
    for cx, cy, a0, a1 in corners:
        for i in range(15):
            a = a0 + (a1 - a0) * (i / 14)
            verts.append(bm.verts.new((cx + math.cos(a) * sr, cy + math.sin(a) * sr, 0.0)))
    face = bm.faces.new(verts)
    for loop in face.loops:
        vx, vy, _ = loop.vert.co
        loop[uv_layer].uv = ((vx + hw) / sw, (vy + hh) / sh)
    bm.to_mesh(scr_mesh)
    bm.free()
    scr.location = (0.0, 0.0, 0.136)
    scr.parent = phone

    mat_scr = bpy.data.materials.new("SuperRetinaOLED")
    mat_scr.use_nodes = True
    snt = mat_scr.node_tree
    sn, sl = snt.nodes, snt.links
    sn.clear()
    s_out = sn.new("ShaderNodeOutputMaterial")
    s_bsdf = sn.new("ShaderNodeBsdfPrincipled")
    # Physically accurate Super Retina XDR OLED shader:
    # Black subpixel matrix (zero ambient washout!) + self-emissive crisp UI + controlled sapphire clearcoat sheen!
    s_bsdf.inputs["Base Color"].default_value = (0.01, 0.01, 0.012, 1.0)
    s_bsdf.inputs["Roughness"].default_value = 0.04
    s_bsdf.inputs["Specular IOR Level"].default_value = 0.18
    if "Coat Weight" in s_bsdf.inputs:
        s_bsdf.inputs["Coat Weight"].default_value = 0.24
        s_bsdf.inputs["Coat Roughness"].default_value = 0.035
    if screen_path and os.path.exists(screen_path):
        tex_img = sn.new("ShaderNodeTexImage")
        img = bpy.data.images.load(screen_path)
        if screen_path.lower().endswith((".mp4", ".mov", ".mkv", ".avi", ".webm")):
            img.source = "MOVIE"
            tex_img.image_user.frame_duration = total_frames + 10
            tex_img.image_user.frame_start = 1
            tex_img.image_user.frame_offset = 0
            tex_img.image_user.use_auto_refresh = True
        tex_img.image = img
        if "Emission Color" in s_bsdf.inputs:
            sl.new(tex_img.outputs["Color"], s_bsdf.inputs["Emission Color"])
            s_bsdf.inputs["Emission Strength"].default_value = 1.65
    else:
        if "Emission Color" in s_bsdf.inputs:
            s_bsdf.inputs["Emission Color"].default_value = (0.96, 0.97, 0.98, 1.0)
            s_bsdf.inputs["Emission Strength"].default_value = 1.35
    sl.new(s_bsdf.outputs["BSDF"], s_out.inputs["Surface"])
    scr.data.materials.append(mat_scr)

    # Physical Recessed Dynamic Island Pill (matte optical black so it stays razor crisp!)
    mat_island = bpy.data.materials.new("DynamicIslandMat")
    mat_island.use_nodes = True
    ibsdf = mat_island.node_tree.nodes.get("Principled BSDF")
    ibsdf.inputs["Base Color"].default_value = (0.004, 0.004, 0.005, 1.0)
    ibsdf.inputs["Roughness"].default_value = 0.14
    ibsdf.inputs["Specular IOR Level"].default_value = 0.12
    island = make_rounded_slab("DynamicIsland", 0.56, 0.165, 0.082, 0.010, arc_steps=10, bevel_w=0.002, bevel_segs=2)
    island.location = (0.0, 1.92, 0.143)
    island.data.materials.append(mat_island)
    island.parent = phone

    # Subtle Pure-White Studio Shadow Catcher Plane behind/underneath when light theme
    if theme == "light":
        bpy.ops.mesh.primitive_plane_add(size=35.0, location=(0.0, 0.0, -1.65))
        catcher = bpy.context.active_object
        catcher.is_shadow_catcher = True

    # Apple Gallery Studio Lighting (Broad overhead + diagonal glass reflection sweep softbox!)
    key_soft = add_area_light("StudioSoftboxKey", (-4.2, 3.6, 7.2), (0, 0, 0), 460 if theme == "light" else 560, (0.98, 0.99, 1.0), 7.2, 3.4, 75)
    sweep_glint = add_area_light("GlassSweepStrip", (-6.0, 1.8, 5.4), (0, 0.2, 0), 340, (1.0, 1.0, 1.0), 1.4, 8.2, 55)
    rim_warm = add_area_light("TitaniumWarmRim", (4.8, 0.6, 1.6), (0.6, 0, 0), 520 if theme == "light" else 820, accent_rgb, 0.55, 5.2, 70)
    rim_cool = add_area_light("TitaniumCoolRim", (-4.8, -0.8, 1.8), (-0.6, 0, 0), 340, (0.86, 0.92, 1.0), 0.75, 5.2, 75)

    # 90mm Telephoto Camera — --shot macro gives Apple/IntentlyBiz bold upper-78% macro framing!
    is_macro_phone = shot_mode == "macro"
    cam_data = bpy.data.cameras.new("PhoneCam")
    cam_data.lens = 90.0
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = 3.2 if is_macro_phone else 4.0
    cam_obj = bpy.data.objects.new("PhoneCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_z_base = 17.6 if is_macro_phone else 21.8
    cam_y_base = 0.32 if is_macro_phone else 0.0
    cam_obj.location = (0.0, cam_y_base, cam_z_base)
    aim_object_at(cam_obj, (0.0, cam_y_base, 0.0))
    cam_data.dof.focus_distance = cam_z_base - 0.14
    scene.camera = cam_obj

    def set_pose(f):
        t = (f - 1) / max(1, total_frames - 1)
        p = ease_snap_coast(t)
        # Arrives from sculpted 3/4 titanium bevel angle -> settles cleanly to commanding macro-hero plane
        # so the Breaking-the-Frame Liquid Glass Z-Pop peels off the live animated OLED screen!
        rx = math.radians(15.0 * (1.0 - p) + 2.2 * p)
        ry = math.radians(-24.0 * (1.0 - p) + 4.0 * math.sin((t - 0.35) * math.pi * 0.85))
        rz = math.radians(-5.0 * (1.0 - p) + 0.4 * p)
        phone.rotation_euler = (rx, ry, rz)
        y_off = (0.18 if is_macro_phone else -0.04)
        phone.location = (0.0, -0.75 * (1.0 - p) + y_off, -1.6 * (1.0 - p) + 0.50 * t)

        # Diagonal glass reflection strip sweeps physically across the OLED sapphire cover!
        sweep_glint.location = (-5.8 + 11.6 * t, 2.2 - 1.2 * t, 5.6)
        aim_object_at(sweep_glint, (0.0, 0.0, 0.14))
        key_soft.location.x = -3.8 + 5.2 * t
        w_map.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(-20 + 48 * t))

    return set_pose


# ---------------------------------------------------------------------------
# 7. MODEL 3: APPLE KEYNOTE REFRACTIVE OPTICAL GLASS & TITANIUM SCULPTURE
# ---------------------------------------------------------------------------
def build_glass_sculpture_scene():
    # Refractive Optical Smoked-Glass Shader (IOR 1.52 + Coat 1.0)
    mat_glass = bpy.data.materials.new("OpticalSmokedGlass")
    mat_glass.use_nodes = True
    gbsdf = mat_glass.node_tree.nodes.get("Principled BSDF")
    gbsdf.inputs["Base Color"].default_value = (0.94, 0.96, 1.0, 1.0)
    gbsdf.inputs["Roughness"].default_value = 0.025
    gbsdf.inputs["IOR"].default_value = 1.52
    if "Transmission Weight" in gbsdf.inputs:
        gbsdf.inputs["Transmission Weight"].default_value = 0.96
    if "Coat Weight" in gbsdf.inputs:
        gbsdf.inputs["Coat Weight"].default_value = 1.0
        gbsdf.inputs["Coat Roughness"].default_value = 0.01

    # Anodized Signal-Orange Emissive-Edged Optical Core Ring
    mat_accent = bpy.data.materials.new("OpticalAccentCore")
    mat_accent.use_nodes = True
    absdf = mat_accent.node_tree.nodes.get("Principled BSDF")
    absdf.inputs["Base Color"].default_value = (*accent_rgb, 1.0)
    absdf.inputs["Metallic"].default_value = 0.88
    absdf.inputs["Roughness"].default_value = 0.14
    if "Emission Color" in absdf.inputs:
        absdf.inputs["Emission Color"].default_value = (*accent_rgb, 1.0)
        absdf.inputs["Emission Strength"].default_value = 2.6

    mat_ti_ring = make_brushed_titanium_mat("SculptureTitaniumRing", (0.20, 0.21, 0.23), 0.12, 0.24)

    # Outer Sculpted Glass Torus Lens
    bpy.ops.mesh.primitive_torus_add(
        major_segments=96, minor_segments=48, major_radius=2.35, minor_radius=0.34, location=(0, 0, 0)
    )
    ring_outer = bpy.context.active_object
    ring_outer.scale = (1.18, 1.0, 0.72)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    ring_outer.data.materials.append(mat_glass)

    # Mid Brushed-Titanium Precision Gyro Ring
    bpy.ops.mesh.primitive_torus_add(
        major_segments=96, minor_segments=40, major_radius=1.72, minor_radius=0.075, location=(0, 0, 0)
    )
    ring_ti = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    ring_ti.data.materials.append(mat_ti_ring)

    # Inner Luminous Signal-Orange Optical Ring
    bpy.ops.mesh.primitive_torus_add(
        major_segments=96, minor_segments=36, major_radius=1.22, minor_radius=0.048, location=(0, 0, 0)
    )
    ring_core = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    ring_core.data.materials.append(mat_accent)

    # Secondary Glass Optical Lens Arc (Offset for depth refraction!)
    bpy.ops.mesh.primitive_torus_add(
        major_segments=96, minor_segments=48, major_radius=1.42, minor_radius=0.22, location=(0, 0, 0)
    )
    ring_inner_glass = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    ring_inner_glass.data.materials.append(mat_glass)

    # 3 Orbiting Micro Titanium/Accent Spheres catching specular highlights
    orbs = []
    for i, (r, mat_o) in enumerate([(0.16, mat_accent), (0.12, mat_ti_ring), (0.10, mat_glass)]):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=r, location=(0, 0, 0))
        o = bpy.context.active_object
        bpy.ops.object.shade_smooth()
        o.data.materials.append(mat_o)
        orbs.append(o)

    # Dramatic Keynote Volumetric Rim Lights
    key_l = add_area_light("GlassTopSoftbox", (-3.5, 4.2, 5.2), (0, 0, 0), 760, (0.96, 0.98, 1.0), 8.0, 1.6, 70)
    rim_a = add_area_light("GlassOrangeRim", (4.5, 2.2, 2.5), (0, 0, 0), 1450, accent_rgb, 2.2, 5.5, 65)
    rim_b = add_area_light("GlassWarmBack", (-4.2, -3.2, -2.0), (0, 0, 0), 920, (1.0, 0.52, 0.22), 4.5, 2.0, 75)
    rim_c = add_area_light("GlassCoolEdge", (-4.5, 1.2, 3.0), (0, 0, 0), 420, (0.72, 0.85, 1.0), 1.8, 5.0, 75)

    cam_data = bpy.data.cameras.new("SculptureCam")
    cam_data.lens = 70.0
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = 2.0
    cam_obj = bpy.data.objects.new("SculptureCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def set_pose(f):
        t = (f - 1) / max(1, total_frames - 1)
        p = ease_snap_coast(t)
        # Smooth cinema push-in through the refractive glass sculpture with luxurious breathing room
        cam_obj.location = (0.35 * math.sin(t * math.pi), -0.12 * (1.0 - p), 14.6 - 2.6 * p)
        aim_object_at(cam_obj, (0.0, 0.0, 0.0))
        cam_data.dof.focus_distance = cam_obj.location.length - 0.45

        ring_outer.rotation_euler = (
            math.radians(52 - 34 * p),
            math.radians(-24 + 58 * t),
            math.radians(18 + 32 * t),
        )
        ring_ti.rotation_euler = (
            math.radians(-38 + 46 * t),
            math.radians(42 - 64 * p),
            math.radians(-12 + 28 * t),
        )
        ring_core.rotation_euler = (
            math.radians(28 + 38 * t),
            math.radians(18 - 44 * t),
            math.radians(45 - 52 * p),
        )
        ring_inner_glass.rotation_euler = (
            math.radians(-62 + 52 * p),
            math.radians(-35 + 48 * t),
            math.radians(10 - 36 * t),
        )
        for i, o in enumerate(orbs):
            ang = t * math.pi * 1.45 + i * 2.15
            rad = 2.05 + i * 0.48
            o.location = (math.cos(ang) * rad, math.sin(ang) * rad * 0.58, math.sin(ang * 1.3) * 0.85)

        key_l.location.x = -4.5 + 9.0 * t
        rim_a.location.y = 3.2 - 5.2 * t
        w_map.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(-35 + 85 * t))

    return set_pose


# ---------------------------------------------------------------------------
# 7B. MODEL 4: DIETER RAMS / APPLE CNC ACOUSTIC SPEAKER MONOLITH
# ---------------------------------------------------------------------------
def build_acoustic_speaker_scene():
    is_macro = shot_mode == "macro"
    root = bpy.data.objects.new("SpeakerRigRoot", None)
    scene.collection.objects.link(root)

    # 1. Bead-Blasted CNC 6061 Silver Aluminum Shader (fine isotropic micro-blast grain!)
    mat_alu = bpy.data.materials.new("BeadBlasted6061Aluminum")
    mat_alu.use_nodes = True
    ant = mat_alu.node_tree
    an, al = ant.nodes, ant.links
    an.clear()
    a_out = an.new("ShaderNodeOutputMaterial")
    a_bsdf = an.new("ShaderNodeBsdfPrincipled")
    a_bsdf.inputs["Base Color"].default_value = (0.74, 0.755, 0.78, 1.0) if theme == "light" else (0.58, 0.60, 0.63, 1.0)
    a_bsdf.inputs["Metallic"].default_value = 0.94
    if "Coat Weight" in a_bsdf.inputs:
        a_bsdf.inputs["Coat Weight"].default_value = 0.16
        a_bsdf.inputs["Coat Roughness"].default_value = 0.12
    a_tc = an.new("ShaderNodeTexCoord")
    a_ns = an.new("ShaderNodeTexNoise")
    a_ns.inputs["Scale"].default_value = 420.0
    a_ns.inputs["Detail"].default_value = 8.0
    a_rmp = an.new("ShaderNodeValToRGB")
    a_rmp.color_ramp.elements[0].position = 0.3
    a_rmp.color_ramp.elements[0].color = (0.20, 0.20, 0.20, 1.0)
    a_rmp.color_ramp.elements[1].position = 0.75
    a_rmp.color_ramp.elements[1].color = (0.31, 0.31, 0.31, 1.0)
    a_bmp = an.new("ShaderNodeBump")
    a_bmp.inputs["Strength"].default_value = 0.018
    a_bmp.inputs["Distance"].default_value = 0.002
    al.new(a_tc.outputs["Object"], a_ns.inputs["Vector"])
    al.new(a_ns.outputs["Fac"], a_rmp.inputs["Fac"])
    al.new(a_rmp.outputs["Color"], a_bsdf.inputs["Roughness"])
    al.new(a_ns.outputs["Fac"], a_bmp.inputs["Height"])
    al.new(a_bmp.outputs["Normal"], a_bsdf.inputs["Normal"])
    al.new(a_bsdf.outputs["BSDF"], a_out.inputs["Surface"])

    # 2. Precision CNC Micro-Perforated Acoustic Grille Shader (Cylindrical UV Laser-Drilled Holes!)
    mat_grille = bpy.data.materials.new("CNCPerforatedGrille")
    mat_grille.use_nodes = True
    gnt = mat_grille.node_tree
    gn, gl = gnt.nodes, gnt.links
    gn.clear()
    g_out = gn.new("ShaderNodeOutputMaterial")
    g_bsdf = gn.new("ShaderNodeBsdfPrincipled")
    g_bsdf.inputs["Metallic"].default_value = 0.88
    g_tc = gn.new("ShaderNodeTexCoord")
    g_mp = gn.new("ShaderNodeMapping")
    g_mp.inputs["Scale"].default_value = (140.0, 48.0, 1.0)
    g_vor = gn.new("ShaderNodeTexVoronoi")
    g_vor.voronoi_dimensions = "2D"
    g_vor.feature = "F1"
    g_vor.inputs["Scale"].default_value = 1.0
    g_vor.inputs["Randomness"].default_value = 0.0  # Exact CNC laser-drilled grid!
    g_rmp = gn.new("ShaderNodeValToRGB")
    g_rmp.color_ramp.elements[0].position = 0.28
    g_rmp.color_ramp.elements[0].color = (0.005, 0.006, 0.008, 1.0)  # Deep obsidian acoustic cavity
    g_rmp.color_ramp.elements[1].position = 0.34
    g_rmp.color_ramp.elements[1].color = (0.18, 0.19, 0.205, 1.0) if theme == "dark" else (0.34, 0.35, 0.37, 1.0)
    g_rough = gn.new("ShaderNodeValToRGB")
    g_rough.color_ramp.elements[0].position = 0.28
    g_rough.color_ramp.elements[0].color = (0.90, 0.90, 0.90, 1.0)
    g_rough.color_ramp.elements[1].position = 0.34
    g_rough.color_ramp.elements[1].color = (0.24, 0.24, 0.24, 1.0)
    g_bmp = gn.new("ShaderNodeBump")
    g_bmp.inputs["Strength"].default_value = 0.72
    g_bmp.inputs["Distance"].default_value = 0.018
    gl.new(g_tc.outputs["UV"], g_mp.inputs["Vector"])
    gl.new(g_mp.outputs["Vector"], g_vor.inputs["Vector"])
    gl.new(g_vor.outputs["Distance"], g_rmp.inputs["Fac"])
    gl.new(g_vor.outputs["Distance"], g_rough.inputs["Fac"])
    gl.new(g_vor.outputs["Distance"], g_bmp.inputs["Height"])
    gl.new(g_rmp.outputs["Color"], g_bsdf.inputs["Base Color"])
    gl.new(g_rough.outputs["Color"], g_bsdf.inputs["Roughness"])
    gl.new(g_bmp.outputs["Normal"], g_bsdf.inputs["Normal"])
    gl.new(g_bsdf.outputs["BSDF"], g_out.inputs["Surface"])

    # 3. Deep Anodized Vermilion Acoustic Ring Material (Rich Dieter Rams Vermilion under AgX!)
    mat_ring = bpy.data.materials.new("AnodizedVermilionRing")
    mat_ring.use_nodes = True
    rbsdf = mat_ring.node_tree.nodes.get("Principled BSDF")
    deep_vermilion = (accent_rgb[0] ** 2.2, (accent_rgb[1] ** 2.2) * 0.45, (accent_rgb[2] ** 2.2) * 0.35)
    rbsdf.inputs["Base Color"].default_value = (*deep_vermilion, 1.0)
    rbsdf.inputs["Metallic"].default_value = 0.45
    rbsdf.inputs["Roughness"].default_value = 0.16
    if "Coat Weight" in rbsdf.inputs:
        rbsdf.inputs["Coat Weight"].default_value = 0.8
        rbsdf.inputs["Coat Roughness"].default_value = 0.05
    if "Emission Color" in rbsdf.inputs:
        rbsdf.inputs["Emission Color"].default_value = (*deep_vermilion, 1.0)
        rbsdf.inputs["Emission Strength"].default_value = 1.35 if theme == "dark" else 0.35

    # 4. Matte Obsidian Glass Top Touch Disc
    mat_top_glass = bpy.data.materials.new("ObsidianTouchDisc")
    mat_top_glass.use_nodes = True
    tbsdf = mat_top_glass.node_tree.nodes.get("Principled BSDF")
    tbsdf.inputs["Base Color"].default_value = (0.012, 0.014, 0.018, 1.0)
    tbsdf.inputs["Roughness"].default_value = 0.08
    if "Coat Weight" in tbsdf.inputs:
        tbsdf.inputs["Coat Weight"].default_value = 1.0
        tbsdf.inputs["Coat Roughness"].default_value = 0.02

    # --- Geometry Assembly (Z-up cylindrical monolith, centered at Z=0, total height ~4.2) ---
    # Lower aluminum base skirt
    bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=1.42, depth=0.92, location=(0, 0, -1.52))
    base_cyl = bpy.context.active_object
    bv = base_cyl.modifiers.new("Bevel", "BEVEL")
    bv.width = 0.055
    bv.segments = 6
    bv.limit_method = "ANGLE"
    bpy.ops.object.shade_smooth()
    base_cyl.data.materials.append(mat_alu)
    base_cyl.parent = root

    # Inset floating shadow foot (gives architectural 2mm float gap!)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=1.22, depth=0.14, location=(0, 0, -2.02))
    foot = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    foot.data.materials.append(mat_top_glass)
    foot.parent = root

    # Mid micro-perforated acoustic grille barrel (slightly recessed 0.018 for crisp machined step!)
    bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=1.402, depth=2.12, location=(0, 0, -0.02))
    grille = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    grille.data.materials.append(mat_grille)
    grille.parent = root

    # Upper machined aluminum shoulder crown
    bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=1.42, depth=0.96, location=(0, 0, 1.50))
    top_cyl = bpy.context.active_object
    tbv = top_cyl.modifiers.new("Bevel", "BEVEL")
    tbv.width = 0.085
    tbv.segments = 7
    tbv.limit_method = "ANGLE"
    bpy.ops.object.shade_smooth()
    top_cyl.data.materials.append(mat_alu)
    top_cyl.parent = root

    # Precision Glowing Anodized Vermilion Acoustic Halo Ring nestled cleanly at the shoulder seam!
    bpy.ops.mesh.primitive_torus_add(
        major_segments=128, minor_segments=32, major_radius=1.426, minor_radius=0.036, location=(0, 0, 1.03)
    )
    halo = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    halo.data.materials.append(mat_ring)
    halo.parent = root

    # Secondary subtle vermilion inner LED ring framing the top touch deck
    bpy.ops.mesh.primitive_torus_add(
        major_segments=96, minor_segments=28, major_radius=0.98, minor_radius=0.018, location=(0, 0, 1.985)
    )
    top_halo = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    top_halo.data.materials.append(mat_ring)
    top_halo.parent = root

    # Recessed Obsidian Glass Touch Deck on Top
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.96, depth=0.04, location=(0, 0, 1.978))
    disc = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    disc.data.materials.append(mat_top_glass)
    disc.parent = root

    # Tactile CNC Rotary Volume Dial + 36 Micro-Fluted Knurling Ridges!
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.52, depth=0.14, location=(0, 0, 2.04))
    dial = bpy.context.active_object
    dbv = dial.modifiers.new("Bevel", "BEVEL")
    dbv.width = 0.018
    dbv.segments = 4
    dbv.limit_method = "ANGLE"
    bpy.ops.object.shade_smooth()
    dial.data.materials.append(mat_alu)
    dial.parent = root

    # 36 precision vertical CNC flutes around the rotary crown
    flute_mesh = bpy.data.meshes.new("FluteMesh")
    fbm = bmesh.new()
    for i in range(36):
        ang = (i / 36.0) * math.pi * 2.0
        fx, fy = math.cos(ang) * 0.522, math.sin(ang) * 0.522
        m_res = bmesh.ops.create_cube(fbm, size=1.0)
        verts = m_res["verts"]
        bmesh.ops.scale(fbm, vec=(0.016, 0.018, 0.115), verts=verts)
        bmesh.ops.rotate(fbm, matrix=bpy.data.objects.new("tmp", None).matrix_world.Rotation(ang, 3, "Z"), verts=verts)
        bmesh.ops.translate(fbm, vec=(fx, fy, 2.04), verts=verts)
    fbm.to_mesh(flute_mesh)
    fbm.free()
    flutes_obj = bpy.data.objects.new("DialKnurlingFlutes", flute_mesh)
    scene.collection.objects.link(flutes_obj)
    flutes_obj.data.materials.append(mat_alu)
    flutes_obj.parent = root

    # Tiny glowing vermilion orientation pip on rotary dial
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.032, depth=0.016, location=(0.0, -0.34, 2.112))
    pip = bpy.context.active_object
    pip.data.materials.append(mat_ring)
    pip.parent = root

    # Subtle laser-etched brand mark on lower front aluminum skirt
    loaded_font = resolve_font()
    bpy.ops.object.text_add(location=(0.0, -1.432, -1.56))
    lbl = bpy.context.active_object
    lbl.data.body = brand_text
    lbl.data.align_x = "CENTER"
    lbl.data.size = 0.13
    lbl.data.extrude = 0.004
    if loaded_font:
        lbl.data.font = loaded_font
    lbl.rotation_euler = (math.radians(90), 0.0, 0.0)
    lbl.data.materials.append(mat_top_glass)
    lbl.parent = root

    # Studio Floor (Shadow Catcher for Dieter Rams pure white gallery, or obsidian mirror floor for dark macro!)
    bpy.ops.mesh.primitive_plane_add(size=48.0, location=(0.0, 0.0, -2.09))
    sfloor = bpy.context.active_object
    if theme == "light":
        sfloor.is_shadow_catcher = True
    else:
        mat_sf = bpy.data.materials.new("DarkAcousticFloor")
        mat_sf.use_nodes = True
        sfbsdf = mat_sf.node_tree.nodes.get("Principled BSDF")
        sfbsdf.inputs["Base Color"].default_value = (0.006, 0.007, 0.009, 1.0)
        sfbsdf.inputs["Metallic"].default_value = 0.22
        sfbsdf.inputs["Roughness"].default_value = 0.14
        sfloor.data.materials.append(mat_sf)

    # Studio Lighting Rig (Z-up coordinates!)
    if is_macro:
        key_l = add_area_light("MacroKeyStrip", (-4.8, -5.2, 5.4), (0, 0, 1.3), 720, (0.98, 0.99, 1.0), 7.2, 1.6, 60)
        rim_v = add_area_light("MacroVermilionKicker", (4.4, -1.2, 2.6), (0.6, 0, 1.2), 1100, accent_rgb, 0.65, 4.5, 65)
        rim_c = add_area_light("MacroCoolEdge", (-4.6, 1.8, 3.0), (-0.6, 0, 1.0), 380, (0.78, 0.88, 1.0), 0.9, 4.8, 70)
    else:
        key_l = add_area_light("GallerySoftboxTop", (-4.5, -5.8, 7.6), (0, 0, 0.2), 680, (1.0, 0.99, 0.98), 9.0, 4.5, 78)
        rim_v = add_area_light("GalleryAccentRim", (5.5, -2.2, 2.4), (0.4, 0, 0.4), 520, (1.0, 0.88, 0.84), 2.0, 6.2, 75)
        rim_c = add_area_light("GalleryCoolFill", (-5.8, -2.6, 2.8), (-0.4, 0, 0.2), 420, (0.90, 0.94, 1.0), 3.4, 6.0, 80)

    # Cinema Camera (strictly Z-up upright basis for this Z-up monolith!)
    cam_data = bpy.data.cameras.new("SpeakerCam")
    cam_data.lens = 90.0 if is_macro else 75.0
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = 2.2 if is_macro else 4.5
    cam_obj = bpy.data.objects.new("SpeakerCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def aim_z_up(obj, target_pt):
        from mathutils import Matrix
        forward = (Vector(target_pt) - obj.location).normalized()
        up_ref = Vector((0.0, 0.0, 1.0))
        right = forward.cross(up_ref).normalized()
        up = right.cross(forward).normalized()
        obj.rotation_euler = Matrix((
            (right.x, up.x, -forward.x),
            (right.y, up.y, -forward.y),
            (right.z, up.z, -forward.z),
        )).to_euler()

    def set_pose(f):
        t = (f - 1) / max(1, total_frames - 1)
        p = ease_snap_coast(t)
        if is_macro:
            # 90mm Dramatic Chiaroscuro Macro: sweeps across knurled rotary crown, vermilion halo & laser-drilled grille with pitch-black negative space!
            ang = math.radians(-34 + 54 * p)
            rad = 9.2 + 2.2 * p
            cam_obj.location = (math.sin(ang) * rad, -math.cos(ang) * rad, 4.95 - 1.45 * p)
            target = Vector((0.0, 0.0, 1.48 - 0.35 * p))
            aim_z_up(cam_obj, target)
            cam_data.dof.focus_distance = (cam_obj.location - Vector((0.0, -1.0, 1.45))).length
            root.rotation_euler = (0.0, 0.0, math.radians(-14 + 34 * t))
            key_l.location.x = -5.6 + 11.2 * t
        else:
            # Dieter Rams Gallery White Hero Orbit: FULL unclipped monolith framed cleanly left-of-center with grounded studio floor shadow!
            ang = math.radians(-20 + 34 * p)
            rad = 19.6 - 1.2 * p
            cam_obj.location = (math.sin(ang) * rad + 1.25, -math.cos(ang) * rad, 3.6 - 1.8 * p)
            target = Vector((1.05, 0.0, -0.05))
            aim_z_up(cam_obj, target)
            cam_data.dof.focus_distance = (cam_obj.location - Vector((0.0, -1.2, 0.2))).length
            root.rotation_euler = (0.0, 0.0, math.radians(-18 + 38 * t))
            key_l.location.x = -5.2 + 10.4 * t
        w_map.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(-25 + 65 * t))

    return set_pose


def build_smartwatch_scene():
    """
    Model 5: Apple Watch-inspired Parametric 3D Smartwatch Hardware!
      - --shot crown-starlight / crown-gold / crown-obsidian / crown-bronze:
          Macro 100mm studio side-profile on pure white showing CNC rounded chassis,
          36-flute knurled Digital Crown with polished cap, recessed side button & mic pinhole!
      - --shot ceramic-hero:
          Low-angle 3/4 studio hero on pure white showing Matte Bronze chassis, curved sapphire/ceramic
          crystal displaying warm gold numerals, knurled crown, and curving fluoroelastomer sport bands!
      - --shot rear-sensor:
          Pitch-black macro rear ceramic crystal housing 3 glowing emerald optical heart-rate LEDs
          and concentric dark sapphire photodiode ring!
    """
    finish_presets = {
        "crown-starlight": ((0.84, 0.80, 0.72), 0.72, 0.24, (0.86, 0.83, 0.76)),
        "crown-gold": ((0.64, 0.46, 0.16), 0.99, 0.07, (0.34, 0.15, 0.22)),
        "crown-obsidian": ((0.025, 0.027, 0.032), 0.92, 0.22, (0.02, 0.02, 0.024)),
        "crown-bronze": ((0.18, 0.10, 0.055), 0.90, 0.24, (0.36, 0.36, 0.28)),
        "ceramic-hero": ((0.16, 0.095, 0.055), 0.90, 0.22, (0.38, 0.37, 0.28)),
        "rear-sensor": ((0.14, 0.085, 0.05), 0.90, 0.24, (0.08, 0.06, 0.045)),
    }
    shot_key = shot_mode if shot_mode in finish_presets else "crown-gold"
    body_rgb, body_met, body_rough, band_rgb = finish_presets[shot_key]

    root = bpy.data.objects.new("SmartwatchRoot", None)
    scene.collection.objects.link(root)

    # Chassis material (anodized aluminum / mirror titanium / matte bronze)
    mat_body = make_brushed_titanium_mat(f"WatchChassis_{shot_key}", body_rgb, body_rough, 0.35 if body_rough > 0.15 else 0.12)
    mat_body.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = body_met

    # Band material (silky matte fluoroelastomer)
    mat_band = bpy.data.materials.new("FluoroelastomerBand")
    mat_band.use_nodes = True
    bbsdf = mat_band.node_tree.nodes["Principled BSDF"]
    bbsdf.inputs["Base Color"].default_value = (*band_rgb, 1.0)
    bbsdf.inputs["Metallic"].default_value = 0.0
    bbsdf.inputs["Roughness"].default_value = 0.48

    # Glossy curved jet-black ceramic/sapphire display crystal
    mat_crystal = bpy.data.materials.new("CurvedCeramicCrystal")
    mat_crystal.use_nodes = True
    cbsdf = mat_crystal.node_tree.nodes["Principled BSDF"]
    cbsdf.inputs["Base Color"].default_value = (0.002, 0.002, 0.003, 1.0)
    cbsdf.inputs["Metallic"].default_value = 0.02
    cbsdf.inputs["Roughness"].default_value = 0.015
    if "Specular IOR Level" in cbsdf.inputs:
        cbsdf.inputs["Specular IOR Level"].default_value = 0.35
    if "Coat Weight" in cbsdf.inputs:
        cbsdf.inputs["Coat Weight"].default_value = 1.0
        cbsdf.inputs["Coat Roughness"].default_value = 0.01

    # Main CNC Watch Chassis (pill-rounded slab, X = length 3.8, Y = width 3.2, Z = height 0.92)
    chassis = make_rounded_slab("WatchChassis", 3.85, 3.20, 0.88, 0.88, arc_steps=20, bevel_w=0.22, bevel_segs=8)
    chassis.data.materials.append(mat_body)
    chassis.parent = root

    # Curved Ceramic Display Crystal domed cleanly over top (+Z)
    crystal = make_rounded_slab("WatchCrystal", 3.48, 2.86, 0.74, 0.24, arc_steps=18, bevel_w=0.11, bevel_segs=6)
    crystal.location = (0.0, 0.0, 0.44)
    crystal.data.materials.append(mat_crystal)
    crystal.parent = root

    # Recessed Side Button along -Y side edge (left of crown)
    btn = make_rounded_slab("SideButton", 1.15, 0.14, 0.06, 0.20, arc_steps=8, bevel_w=0.025, bevel_segs=3)
    btn.location = (-0.98, -1.61, 0.02)
    btn.data.materials.append(mat_body)
    btn.parent = root

    # Acoustic Mic Pinhole between button and crown
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.042, depth=0.06, location=(-0.18, -1.61, 0.02))
    mic = bpy.context.active_object
    mic.rotation_euler = (math.radians(90), 0.0, 0.0)
    mat_dark_hole = bpy.data.materials.new("MicHoleMat")
    mat_dark_hole.use_nodes = True
    mat_dark_hole.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.01, 0.01, 0.01, 1.0)
    mic.data.materials.append(mat_dark_hole)
    mic.parent = root

    # Iconic 36-Flute Knurled Digital Crown on -Y edge (+X right side)
    crown_root = bpy.data.objects.new("DigitalCrown", None)
    crown_root.location = (0.68, -1.68, 0.04)
    scene.collection.objects.link(crown_root)
    crown_root.parent = root

    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.36, depth=0.28, location=(0, 0, 0))
    crown_core = bpy.context.active_object
    crown_core.rotation_euler = (math.radians(90), 0.0, 0.0)
    crown_core.data.materials.append(mat_body)
    crown_core.parent = crown_root

    # Polished flat specular cap on crown face
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.27, depth=0.04, location=(0, -0.14, 0))
    crown_cap = bpy.context.active_object
    crown_cap.rotation_euler = (math.radians(90), 0.0, 0.0)
    mat_cap = make_brushed_titanium_mat("CrownPolishedCap", body_rgb, max(0.03, body_rough * 0.35), 0.08)
    mat_cap.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = max(0.92, body_met)
    crown_cap.data.materials.append(mat_cap)
    crown_cap.parent = crown_root

    # 36 precision vertical knurling ridges around Digital Crown barrel
    for k in range(36):
        ang = (2.0 * math.pi * k) / 36.0
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(math.cos(ang) * 0.355, -0.01, math.sin(ang) * 0.355))
        flute = bpy.context.active_object
        flute.scale = (0.022, 0.23, 0.022)
        flute.rotation_euler = (0.0, ang, 0.0)
        flute.data.materials.append(mat_body)
        flute.parent = crown_root

    # Curving Sport Bands exiting +X and -X lugs downward
    for side in (-1.0, 1.0):
        curve_data = bpy.data.curves.new(f"WatchBand_{side}", "CURVE")
        curve_data.dimensions = "3D"
        curve_data.extrude = 0.08
        curve_data.bevel_depth = 0.06
        curve_data.bevel_resolution = 4
        sp = curve_data.splines.new("BEZIER")
        sp.bezier_points.add(2)
        pts = [
            (side * 1.82, 0.0, -0.04),
            (side * 2.55, 0.0, -0.45),
            (side * 3.15, 0.0, -1.65),
        ]
        for idx, pt in enumerate(pts):
            bp = sp.bezier_points[idx]
            bp.co = pt
            bp.handle_left_type = "AUTO"
            bp.handle_right_type = "AUTO"
        band_obj = bpy.data.objects.new(f"WatchBandObj_{side}", curve_data)
        band_obj.scale = (1.0, 2.2, 1.0)
        scene.collection.objects.link(band_obj)
        band_obj.data.materials.append(mat_band)
        band_obj.parent = root

    # Gold Watch Face Numerals for ceramic-hero shot
    if shot_key == "ceramic-hero":
        loaded_font = resolve_font()
        mat_gold_ui = bpy.data.materials.new("WatchFaceGold")
        mat_gold_ui.use_nodes = True
        gbsdf = mat_gold_ui.node_tree.nodes["Principled BSDF"]
        gbsdf.inputs["Base Color"].default_value = (0.94, 0.78, 0.56, 1.0)
        if "Emission Color" in gbsdf.inputs:
            gbsdf.inputs["Emission Color"].default_value = (0.96, 0.78, 0.54, 1.0)
            gbsdf.inputs["Emission Strength"].default_value = 2.4
        for txt_str, loc, sz in [("10", (-0.15, 0.12, 0.564), 1.05), ("09", (0.72, 0.12, 0.564), 1.05), ("WED 1", (1.28, 0.12, 0.564), 0.22)]:
            bpy.ops.object.text_add(location=loc)
            t_obj = bpy.context.active_object
            t_obj.data.body = txt_str
            t_obj.data.align_x = "CENTER"
            t_obj.data.align_y = "CENTER"
            t_obj.data.size = sz
            t_obj.data.extrude = 0.001
            if loaded_font:
                t_obj.data.font = loaded_font
            t_obj.rotation_euler = (0.0, 0.0, math.radians(-90))
            t_obj.data.materials.append(mat_gold_ui)
            t_obj.parent = root
        # Subtle flush gold complication rings on left side of face
        for cy in (-0.65, 0.0, 0.65):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.23, minor_radius=0.016, location=(-1.02, cy, 0.564))
            tr = bpy.context.active_object
            tr.data.materials.append(mat_gold_ui)
            tr.parent = root

    # Rear Optical Heart-Rate Sensor Dome + 3 Emerald-Green Glowing LEDs (zero glossy area-light reflection!)
    if shot_key == "rear-sensor":
        bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=1.08, depth=0.14, location=(0.0, 0.0, -0.46))
        dome = bpy.context.active_object
        dome.data.materials.append(mat_crystal)
        dome.parent = root

        bpy.ops.mesh.primitive_torus_add(major_radius=0.88, minor_radius=0.045, location=(0.0, 0.0, -0.52))
        sring = bpy.context.active_object
        sring.data.materials.append(mat_cap)
        sring.parent = root

        mat_green_led = bpy.data.materials.new("EmeraldOpticalLED")
        mat_green_led.use_nodes = True
        lbsdf = mat_green_led.node_tree.nodes["Principled BSDF"]
        lbsdf.inputs["Base Color"].default_value = (0.05, 1.0, 0.22, 1.0)
        if "Emission Color" in lbsdf.inputs:
            lbsdf.inputs["Emission Color"].default_value = (0.08, 1.0, 0.28, 1.0)
            lbsdf.inputs["Emission Strength"].default_value = 65.0

        for lx, ly in [(0.0, 0.26), (-0.25, -0.18), (0.25, -0.18)]:
            bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.085, depth=0.05, location=(lx, ly, -0.53))
            led = bpy.context.active_object
            led.data.materials.append(mat_green_led)
            led.parent = root

        # Subtle point light (invisible to camera/glossy!) casting rich emerald scatter on the dark ceramic
        pt_data = bpy.data.lights.new("GreenSensorScatter", type="POINT")
        pt_data.energy = 18.0
        pt_data.color = (0.08, 1.0, 0.26)
        pt_data.shadow_soft_size = 0.22
        pt_obj = bpy.data.objects.new("GreenSensorScatter", pt_data)
        pt_obj.location = (0.0, 0.0, -0.82)
        pt_obj.visible_glossy = False
        scene.collection.objects.link(pt_obj)

    # Studio Lighting Rig (High-Contrast Dark-Flag Apple Hardware Lighting!)
    if shot_key == "rear-sensor":
        add_area_light("RearRimLeft", (-4.8, 2.2, -3.5), (0, 0, -0.3), 260, (0.85, 0.78, 0.72), 3.6, 1.2, 55)
        add_area_light("RearRimRight", (5.0, -1.8, -3.2), (0, 0, -0.3), 180, (0.72, 0.90, 0.78), 3.2, 1.2, 60)
    else:
        add_area_light("WatchTopStrip", (0.0, -2.0, 6.2), (0.2, -0.6, 0.1), 540, (1.0, 0.99, 0.97), 9.5, 1.5, 58)
        add_area_light("WatchFrontFill", (0.4, -7.2, 0.6), (0.2, -1.4, 0.0), 85, (0.98, 0.98, 1.0), 5.0, 1.2, 70)
        add_area_light("WatchSpecRim", (-5.5, -3.2, 3.6), (0.0, -0.8, 0.2), 340, (1.0, 0.97, 0.94), 2.4, 4.2, 60)
        # Black negative-fill reflection card in front-low to give deep metallic mirror contrast on Gold/Bronze/Obsidian!
        bpy.ops.mesh.primitive_plane_add(size=10.0, location=(0.0, -5.2, -1.8))
        neg_flag = bpy.context.active_object
        neg_flag.rotation_euler = (math.radians(65), 0.0, 0.0)
        neg_flag.visible_camera = False
        mat_neg = bpy.data.materials.new("StudioBlackFlag")
        mat_neg.use_nodes = True
        mat_neg.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.005, 0.005, 0.005, 1.0)
        neg_flag.data.materials.append(mat_neg)

    # Cinema Camera (Z-up)
    cam_data = bpy.data.cameras.new("WatchCam")
    cam_data.lens = 82.0 if shot_key.startswith("crown-") else 78.0
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = 4.0
    cam_obj = bpy.data.objects.new("WatchCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def aim_z_up(obj, target_pt, up_vec=(0.0, 0.0, 1.0)):
        from mathutils import Matrix
        forward = (Vector(target_pt) - obj.location).normalized()
        up_ref = Vector(up_vec)
        right = forward.cross(up_ref).normalized()
        up = right.cross(forward).normalized()
        obj.rotation_euler = Matrix((
            (right.x, up.x, -forward.x),
            (right.y, up.y, -forward.y),
            (right.z, up.z, -forward.z),
        )).to_euler()

    def set_pose(f):
        t = (f - 1) / max(1, total_frames - 1)
        if shot_key.startswith("crown-"):
            # Macro side-profile framing FULL circular Digital Crown, side button & right band curve cleanly in lower half!
            cam_obj.location = (0.65, -9.8, 0.42)
            aim_z_up(cam_obj, (0.65, -1.5, 0.56))
            cam_data.dof.focus_distance = (cam_obj.location - Vector((0.68, -1.8, 0.04))).length
            crown_root.rotation_euler = (0.0, math.radians(t * 25.0), 0.0)
        elif shot_key == "ceramic-hero":
            # Sleek full-chassis low-angle hero with curved sport bands arcing cleanly left & right!
            cam_obj.location = (0.0, -12.6, 3.15 - 0.25 * t)
            aim_z_up(cam_obj, (0.0, 0.0, 0.30))
            cam_data.dof.focus_distance = (cam_obj.location - Vector((0.0, -0.4, 0.45))).length
        else:
            # Rear optical sensor dramatic macro centered cleanly for right-half split composition!
            cam_obj.location = (0.0, 0.0, -10.8)
            aim_z_up(cam_obj, (0.0, 0.0, -0.45), up_vec=(0.0, 1.0, 0.0))
            cam_data.dof.focus_distance = (cam_obj.location - Vector((0.0, 0.0, -0.52))).length

    return set_pose


# ---------------------------------------------------------------------------
# 8. Build Selected Model & Render Frames
# ---------------------------------------------------------------------------
builders = {
    "titanium-card": build_titanium_card_scene,
    "iphone-16-pro": build_iphone_scene,
    "glass-sculpture": build_glass_sculpture_scene,
    "acoustic-speaker": build_acoustic_speaker_scene,
    "smartwatch": build_smartwatch_scene,
}
if model_name not in builders:
    raise SystemExit(f"Unknown --model '{model_name}'. Choose from: {', '.join(builders)}")

set_pose_fn = builders[model_name]()

if single_frame is not None:
    fnum = int(single_frame)
    set_pose_fn(fnum)
    scene.frame_set(fnum)
    scene.render.filepath = os.path.join(out_dir, f"still_{fnum:04d}.png")
    bpy.ops.render.render(write_still=True)
    print(f"Rendered Blender still -> {scene.render.filepath}")
else:
    for f in range(1, total_frames + 1):
        out_path = os.path.join(out_dir, f"frame_{f:04d}.png")
        if skip_existing and os.path.exists(out_path) and os.path.getsize(out_path) > 4096:
            continue
        set_pose_fn(f)
        scene.frame_set(f)
        scene.render.filepath = out_path
        bpy.ops.render.render(write_still=True)
    print(f"Rendered {total_frames} Blender 3D frames ({model_name}) in {out_dir}")
