"""Guldhögen och möblerna på kartan, byggda i Blender.

  Blender -b --factory-startup --python modeller/rummen/bygg.py

Skriver guldhogen.glb och moblerna.glb i klient/public/modeller/. Bygg
sedan om klienten. Måtten är kartans, y uppåt: högen har
mitten i origo, och möblerna står på sina platser i ett rum på 6 x 6 (se
klient/src/inredning.ts). Det som heter _glod lyser.
"""
import math
import pathlib

import bmesh
import bpy
import numpy as np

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
        o.data.calc_loop_triangles()
        n += len(o.data.loop_triangles)
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(HAR.parents[1] / "klient/public/modeller" / (namn + ".glb")), export_format="GLB", export_yup=True, export_animations=False, use_selection=True)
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


bpy.ops.wm.read_factory_settings(use_empty=True)
YTOR = material("ytor", ytbild())
skriv("guldhogen", guldhog(YTOR))
skriv("moblerna", [o for f in (brunn, assja, altare, trappa) for o in f(YTOR)])
