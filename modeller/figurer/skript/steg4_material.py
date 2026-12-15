# Steg 4: spelfigurens material med de bakade bilderna.
#
#   Blender -b modeller/figurer/export/<id>/<id>.blend \
#     --python modeller/figurer/skript/steg4_material.py
#
# Alla material läser samma bilder (texturer/farg.png, normal.png,
# orm.png) i glTF-exportens mönster: bild -> Base Color, bild -> Separate
# Color (G roughness, B metallic) och bild -> Normal Map.
#  - "<figur> spel spelarfarg" multiplicerar färgen med #ffcc66, som
#    exporten skriver som baseColorFactor; three.js byter den mot
#    spelarens färg.
#  - Ett material som lyser i skulpturen (glod) får samma emission, och
#    ett som syns igenom (spok) samma alfa, med blandning.
import bpy, os

sc = bpy.context.scene
FIGUR = sc["figur"]
LAG = bpy.data.objects[FIGUR + " spel"]
MAPP = os.path.join(os.path.dirname(bpy.data.filepath), "texturer")
SPELARFARG = (1.0, 0.6038, 0.1329, 1.0)  # #ffcc66, linjärt

def bild(namn, farg):
    sokvag = os.path.join(MAPP, namn + ".png")
    im = bpy.data.images.get(namn + ".png")
    if im is None:
        im = bpy.data.images.load(sokvag)
    im.filepath = bpy.path.relpath(sokvag)
    im.colorspace_settings.name = "sRGB" if farg else "Non-Color"
    return im

farg = bild("farg", True)
normal = bild("normal", False)
orm = bild("orm", False)

def bygg(m):
    kalla = bpy.data.materials.get(m.get("kalla", ""))
    kp = next((n for n in kalla.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None) if kalla else None
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    ut = nt.nodes.new("ShaderNodeOutputMaterial"); ut.location = (600, 0)
    p = nt.nodes.new("ShaderNodeBsdfPrincipled"); p.location = (300, 0)
    nt.links.new(p.outputs["BSDF"], ut.inputs["Surface"])
    tf = nt.nodes.new("ShaderNodeTexImage"); tf.image = farg; tf.location = (-400, 300)
    if m.name.endswith(" spelarfarg"):
        mx = nt.nodes.new("ShaderNodeMix"); mx.location = (0, 300)
        mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"
        mx.inputs["Factor"].default_value = 1.0
        nt.links.new(tf.outputs["Color"], mx.inputs["A"])
        mx.inputs["B"].default_value = SPELARFARG
        nt.links.new(mx.outputs["Result"], p.inputs["Base Color"])
    else:
        nt.links.new(tf.outputs["Color"], p.inputs["Base Color"])
    to = nt.nodes.new("ShaderNodeTexImage"); to.image = orm; to.location = (-400, 0)
    sep = nt.nodes.new("ShaderNodeSeparateColor"); sep.location = (-100, 0)
    nt.links.new(to.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], p.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], p.inputs["Metallic"])
    tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = normal; tn.location = (-400, -300)
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.location = (-100, -300)
    nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], p.inputs["Normal"])
    if kp:
        p.inputs["Emission Color"].default_value = kp.inputs["Emission Color"].default_value
        p.inputs["Emission Strength"].default_value = kp.inputs["Emission Strength"].default_value
        alfa = kp.inputs["Alpha"].default_value
        p.inputs["Alpha"].default_value = alfa
        if alfa < 1:
            m.surface_render_method = "BLENDED"
    return m.name

namn = [bygg(s.material) for s in LAG.material_slots]
print("RESULTAT", FIGUR, namn)
bpy.ops.wm.save_mainfile()
