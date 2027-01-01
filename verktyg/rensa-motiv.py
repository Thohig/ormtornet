#!/usr/bin/env python3
"""Gör web/kortmotiv.js av spelkortens motiv i modeller/kort/*.svg.

Motiven ändras i Inkscape. Skriptet tar bort Inkscapes egna uppgifter, id:n
och tomma lager, skriver stilen som attribut och avrundar till en decimal.
Filer som börjar med ikon_ är ikonerna bland tecknen. Kör efter en ändring:
  python3 verktyg/rensa-motiv.py
"""
import json
import pathlib
import re
import xml.etree.ElementTree as ET

SVG = "{http://www.w3.org/2000/svg}"
FORMER = {"path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "g"}
ATTR = ["d", "x", "y", "width", "height", "cx", "cy", "r", "rx", "ry", "x1", "y1", "x2", "y2", "points",
        "transform", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin",
        "stroke-dasharray", "opacity", "fill-opacity", "stroke-opacity", "fill-rule"]
FORVAL = {"opacity": "1", "fill-opacity": "1", "stroke-opacity": "1", "stroke": "none",
          "stroke-dasharray": "none", "stroke-linecap": "butt", "stroke-linejoin": "miter"}


def kort(text, decimaler):
    def ett(m):
        t = f"{float(m.group()):.{decimaler}f}"
        return (t.rstrip("0").rstrip(".") if "." in t else t).replace("-0", "0") if float(t) == 0 else (t.rstrip("0").rstrip(".") if "." in t else t)
    return re.sub(r"-?\d*\.\d+(?:e-?\d+)?|-?\d+", ett, text)


def skriv(e):
    namn = e.tag.replace(SVG, "")
    if namn not in FORMER:
        return ""
    a = {k: v for k, v in e.attrib.items() if k in ATTR}
    for del_ in e.get("style", "").split(";"):
        k, _, v = del_.partition(":")
        if k.strip() in ATTR:
            a[k.strip()] = v.strip()
    inre = "".join(skriv(b) for b in e)
    if namn == "g":
        a = {k: v for k, v in a.items() if k in ("transform", "opacity") and FORVAL.get(k) != v}
        if not inre or not a:
            return inre
    ut = ""
    for k in ATTR:
        if k not in a or FORVAL.get(k) == a[k]:
            continue
        v = a[k]
        if k in ("fill", "stroke"):
            v = v.lower()
        elif k in ("d", "points"):
            # Flaggorna i bågar är siffror utan decimaler och rörs inte.
            v = re.sub(r"\s*([a-zA-Z])\s*", r"\1", kort(v.replace(",", " "), 1))
        elif k not in ("stroke-linecap", "stroke-linejoin", "fill-rule"):
            v = kort(v.replace("px", ""), 2)
        ut += f' {k}="{v}"'
    return f"<{namn}{ut}>{inre}</{namn}>" if inre else f"<{namn}{ut}/>"


rot = pathlib.Path(__file__).resolve().parent.parent
bilder, ikoner = {}, {}
for fil in sorted((rot / "modeller/kort").glob("*.svg")):
    inre = "".join(skriv(e) for e in ET.parse(fil).getroot())
    if fil.stem.startswith("ikon_"):
        ikoner[fil.stem[5:]] = inre
    else:
        bilder[fil.stem] = inre
ut = rot / "web/kortmotiv.js"
ut.write_text(
    "// Spelkortens motiv och tecknens ikoner. Skrivet av verktyg/rensa-motiv.py ur\n"
    "// modeller/kort/*.svg: ändra dem i Inkscape, inte den här filen.\n"
    "const KortMotiv = " + json.dumps({"bilder": bilder, "ikoner": ikoner}, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
print(f"{len(bilder)} motiv och {len(ikoner)} ikoner, {ut.stat().st_size} byte")
