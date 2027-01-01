"""Guldhögen, möblerna och tjuvormen på kartan, byggda i Blender.

  Blender -b --factory-startup --python modeller/rummen/bygg.py

Skriver guldhogen.glb, moblerna.glb och tjuvormen.glb i
klient/public/modeller/. Bygg sedan om klienten. Måtten är kartans, y uppåt: högen har
mitten i origo, och möblerna står på sina platser i ett rum på 6 x 6 (se
klient/src/inredning.ts). Det som heter _glod lyser.
"""
import math
import pathlib

import bmesh
import bpy
import numpy as np
from mathutils import Quaternion, Vector

HAR = pathlib.Path(__file__).resolve().parent
# Ormens funktioner, utan att bygga den.
exec(compile((HAR.parent / "ormen/bygg.py").read_text().rsplit("\nmain()", 1)[0], "ormen", "exec"))
HAR = pathlib.Path(__file__).resolve().parent
slump = np.random.default_rng(5)

# ---- Ytorna: en bild med 4 x 4 rutor ----
RUTOR = ["sten", "sten2", "sten3", "tra", "morktra", "jarn", "guld", "guld2", "tyg", "lader", "vax", "vatten", "glod", "rubin", "smaragd", "safir"]


def ytbild():
    n = 128
    v, u = (np.mgrid[0:n, 0:n] + 0.5) / n
    brus = lambda a, b: prickig(u * a % 1, v * b % 1)
    grov = slump.random((n, n))
    ut = np.zeros((4 * n, 4 * n, 3))
    bas = dict(sten=(0.44, 0.41, 0.36), sten2=(0.37, 0.345, 0.31), sten3=(0.50, 0.46, 0.39), tra=(0.42, 0.26, 0.13), morktra=(0.27, 0.165, 0.09), jarn=(0.25, 0.26, 0.28), guld=(0.93, 0.68, 0.20), guld2=(0.80, 0.53, 0.13), tyg=(0.46, 0.09, 0.08), lader=(0.36, 0.20, 0.11), vax=(0.90, 0.84, 0.68), vatten=(0.05, 0.11, 0.13), glod=(1.0, 0.45, 0.10), rubin=(0.80, 0.07, 0.10), smaragd=(0.08, 0.62, 0.28), safir=(0.12, 0.28, 0.85))
    for i, namn in enumerate(RUTOR):
        f = np.ones((n, n))
        if namn.startswith("sten"):
            f = 1 + 0.13 * brus(1, 1) + 0.10 * (grov - 0.5)
        elif "tra" in namn:  # ådring längs v
            f = 0.90 + 0.16 * np.sin(u * 44 + 3 * np.sin(v * 5) + 2 * brus(1, 1)) + 0.08 * (grov - 0.5)
        elif namn in ("jarn", "lader", "tyg"):
            f = 1 + 0.12 * brus(1, 2) + 0.06 * (grov - 0.5)
        elif namn == "glod":
            f = 0.85 + 0.35 * brus(1, 1)
        kant = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v))
        if namn.startswith("sten") or "tra" in namn:
            f = f * ((0.30 if namn[0] == "s" else 0.6) + (0.70 if namn[0] == "s" else 0.4) * np.clip(kant * 13, 0, 1))  # slitna, mörkare kanter
        y, x = divmod(i, 4)
        ut[y * n:(y + 1) * n, x * n:(x + 1) * n] = np.array(bas[namn]) * f[..., None]
    return spara("ytor", ut)


def yt(namn, u=0.5, v=0.5):
    i = RUTOR.index(namn)
    return ((i % 4 + 0.03 + 0.94 * u) / 4, (i // 4 + 0.03 + 0.94 * v) / 4)


def fyr(namn):
    return [yt(namn, *k) for k in ((0, 0), (1, 0), (1, 1), (0, 1))]


def kropp8(d, m, h):
    """En låda ur åtta hörn: fyra nere och fyra uppe, samma ordning."""
    i = [d.horn(*p) for p in h]
    for f in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
        d.yta([i[k] for k in f], fyr(m))


def lada(d, m, w, h, dj, x, y, z, vrid=0.0, ruff=0.0, topp=1.0):
    c, s = math.cos(vrid), math.sin(vrid)
    ut = []
    for yy, k in ((-h / 2, 1), (h / 2, topp)):
        for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            px, pz = a * w / 2 * k + slump.normal(0, ruff), b * dj / 2 * k + slump.normal(0, ruff)
            ut.append((x + px * c + pz * s, y + yy + slump.normal(0, ruff), z - px * s + pz * c))
    kropp8(d, m, ut)


def bage(d, m, x, z, r0, r1, y0, y1, a0, a1, ruff=0.0):
    """Ett block i en ring, från vinkeln a0 till a1."""
    dr = slump.normal(0, ruff)
    ut = []
    for y in (y0, y1 + slump.normal(0, ruff)):
        for r, a in ((r0, a0), (r1 + dr, a0), (r1 + dr, a1), (r0, a1)):
            ut.append((x + math.cos(a) * r, y, z + math.sin(a) * r))
    kropp8(d, m, ut)


def svarv(d, m, profil, x, y, z, n=12, bas=None):
    """En svarvad form: profil är (radie, höjd) nerifrån och upp."""
    bas = np.eye(3) if bas is None else bas
    led = []
    for r, h in profil:
        led.append([d.horn(*(np.array([x, y, z]) + bas @ np.array([math.cos(a) * r, h, math.sin(a) * r]))) for a in np.linspace(0, 2 * math.pi, n, False)])
    for j in range(len(led) - 1):
        for i in range(n):
            k = (i + 1) % n
            a, b = j / (len(led) - 1), (j + 1) / (len(led) - 1)
            d.yta([led[j][i], led[j][k], led[j + 1][k], led[j + 1][i]], [yt(m, i / n, a), yt(m, (i + 1) / n, a), yt(m, (i + 1) / n, b), yt(m, i / n, b)])
    for ring in (led[0], led[-1]):
        d.yta(list(ring), yt(m))


def stav(d, m, a, b, r, n=6, r2=None):
    a, b = np.array(a, float), np.array(b, float)
    t = b - a
    l = np.linalg.norm(t)
    svarv(d, m, [(r, 0), (r2 or r, l)], *a, n, lutning(t / l))


def lutning(t):
    """Vridningen som ställer y-axeln längs t."""
    s = np.cross([1, 0, 0] if abs(t[0]) < 0.9 else [0, 0, 1], t)
    s /= np.linalg.norm(s)
    return np.stack([s, t, np.cross(s, t)], 1)


def klar(d, namn, mat, mjukt=False):
    o = d.objekt(namn, mat, mjukt)
    b = bmesh.new()
    b.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(o.data)
    b.free()
    return o


def skriv(namn, delar):
    bpy.ops.object.select_all(action="DESELECT")
    n = 0
    for o in delar:
        o.select_set(True)
        if o.type != "MESH":
            continue
        o.data.calc_loop_triangles()
        n += len(o.data.loop_triangles)
    bpy.ops.export_scene.gltf(filepath=str(HAR.parents[1] / "klient/public/modeller" / (namn + ".glb")), export_format="GLB", export_yup=True, export_animations=any(o.type == "ARMATURE" for o in delar), export_animation_mode="NLA_TRACKS", use_selection=True)
    print("RUM", namn, n, "trianglar")
    for o in delar:
        o.hide_set(True)


# ---- Möblerna, med platserna i inredning.ts (rummet är 6 x 6) ----

def sten():
    return ["sten", "sten2", "sten3"][slump.integers(3)]


def brunn(mat):
    d, x, z = Del(), 5.2, 1.35
    for rad in range(3):
        n = 11
        for i in range(n):
            a = (i + rad * 0.5) * 2 * math.pi / n
            bage(d, sten(), x, z, 0.42, 0.57 + 0.02 * (2 - rad), rad * 0.16, rad * 0.16 + 0.150, a + 0.02, a + 2 * math.pi / n - 0.02, 0.008)
    for i in range(9):  # kransen
        a = i * 2 * math.pi / 9
        bage(d, sten(), x, z, 0.38, 0.64, 0.48, 0.56, a + 0.015, a + 2 * math.pi / 9 - 0.015, 0.006)
    svarv(d, "vatten", [(0.43, 0.30), (0.43, 0.31)], x, 0, z, 16)
    for s in (-1, 1):
        lada(d, "morktra", 0.11, 1.32, 0.11, x, 0.66, z + s * 0.66, 0, 0.006)
        stav(d, "morktra", (x, 0.95, z + s * 0.66), (x, 1.22, z + s * 0.44), 0.03)
    stav(d, "tra", (x, 1.24, z - 0.78), (x, 1.24, z + 0.80), 0.05, 8)
    for i in range(7):  # repet på vinden
        svarv(d, "vax", [(0.062, 0), (0.072, 0.014), (0.062, 0.028)], x, 1.24, z - 0.10 + i * 0.028, 8, lutning(np.array([0, 0, 1.0])))
    stav(d, "jarn", (x, 1.24, z + 0.80), (x - 0.16, 1.14, z + 0.82), 0.018)
    stav(d, "tra", (x - 0.16, 1.14, z + 0.80), (x - 0.16, 1.14, z + 0.96), 0.025)
    stav(d, "vax", (x, 0.92, z), (x, 1.20, z), 0.012, 5)
    svarv(d, "tra", [(0.10, 0.66), (0.135, 0.88)], x, 0, z, 10)
    for h, r in ((0.70, 0.112), (0.84, 0.136)):
        svarv(d, "jarn", [(r, h - 0.015), (r + 0.004, h + 0.015)], x, 0, z, 10)
    return [klar(d, "brunn", mat)]


def assja(mat):
    d, g, x, z = Del(), Del(), 0.72, 1.35
    for rad in range(3):  # stommen av block, öppen mot rummet upptill
        y0 = rad * 0.22
        for sida in range(2):
            for i in range(3):
                lada(d, sten(), 0.40, 0.205, 0.34, x - 0.21 + sida * 0.42, y0 + 0.11, z - 0.36 + i * 0.36, 0, 0.008)
    for i in range(4):
        lada(d, "sten3", 0.10, 0.12, 0.28, x + 0.41, 0.71, z - 0.42 + i * 0.28, 0, 0.007)
    for s in (-1, 1):
        for i in range(3):
            lada(d, sten(), 0.27, 0.12, 0.12, x - 0.27 + i * 0.28, 0.71, z + s * 0.50, 0, 0.007)
    for _ in range(46):
        r = slump.uniform(0.035, 0.07)
        px, pz = x + slump.uniform(-0.28, 0.33), z + slump.uniform(-0.40, 0.40)
        klot(g if slump.random() < 0.62 else d, (px, 0.69 + slump.uniform(0, 0.05), pz), (r, r * 0.8, r), yt("glod", slump.random(), slump.random()), 5, 3)
    # Kåpan, som smalnar till en skorsten, på två konsoler.
    for s in (-1, 1):
        lada(d, sten(), 0.16, 0.52, 0.14, x - 0.30, 1.02, z + s * 0.44, 0, 0.006)
    lada(d, "jarn", 0.84, 0.07, 1.12, x - 0.02, 1.29, z)
    ut = []
    for y, w, dj, fl in ((1.32, 0.78, 1.04, -0.02), (1.78, 0.36, 0.44, -0.16)):
        ut += [(x + fl + a * w / 2, y, z + b * dj / 2) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    kropp8(d, "sten2", ut)
    lada(d, "sten", 0.42, 0.10, 0.50, x - 0.16, 1.83, z, 0, 0.006)
    # Blåsbälgen och tången.
    for i in range(4):
        lada(d, "lader" if i % 2 else "morktra", 0.30 - 0.02 * i, 0.045, 0.34, x + 0.02, 0.50 + i * 0.05, z + 0.78, 0.15)
    stav(d, "jarn", (x + 0.02, 0.57, z + 0.64), (x, 0.66, z + 0.46), 0.025)
    for s in (-1, 1):
        stav(d, "jarn", (x + 0.52, 0.02, z - 0.28 + s * 0.05), (x + 0.44, 0.86, z - 0.28 - s * 0.03), 0.014, 5)
    return [klar(d, "assja", mat), klar(g, "assja_glod", mat)]


def ljus(d, g, x, y, z, h):
    svarv(d, "guld2", [(0.065, 0), (0.07, 0.015), (0.03, 0.03)], x, y, z, 8)
    svarv(d, "vax", [(0.042, 0.02), (0.045, 0.05), (0.036, 0.07), (0.038, h)], x, y, z, 8)
    svarv(g, "glod", [(0.012, h + 0.01), (0.026, h + 0.04), (0.004, h + 0.12)], x, y, z, 6)


def altare(mat):
    d, g, x, z = Del(), Del(), 4.7, 0.75
    lada(d, "sten2", 1.36, 0.10, 0.74, x, 0.05, z, 0, 0.006)
    for s in (-1, 1):
        lada(d, "sten", 0.26, 0.62, 0.50, x + s * 0.43, 0.41, z, 0, 0.006, 0.88)
        lada(d, "sten3", 0.34, 0.06, 0.56, x + s * 0.43, 0.70, z, 0, 0.004)
    lada(d, "sten2", 0.60, 0.52, 0.34, x, 0.36, z - 0.03, 0, 0.004)
    svarv(d, "guld2", [(0.13, 0), (0.13, 0.02)], x, 0.42, z + 0.145, 16, lutning(np.array([0, 0, 1.0])))
    svarv(d, "sten2", [(0.085, 0.02), (0.085, 0.026)], x, 0.42, z + 0.145, 16, lutning(np.array([0, 0, 1.0])))
    lada(d, "sten3", 1.30, 0.11, 0.68, x, 0.785, z, 0, 0.008)
    # Duken hänger ned fram, i veck, med guldkant.
    def duk(u, v):
        if v < 0.5:
            return x - 0.30 + 0.60 * u, 0.860, z - 0.34 + 0.70 * v * 2
        return x - 0.30 + 0.60 * u, 0.860 - 0.34 * (v - 0.5) * 2, z + 0.362 + 0.014 * math.sin(u * 19) * (v - 0.5) * 2
    for t in (0.0, 0.006):
        rutnat(d, lambda u, v: tuple(np.array(duk(u, v)) + [0, t * (v < 0.5), t]), lambda u, v: yt("tyg", u, v), 16, 8, vand=bool(t))
    lada(d, "guld", 0.60, 0.03, 0.02, x, 0.515, z + 0.37)
    for dx, h in ((-0.53, 0.26), (-0.41, 0.17), (0.44, 0.21), (0.55, 0.13)):
        ljus(d, g, x + dx, 0.84, z + (0.12 if h < 0.2 else -0.08), h)
    svarv(d, "guld", [(0.06, 0), (0.05, 0.02), (0.02, 0.05), (0.10, 0.09), (0.15, 0.15), (0.135, 0.15), (0.02, 0.10)], x, 0.85, z, 12)
    for i in range(7):
        svarv(d, "guld", [(0.035, 0), (0.035, 0.01)], x + slump.uniform(-0.07, 0.07), 0.975 + 0.006 * i, z + slump.uniform(-0.07, 0.07), 8)
    return [klar(d, "altare", mat), klar(g, "altare_glod", mat)]


def trappa(mat):
    d, x, z = Del(), 0.8, 1.4
    for i in range(8):  # pelaren av trummor
        svarv(d, ["sten", "sten2"][i % 2], [(0.145, 0), (0.15, 0.02), (0.15, 0.24), (0.145, 0.262)], x, i * 0.265, z, 10)
    svarv(d, "sten3", [(0.20, 0), (0.20, 0.07), (0.08, 0.16)], x, 2.12, z, 10)
    n = 11
    for i in range(n):
        a = -math.pi / 2 + i * 0.60
        bage(d, sten(), x, z, 0.10, 0.62, i * 0.18, i * 0.18 + 0.10, a - 0.36, a + 0.36, 0.01)
        if i < 9:  # stöden under, in mot pelaren
            bage(d, "sten2", x, z, 0.10, 0.34, max(0, i * 0.18 - 0.07), i * 0.18 + 0.01, a - 0.2, a + 0.2)
    steg = [(x + math.cos(-math.pi / 2 + i * 0.60) * 0.57, i * 0.18 + 0.10, z + math.sin(-math.pi / 2 + i * 0.60) * 0.57) for i in range(n)]
    for i, p in enumerate(steg):  # räcket, trasigt högst upp
        if i % 2 == 0:
            stav(d, "jarn", p, (p[0], p[1] + 0.42, p[2]), 0.016, 5)
        if 0 < i < n - 1:
            q = steg[i - 1]
            stav(d, "jarn", (q[0], q[1] + 0.42, q[2]), (p[0], p[1] + 0.42, p[2]), 0.020, 5)
    return [klar(d, "trappa", mat)]


# ---- Guldhögen, mitten i origo, lika hög som i dag ----

def hogen(r):
    return 0.02 + max(0.0, 0.47 * (0.92 - r))


def mynt(d, x, y, z, lut=0.35, r=0.078):
    t = np.array([slump.normal(0, lut), 1, slump.normal(0, lut)])
    svarv(d, "guld" if slump.random() < 0.7 else "guld2", [(r, 0), (r, 0.018)], x, y, z, 8, lutning(t / np.linalg.norm(t)))


def adelsten(d, m, x, y, z, r):
    svarv(d, m, [(0.001, -r * 0.8), (r, 0), (r * 0.6, r * 0.45), (0.001, r * 0.46)], x, y, z, 6)


def guldhog(mat):
    d = Del()
    svarv(d, "guld2", [(r, hogen(r) - 0.03) for r in (1.0, 0.92, 0.7, 0.45, 0.2, 0.03)], 0, 0, 0, 16)
    for _ in range(190):
        r, a = 0.98 * math.sqrt(slump.random()), slump.uniform(0, 2 * math.pi)
        mynt(d, math.cos(a) * r, hogen(r) + slump.uniform(-0.02, 0.015), math.sin(a) * r)
    for _ in range(26):  # mynten som har rullat ut på golvet
        r, a = slump.uniform(1.0, 1.22), slump.uniform(0, 2 * math.pi)
        mynt(d, math.cos(a) * r, 0.012, math.sin(a) * r, 0.03)
    # Kronan högst upp i ringarnas mitt.
    t = np.array([0.30, 1, 0.34])
    b = lutning(t / np.linalg.norm(t))
    m0 = np.array([0.02, 0.47, 0.0])
    svarv(d, "guld", [(0.135, 0), (0.15, 0.0), (0.155, 0.075), (0.14, 0.075), (0.135, 0.002)], *m0, 16, b)
    for i in range(8):
        a = i * math.pi / 4
        p = m0 + b @ np.array([math.cos(a) * 0.148, 0.07, math.sin(a) * 0.148])
        q = m0 + b @ np.array([math.cos(a) * 0.168, 0.155 if i % 2 == 0 else 0.115, math.sin(a) * 0.168])
        stav(d, "guld", p, q, 0.024, 5, 0.004)
        klot(d, q, (0.014,) * 3, yt(["rubin", "safir"][i % 2]), 5, 3)
    # Bägarna och stenarna.
    for x, y, z, lut in ((-0.20, 0.33, 0.16, (0.9, 0.55, 0.3)), (1.02, 0.07, -0.42, (0.2, 1, 0.1)), (-0.96, 0.10, 0.52, (-0.8, 0.5, 0.8))):
        t = np.array(lut) / np.linalg.norm(lut)
        svarv(d, "guld", [(0.07, 0), (0.06, 0.015), (0.018, 0.035), (0.018, 0.10), (0.07, 0.13), (0.085, 0.22), (0.075, 0.22), (0.02, 0.14)], x, y, z, 10, lutning(t))
    for i in range(16):
        a = slump.uniform(0, 2 * math.pi)
        r = slump.uniform(0.05, 0.34) if i < 7 else slump.uniform(0.98, 1.16)
        adelsten(d, ["rubin", "smaragd", "safir"][i % 3], math.cos(a) * r, hogen(r) + 0.045, math.sin(a) * r, 0.045)
    return [klar(d, "hog", mat)]


# ---- Tjuvormen: huvudet och skinnet är ormens, med eget skelett ----

# Svart, som i texterna och på spelkortet, med sicksack i rost.
TJUV = dict(rygg=(0.085, 0.080, 0.095), sida=(0.15, 0.14, 0.16), monster="sicksack", morkt=(0.50, 0.20, 0.07), buk=(0.72, 0.56, 0.32), oga=(0.75, 1.0, 0.25), bredd=0.92, bryn=0.9, lock=(0.1, 0.1, 0.1))
STORLEK = 1.6  # kartan skalar figurerna med 0,7 och tjuvormen med 0,85
LEDER = (0.74, 0.81, 0.88, 0.95)  # halsens leder längs kroppen


def bana():
    """Kroppens mittlinje från svansen till nacken."""
    p = []
    for i in range(15):
        u = i / 14
        a = 2.6 + u * 2 * math.pi * 1.35
        r = 0.33 - 0.10 * u
        p.append((math.sin(a) * r, 0.05 + 0.075 * u * 1.6, math.cos(a) * r))
    p += [(-0.02, 0.27, -0.16), (0.05, 0.42, -0.16), (0.07, 0.56, -0.04), (0.02, 0.70, 0.02), (0.0, 0.84, 0.0), (0.0, 0.93, 0.05)]
    p = np.array(p)
    q = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]])
    ut = []
    for i in range(len(p) - 1):
        a, b_, c, d = q[i:i + 4]
        for t in np.linspace(0, 1, 9)[:-1]:
            ut.append(0.5 * (2 * b_ + (c - a) * t + (2 * a - 5 * b_ + 4 * c - d) * t * t + (3 * b_ - a - 3 * c + d) * t ** 3))
    ut.append(p[-1])
    ut = np.array(ut)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(ut, axis=0), axis=1))])
    n = 110
    return np.stack([np.interp(np.linspace(0, s[-1], n + 1), s, ut[:, k]) for k in range(3)], 1), s[-1]


def vikt(o, namn, horn, v=1.0):
    g = o.vertex_groups.get(namn) or o.vertex_groups.new(name=namn)
    g.add(horn, v, "REPLACE")


def halsvikt(o, horn, v):
    """Hörnen följer halsens leder, med mjuka övergångar."""
    steg = [1.0] + [float(np.clip((v - l + 0.03) / 0.06, 0, 1)) for l in LEDER] + [0.0]
    for i, namn in enumerate(["rot"] + [f"hals{k}" for k in range(len(LEDER))]):
        w = steg[i] - steg[i + 1] if i else 1 - steg[1]
        if w > 0.001:
            vikt(o, namn, horn, w)


def tjuvorm():
    global V
    V = TJUV
    huvudmat = material("Tjuvormen huvud", bild_huvud("tjuv_huvud"))
    skinn = material("Tjuvormen kropp", bild_kropp("tjuv_kropp"))
    ogonmat = material("Tjuvormen glod", bpy.data.images["tjuv_huvud"])
    bsdf = next(n for n in ogonmat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Emission Color"].default_value = (0.30, 0.45, 0.06, 1)
    bsdf.inputs["Emission Strength"].default_value = 1
    linje, langd = bana()
    n = len(linje) - 1
    tang = np.gradient(linje, axis=0)
    tang /= np.linalg.norm(tang, axis=1)[:, None]
    # Ryggen är uppåt längs golvet och bakåt (-z) där kroppen reser sig.
    ramar = []
    for i in range(n + 1):
        k = np.clip((linje[i][1] - 0.17) / 0.16, 0, 1)
        sida = np.cross(tang[i], (1 - k) * np.array([0, 1.0, 0]) + k * np.array([0, 0, -1.0]))
        sida /= np.linalg.norm(sida)
        ramar.append((sida, np.cross(sida, tang[i])))
    for _ in range(3):
        ramar = [tuple(np.mean([ramar[max(0, min(n, i + k))][j] for k in (-2, -1, 0, 1, 2)], 0) for j in (0, 1)) for i in range(n + 1)]

    def skinnet(u, v):
        i = min(n, round(v * n))
        sida, upp = ramar[i]
        r = 0.068 * (0.12 + 0.88 * math.sin(min(1, v * 2.2) * math.pi / 2)) * (1 - 0.12 * v)
        a = 2 * math.pi * u
        return tuple(linje[i] + sida * math.sin(a) * r - upp * math.cos(a) * r)
    d = Del()
    rutnat(d, skinnet, lambda u, v: (u, v * 2 * langd * 1.2), 12, n, vand=True)
    kroppen = klar(d, "kropp", skinn, True)
    for j in range(n + 1):
        halsvikt(kroppen, list(range(j * 13, j * 13 + 13)), j / n)

    # Huvudet, med käken öppen kring myntet.
    skala, lut = 0.60, 0.16
    c, s = math.cos(lut), math.sin(lut)
    plats = linje[-1] + np.array([0, 0.005, 0.02])

    def satt(p):
        return plats + skala * np.array([p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c])
    huvudet = []
    for o, ben in ((skalle(huvudmat), "huvud"), (kake(huvudmat), "kake"), (oga(ogonmat, -1), "huvud"), (oga(ogonmat, 1), "huvud")):
        gang = np.array(o.location)
        vinkel = 0.34 if ben == "kake" else 0
        for h in o.data.vertices:
            x, y, z = h.co[0], h.co[2], -h.co[1]  # till kartans mått
            y, z = y * math.cos(vinkel) - z * math.sin(vinkel), y * math.sin(vinkel) + z * math.cos(vinkel)
            x, y, z = satt((x + gang[0], y + gang[2], z - gang[1]))
            h.co = (x, -z, y)
        o.location = (0, 0, 0)
        vikt(o, ben, list(range(len(o.data.vertices))))
        huvudet.append(o)

    # Bytet: myntet i munnen, högen i ringarna och halsbandet.
    d = Del()
    fram = plats + skala * np.array([0, -0.075 * c - 0.50 * s, 0.50 * c])
    svarv(d, "guld", [(0.115, -0.015), (0.122, -0.015), (0.122, 0.015), (0.115, 0.015), (0.092, 0.016), (0.087, 0.009)], *fram, 16, lutning(np.array([0.25, 0.55, 0.80]) / np.linalg.norm([0.25, 0.55, 0.80])))
    efter_mynt = len(d.p)
    for _ in range(38):
        r, a = 0.16 * math.sqrt(slump.random()), slump.uniform(0, 2 * math.pi)
        mynt(d, math.cos(a) * r, 0.20 - r * 0.6 + slump.uniform(-0.01, 0.03), math.sin(a) * r + 0.03, 0.4, 0.05)
    efter_hog = len(d.p)
    for i in range(12):
        a = i * math.pi / 6
        m, (sida, upp) = linje[int(n * 0.84)], ramar[int(n * 0.84)]
        klot(d, m + (sida * math.sin(a) - upp * math.cos(a)) * 0.078, (0.019,) * 3, yt("guld" if i % 3 else "rubin"), 6, 4)
    bytet = klar(d, "byte", YTOR)
    vikt(bytet, "mynt", list(range(efter_mynt)))
    vikt(bytet, "rot", list(range(efter_mynt, efter_hog)))
    halsvikt(bytet, list(range(efter_hog, len(d.p))), 0.84)

    # Skelettet: roten, halsens leder, huvudet, käken och myntet.
    led = [linje[round(l * n)] for l in LEDER] + [linje[-1]]
    ben = {"rot": ((0, 0, 0), (0, 0.15, 0), None)}
    for i in range(len(LEDER)):
        ben[f"hals{i}"] = (led[i], led[i + 1], f"hals{i - 1}" if i else "rot")
    ben["huvud"] = (linje[-1], satt((0, 0, 0.4)), f"hals{len(LEDER) - 1}")
    ben["kake"] = (satt(GANG), satt((0, -0.1, 0.35)), "huvud")
    ben["mynt"] = (fram, fram + np.array([0, 0.1, 0]), "huvud")
    arm = bpy.data.objects.new("Tjuvormen skelett", bpy.data.armatures.new("skelett"))
    bpy.context.scene.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    b = lambda p: [STORLEK * float(p[0]), -STORLEK * float(p[2]), STORLEK * float(p[1])]
    for namn, (bas, spets, foralder) in ben.items():
        e = arm.data.edit_bones.new(namn)
        e.head, e.tail = b(bas), b(spets)
        if foralder:
            e.parent = arm.data.edit_bones[foralder]
    bpy.ops.object.mode_set(mode="OBJECT")
    for o in [kroppen, bytet] + huvudet:
        for h in o.data.vertices:
            h.co *= STORLEK
        o.parent = arm
        o.modifiers.new("skelett", "ARMATURE").object = arm
    golv = -STORLEK * fram[1]
    rorelser(arm, golv)
    return [arm, kroppen, bytet] + huvudet


def rorelser(arm, golv):
    """De sju klippen som kartan spelar (blenderFigur i modeller.ts).

    En ställning är ben -> (nicka, vrid, luta), i radianer: nicka är framåt,
    vrid åt sidan och luta mot sidan. flytta är myntets väg, och skala rotens.
    """
    fps = bpy.context.scene.render.fps
    H = [f"hals{i}" for i in range(len(LEDER))]

    def nyckel(t, st):
        for pb in arm.pose.bones:
            nicka, vrid, luta = st.get(pb.name, (0, 0, 0))
            q = Quaternion((0, 0, 1), vrid) @ Quaternion((1, 0, 0), nicka) @ Quaternion((0, -1, 0), luta)
            r = pb.bone.matrix_local.to_quaternion()
            pb.rotation_mode = "QUATERNION"
            pb.rotation_quaternion = r.inverted() @ q @ r
            pb.location = r.inverted() @ Vector(st.get("flytta", (0, 0, 0))) if pb.name == "mynt" else (0, 0, 0)
            pb.scale = (st.get("skala", 1),) * 3 if pb.name == "rot" else (1, 1, 1)
            for k in ("rotation_quaternion", "location", "scale"):
                pb.keyframe_insert(k, frame=round(t * fps))

    def hals(nicka=(0, 0, 0, 0), vrid=(0, 0, 0, 0), luta=(0, 0, 0, 0), huvud=(0, 0, 0), kake=0.0, **annat):
        st = {h: (nicka[i], vrid[i], luta[i]) for i, h in enumerate(H)}
        return {**st, "huvud": huvud, "kake": (kake, 0, 0), **annat}

    def vaj(f, m, kast=0.0):
        """Halsen vajar som en våg, med huvudet kvar framåt."""
        v = [m * math.sin(2 * math.pi * f - i * 0.7) for i in range(4)]
        return hals(luta=v, vrid=[0.5 * x for x in v], huvud=(kast * math.sin(4 * math.pi * f), -0.5 * sum(v), -0.6 * sum(v)))

    lagt = hals(nicka=(0.70, 0.50, 0.10, -0.15), huvud=(-0.60, 0, 0))
    klipp = {
        "vila": [(4.96 * i / 8, vaj(i / 8, 0.06, 0.05)) for i in range(9)],
        "ga": [(0.667 * i / 8, {**vaj(i / 8, 0.13), "rot": (0, 0.10 * math.sin(math.pi * i / 4), 0)}) for i in range(9)],
        "anfall": [(0, hals()), (0.20, hals(nicka=(-0.45, -0.30, 0.15, 0.25), huvud=(0.25, 0, 0))), (0.32, hals(nicka=(0.75, 0.45, 0.10, -0.25), huvud=(-0.65, 0, 0), kake=0.35)), (0.40, hals(nicka=(0.70, 0.40, 0.10, -0.20), huvud=(-0.45, 0, 0))), (0.583, hals())],
        "traffad": [(0, hals()), (0.12, hals(nicka=(-0.40, -0.25, -0.10, 0), luta=(0.25, 0.15, 0.1, 0), huvud=(-0.25, 0.3, 0.2), kake=0.25)), (0.26, hals(nicka=(0.15, 0.1, 0, 0), luta=(-0.12, -0.06, 0, 0))), (0.458, hals())],
        "garden": [(0, hals())] + [(t, hals(nicka=(-0.55, -0.15, 0.45, 0.45), luta=(s, s, -s, -s), huvud=(-0.10, 0, 0))) for t, s in ((0.3, 0), (0.8, 0.10), (1.4, -0.10), (2.0, 0))] + [(2.333, hals())],
        "dod": [(0, hals()), (0.25, hals(nicka=(-0.35, -0.2, 0, 0), luta=(-0.2, 0, 0, 0), huvud=(-0.4, 0, 0), kake=0.4)),
                (0.80, hals(nicka=(0.15, 0, 0, 0), luta=(1.10, 0.55, 0.40, 0.05), huvud=(0.1, 0, -0.3), kake=0.4, flytta=(0, -0.10, golv * 0.5))),
                (1.0, hals(nicka=(0.15, 0, 0, 0), luta=(1.22, 0.60, 0.38, 0.0), huvud=(0.1, 0, -0.3), kake=0.3, flytta=(0, -0.10, golv * 0.5))),
                (1.25, hals(nicka=(0.15, 0, 0, 0), luta=(1.18, 0.58, 0.38, 0.0), huvud=(0.1, 0, -0.3), kake=0.3, flytta=(0, -0.10, golv * 0.5)))],
        "upp": [(0, {**lagt, "skala": 0.05}), (0.45, {**lagt, "skala": 1}), (0.95, hals(nicka=(-0.25, -0.15, 0, 0.1), huvud=(0.2, 0, 0))), (1.25, hals())],
    }
    arm.animation_data_create()
    for namn, stallningar in klipp.items():
        a = bpy.data.actions.new(namn)
        arm.animation_data.action = a
        for t, st in stallningar:
            nyckel(t, st)
        arm.animation_data.action = None
        spar = arm.animation_data.nla_tracks.new()
        spar.name = namn
        spar.strips.new(namn, 0, a)
        spar.mute = True


bpy.ops.wm.read_factory_settings(use_empty=True)
YTOR = material("ytor", ytbild())
skriv("guldhogen", guldhog(YTOR))
skriv("moblerna", [o for f in (brunn, assja, altare, trappa) for o in f(YTOR)])
skriv("tjuvormen", tjuvorm())
