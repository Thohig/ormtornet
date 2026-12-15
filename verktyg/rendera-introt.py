# Renderar introts torn (docs/introt-i-blender.md): bygger scenen från
# grunden, sparar den som modeller/intro/tornet.blend och renderar tornet
# i skymningen och i blixten och fjällen till web/bilder/, eller till
# mappen som anges efter --. Salen visar samma skymning bakom tornlistan
# (lobbyScene i web/app.js).
#
#   /Applications/Blender.app/Contents/MacOS/Blender --background \
#     --factory-startup --python verktyg/rendera-introt.py [-- <mapp> [hela]]
#
# Bilderna till sidan är bara tornet, utan himmel och mark, som WebP med
# genomskinlighet: solen, stjärnorna, horisonten, skuggan, molnen, regnet
# och blixtens himmel är kvar i introts SVG och kod (web/index.html), och
# tornet står där SVG:ns torn stod. Med "hela" efter mappen renderas hela
# scenen med himmel och sol som PNG, som i provet.
#
# Allt i scenen står här, så att en ändring görs i skriptet och inte för
# hand i .blend-filen.

import math
import os
import sys

import bpy

ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARG = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
UT = ARG[0] if ARG else os.path.join(ROT, "web", "bilder")
HELA = "hela" in ARG[1:]
BREDD, HOJD = 1360, 600  # dubbla scenens mått (680 × 300 i web/index.html)


def farg(hexa):
    """#rrggbb till linjära färger, som Blender räknar med."""
    def lin(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    h = hexa.lstrip("#")
    return (lin(int(h[0:2], 16)), lin(int(h[2:4], 16)), lin(int(h[4:6], 16)), 1.0)


# Färgerna från sidan: sandstenen (--fg), solen och mörkret.
SANDSTEN = farg("#d8c391")
MARK = farg("#2a241a")
SOL = farg("#ff9a5a")
NATT = farg("#0d0f14")
SKYMNING_HOG = farg("#141826")
SKYMNING_LAG = farg("#6a3a2e")
BLIXT_HOG = farg("#6d7aa3")
BLIXT_LAG = farg("#eef2ff")


def tom_scen():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    motorer = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    s.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in motorer else "BLENDER_EEVEE"
    s.render.resolution_x, s.render.resolution_y = BREDD, HOJD
    s.render.resolution_percentage = 100
    s.render.film_transparent = False
    s.view_settings.view_transform = "Standard"
    s.view_settings.look = "None"
    return s


def lada(namn, mitt, mat, rot_z=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=mitt)
    o = bpy.context.object
    o.name = namn
    o.scale = mat
    o.rotation_euler.z = rot_z
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return o


def hal(kropp, skarare):
    """Skär bort skarare ur kroppen (porten och skottgluggarna)."""
    for s in skarare:
        m = kropp.modifiers.new("hal_" + s.name, "BOOLEAN")
        m.operation = "DIFFERENCE"
        m.object = s
        s.hide_render = True
        s.hide_viewport = True
    bpy.context.view_layer.objects.active = kropp
    for m in list(kropp.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    for s in skarare:
        bpy.data.objects.remove(s)


def fargin(nod, namn):
    """Mix-nodens färguttag: den har uttag med samma namn för tal, vektorer
    och färger, och bara färgernas gäller när data_type är RGBA."""
    for x in list(nod.inputs) + list(nod.outputs):
        if x.name == namn and x.type == "RGBA":
            return x
    raise KeyError(namn)


def toon(namn, bas, murverk=False):
    """Ett material med skuggning i steg, som spelets platta bilder: ljuset
    går genom en ColorRamp med tre fasta steg och färgar basfärgen."""
    m = bpy.data.materials.new(namn)
    m.use_nodes = True
    n = m.node_tree.nodes
    l = m.node_tree.links
    n.clear()
    ut = n.new("ShaderNodeOutputMaterial")
    diff = n.new("ShaderNodeBsdfDiffuse")
    rgb = n.new("ShaderNodeShaderToRGB")
    ramp = n.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    st = ramp.color_ramp.elements
    st[0].position, st[0].color = 0.0, (0.22, 0.2, 0.28, 1)
    st[1].position, st[1].color = 0.06, (0.45, 0.38, 0.4, 1)
    ny = st.new(0.4)
    ny.color = (1.0, 0.94, 0.86, 1)
    gang = n.new("ShaderNodeMix")
    gang.data_type = "RGBA"
    gang.blend_type = "MULTIPLY"
    gang.inputs["Factor"].default_value = 1.0
    emis = n.new("ShaderNodeEmission")
    l.new(diff.outputs["BSDF"], rgb.inputs["Shader"])
    l.new(rgb.outputs["Color"], ramp.inputs["Fac"])
    l.new(ramp.outputs["Color"], fargin(gang, "B"))
    if murverk:
        # Murverket: stenar i sandsten med fogar, i objektets egna mått.
        tk = n.new("ShaderNodeTexCoord")
        tegel = n.new("ShaderNodeTexBrick")
        tegel.inputs["Color1"].default_value = bas
        tegel.inputs["Color2"].default_value = tuple(c * 0.9 for c in bas[:3]) + (1,)
        # Fogarna bara lite mörkare än stenen: på sidan är tornet runt 100
        # punkter brett, och mörka fogar gör då hela muren grå.
        tegel.inputs["Mortar"].default_value = tuple(c * 0.68 for c in bas[:3]) + (1,)
        tegel.inputs["Scale"].default_value = 1.5
        tegel.inputs["Mortar Size"].default_value = 0.03
        tegel.inputs["Brick Width"].default_value = 1.1
        tegel.inputs["Row Height"].default_value = 0.5
        tegel.offset = 0.5
        # Tegelmönstret läser x och y; på en lodrät mur ska det läsa längs
        # muren (x + y) och uppåt (z).
        sep = n.new("ShaderNodeSeparateXYZ")
        summa = n.new("ShaderNodeMath")
        summa.operation = "ADD"
        ihop = n.new("ShaderNodeCombineXYZ")
        l.new(tk.outputs["Object"], sep.inputs["Vector"])
        l.new(sep.outputs["X"], summa.inputs[0])
        l.new(sep.outputs["Y"], summa.inputs[1])
        l.new(summa.outputs["Value"], ihop.inputs["X"])
        l.new(sep.outputs["Z"], ihop.inputs["Y"])
        l.new(ihop.outputs["Vector"], tegel.inputs["Vector"])
        l.new(tegel.outputs["Color"], fargin(gang, "A"))
    else:
        fargin(gang, "A").default_value = bas
    l.new(fargin(gang, "Result"), emis.inputs["Color"])
    l.new(emis.outputs["Emission"], ut.inputs["Surface"])
    return m


def platt(namn, f):
    """Ett material som bara lyser i en färg, utan ljus och skugga."""
    m = bpy.data.materials.new(namn)
    m.use_nodes = True
    n = m.node_tree.nodes
    n.clear()
    ut = n.new("ShaderNodeOutputMaterial")
    e = n.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = f
    m.node_tree.links.new(e.outputs["Emission"], ut.inputs["Surface"])
    return m


def tornet():
    """Tornet: en fyrkantig kropp, vriden så att två sidor syns, med en
    krans av tinnar, en port i ett valv och några skottgluggar."""
    VRID = VRIDNING
    B, H = 4.2, 12.0
    kropp = lada("Tornet", (0, 0, H / 2), (B, B, H))
    # Porten: ett valv av en låda och en cylinder.
    port = lada("port", (0, -B / 2, 0.85), (1.05, 1.2, 1.7))
    bpy.ops.mesh.primitive_cylinder_add(radius=0.525, depth=1.2, location=(0, -B / 2, 1.7), rotation=(math.pi / 2, 0, 0))
    valv = bpy.context.object
    valv.name = "valv"
    gluggar = []
    # Den översta gluggen mitt på framsidan är ögat, som ritas på sidan
    # (OGAT nedan), så att det kan blinka och glöda.
    for i, (x, z) in enumerate([(-1.1, 5.2), (1.1, 7.6)]):
        gluggar.append(lada("glugg%d" % i, (x, -B / 2, z), (0.16, 0.6, 0.75)))
    for i, z in enumerate([4.0, 8.2]):
        gluggar.append(lada("sidglugg%d" % i, (B / 2, -0.6 + i * 1.2, z), (0.6, 0.16, 0.75)))
    hal(kropp, [port, valv] + gluggar)
    # Kransen: en list som skjuter ut och tinnar på den.
    delar = [kropp, lada("listen", (0, 0, H + 0.2), (B + 0.5, B + 0.5, 0.4))]
    K = B + 0.5  # kransens bredd
    TB = 0.85  # tinnens bredd
    for i in range(4):
        t = -K / 2 + TB / 2 + i * (K - TB) / 3
        for sida in (-1, 1):
            delar.append(lada("tinne", (t, sida * (K / 2 - 0.25), H + 0.4 + 0.5), (TB, 0.5, 1.0)))
            if 0 < i < 3:
                delar.append(lada("tinne", (sida * (K / 2 - 0.25), t, H + 0.4 + 0.5), (0.5, TB, 1.0)))
    for o in delar:
        o.select_set(True)
    bpy.context.view_layer.objects.active = kropp
    bpy.ops.object.join()
    kropp.rotation_euler.z = VRID
    # Skärningen lämnar en tom plats för material; den tas bort först.
    kropp.data.materials.clear()
    kropp.data.materials.append(toon("sandsten", SANDSTEN, murverk=True))
    kontur = bpy.data.collections.new("Konturen")
    bpy.context.scene.collection.children.link(kontur)
    kontur.objects.link(kropp)
    # Porten är mörk inuti: en mörk skiva i valvets botten, vriden med
    # tornet.
    d = -B / 2 + 0.55
    bpy.ops.mesh.primitive_plane_add(size=1, location=(-d * math.sin(VRID), d * math.cos(VRID), 1.1), rotation=(math.pi / 2, 0, VRID))
    morker = bpy.context.object
    morker.name = "Portens mörker"
    morker.scale = (1.1, 2.3, 1)
    morker.data.materials.append(platt("portens mörker", NATT))
    return kropp


# Ögat sitter där den översta gluggen skulle ha suttit: mitt på
# framsidan, i tornets egna mått före vridningen.
OGAT = (0.0, -2.1, 10.0)
VRIDNING = math.radians(28)


def ogat_pa_sidan():
    """Var ögat hamnar i introts SVG (680 × 300), för web/index.html."""
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector
    x, y, z = OGAT
    v = Vector((x * math.cos(VRIDNING) - y * math.sin(VRIDNING), x * math.sin(VRIDNING) + y * math.cos(VRIDNING), z))
    p = world_to_camera_view(bpy.context.scene, bpy.context.scene.camera, v)
    return round(p.x * 680, 1), round((1 - p.y) * 300, 1)


def fjallen(namn):
    """Fjällen: rader av bågar som hänger under varandra, som i SVG:n,
    förskjutna en halv båge varannan rad. Bara linjerna syns; resten är
    genomskinligt, så att lagret läggs över tornet på sidan."""
    m = bpy.data.materials.new(namn)
    m.use_nodes = True
    n = m.node_tree.nodes
    l = m.node_tree.links
    n.clear()

    def mat(op, a, b=None):
        x = n.new("ShaderNodeMath")
        x.operation = op
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                x.inputs[i].default_value = v
            else:
                l.new(v, x.inputs[i])
        return x.outputs[0]

    # Tornet är genomskinligt i det här lagret; murarnas baksidor ska inte
    # synas genom det.
    m.use_backface_culling = True
    BRED, HOG, DJUP, TJOCK = 0.85, 0.75, 0.5, 0.09
    tk = n.new("ShaderNodeTexCoord")
    sep = n.new("ShaderNodeSeparateXYZ")
    l.new(tk.outputs["Object"], sep.inputs["Vector"])
    u = mat("DIVIDE", mat("ADD", sep.outputs["X"], sep.outputs["Y"]), BRED)
    v = mat("DIVIDE", sep.outputs["Z"], HOG)
    rad = mat("FLOOR", v)
    forskj = mat("MULTIPLY", mat("FLOORED_MODULO", rad, 2.0), 0.5)
    fu = mat("SUBTRACT", mat("FRACT", mat("ADD", u, forskj)), 0.5)
    t = mat("SUBTRACT", 1.0, mat("FRACT", v))
    bage = mat("MULTIPLY", DJUP, mat("SUBTRACT", 1.0, mat("MULTIPLY", 4.0, mat("MULTIPLY", fu, fu))))
    linje = mat("LESS_THAN", mat("ABSOLUTE", mat("SUBTRACT", t, bage)), TJOCK)
    # Bara på mitten av tornet, som i SVG:n: tornets mitt är z = 0 här.
    mitten = mat("MULTIPLY", mat("GREATER_THAN", sep.outputs["Z"], -3.0), mat("LESS_THAN", sep.outputs["Z"], 4.6))
    mask = mat("MULTIPLY", linje, mitten)
    ut = n.new("ShaderNodeOutputMaterial")
    genom = n.new("ShaderNodeBsdfTransparent")
    emis = n.new("ShaderNodeEmission")
    emis.inputs["Color"].default_value = farg("#5a4a2c")
    mix = n.new("ShaderNodeMixShader")
    l.new(mask, mix.inputs["Fac"])
    l.new(genom.outputs[0], mix.inputs[1])
    l.new(emis.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], ut.inputs["Surface"])
    return m


def solen():
    """Solen som går ned bakom tornet: en skiva på horisonten med de mörka
    banden från introts SVG."""
    bpy.ops.mesh.primitive_circle_add(vertices=96, radius=30, fill_type="NGON", location=(10, 260, 0), rotation=(math.pi / 2, 0, 0))
    s = bpy.context.object
    s.name = "Solen"
    m = bpy.data.materials.new("solen")
    m.use_nodes = True
    n = m.node_tree.nodes
    l = m.node_tree.links
    n.clear()
    ut = n.new("ShaderNodeOutputMaterial")
    tk = n.new("ShaderNodeTexCoord")
    sep = n.new("ShaderNodeSeparateXYZ")
    # Banden: tre mörka ränder i solens nedre del, tunnare uppåt.
    ramp = n.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.0, SOL
    e[1].position, e[1].color = 0.5, SOL
    for pos, f in [(0.535, NATT), (0.585, SOL), (0.66, NATT), (0.695, SOL), (0.79, NATT), (0.81, SOL)]:
        x = e.new(pos)
        x.color = f
    emis = n.new("ShaderNodeEmission")
    emis.inputs["Strength"].default_value = 1.0
    l.new(tk.outputs["Generated"], sep.inputs["Vector"])
    # Banden räknas uppifrån: Generated y går från 0 nertill till 1 upptill.
    inv = n.new("ShaderNodeMath")
    inv.operation = "SUBTRACT"
    inv.inputs[0].default_value = 1.0
    l.new(sep.outputs["Y"], inv.inputs[1])
    l.new(inv.outputs["Value"], ramp.inputs["Fac"])
    l.new(ramp.outputs["Color"], emis.inputs["Color"])
    l.new(emis.outputs["Emission"], ut.inputs["Surface"])
    s.data.materials.append(m)
    s.visible_shadow = False
    return s


def marken():
    bpy.ops.mesh.primitive_plane_add(size=4000, location=(0, 1900, 0))
    g = bpy.context.object
    g.name = "Marken"
    g.data.materials.append(toon("marken", MARK))
    return g


def himlen(lag, hog, ljus):
    """Himlen som kameran ser, från horisonten upp, och ett svagt ljus i
    samma färg som lyser på tornet."""
    w = bpy.context.scene.world or bpy.data.worlds.new("Himlen")
    bpy.context.scene.world = w
    w.use_nodes = True
    n = w.node_tree.nodes
    l = w.node_tree.links
    n.clear()
    ut = n.new("ShaderNodeOutputWorld")
    tk = n.new("ShaderNodeTexCoord")
    sep = n.new("ShaderNodeSeparateXYZ")
    ramp = n.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[0].color = 0.0, lag
    ramp.color_ramp.elements[1].position, ramp.color_ramp.elements[1].color = 0.35, hog
    syn = n.new("ShaderNodeBackground")
    omgiv = n.new("ShaderNodeBackground")
    omgiv.inputs["Color"].default_value = hog
    omgiv.inputs["Strength"].default_value = ljus
    stig = n.new("ShaderNodeLightPath")
    mix = n.new("ShaderNodeMixShader")
    l.new(tk.outputs["Generated"], sep.inputs["Vector"])
    l.new(sep.outputs["Z"], ramp.inputs["Fac"])
    l.new(ramp.outputs["Color"], syn.inputs["Color"])
    l.new(stig.outputs["Is Camera Ray"], mix.inputs["Fac"])
    l.new(omgiv.outputs["Background"], mix.inputs[1])
    l.new(syn.outputs["Background"], mix.inputs[2])
    l.new(mix.outputs["Shader"], ut.inputs["Surface"])


def ljus(namn, styrka, f, rot):
    d = bpy.data.lights.new(namn, "SUN")
    d.energy = styrka
    d.color = f[:3]
    d.angle = math.radians(1.5)
    o = bpy.data.objects.new(namn, d)
    o.rotation_euler = tuple(math.radians(v) for v in rot)
    bpy.context.collection.objects.link(o)
    return o


def kameran():
    d = bpy.data.cameras.new("Kameran")
    d.lens = 50
    d.sensor_width = 36
    # Horisonten 80 % ned i bilden, som i SVG:n (y = 240 av 300): kameran
    # står vågrätt och bilden förskjuts uppåt, så att murarna står
    # lodrätt. Kameran står lågt, så att tornets fot hamnar strax under
    # horisonten, där SVG:ns torn stod.
    d.shift_y = 0.132
    o = bpy.data.objects.new("Kameran", d)
    o.location = (0, -70, 0.6)
    o.rotation_euler = (math.radians(90), 0, 0)
    bpy.context.collection.objects.link(o)
    bpy.context.scene.camera = o
    return o


def konturen(s):
    """En tecknad kontur runt tornet, som kartans figurer har."""
    s.render.use_freestyle = True
    s.render.line_thickness_mode = "ABSOLUTE"
    s.render.line_thickness = 1.6
    vl = bpy.context.view_layer
    vl.use_freestyle = True
    fs = vl.freestyle_settings
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new("Konturen")
    ls.select_by_visibility = True
    ls.select_by_collection = True
    ls.collection = bpy.data.collections.get("Konturen")
    ls.select_by_edge_types = True
    ls.select_silhouette = ls.select_border = ls.select_crease = True
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.new("Konturen")
    ls.linestyle.color = (0.08, 0.06, 0.04)
    ls.linestyle.thickness = 1.6


def rendera(s, namn):
    s.render.filepath = os.path.join(UT, namn + (".png" if HELA else ".webp"))
    if HELA:
        s.render.image_settings.file_format = "PNG"
    else:
        s.render.image_settings.file_format = "WEBP"
        s.render.image_settings.color_mode = "RGBA"
        s.render.image_settings.quality = 82
    bpy.ops.render.render(write_still=True)


def main():
    os.makedirs(UT, exist_ok=True)
    s = tom_scen()
    torn = tornet()
    sol = solen()
    mark = marken()
    kameran()
    konturen(s)
    if not HELA:
        # Bara tornet: himlen, solen och marken finns på sidan.
        s.render.film_transparent = True
        sol.hide_render = True
        mark.hide_render = True
    # Skymningen: solen bakom tornet till vänster, ett varmt motljus och
    # ett svagt kallt ljus från himlen.
    himlen(SKYMNING_LAG, SKYMNING_HOG, 0.12)
    motljus = ljus("Solljuset", 7.0, farg("#ffb27a"), (80, 0, -60))
    fyll = ljus("Fyllnaden", 0.15, farg("#8a94c0"), (60, 0, 40))
    os.makedirs(os.path.join(ROT, "modeller", "intro"), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROT, "modeller", "intro", "tornet.blend"))
    rendera(s, "intro-skymning")
    # Blixten: himlen ljus och kall, solen bleknar, och ett hårt ljus
    # snett ovanifrån ger murarna skarpa skuggor.
    himlen(BLIXT_LAG, BLIXT_HOG, 0.25)
    motljus.data.energy = 0.0
    fyll.data.energy = 0.0
    ljus("Blixten", 6.0, farg("#e4ecff"), (38, 0, 35))
    sol.hide_render = True
    rendera(s, "intro-blixt")
    if HELA:
        return
    # Fjällen: bara linjerna på tornets murar, utan ljus och kontur. På
    # sidan står lagret nästan osynligt och syns tydligare i blixten.
    s.render.use_freestyle = False
    torn.data.materials.clear()
    torn.data.materials.append(fjallen("fjällen"))
    bpy.data.objects["Portens mörker"].hide_render = True
    rendera(s, "intro-fjall")
    print("OGAT %.1f %.1f" % ogat_pa_sidan())


# rendera-trailer.py lånar scenens delar härifrån utan att rendera introt.
if __name__ == "__main__":
    main()
