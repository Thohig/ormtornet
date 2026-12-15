# Steg 1: skriv en figur (mesh, skelett och rörelserna) till en egen fil.
# Arbetsfilen öppnas men sparas aldrig.
#
#   Blender -b modeller/figurer/ormtornet-skulptur.blend \
#     --python modeller/figurer/skript/steg1_kopiera.py -- "Tjuven v2"
#
# Filen blir export/<id>/<id>.blend, där id är namnet utan "v2", med små
# bokstäver och å, ä, ö som a, a, o (tjuven, ortkvinnan, fjallvakten …).
# Rörelser med parentes i namnet, som "drick (gammal)", följer inte med.
import bpy, os, sys

def ident(figur):
    s = figur.replace(" v2", "").lower()
    for a, b in (("å", "a"), ("ä", "a"), ("ö", "o"), (" ", "-")):
        s = s.replace(a, b)
    return s

FIGUR = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "Legoknekten v2"
ID = ident(FIGUR)
MAPP = os.path.join(os.path.dirname(bpy.data.filepath), "export", ID)
UT = os.path.join(MAPP, ID + ".blend")

if os.path.exists(UT):
    raise SystemExit("Finns redan: " + UT + " (skriver inte över)")

mesh = bpy.data.objects[FIGUR + " skulptur"]
skel = bpy.data.objects[FIGUR + " skelett"]
actions = [a for a in bpy.data.actions if a.name.startswith(mesh.name + "|") and "(" not in a.name]

# En egen scen i minnet, som bara följer med den nya filen.
sc = bpy.data.scenes.new(ID)
sc["figur"] = FIGUR
ref = bpy.data.scenes["Spelet (referens)"]
sc.render.fps = ref.render.fps
sc.render.fps_base = ref.render.fps_base
col = bpy.data.collections.new(ID)
sc.collection.children.link(col)
col.objects.link(skel)
col.objects.link(mesh)

os.makedirs(MAPP, exist_ok=True)
bpy.data.libraries.write(UT, {sc, *actions}, fake_user=True, compress=True)
print("RESULTAT", UT, os.path.getsize(UT), sorted(a.name.split("|", 1)[1] for a in actions))
