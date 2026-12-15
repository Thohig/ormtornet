# Steg 5: exportera spelfiguren som glTF binärt, export/<id>/<id>.glb.
#
#   Blender -b modeller/figurer/export/<id>/<id>.blend \
#     --python modeller/figurer/skript/steg5_exportera.py
#
# Bara spelfiguren och skelettet följer med, med skelettet flyttat till
# origo och rörelserna döpta efter slaget (vila, ga, anfall …). Alla ben
# följer med, också faste_* som fästpunkter. Bilderna blir WebP. Ändringarna
# görs bara i minnet; .blend-filen sparas inte.
import bpy, os

sc = bpy.context.scene
FIGUR = sc["figur"]
LAG = bpy.data.objects[FIGUR + " spel"]
SKEL = bpy.data.objects[FIGUR + " skelett"]
ID = os.path.splitext(os.path.basename(bpy.data.filepath))[0]
UT = os.path.join(os.path.dirname(bpy.data.filepath), ID + ".glb")
vl = bpy.context.view_layer

SKEL.location = (0, 0, 0)
prefix = FIGUR + " skulptur|"
slag = []
for a in list(bpy.data.actions):
    if a.name.startswith(prefix):
        a.name = a.name[len(prefix):]
        slag.append(a.name)
act = bpy.data.actions["vila"]
ad = SKEL.animation_data or SKEL.animation_data_create()
ad.action = act
ad.action_slot = act.slots[0]
SKEL.data.pose_position = "POSE"
sc.frame_set(1)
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
    export_image_format="WEBP",
    export_image_quality=90,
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
print("RESULTAT", UT, os.path.getsize(UT), sorted(slag))
