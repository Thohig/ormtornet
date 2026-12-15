# Steg 3: UV-mappa spelfiguren och baka från skulpturen.
#
#   Blender -b modeller/figurer/export/legoknekt-export.blend \
#     --python modeller/figurer/skript/steg3_baka.py
#
# Bilderna (1024 x 1024) hamnar i export/texturer/:
#   farg.png    basfärgen med smutsen och AO inbakad. Där spelarfärgen
#               sitter är den grå, så att three.js kan färga den.
#   normal.png  normalerna i tangentrummet (bumpen och det som
#               förenklingen tog bort)
#   orm.png     R = 1, G = roughness, B = metallic (glTF)
#   mask.png    vitt där spelarfärgen sitter
#   ao.png      AO för sig (för jämförelser)
# Spelfiguren får två material, "Legoknekten v2 spel" och
# "Legoknekten v2 spel spelarfarg", som steg 4 fyller i.
# Skulpturens material ändras bara medan bakningen pågår.
import bpy, os, math, json
import numpy as np

FIGUR = "Legoknekten v2"
HOG = bpy.data.objects[FIGUR + " skulptur"]
LAG = bpy.data.objects[FIGUR + " spel"]
SKEL = bpy.data.objects[FIGUR + " skelett"]
STORLEK = 1024
UT = os.path.join(os.path.dirname(bpy.data.filepath), "texturer")
os.makedirs(UT, exist_ok=True)
sc = bpy.context.scene
vl = bpy.context.view_layer

if LAG.data.uv_layers:
    raise SystemExit("Spelfiguren har redan UV")

SKEL.data.pose_position = "REST"
vl.update()

def valj(*objs, aktiv):
    for o in bpy.context.selected_objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    vl.objects.active = aktiv

# UV.
valj(LAG, aktiv=LAG)
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.004,
                         area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
bpy.ops.object.mode_set(mode="OBJECT")

# Två material på spelfiguren: spelarfärgen och allt annat.
spelar_idx = [i for i, s in enumerate(LAG.material_slots) if s.material.name.endswith(" spelarfarg")][0]
idx = np.zeros(len(LAG.data.polygons), dtype=np.int32)
LAG.data.polygons.foreach_get("material_index", idx)
bas = bpy.data.materials.new(FIGUR + " spel")
spelar = bpy.data.materials.new(FIGUR + " spel spelarfarg")
for m in (bas, spelar):
    m.use_nodes = True
LAG.data.materials.clear()
LAG.data.materials.append(bas)
LAG.data.materials.append(spelar)
LAG.data.polygons.foreach_set("material_index", (idx == spelar_idx).astype(np.int32))
LAG.data.update()

def bild(namn, farg):
    im = bpy.data.images.get(namn) or bpy.data.images.new(namn, STORLEK, STORLEK, alpha=False)
    im.colorspace_settings.name = "sRGB" if farg else "Non-Color"
    return im

def mal(im):
    # Bakningen skriver i den aktiva bildnoden i spelfigurens material.
    for m in (bas, spelar):
        nt = m.node_tree
        n = nt.nodes.get("bakas") or nt.nodes.new("ShaderNodeTexImage")
        n.name = "bakas"
        n.image = im
        nt.nodes.active = n

# Skulpturens material: koppla det som ska bakas till emission.
orig = {}
for s in HOG.material_slots:
    m = s.material
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    orig[m.name] = (tuple(p.inputs["Emission Color"].default_value), p.inputs["Emission Strength"].default_value)

def emission(vad):
    for s in HOG.material_slots:
        m = s.material
        nt = m.node_tree
        p = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        ec = p.inputs["Emission Color"]
        for l in list(ec.links):
            nt.links.remove(l)
        p.inputs["Emission Strength"].default_value = 1.0
        if vad == "farg":
            nt.links.new(p.inputs["Base Color"].links[0].from_socket, ec)
        elif vad == "orm":
            ec.default_value = (1.0, p.inputs["Roughness"].default_value, p.inputs["Metallic"].default_value, 1)
        elif vad == "mask":
            v = 1.0 if m.name.endswith(" spelarfarg") else 0.0
            ec.default_value = (v, v, v, 1)

def aterstall():
    for s in HOG.material_slots:
        m = s.material
        nt = m.node_tree
        p = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        for l in list(p.inputs["Emission Color"].links):
            nt.links.remove(l)
        p.inputs["Emission Color"].default_value = orig[m.name][0]
        p.inputs["Emission Strength"].default_value = orig[m.name][1]

sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
bk = sc.render.bake
bk.use_selected_to_active = True
bk.cage_extrusion = 0.008  # spelfiguren ligger inom 4 mm från skulpturen
bk.max_ray_distance = 0.02
bk.margin = 8
bk.margin_type = "EXTEND"
bk.target = "IMAGE_TEXTURES"
bk.use_clear = True
# AO bakas i vilan. Bara korta avstånd, så att armarna och skölden inte
# lämnar skuggor på kroppen som syns när figuren rör sig.
if sc.world is None:
    sc.world = bpy.data.worlds.new("bakning")
sc.world.light_settings.distance = 0.1

def baka(typ, im, prov, **kw):
    mal(im)
    sc.cycles.samples = prov
    valj(HOG, LAG, aktiv=LAG)
    bpy.ops.object.bake(type=typ, **kw)
    im.filepath_raw = os.path.join(UT, im.name + ".png")
    im.file_format = "PNG"
    im.save()

try:
    emission("farg"); baka("EMIT", bild("farg_ra", True), 4)
    emission("orm"); baka("EMIT", bild("orm", False), 1)
    emission("mask"); baka("EMIT", bild("mask", False), 4)
finally:
    aterstall()
baka("NORMAL", bild("normal", False), 4, normal_space="TANGENT")
baka("AO", bild("ao", False), 64)

# Färgen: AO in, och grått där spelarfärgen sitter.
def px(im):
    return np.array(im.pixels[:], dtype=np.float32).reshape(STORLEK, STORLEK, 4)

def till_linjar(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

def till_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)

f = till_linjar(px(bpy.data.images["farg_ra"])[..., :3])
ao = px(bpy.data.images["ao"])[..., 0:1]
mask = px(bpy.data.images["mask"])[..., 0] > 0.5
f = f * (0.35 + 0.65 * ao)
lum = f @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
ljus = float(lum[mask].mean())
# Det grå är ljusheten delad med ljusheten i den första spelarfärgen
# (#ffcc66), så att three.js (map * material.color) med den färgen blir
# lika ljust som skulpturen. Skulpturens spelarfärg är en mörkare ockra.
FORSTA = till_linjar(np.array([0xff, 0xcc, 0x66], dtype=np.float32) / 255)
gra = np.clip(lum / float(FORSTA @ np.array([0.2126, 0.7152, 0.0722])), 0, 1)
f[mask] = gra[mask, None]
ut = bild("farg", True)
a = np.ones((STORLEK, STORLEK, 4), dtype=np.float32)
a[..., :3] = till_srgb(f)
ut.pixels = a.ravel()
ut.filepath_raw = os.path.join(UT, "farg.png")
ut.file_format = "PNG"
ut.save()

for n in ("bakas",):
    for m in (bas, spelar):
        nd = m.node_tree.nodes.get(n)
        if nd:
            m.node_tree.nodes.remove(nd)
SKEL.data.pose_position = "POSE"
print("RESULTAT " + json.dumps({"uv": len(LAG.data.uv_layers), "spelarfarg_andel": round(float(mask.mean()), 3),
                                "spelarfarg_ljushet": round(ljus, 3)}))
bpy.ops.wm.save_mainfile()
