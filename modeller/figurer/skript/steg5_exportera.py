# Steg 5: exportera spelfiguren som glTF binärt.
#
#   Blender -b modeller/figurer/export/legoknekt-export.blend \
#     --python modeller/figurer/skript/steg5_exportera.py
#
# Bara spelfiguren och skelettet följer med, med skelettet flyttat till
# origo och rörelserna döpta efter slaget (vila, ga, anfall …). Alla ben
# följer med, också faste_* som fästpunkter. Ändringarna görs bara i
# minnet; .blend-filen sparas inte.
import bpy, os

FIGUR = "Legoknekten v2"
LAG = bpy.data.objects[FIGUR + " spel"]
SKEL = bpy.data.objects[FIGUR + " skelett"]
SLAG = ["vila", "ga", "anfall", "traffad", "ta", "sok", "drick", "garden", "fast", "dod"]
UT = os.path.join(os.path.dirname(bpy.data.filepath), "legoknekten.glb")
vl = bpy.context.view_layer

SKEL.location = (0, 0, 0)
for s in SLAG:
    bpy.data.actions[FIGUR + " skulptur|" + s].name = s
act = bpy.data.actions["vila"]
ad = SKEL.animation_data or SKEL.animation_data_create()
ad.action = act
ad.action_slot = act.slots[0]
SKEL.data.pose_position = "POSE"
bpy.context.scene.frame_set(1)
vl.update()

for o in bpy.context.selected_objects:
    o.select_set(False)
for o in (LAG, SKEL):
    o.hide_set(False)
    o.select_set(True)
vl.objects.active = SKEL

bpy.ops.export_scene.gltf(
    filepath=UT,
    export_format="GLB",
    use_selection=True,
    export_yup=True,
    export_apply=False,
    export_texcoords=True,
    export_normals=True,
    export_tangents=False,
    export_materials="EXPORT",
    export_image_format="AUTO",
    export_skins=True,
    export_influence_nb=4,
    export_all_influences=False,
    export_def_bones=False,  # alla ben, så att faste_* följer med
    export_animations=True,
    export_animation_mode="ACTIONS",
    export_force_sampling=True,
    export_frame_step=1,
    export_anim_slide_to_zero=True,
    export_reset_pose_bones=True,
    export_extras=False,
)
print("SKREV", UT, os.path.getsize(UT))
