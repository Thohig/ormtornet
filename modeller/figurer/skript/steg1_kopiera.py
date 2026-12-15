# Steg 1: skriv Legoknekten (mesh, skelett, de tio rörelserna) till en ny fil.
# Arbetsfilen öppnas men sparas aldrig.
#
#   Blender -b modeller/figurer/ormtornet-skulptur.blend \
#     --python modeller/figurer/skript/steg1_kopiera.py
import bpy, os

MAPP = os.path.join(os.path.dirname(bpy.data.filepath), "export")
UT = os.path.join(MAPP, "legoknekt-export.blend")
FIGUR = "Legoknekten v2"
SLAG = ["vila", "ga", "anfall", "traffad", "ta", "sok", "drick", "garden", "fast", "dod"]

if os.path.exists(UT):
    raise SystemExit("Finns redan: " + UT + " (skriver inte över)")

mesh = bpy.data.objects[FIGUR + " skulptur"]
skel = bpy.data.objects[FIGUR + " skelett"]
actions = [bpy.data.actions[FIGUR + " skulptur|" + s] for s in SLAG]

# En egen scen i minnet, som bara följer med den nya filen.
sc = bpy.data.scenes.new("Legoknekten")
ref = bpy.data.scenes["Spelet (referens)"]
sc.render.fps = ref.render.fps
sc.render.fps_base = ref.render.fps_base
col = bpy.data.collections.new("Legoknekten")
sc.collection.children.link(col)
col.objects.link(skel)
col.objects.link(mesh)

os.makedirs(MAPP, exist_ok=True)
bpy.data.libraries.write(UT, {sc, *actions}, fake_user=True, compress=True)
print("SKREV", UT, os.path.getsize(UT))
