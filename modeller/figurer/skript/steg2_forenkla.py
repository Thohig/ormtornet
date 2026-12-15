# Steg 2: en förenklad kopia av figuren ("<figur> spel") med viktningen
# överförd. Skulpturen lämnas orörd (den är källan för bakningen).
#
#   Blender -b modeller/figurer/export/<id>/<id>.blend \
#     --python modeller/figurer/skript/steg2_forenkla.py -- 5000
import bpy, bmesh, sys, json

sc = bpy.context.scene
FIGUR = sc["figur"]
HOG = bpy.data.objects[FIGUR + " skulptur"]
SKEL = bpy.data.objects[FIGUR + " skelett"]
NAMN = FIGUR + " spel"
MAL = int(sys.argv[sys.argv.index("--") + 1]) if "--" in sys.argv else 5000
MAX_BEN = 4  # glTF och three.js: fyra ben per punkt
# Hårda saker i händerna och på huvudet (vapen, sköldar, hjälmar) ska
# följa ett enda ben. I skulpturerna har några punkter på dem fått vikt
# från grannbenen, och då sträcks de.
HARDA = {"stal", "jarn", "tra", "guld", "kalebass", "lera", "tand", "ben"}
STELA_BEN = {"arm_hoger_under", "arm_vanster_under", "huvud"}
STEL_ANDEL = 0.6

if NAMN in bpy.data.objects:
    raise SystemExit(NAMN + " finns redan")

deform = [b.name for b in SKEL.data.bones if b.use_deform]
vl = bpy.context.view_layer
SKEL.data.pose_position = "REST"

# Kopian, utan skelett, i vilan.
lag = HOG.copy()
lag.data = HOG.data.copy()
lag.name = NAMN
lag.data.name = NAMN
for c in HOG.users_collection:
    c.objects.link(lag)
for md in list(lag.modifiers):
    lag.modifiers.remove(md)
lag.vertex_groups.clear()
vl.update()

def tri(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons)

for o in bpy.context.selected_objects:
    o.select_set(False)
lag.select_set(True)
vl.objects.active = lag

# Decimera. Ratio räknas på trianglarna.
dec = lag.modifiers.new("Decimera", "DECIMATE")
dec.decimate_type = "COLLAPSE"
dec.use_collapse_triangulate = True
dec.ratio = min(1.0, MAL / tri(HOG))
bpy.ops.object.modifier_apply(modifier=dec.name)

# Viktningen från skulpturen, interpolerad över närmaste yta.
dt = lag.modifiers.new("Vikter", "DATA_TRANSFER")
dt.object = HOG
dt.use_vert_data = True
dt.data_types_verts = {"VGROUP_WEIGHTS"}
dt.vert_mapping = "POLYINTERP_NEAREST"
dt.layers_vgroup_select_src = "ALL"
dt.layers_vgroup_select_dst = "NAME"
bpy.ops.object.datalayout_transfer(modifier=dt.name)
bpy.ops.object.modifier_apply(modifier=dt.name)

# Bara deformerande ben, högst fyra per punkt, summan 1.
for g in list(lag.vertex_groups):
    if g.name not in deform:
        lag.vertex_groups.remove(g)
bpy.ops.object.vertex_group_clean(group_select_mode="ALL", limit=0.01)
bpy.ops.object.vertex_group_limit_total(group_select_mode="ALL", limit=MAX_BEN)
bpy.ops.object.vertex_group_normalize_all(group_select_mode="ALL", lock_active=False)

# De hårda bitarna: varje sammanhängande bit av ett hårt material där de
# flesta punkterna hör mest till en underarm eller huvudet blir stel på
# det benet.
stela = []
harda = {i for i, s in enumerate(lag.material_slots) if s.material.name.replace(FIGUR + " ", "") in HARDA}
stelgrupper = {lag.vertex_groups[n].index: n for n in STELA_BEN if n in lag.vertex_groups}
if harda and stelgrupper:
    bm = bmesh.new()
    bm.from_mesh(lag.data)
    kvar = {f for f in bm.faces if f.material_index in harda}
    while kvar:
        f0 = kvar.pop()
        bit, ko = {f0}, [f0]
        while ko:
            for e in ko.pop().edges:
                for g in e.link_faces:
                    if g in kvar and g.material_index == f0.material_index:
                        kvar.discard(g); bit.add(g); ko.append(g)
        vs = {v.index for f in bit for v in f.verts}
        rost = {}
        for i in vs:
            gs = lag.data.vertices[i].groups
            if gs:
                d = max(gs, key=lambda g: g.weight).group
                rost[d] = rost.get(d, 0) + 1
        if not rost:
            continue
        dom, n = max(rost.items(), key=lambda x: x[1])
        if dom not in stelgrupper or n < STEL_ANDEL * len(vs):
            continue
        bort = sum(1 for i in vs if len(lag.data.vertices[i].groups) != 1)
        if bort == 0:
            continue
        stela.append([lag.material_slots[f0.material_index].material.name.replace(FIGUR + " ", ""), stelgrupper[dom], len(vs), bort])
        for i in vs:
            for g in list(lag.data.vertices[i].groups):
                lag.vertex_groups[g.group].remove([i])
            lag.vertex_groups[stelgrupper[dom]].add([i], 1.0, "REPLACE")
    bm.free()

arm = lag.modifiers.new("Skelett", "ARMATURE")
arm.object = SKEL
arm.use_vertex_groups = True
SKEL.data.pose_position = "POSE"
vl.update()

# Siffror.
utan = sum(1 for v in lag.data.vertices if not v.groups)
mats = {}
for p in lag.data.polygons:
    n = lag.material_slots[p.material_index].material.name.replace(FIGUR + " ", "")
    mats[n] = mats.get(n, 0) + 1
r = {"figur": FIGUR, "trianglar": tri(lag), "punkter": len(lag.data.vertices),
     "utan_vikt": utan, "material": mats,
     "stela (material, ben, punkter, ändrade)": stela,
     "max_ben": max(len(v.groups) for v in lag.data.vertices)}
print("RESULTAT " + json.dumps(r, ensure_ascii=False))
bpy.ops.wm.save_mainfile()
