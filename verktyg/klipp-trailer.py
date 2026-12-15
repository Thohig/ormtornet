# Klipper ihop trailern i Blenders videoredigerare (docs/trailer.md, steg
# 4). verktyg/klipp-trailer.mjs gör i ordning en plan som JSON och kör:
#
#   /Applications/Blender.app/Contents/MacOS/Blender --background \
#     --factory-startup --python verktyg/klipp-trailer.py -- <plan.json>
#
# Planen säger bildernas mappar och filer för varje klipp, när det blir
# svart mellan utsidan och insidan, texterna på ett språk, ljudfilen och
# filmen som ska skrivas.

import json
import sys

import bpy

plan = json.load(open(sys.argv[sys.argv.index("--") + 1]))
FPS = plan["fps"]
SANDSTEN = (0.847, 0.765, 0.569)  # --fg på sidan, #d8c391
MORK = (0.05, 0.045, 0.035)


def ruta(t):
    """Sekunder till bildruta; den första är 1."""
    return int(round(t * FPS)) + 1


def nyckla(strip, varden):
    """varden: [(sekund, täckning), ...] för strippens blend_alpha."""
    for t, v in varden:
        strip.blend_alpha = v
        strip.keyframe_insert("blend_alpha", frame=ruta(t))


s = bpy.context.scene
s.render.fps = FPS
s.render.resolution_x, s.render.resolution_y = plan["bredd"], plan["hojd"]
s.render.resolution_percentage = 100
s.frame_start = 1
s.frame_end = ruta(plan["langd"]) - 1
# Bilderna är redan färdiga: ingen filmisk tonkurva ovanpå.
s.view_settings.view_transform = "Standard"
s.view_settings.look = "None"
ed = s.sequence_editor_create()
strips = ed.strips

# Kanal 1: svart under allt. Kanal 2: klippen efter varandra.
botten = strips.new_effect("svart", "COLOR", 1, 1, length=ruta(plan["langd"]))
botten.color = (0, 0, 0)
for i, k in enumerate(plan["klipp"]):
    st = strips.new_image("klipp%d" % i, k["mapp"] + "/" + k["filer"][0], 2, ruta(k["start"]), fit_method="FIT")
    for f in k["filer"][1:]:
        st.elements.append(f)
    # Ett klipp får inte gå in i nästa.
    st.frame_final_duration = min(len(k["filer"]), ruta(k["start"] + k["langd"]) - ruta(k["start"]))

# Kanal 3: svarta övergångar, som tonar ned och upp igen.
for i, sv in enumerate(plan["svart"]):
    a, b = sv["start"], sv["start"] + sv["langd"]
    c = strips.new_effect("overgang%d" % i, "COLOR", 3, ruta(a), length=ruta(b) - ruta(a))
    c.color = (0, 0, 0)
    c.blend_type = "ALPHA_OVER"
    if sv.get("bara_in"):
        # Ned i svart och kvar där, till exempel för titeln sist.
        nyckla(c, [(a, 0.0), (a + sv["bara_in"], 1.0)])
    else:
        nyckla(c, [(a, 0.0), ((a + b) / 2, 1.0), (b, 0.0)])

# Kanal 4 och uppåt: texterna, i introts typsnitt och färg, som tonar in
# och ut.
font = bpy.data.fonts.load("/System/Library/Fonts/Menlo.ttc")
skala = plan["hojd"] / 1080
for i, tx in enumerate(plan["texter"]):
    a, b = tx["start"], tx["slut"]
    t = strips.new_effect("text%d" % i, "TEXT", 4 + i % 2, ruta(a), length=ruta(b) - ruta(a))
    t.font = font
    text = tx["text"]
    if tx.get("titel"):
        # Titeln med luft mellan bokstäverna, som i introt.
        text = " ".join(text)
        t.font_size = 112 * skala
        t.location = (0.5, 0.52)
    elif tx.get("adress"):
        t.font_size = 30 * skala
        t.location = (0.5, 0.42)
    else:
        t.font_size = 60 * skala
        # Över utsidan står texten uppe i den mörka himlen, inte över tornet.
        t.location = (0.5, 0.84 if tx.get("uppe") else 0.14)
    t.text = text
    t.color = SANDSTEN + (1.0,)
    t.alignment_x = "CENTER"
    t.anchor_x = "CENTER"
    t.anchor_y = "CENTER"
    t.use_shadow = True
    t.shadow_color = MORK + (0.9,)
    t.shadow_offset = 0.04
    t.shadow_blur = 0.6
    t.blend_type = "ALPHA_OVER"
    tona = min(0.6, (b - a) / 3)
    ut = [(b, 0.0)] if b < plan["langd"] else []
    nyckla(t, [(a, 0.0), (a + tona, 1.0), (b - tona if ut else b, 1.0)] + ut)

if plan.get("ljud"):
    ljud = strips.new_sound("ljud", plan["ljud"], 6, 1)
    # Spelets ljud är svagare än stormen; hela ljudet lyfts lite.
    ljud.volume = 1.4

# Med "stillbilder" i planen blir det bara de bildrutorna, som PNG, för
# att titta på texterna och övergångarna.
if plan.get("stillbilder"):
    s.render.image_settings.file_format = "PNG"
    for t in plan["stillbilder"]:
        s.frame_set(ruta(t))
        s.render.filepath = plan["ut"] + "-%04.1f.png" % t
        bpy.ops.render.render(write_still=True)
    sys.exit(0)

s.render.image_settings.media_type = "VIDEO"
s.render.image_settings.file_format = "FFMPEG"
s.render.ffmpeg.format = "MPEG4"
s.render.ffmpeg.codec = "H264"
s.render.ffmpeg.constant_rate_factor = "HIGH"
s.render.ffmpeg.ffmpeg_preset = "GOOD"
s.render.ffmpeg.audio_codec = "AAC"
s.render.ffmpeg.audio_bitrate = 192
s.render.ffmpeg.audio_channels = "STEREO"
s.render.filepath = plan["ut"]
bpy.ops.render.render(animation=True)
