# Steg 4: spelfigurens två material med de bakade bilderna.
#
#   Blender -b modeller/figurer/export/legoknekt-export.blend \
#     --python modeller/figurer/skript/steg4_material.py
#
# Båda materialen läser samma bilder (texturer/farg.png, normal.png,
# orm.png) i glTF-exportens mönster: bild -> Base Color, bild -> Separate
# Color (G roughness, B metallic) och bild -> Normal Map. Spelarfärgens
# material multiplicerar färgen med #ffcc66, som exporten skriver som
# baseColorFactor; three.js byter den mot spelarens färg.
import bpy, os

FIGUR = "Legoknekten v2"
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

def bygg(m, spelarfarg):
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    ut = nt.nodes.new("ShaderNodeOutputMaterial"); ut.location = (600, 0)
    p = nt.nodes.new("ShaderNodeBsdfPrincipled"); p.location = (300, 0)
    nt.links.new(p.outputs["BSDF"], ut.inputs["Surface"])
    tf = nt.nodes.new("ShaderNodeTexImage"); tf.image = farg; tf.location = (-400, 300)
    if spelarfarg:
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

bygg(bpy.data.materials[FIGUR + " spel"], False)
bygg(bpy.data.materials[FIGUR + " spel spelarfarg"], True)
print("RESULTAT", [s.material.name for s in LAG.material_slots])
bpy.ops.wm.save_mainfile()
