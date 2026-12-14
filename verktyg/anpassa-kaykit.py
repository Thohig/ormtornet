# Anpassar KayKit Knight (CC0, docs/fria-modeller.md) till Ormtornets
# stil, som ett prov: bara klassens delar, bålen och capen i ett eget
# material (mantel) som koden färgar i vandrarens färg, atlasen mattare
# och mörkare i 128 punkter, och sex klipp. Modellerna ligger inte i
# repot; ange var de finns:
#
#   /Applications/Blender.app/Contents/MacOS/Blender --background \
#     --python verktyg/anpassa-kaykit.py -- <Knight.glb> <ut.glb>
import bpy, json, colorsys, sys
import numpy as np
IN, UT = sys.argv[sys.argv.index("--") + 1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=IN)
rapport = {}

# 1. Bara klassens delar.
behall = lambda n: n.startswith("Knight_") or n in ("1H_Sword", "Round_Shield")
for o in list(bpy.data.objects):
    if o.type == "MESH" and not behall(o.name):
        bpy.data.objects.remove(o, do_unlink=True)
rapport["delar"] = sorted(o.name for o in bpy.data.objects if o.type == "MESH")

# 2. Manteln: bålens grå ytor och capen får en vit ruta och ett eget material.
rig = next(o for o in bpy.data.objects if o.type == "ARMATURE")
ben = {b.name: (rig.matrix_world @ b.head_local) for b in rig.data.bones}
lag, hog = ben["hips"].z - 0.05, ben["head"].z - 0.02
im = next(i for i in bpy.data.images)
W, H = im.size
px = np.array(im.pixels[:]).reshape(H, W, 4)
def farg(u, v):
    x = min(W - 1, max(0, int(u * W))); y = min(H - 1, max(0, int(v * H)))
    return px[y, x, :3]
bas = bpy.data.materials["knight_texture"]
mantel = bas.copy(); mantel.name = "mantel"
VIT_KOL, VIT_RAD = 0, 2  # vit till blågrå ruta i atlasen
def flytta(uvd, loops):
    for l in loops:
        u, v = uvd[l].uv
        kol = min(7, int(u * 8)); rad = min(3, int((1 - v) * 4))
        fv = (1 - v) * 4 - rad
        uvd[l].uv = ((VIT_KOL + 0.1 + 0.6 * (u * 8 - kol)) / 8, 1 - (VIT_RAD + 0.08 + 0.45 * fv) / 4)
antal = {}
for o in bpy.data.objects:
    if o.name not in ("Knight_Body", "Knight_Cape"): continue
    me = o.data
    me.materials.append(mantel)
    slot = len(me.materials) - 1
    uvd = me.uv_layers.active.data
    n = 0
    for p in me.polygons:
        u = sum(uvd[l].uv.x for l in p.loop_indices) / p.loop_total
        v = sum(uvd[l].uv.y for l in p.loop_indices) / p.loop_total
        if o.name == "Knight_Body":
            z = (o.matrix_world @ p.center).z
            r, g, b = farg(u, v)
            h, s, val = colorsys.rgb_to_hsv(r, g, b)
            if not (lag < z < hog and s < 0.25 and val > 0.12): continue
        p.material_index = slot
        flytta(uvd, p.loop_indices)
        n += 1
    antal[o.name] = n
rapport["mantelytor"] = antal

# 3. Atlasen: mattare och mörkare, som målad tenn, och 128 punkter.
rgb = px[:, :, :3]
lum = (rgb @ np.array([0.299, 0.587, 0.114]))[..., None]
rgb = (lum + (rgb - lum) * 0.7) * 0.8
px[:, :, :3] = np.clip(rgb, 0, 1)
im.pixels[:] = px.ravel()
im.scale(128, 128)
im.update()

# 4. Sex klipp.
KLIPP = {"Idle", "Walking_A", "1H_Melee_Attack_Chop", "Hit_A", "PickUp", "Death_A"}
for a in list(bpy.data.actions):
    if a.name not in KLIPP:
        bpy.data.actions.remove(a)
rapport["klipp"] = sorted(a.name for a in bpy.data.actions)
for o in list(bpy.data.objects):
    if o.type == "MESH" and o.parent is None:
        bpy.data.objects.remove(o, do_unlink=True)

import os
os.makedirs(os.path.dirname(UT), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=UT, export_format="GLB", export_animation_mode="ACTIONS", export_image_format="AUTO", export_yup=True)
rapport["fil"] = os.path.getsize(UT)
tris = 0
for o in bpy.data.objects:
    if o.type == "MESH":
        tris += sum(len(p.vertices) - 2 for p in o.data.polygons)
rapport["trianglar"] = tris
print("RESULTAT" + json.dumps(rapport))
