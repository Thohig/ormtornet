# Kontroll av den förenklade figuren mot skulpturen, i alla rörelserna.
# Sparar ingenting i .blend-filen. Ger:
#  - export/<id>/kontroll/<slag>.png: skulpturen till vänster, spelfiguren till
#    höger, tre bilder ur rörelsen, i spelets vinkel (överst) och framifrån,
#  - avståndet från spelfigurens punkter till skulpturens yta per rörelse.
#
#   Blender -b modeller/figurer/export/<id>/<id>.blend \
#     --python modeller/figurer/skript/kontroll.py
import bpy, os, json, colorsys
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

FIGUR = bpy.context.scene["figur"]
ORDNING = ["vila", "ga", "anfall", "traffad", "ta", "sok", "drick", "garden", "fast", "dod", "upp"]
SLAG = sorted((a.name.split("|", 1)[1] for a in bpy.data.actions if a.name.startswith(FIGUR + " skulptur|")),
              key=lambda s: ORDNING.index(s) if s in ORDNING else 99)
HOG = bpy.data.objects[FIGUR + " skulptur"]
LAG = bpy.data.objects[FIGUR + " spel"]
SKEL = bpy.data.objects[FIGUR + " skelett"]
UT = os.path.join(os.path.dirname(bpy.data.filepath), "kontroll")
os.makedirs(UT, exist_ok=True)
sc = bpy.context.scene
vl = bpy.context.view_layer
# Spelfiguren står till höger i spelets vinkel, så långt bort som
# figuren är bred.
BRED = max(HOG.dimensions.x, HOG.dimensions.y)
STEG = Vector((1.0, 1.0, 0.0)).normalized() * (BRED + 0.5)
SKALA = max(HOG.dimensions) + STEG.length + 1.4

# Ett andra skelett, med samma ben, bär spelfiguren bredvid.
skel2 = SKEL.copy()
sc.collection.objects.link(skel2)
skel2.location = SKEL.location + STEG
mpi = LAG.matrix_parent_inverse.copy()
LAG.parent = skel2
LAG.matrix_parent_inverse = mpi
LAG.modifiers["Skelett"].object = skel2

# En färg per material, så att gränserna syns.
for i, m in enumerate(sorted({s.material for s in HOG.material_slots}, key=lambda m: m.name)):
    r, g, b = colorsys.hsv_to_rgb(i / max(8.0, len(HOG.material_slots)), 0.45, 0.9)
    m.diffuse_color = (r, g, b, 1)

sc.render.engine = "BLENDER_WORKBENCH"
sc.display.shading.light = "STUDIO"
sc.display.shading.color_type = "MATERIAL"
sc.display.shading.show_cavity = False
sc.render.resolution_x = sc.render.resolution_y = 600
sc.render.film_transparent = False
sc.world = bpy.data.worlds.new("kontroll")
sc.world.color = (0.06, 0.05, 0.045)
sc.render.image_settings.file_format = "PNG"

mitt = SKEL.matrix_world.translation + STEG / 2 + Vector((0, 0, HOG.dimensions.z / 2))
def kamera(namn, riktning, skala):
    cam = bpy.data.cameras.new(namn)
    cam.type = "ORTHO"
    cam.ortho_scale = skala
    o = bpy.data.objects.new(namn, cam)
    sc.collection.objects.link(o)
    d = Vector(riktning).normalized()
    o.location = mitt + d * 30
    o.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    return o

spelvy = kamera("spelvy", (30, -30, 26), SKALA)  # three (30,26,30) -> Blender (x,-z,y)
framvy = kamera("framvy", (0.35, -1, 0.15), SKALA)

def satt(act):
    for s in (SKEL, skel2):
        ad = s.animation_data or s.animation_data_create()
        ad.action = act
        ad.action_slot = act.slots[0]

def bild(cam, fil):
    sc.camera = cam
    sc.render.filepath = fil
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(fil)
    a = np.array(im.pixels[:], dtype=np.float32).reshape(im.size[1], im.size[0], 4)
    bpy.data.images.remove(im)
    os.remove(fil)
    return a

def avstand():
    dg = bpy.context.evaluated_depsgraph_get()
    he = HOG.evaluated_get(dg)
    bvh = BVHTree.FromObject(he, dg)  # i objektets rum
    hinv = HOG.matrix_world.inverted()
    le = LAG.evaluated_get(dg)
    me = le.to_mesh()
    mw = LAG.matrix_world
    d = []
    for v in me.vertices:
        p = hinv @ (mw @ v.co - STEG)
        d.append(bvh.find_nearest(p)[3])
    le.to_mesh_clear()
    return np.array(d)

def benet(i):
    v = LAG.data.vertices[i]
    g = max(v.groups, key=lambda g: g.weight)
    return LAG.vertex_groups[g.group].name

rapport = {}
oversikt = []
satt(bpy.data.actions[FIGUR + " skulptur|vila"])
SKEL.data.pose_position = "REST"
vl.update()
d0 = avstand()
rapport["vilan (ingen rörelse)"] = {"max_cm": round(float(d0.max()) * 100, 2),
                                    "p95_cm": round(float(np.percentile(d0, 95)) * 100, 2)}
SKEL.data.pose_position = "POSE"

for slag in SLAG:
    act = bpy.data.actions[FIGUR + " skulptur|" + slag]
    satt(act)
    a, b = int(act.frame_range[0]), int(act.frame_range[1])
    rutor = sorted({a, a + round((b - a) * 0.4), a + round((b - a) * 0.75)})
    rader = [[], []]
    for f in rutor:
        sc.frame_set(f)
        rader[0].append(bild(spelvy, os.path.join(UT, "_tmp.png")))
        rader[1].append(bild(framvy, os.path.join(UT, "_tmp.png")))
    # Rader: överst spelvyn (bilden är lagrad nedifrån och upp).
    ark = np.concatenate([np.concatenate(rader[1], axis=1), np.concatenate(rader[0], axis=1)], axis=0)
    ark[..., 3] = 1.0
    oversikt.append(rader[0][len(rader[0]) // 2])
    im = bpy.data.images.new(slag, ark.shape[1], ark.shape[0])
    im.pixels = ark.ravel()
    im.filepath_raw = os.path.join(UT, slag + ".png")
    im.file_format = "PNG"
    im.save()
    bpy.data.images.remove(im)

    varst, maxd, p95 = (0, 0), 0.0, []
    for f in range(a, b + 1, 2):
        sc.frame_set(f)
        d = avstand()
        p95.append(np.percentile(d, 95))
        if d.max() > maxd:
            maxd, varst = float(d.max()), (f, int(d.argmax()))
    rapport[slag] = {"rutor": rutor, "max_cm": round(maxd * 100, 2),
                     "p95_cm": round(float(max(p95)) * 100, 2),
                     "varst": "bild %d, %s" % (varst[0], benet(varst[1]))}

# Översikten: mitten av varje rörelse i spelets vinkel, i en rad.
ark = np.concatenate(oversikt, axis=1)
ark[..., 3] = 1.0
im = bpy.data.images.new("oversikt", ark.shape[1], ark.shape[0])
im.pixels = ark.ravel()
im.filepath_raw = os.path.join(UT, "oversikt.png")
im.file_format = "PNG"
im.save()

print("RESULTAT " + json.dumps(rapport, ensure_ascii=False))
with open(os.path.join(UT, "avstand.json"), "w") as f:
    json.dump(rapport, f, ensure_ascii=False, indent=1)
