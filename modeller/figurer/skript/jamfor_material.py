# Skulpturen med sina material (vänster) mot spelfiguren med de bakade
# (höger), i spelets vinkel och ungefär spelets ljus. Sparar ingenting i
# .blend-filen. Bilden: export/<id>/kontroll/material-<slag>-<bild>.png
#
#   Blender -b modeller/figurer/export/<id>/<id>.blend \
#     --python modeller/figurer/skript/jamfor_material.py -- anfall 7
import bpy, os, sys
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["vila", "1"]
slag, bild = args[0], int(args[1])
FIGUR = bpy.context.scene["figur"]
HOG = bpy.data.objects[FIGUR + " skulptur"]
LAG = bpy.data.objects[FIGUR + " spel"]
SKEL = bpy.data.objects[FIGUR + " skelett"]
sc = bpy.context.scene
STEG = Vector((1.0, 1.0, 0.0)).normalized() * (max(HOG.dimensions.x, HOG.dimensions.y) + 0.3)

skel2 = SKEL.copy()
sc.collection.objects.link(skel2)
skel2.location = SKEL.location + STEG
mpi = LAG.matrix_parent_inverse.copy()
LAG.parent = skel2
LAG.matrix_parent_inverse = mpi
LAG.modifiers["Skelett"].object = skel2
act = bpy.data.actions[FIGUR + " skulptur|" + slag]
for s in (SKEL, skel2):
    ad = s.animation_data or s.animation_data_create()
    ad.action = act
    ad.action_slot = act.slots[0]
sc.frame_set(bild)

def three(x, y, z):  # three.js -> Blender
    return Vector((x, -z, y))

mitt = SKEL.matrix_world.translation + STEG / 2 + Vector((0, 0, HOG.dimensions.z / 2))
w = bpy.data.worlds.new("spelet")
w.use_nodes = True
next(n for n in w.node_tree.nodes if n.type == "BACKGROUND").inputs["Color"].default_value = (0.005, 0.004, 0.003, 1)
sc.world = w
# HemisphereLight 0x9a9284 / 0x0c0a08 0.8 blir ett svagt fyllnadsljus ovanifrån.
sol = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
sol.data.energy = 3.0
sol.data.color = (0.78, 0.82, 0.92)
d = three(-10, 22, -4).normalized()
sol.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
fyll = bpy.data.objects.new("fyll", bpy.data.lights.new("fyll", "SUN"))
fyll.data.energy = 0.8
fyll.data.color = (0.6, 0.57, 0.52)
fackla = bpy.data.objects.new("fackla", bpy.data.lights.new("fackla", "POINT"))
fackla.data.energy = 150
fackla.data.color = (1.0, 0.65, 0.29)
fackla.location = mitt + Vector((1.2, -1.6, 1.6))
for o in (sol, fyll, fackla):
    sc.collection.objects.link(o)

cam = bpy.data.objects.new("kamera", bpy.data.cameras.new("kamera"))
sc.collection.objects.link(cam)
cam.data.type = "ORTHO"
cam.data.ortho_scale = max(HOG.dimensions) + STEG.length + 0.8
d = three(30, 26, 30).normalized()
cam.location = mitt + d * 30
cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
sc.camera = cam

sc.render.engine = "CYCLES"
sc.cycles.samples = 48
sc.cycles.use_denoising = True
sc.view_settings.view_transform = "Standard"  # three.js utan tonemapping
sc.render.resolution_x = 1000
sc.render.resolution_y = 800
ut = os.path.join(os.path.dirname(bpy.data.filepath), "kontroll", "material-%s-%d.png" % (slag, bild))
sc.render.filepath = ut
bpy.ops.render.render(write_still=True)
print("SKREV", ut)
