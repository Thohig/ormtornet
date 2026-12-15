# Renderar trailerns utsida (docs/trailer.md, steg 1): öppningen, 0–14 s,
# och slutet, 56–60 s. Tornet, solen, marken och konturen lånas ur
# rendera-introt.py; här läggs det till som rör sig: kameran, regnet,
# blixtarna, molnen, lyktorna och ögat.
#
#   /Applications/Blender.app/Contents/MacOS/Blender --background \
#     --factory-startup --python verktyg/rendera-trailer.py -- <mapp> [prov]
#
# Utan "prov" blir det bildsekvenser i 1920 × 1080 i <mapp>/oppning/ och
# <mapp>/slutet/, för klippningen. Med "prov" blir det en film,
# <mapp>/prov.mp4, i 640 × 360 med båda delarna efter varandra.

import importlib.util
import math
import os
import random
import sys

import bpy

HAR = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("introt", os.path.join(HAR, "rendera-introt.py"))
I = importlib.util.module_from_spec(spec)
spec.loader.exec_module(I)

ARG = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
UT = os.path.abspath(ARG[0]) if ARG else os.path.join(I.ROT, "trailer")
PROV = "prov" in ARG[1:]
# Med "bilder" blir det bara några stillbilder i 640 × 360, för att se
# utsnittet utan att vänta på hela filmen.
BILDER = "bilder" in ARG[1:]

FPS = 30
OPPNING = (1, 14 * FPS)  # 0–14 s
SLUTET = (OPPNING[1] + 1, OPPNING[1] + 4 * FPS)  # 56–60 s, efter öppningen här

GLINT = I.farg("#b8401c")  # ögats glöd i introt (#eye.glint i style.css)
GLOD = I.farg("#ff6a2a")
LYKTA = I.farg("#ffcf7a")
REGN = I.farg("#5a6680")
MOLN = I.farg("#1a1d26")


def blandad(m):
    """Genomskinliga ytor blandas i stället för att prickas (EEVEE), så att
    regnet, molnen och glöden inte blir korniga."""
    if hasattr(m, "surface_render_method"):
        m.surface_render_method = "BLENDED"
    else:
        m.blend_method = "BLEND"
    return m


def marken():
    """Marken: större än introts, så att den når bakom kameran."""
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 1000, 0))
    g = bpy.context.object
    g.name = "Marken"
    g.scale = (6000, 2400, 1)
    g.data.materials.append(I.toon("marken", I.MARK))
    return g


def interpolation(typ):
    """Nya nycklar får den här kurvan: BEZIER för mjuka rörelser, LINEAR
    för regnet och CONSTANT för blixtar och lyktor som slår om."""
    bpy.context.preferences.edit.keyframe_new_interpolation_type = typ


def nyckel(obj, attr, varden, index=-1):
    """varden: [(bildruta, värde), ...] för obj.attr."""
    for f, v in varden:
        if index >= 0:
            getattr(obj, attr)[index] = v
        else:
            setattr(obj, attr, v)
        obj.keyframe_insert(attr, index=index, frame=f)


def blinkar(start, monster):
    """En blixt som några blink: monster är [(bildrutor efter start, styrka)]."""
    return [(start + d, v) for d, v in monster]


BLIXT = [(0, 0.0), (1, 1.0), (3, 0.15), (5, 0.9), (8, 0.0), (11, 0.6), (13, 0.0)]


def himlen(blixtar):
    """Skymningens himmel och blixtens himmel, blandade med ett tal som
    blixtarna slår upp. Samma uppbyggnad som introts himlen()."""
    w = bpy.data.worlds.new("Himlen")
    bpy.context.scene.world = w
    w.use_nodes = True
    n = w.node_tree.nodes
    l = w.node_tree.links
    n.clear()
    ut = n.new("ShaderNodeOutputWorld")
    tk = n.new("ShaderNodeTexCoord")
    sep = n.new("ShaderNodeSeparateXYZ")
    l.new(tk.outputs["Generated"], sep.inputs["Vector"])

    def ramp(lag, hog, topp):
        r = n.new("ShaderNodeValToRGB")
        r.color_ramp.elements[0].position, r.color_ramp.elements[0].color = 0.0, lag
        r.color_ramp.elements[1].position, r.color_ramp.elements[1].color = topp, hog
        l.new(sep.outputs["Z"], r.inputs["Fac"])
        return r

    # Trailern är mörkare än introt: skymningen går över i natt strax över
    # horisonten.
    skym = ramp(I.SKYMNING_LAG, I.farg("#0d0f18"), 0.14)
    blixt = ramp(I.BLIXT_LAG, I.BLIXT_HOG, 0.35)
    blanda = n.new("ShaderNodeMix")
    blanda.data_type = "RGBA"
    l.new(skym.outputs["Color"], I.fargin(blanda, "A"))
    l.new(blixt.outputs["Color"], I.fargin(blanda, "B"))
    syn = n.new("ShaderNodeBackground")
    l.new(I.fargin(blanda, "Result"), syn.inputs["Color"])
    omgiv = n.new("ShaderNodeBackground")
    omgiv.inputs["Color"].default_value = I.SKYMNING_HOG
    omgiv.inputs["Strength"].default_value = 0.12
    stig = n.new("ShaderNodeLightPath")
    mix = n.new("ShaderNodeMixShader")
    l.new(stig.outputs["Is Camera Ray"], mix.inputs["Fac"])
    l.new(omgiv.outputs["Background"], mix.inputs[1])
    l.new(syn.outputs["Background"], mix.inputs[2])
    l.new(mix.outputs["Shader"], ut.inputs["Surface"])
    fak = blanda.inputs["Factor"]
    interpolation("CONSTANT")
    nyckel(fak, "default_value", [(1, 0.0)] + blixtar)


def kameran():
    """Kameran står vågrätt så att murarna står lodrätt; bilden förskjuts
    uppåt (shift_y) så att horisonten ligger lågt, som i introt."""
    d = bpy.data.cameras.new("Kameran")
    d.lens = 50
    d.sensor_width = 36
    d.shift_y = 0.2
    o = bpy.data.objects.new("Kameran", d)
    o.rotation_euler = (math.radians(90), 0, 0)
    bpy.context.collection.objects.link(o)
    bpy.context.scene.camera = o
    # Öppningen: långsamt från långt ute mot porten. Slutet: från tornet
    # i blixten glider kameran långsamt upp mot ögat.
    interpolation("BEZIER")
    nyckel(o, "location", [
        (OPPNING[0], (4.0, -150.0, 1.2)),
        (OPPNING[1], (0.0, -48.0, 1.5)),
        (SLUTET[0], (-3.0, -64.0, 1.4)),
        (SLUTET[0] + int(0.8 * FPS), (-3.0, -62.0, 1.5)),
        (SLUTET[1], (-0.6, -24.0, 6.4)),
    ])
    return o


def regnet(kamera):
    """Tunna streck i ett block framför kameran, i kamerans egna mått
    (−z framåt, y uppåt), i två lika block ovanpå varandra som faller ett
    block i taget och börjar om: en slinga utan skarv."""
    rnd = random.Random(7)
    H = 20.0
    m = bpy.data.materials.new("regnet")
    m.use_nodes = True
    n = m.node_tree.nodes
    n.clear()
    ut = n.new("ShaderNodeOutputMaterial")
    e = n.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = REGN
    e.inputs["Strength"].default_value = 0.6
    g = n.new("ShaderNodeBsdfTransparent")
    mix = n.new("ShaderNodeMixShader")
    mix.inputs["Fac"].default_value = 0.78
    blandad(m)
    m.node_tree.links.new(g.outputs[0], mix.inputs[1])
    m.node_tree.links.new(e.outputs[0], mix.inputs[2])
    m.node_tree.links.new(mix.outputs[0], ut.inputs["Surface"])
    rot = bpy.data.objects.new("Regnet", None)
    rot.parent = kamera
    bpy.context.collection.objects.link(rot)
    for k in range(2):
        pkt, ytor = [], []
        for _ in range(450):
            d = rnd.uniform(3, 26)
            x = rnd.uniform(-0.42, 0.42) * d
            y = rnd.uniform(-6, 14)
            lang = rnd.uniform(0.4, 0.8)
            b = 0.008 + d * 0.0006
            snett = lang * 0.12
            i = len(pkt)
            pkt += [(x - b, y, -d), (x + b, y, -d), (x + b + snett, y + lang, -d), (x - b + snett, y + lang, -d)]
            ytor.append((i, i + 1, i + 2, i + 3))
        me = bpy.data.meshes.new("regn%d" % k)
        me.from_pydata(pkt, [], ytor)
        me.materials.append(m)
        o = bpy.data.objects.new("regn%d" % k, me)
        o.parent = rot
        o.location.y = k * H
        bpy.context.collection.objects.link(o)
    # Ett block faller på 30 bildrutor (20 m/s), och börjar om.
    interpolation("LINEAR")
    VARV = 30
    for start in range(OPPNING[0], SLUTET[1] + 1, VARV):
        nyckel(rot, "location", [(start, 0.0), (start + VARV - 0.01, -H * (VARV - 0.01) / VARV)], index=1)


def molnen():
    """Två mörka molnband som glider långsamt framför solen."""
    for i, (z, y, fart) in enumerate([(34, 180, 18), (22, 120, 30)]):
        bpy.ops.mesh.primitive_plane_add(size=1, location=(0, y, z), rotation=(math.pi / 2, 0, 0))
        o = bpy.context.object
        o.name = "moln%d" % i
        o.scale = (520, 26, 1)
        m = bpy.data.materials.new("moln%d" % i)
        m.use_nodes = True
        n = m.node_tree.nodes
        l = m.node_tree.links
        n.clear()
        ut = n.new("ShaderNodeOutputMaterial")
        tk = n.new("ShaderNodeTexCoord")
        brus = n.new("ShaderNodeTexNoise")
        brus.inputs["Scale"].default_value = 3.0
        brus.inputs["Detail"].default_value = 4.0
        # Kanterna tunnas ut uppåt och nedåt.
        sep = n.new("ShaderNodeSeparateXYZ")
        l.new(tk.outputs["Generated"], sep.inputs["Vector"])
        mitt = n.new("ShaderNodeMath")
        mitt.operation = "PINGPONG"
        mitt.inputs[1].default_value = 0.5
        l.new(sep.outputs["Y"], mitt.inputs[0])
        l.new(tk.outputs["Generated"], brus.inputs["Vector"])
        ramp = n.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.45
        ramp.color_ramp.elements[1].position = 0.62
        tat = n.new("ShaderNodeMath")
        tat.operation = "MULTIPLY"
        l.new(brus.outputs["Fac"], ramp.inputs["Fac"])
        l.new(ramp.outputs["Color"], tat.inputs[0])
        kant = n.new("ShaderNodeMath")
        kant.operation = "MULTIPLY"
        kant.inputs[1].default_value = 2.0
        l.new(mitt.outputs[0], kant.inputs[0])
        l.new(kant.outputs[0], tat.inputs[1])
        e = n.new("ShaderNodeEmission")
        e.inputs["Color"].default_value = MOLN
        g = n.new("ShaderNodeBsdfTransparent")
        mix = n.new("ShaderNodeMixShader")
        l.new(tat.outputs[0], mix.inputs["Fac"])
        l.new(g.outputs[0], mix.inputs[1])
        l.new(e.outputs[0], mix.inputs[2])
        l.new(mix.outputs[0], ut.inputs["Surface"])
        o.data.materials.append(blandad(m))
        o.visible_shadow = False
        interpolation("LINEAR")
        nyckel(o, "location", [(OPPNING[0], -fart), (SLUTET[1], fart)], index=0)


def lyktorna():
    """Fyra lyktor vid tornets fot, som tänds en i taget, som i salen
    (lobbyScene i web/app.js), och är släckta i slutet."""
    kropp = I.platt("lyktans kropp", I.farg("#2a241a"))
    for i in range(4):
        x = -3.3 + i * 2.2
        bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=1.1, location=(x, -5.2, 0.55))
        bpy.context.object.data.materials.append(kropp)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.2, location=(x, -5.2, 1.2))
        glas = bpy.context.object
        glas.name = "lykta%d" % i
        m = bpy.data.materials.new("lykta%d" % i)
        m.use_nodes = True
        e = m.node_tree.nodes.new("ShaderNodeEmission")
        e.inputs["Color"].default_value = LYKTA
        ut = m.node_tree.nodes["Material Output"]
        m.node_tree.links.new(e.outputs[0], ut.inputs["Surface"])
        glas.data.materials.append(m)
        glas.visible_shadow = False
        lj = bpy.data.lights.new("lyktljus%d" % i, "POINT")
        lj.color = LYKTA[:3]
        lj.shadow_soft_size = 0.2
        lo = bpy.data.objects.new("lyktljus%d" % i, lj)
        lo.location = (x, -5.6, 1.3)
        bpy.context.collection.objects.link(lo)
        tand = int(8.3 * FPS) + i * 30
        interpolation("CONSTANT")
        nyckel(e.inputs["Strength"], "default_value", [(1, 0.05), (tand, 6.0), (SLUTET[0], 0.0)])
        nyckel(lj, "energy", [(1, 0.0), (tand, 60.0), (SLUTET[0], 0.0)])


def ogat():
    """Ögat där introts öga sitter (OGAT i rendera-introt.py): en mörk
    mandel som i introt, och i slutet en glödande iris med en smal pupill
    som öppnar sig ur den."""
    x, y, z = I.OGAT
    v = I.VRIDNING
    rot = bpy.data.objects.new("Ögat", None)
    rot.location = (x * math.cos(v) - y * math.sin(v), x * math.sin(v) + y * math.cos(v), z)
    rot.rotation_euler.z = v
    bpy.context.collection.objects.link(rot)

    def mandel(namn, mat, framfor, sx, sz, foralder):
        bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1, fill_type="NGON", rotation=(math.pi / 2, 0, 0))
        o = bpy.context.object
        o.name = namn
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
        o.parent = foralder
        o.location = (0, -framfor, 0)
        o.scale = (sx, 1, sz)
        o.data.materials.append(mat)
        o.visible_shadow = False
        return o

    mandel("ögats mörker", I.platt("ögats mörker", I.NATT), 0.04, 0.5, 0.22, rot)
    iris_mat = I.platt("irisen", GLINT)
    iris = mandel("irisen", iris_mat, 0.06, 0.44, 0.19, rot)
    pupill = mandel("pupillen", I.platt("pupillen", I.NATT), 0.01, 0.12, 0.92, iris)
    pupill.location = (0, -0.01, 0)

    # Glöden: en mjuk fläck runt ögat som lyser upp när det öppnar sig.
    glod = mandel("glöden", bpy.data.materials.new("glöden"), 0.02, 1.1, 0.55, rot)
    m = blandad(glod.data.materials[0])
    m.use_nodes = True
    n = m.node_tree.nodes
    l = m.node_tree.links
    n.clear()
    ut = n.new("ShaderNodeOutputMaterial")
    tk = n.new("ShaderNodeTexCoord")
    grad = n.new("ShaderNodeTexGradient")
    grad.gradient_type = "SPHERICAL"
    # Generated går 0–1 över ytan; sfären vill ha mitten i 0.
    flytt = n.new("ShaderNodeVectorMath")
    flytt.operation = "MULTIPLY_ADD"
    flytt.inputs[1].default_value = (2, 2, 2)
    flytt.inputs[2].default_value = (-1, -1, -1)
    l.new(tk.outputs["Generated"], flytt.inputs[0])
    l.new(flytt.outputs[0], grad.inputs["Vector"])
    styrka = n.new("ShaderNodeMath")
    styrka.operation = "MULTIPLY"
    l.new(grad.outputs["Fac"], styrka.inputs[0])
    e = n.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = GLOD
    g = n.new("ShaderNodeBsdfTransparent")
    mix = n.new("ShaderNodeMixShader")
    l.new(styrka.outputs[0], mix.inputs["Fac"])
    l.new(g.outputs[0], mix.inputs[1])
    l.new(e.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], ut.inputs["Surface"])

    # Stängt hela öppningen; i slutet efter blixten öppnar det sig
    # långsamt, och glöden växer med det.
    oppnar = SLUTET[0] + int(1.2 * FPS)
    oppen = oppnar + int(1.4 * FPS)
    interpolation("BEZIER")
    nyckel(iris, "scale", [(1, 0.0), (oppnar, 0.0), (oppen, 0.19)], index=2)
    nyckel(styrka.inputs[1], "default_value", [(1, 0.0), (oppnar, 0.0), (oppen, 0.45)])
    nyckel(iris_mat.node_tree.nodes["Emission"].inputs["Strength"], "default_value", [(oppnar, 0.4), (oppen, 3.0)])


def solen_sjunker(sol):
    """I slutet har solen nästan gått ned: vandringen är slut."""
    interpolation("CONSTANT")
    nyckel(sol, "location", [(1, 0.0), (SLUTET[0], -24.0)], index=2)


def rendera(s, prov):
    if BILDER:
        s.render.resolution_x, s.render.resolution_y = 640, 360
        s.eevee.taa_render_samples = 16
        s.render.image_settings.file_format = "PNG"
        for f in [20, 38, 120, 300, OPPNING[1], SLUTET[0] + 13, SLUTET[0] + 70, SLUTET[1]]:
            s.frame_set(f)
            s.render.filepath = os.path.join(UT, "bild%04d.png" % f)
            bpy.ops.render.render(write_still=True)
        return
    if prov:
        s.render.resolution_x, s.render.resolution_y = 640, 360
        s.eevee.taa_render_samples = 16
        s.frame_start, s.frame_end = OPPNING[0], SLUTET[1]
        bild = s.render.image_settings
        if hasattr(bild, "media_type"):
            bild.media_type = "VIDEO"
        bild.file_format = "FFMPEG"
        s.render.ffmpeg.format = "MPEG4"
        s.render.ffmpeg.codec = "H264"
        s.render.ffmpeg.constant_rate_factor = "MEDIUM"
        s.render.filepath = os.path.join(UT, "prov.mp4")
        bpy.ops.render.render(animation=True)
        return
    s.render.resolution_x, s.render.resolution_y = 1920, 1080
    s.eevee.taa_render_samples = 64
    s.render.image_settings.file_format = "PNG"
    for namn, (a, b) in [("oppning", OPPNING), ("slutet", SLUTET)]:
        s.frame_start, s.frame_end = a, b
        s.render.filepath = os.path.join(UT, namn, "####")
        bpy.ops.render.render(animation=True)


def main():
    os.makedirs(UT, exist_ok=True)
    s = I.tom_scen()
    s.render.fps = FPS
    s.render.resolution_percentage = 100
    I.tornet()
    sol = I.solen()
    marken()
    kam = kameran()
    I.konturen(s)
    oppningens_blixt = OPPNING[0] + int(1.2 * FPS)
    andra = OPPNING[0] + int(6.5 * FPS)
    slutets_blixt = SLUTET[0] + int(0.4 * FPS)
    blixtar = blinkar(oppningens_blixt, BLIXT) + blinkar(andra, BLIXT[:5]) + blinkar(slutets_blixt, BLIXT)
    himlen(blixtar)
    # Skymningens motljus, svagare än i introt: trailern är mörkare.
    I.ljus("Solljuset", 4.0, I.farg("#ffb27a"), (80, 0, -60))
    I.ljus("Fyllnaden", 0.15, I.farg("#8a94c0"), (60, 0, 40))
    blixt = I.ljus("Blixten", 0.0, I.farg("#e4ecff"), (38, 0, 35))
    interpolation("CONSTANT")
    nyckel(blixt.data, "energy", [(1, 0.0)] + [(f, v * 6.0) for f, v in blixtar])
    regnet(kam)
    molnen()
    lyktorna()
    ogat()
    solen_sjunker(sol)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(UT, "trailer.blend"))
    rendera(s, PROV)


main()
