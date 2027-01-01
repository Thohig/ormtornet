"""Ormens huvud, byggt i Blender som ett första utkast.

  Blender -b --factory-startup --python modeller/ormhuvud/bygg.py

Skriver ormhuvud.blend, ormhuvud.glb och fjall.png bredvid skriptet. Måtten
är kartans (orm() i klient/src/modeller.ts): huvudets gångjärn i origo,
nosen mot +z och y uppåt. Delarna heter skalle, kake, tunga, ogon och lock,
så att koden kan röra dem som i dag.
"""
import math
import pathlib

import bpy
import numpy as np

HAR = pathlib.Path(__file__).resolve().parent
N = 512  # fjällbildens sida


def mjuk(x, xs, ys):
    """Mjuk kurva genom punkterna (xs, ys)."""
    i = int(np.clip(np.searchsorted(xs, x) - 1, 0, len(xs) - 2))
    f = min(1, max(0, (x - xs[i]) / (xs[i + 1] - xs[i])))
    f = f * f * (3 - 2 * f)
    return ys[i] * (1 - f) + ys[i + 1] * f


# Huvudet längs z: halva bredden, hjässan, munnens linje och hakan.
Z = [-0.14, -0.04, 0.08, 0.19, 0.29, 0.39, 0.455, 0.475]
BREDD = [0.098, 0.150, 0.208, 0.196, 0.142, 0.108, 0.070, 0.018]
TOPP = [0.100, 0.130, 0.158, 0.168, 0.128, 0.094, 0.062, 0.030]
MUN = [-0.005, -0.010, -0.018, -0.008, 0.004, 0.004, 0.010, 0.018]
HAKA = [-0.085, -0.085, -0.082, -0.074, -0.060, -0.048, -0.030, -0.005]


# ---- Fjällbilden ----
# Övre halvan: huvudets ovansida (u runt, v längs). Under den käken, och
# längst ned enfärgade rutor: munnen, tänderna, ögat, pupillen och locket.

def fjall(u, v, rader, kolumner):
    """Fjäll i förskjutna rader: höjden 0–1 och ett tal per fjäll."""
    bast = np.zeros_like(u)
    vem = np.zeros_like(u)
    for d in (1, 0, -1):  # bakifrån och fram: raden framför ligger underst
        r = np.floor(v * rader) + d
        forsk = (r % 2) * 0.5
        k = np.floor(u * kolumner - forsk + 0.5)
        x = (u * kolumner - forsk - k) * 2
        y = v * rader - r - 0.5
        a = 1 - np.sqrt((x * 0.96) ** 2 + (y / 1.02) ** 2)
        h = np.clip(a * 2.4, 0, 1) * (0.62 + 0.38 * np.clip(0.5 - y, 0, 1))
        ny = h > bast
        bast = np.where(ny, h, bast)
        vem = np.where(ny, np.sin(k * 127.1 + r * 311.7) * 43758.5453 % 1, vem)
    return bast, vem


def blanda(a, b, f):
    return a + (np.asarray(b) - a) * f[..., None]


def bild():
    v, u = np.mgrid[0:N, 0:N] / (N - 1)
    farg = np.zeros((N, N, 3))
    # Ovansidan
    o = v >= 0.5
    lv = (v - 0.5) * 2
    h, vem = fjall(u, lv, 24, 26)
    mitt = np.abs(u - 0.5) * 2  # 0 på hjässan, 1 vid munnen
    grund = np.zeros((N, N, 3)) + (0.235, 0.315, 0.135)
    grund = blanda(grund, (0.50, 0.50, 0.26), np.clip((mitt - 0.66) * 3.2, 0, 1))
    rygg = np.clip(1 - np.abs(mitt - 0.16) * 11, 0, 1) * np.clip((0.72 - lv) * 4, 0, 1)
    grund = blanda(grund, (0.10, 0.15, 0.06), rygg * 0.75)
    strimma = np.clip(1 - np.abs(mitt - 0.63 - 0.05 * np.sin(lv * 9)) * 9, 0, 1) * np.clip((0.66 - lv) * 5, 0, 1)
    grund = blanda(grund, (0.08, 0.11, 0.05), strimma * 0.8)
    ljus = (0.42 + 0.72 * h) * (0.86 + 0.28 * vem)
    farg[o] = (grund * ljus[..., None])[o]
    # Käken: breda bukplåtar
    k = (v >= 0.25) & (v < 0.5)
    h, vem = fjall(u, (v - 0.25) * 4, 15, 12)
    grund = np.zeros((N, N, 3)) + (0.58, 0.56, 0.33)
    farg[k] = (grund * ((0.55 + 0.5 * h) * (0.93 + 0.14 * vem))[..., None])[k]
    # Rutorna
    for i, f in enumerate([(0.36, 0.05, 0.05), (0.90, 0.85, 0.68), (1.0, 0.80, 0.16), (0.02, 0.02, 0.01), (0.09, 0.12, 0.05), (0.62, 0.10, 0.10), (0.15, 0.02, 0.02), (0.05, 0.05, 0.03)]):
        r = (v < 0.25) & (u >= i / 8) & (u < (i + 1) / 8)
        farg[r] = f
    ut = np.ones((N, N, 4), np.float32)
    ut[..., :3] = np.clip(farg, 0, 1)
    b = bpy.data.images.new("fjall", N, N)
    b.pixels.foreach_set(ut.ravel())
    b.filepath_raw = str(HAR / "fjall.png")
    b.file_format = "PNG"
    b.save()
    b.pack()
    return b


def ruta(i):
    return ((i + 0.5) / 8, 0.12)


MUNNEN, TAND, OGA, PUPILL, LOCK, TUNGA, SVALG, NASA = range(8)


class Del:
    """Hörn i kartans mått och ytor med uv, som blir ett objekt."""

    def __init__(self):
        self.p, self.f, self.uv = [], [], []

    def horn(self, x, y, z):
        self.p.append((x, -z, y))  # Blender har z uppåt
        return len(self.p) - 1

    def yta(self, horn, uv):
        self.f.append(horn)
        self.uv += uv if isinstance(uv, list) else [uv] * len(horn)

    def objekt(self, namn, mat, mjukt=True):
        m = bpy.data.meshes.new(namn)
        m.from_pydata(self.p, [], self.f)
        lager = m.uv_layers.new(name="uv")
        lager.data.foreach_set("uv", np.array(self.uv, np.float32).ravel())
        m.materials.append(mat)
        for p in m.polygons:
            p.use_smooth = mjukt
        m.validate()
        o = bpy.data.objects.new(namn, m)
        bpy.context.scene.collection.objects.link(o)
        return o


def rutnat(d, punkt, uv, nu, nv, vand=False):
    """Ett rutnät av ytor ur punkt(u, v)."""
    idx = [[d.horn(*punkt(i / nu, j / nv)) for i in range(nu + 1)] for j in range(nv + 1)]
    for j in range(nv):
        for i in range(nu):
            h = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            if vand:
                h.reverse()
            d.yta([idx[b][a] for a, b in h], [uv(a / nu, b / nv) for a, b in h])


def kon(d, bas, spets, r, ruta_, n=6):
    """En böjd tand från bas till spets."""
    bas, spets = np.array(bas), np.array(spets)
    led = []
    for s, k in ((0, 1), (0.55, 0.62)):
        c = bas + (spets - bas) * s + np.array([0, 0, 0.012 * math.sin(math.pi * s)])
        led.append([d.horn(*(c + r * k * np.array([math.cos(a), 0, math.sin(a)]))) for a in np.linspace(0, 2 * math.pi, n, False)])
    t = d.horn(*spets)
    upp = spets[1] > bas[1]
    for i in range(n):
        j = (i + 1) % n
        for h in ([led[0][i], led[0][j], led[1][j], led[1][i]], [led[1][i], led[1][j], t]):
            d.yta(h[::-1] if upp else h, ruta_)


def klot(d, c, r, ruta_, n=10, m=6):
    c = np.array(c)
    rutnat(d, lambda u, v: tuple(c + np.array(r) * np.array([math.sin(math.pi * v) * math.cos(2 * math.pi * u), math.cos(math.pi * v), math.sin(math.pi * v) * math.sin(2 * math.pi * u)])), lambda u, v: ruta_, n, m)


def langs(v):
    # Tätare mot nosen, där formen ändras fortast.
    return Z[0] + (Z[-1] - Z[0]) * (1 - (1 - v) ** 1.25)


OGA_Z, OGA_X, OGA_Y = 0.235, 0.135, 0.100


def ovan(u, v):
    z = langs(v)
    w, t, m = mjuk(z, Z, BREDD), mjuk(z, Z, TOPP), mjuk(z, Z, MUN)
    a = math.pi * (1 - u)
    c, s = math.cos(a), math.sin(a)
    x = w * math.copysign(abs(c) ** 0.72, c)
    y = m + (t - m) * s ** 0.80
    # Ögonbrynen: en skarp ås ovanför ögat, och en grop där ögat sitter.
    sida = abs(c)
    bryn = math.exp(-((z - 0.215) / 0.075) ** 2)
    as_ = bryn * math.exp(-((sida - 0.66) / 0.13) ** 2)
    grop = math.exp(-((z - OGA_Z) / 0.045) ** 2) * math.exp(-((sida - 0.90) / 0.10) ** 2)
    x += math.copysign(0.030 * as_ - 0.032 * grop, c)
    y += 0.034 * as_
    # Fåran mitt på nosen och näsans knölar.
    y -= 0.010 * math.exp(-(c / 0.22) ** 2) * math.exp(-((z - 0.30) / 0.08) ** 2)
    y += 0.010 * math.exp(-((z - 0.425) / 0.025) ** 2) * math.exp(-((sida - 0.55) / 0.2) ** 2)
    # Överläppen buktar över munnen.
    x += math.copysign(0.008 * max(0, sida - 0.9) * 10, c) * (1 - v * 0.7)
    return x, y, z


def skalle(mat):
    d = Del()
    rutnat(d, ovan, lambda u, v: (0.004 + u * 0.992, 0.504 + v * 0.492), 28, 26, vand=True)
    # Gommen, lite inåt och uppåt.
    def gom(u, v):
        x, y, z = ovan(0, v)
        k = 1 - 2 * u
        return x * k, y + 0.022 * (1 - k * k), z
    rutnat(d, gom, lambda u, v: ruta(MUNNEN), 8, 12, vand=False)
    # Nacken
    n = [d.horn(*ovan(i / 14, 0)) for i in range(15)]
    d.yta(n, ruta(SVALG))
    d.yta([d.horn(*ovan(i / 14, 1)) for i in range(15)][::-1], (0.5, 0.97))  # nosspetsen
    for s in (-1, 1):
        kon(d, (s * 0.062, 0.012, 0.395), (s * 0.058, -0.088, 0.372), 0.0135, ruta(TAND))
        for i, z in enumerate((0.33, 0.28, 0.23, 0.18)):
            x = abs(ovan(0, 0)[0]) * 0 + mjuk(z, Z, BREDD) * 0.86
            kon(d, (s * x, 0.006, z), (s * x * 0.97, -0.030, z - 0.010), 0.0075, ruta(TAND), 5)
        klot(d, (s * 0.042, 0.073, 0.437), (0.010, 0.007, 0.012), ruta(NASA), 6, 4)
    return d.objekt("skalle", mat)


GANG = (0, -0.02, 0.02)  # käkens gångjärn


def kake(mat):
    d = Del()

    def under(u, v):
        z = langs(0.13 + v * 0.855)
        w, m, h = mjuk(z, Z, BREDD) * 0.93, mjuk(z, Z, MUN) - 0.004, mjuk(z, Z, HAKA)
        a = math.pi * u
        c, s = math.cos(a), math.sin(a)
        return (-w * math.copysign(abs(c) ** 0.7, c) - GANG[0], m + (h - m) * s ** 0.75 - GANG[1], z - GANG[2])
    rutnat(d, under, lambda u, v: (0.004 + u * 0.992, 0.254 + v * 0.242), 18, 18)

    def golv(u, v):
        x, y, z = under(0, v)
        k = 1 - 2 * u
        return x * k, y - 0.016 * (1 - k * k), z
    rutnat(d, golv, lambda u, v: ruta(MUNNEN), 8, 12, vand=True)
    d.yta([d.horn(*under(i / 10, 0)) for i in range(11)][::-1], ruta(SVALG))
    d.yta([d.horn(*under(i / 10, 1)) for i in range(11)], (0.5, 0.48))  # hakspetsen
    for s in (-1, 1):
        for z, l in ((0.37, 0.050), (0.31, 0.026), (0.26, 0.026), (0.21, 0.024)):
            x = mjuk(z, Z, BREDD) * 0.74
            y = mjuk(z, Z, MUN) - 0.006
            kon(d, (s * x, y - GANG[1], z - GANG[2]), (s * x * 0.98, y + l - GANG[1], z - 0.008 - GANG[2]), 0.0075, ruta(TAND), 5)
    o = d.objekt("kake", mat)
    o.location = (GANG[0], -GANG[2], GANG[1])
    return o


def tunga(mat):
    d = Del()
    b = 0.013
    led = [(0, 0, b), (0.11, 0.008, b * 0.9), (0.18, 0.004, b * 0.9)]
    r = [[d.horn(s * w, y + h, z) for s, h in ((-1, 0), (0, 0.006), (1, 0), (0, -0.006))] for z, y, w in led]
    t = ruta(TUNGA)
    for i in range(2):
        for j in range(4):
            k = (j + 1) % 4
            d.yta([r[i][j], r[i + 1][j], r[i + 1][k], r[i][k]][::-1], t)
    for s, (a, m) in ((-1, (0, 1)), (1, (1, 2))):  # kluven spets
        sp = d.horn(s * 0.036, 0.016, 0.27)
        p = [r[2][0 if s < 0 else 2], r[2][1], r[2][3]]
        for i in range(3):
            h = [p[i], p[(i + 1) % 3], sp]
            d.yta(h if s < 0 else h[::-1], t)
    o = d.objekt("tunga", mat)
    o.location = (0, -0.34, -0.002)
    return o


def ogon(mat):
    d = Del()
    for s in (-1, 1):
        klot(d, (s * OGA_X, OGA_Y, OGA_Z), (0.040, 0.040, 0.044), ruta(OGA), 12, 8)
        # Springan till pupill, utanpå ögat och lite framåt.
        rikt = np.array([s * 0.80, 0.10, 0.59])
        rikt /= np.linalg.norm(rikt)
        sida = np.cross([0, 1, 0], rikt)
        sida /= np.linalg.norm(sida)
        upp = np.cross(rikt, sida)
        c = np.array([s * OGA_X, OGA_Y, OGA_Z])
        kant = []
        for a in np.linspace(0, 2 * math.pi, 10, False):
            q = rikt + sida * 0.20 * math.cos(a) + upp * 0.80 * math.sin(a)
            kant.append(d.horn(*(c + q / np.linalg.norm(q) * 0.0455)))
        d.yta(kant, ruta(PUPILL))
    return d.objekt("ogon", mat)


def lock(mat):
    d = Del()
    for s in (-1, 1):
        klot(d, (s * (OGA_X - 0.001), OGA_Y, OGA_Z), (0.042, 0.041, 0.046), (0.27, 0.66), 12, 8)
        # Den slutna springan
        for i in range(8):
            def q(a, h):
                v = np.array([s * math.cos(a), h, math.sin(a)])
                return d.horn(*(np.array([s * OGA_X, OGA_Y, OGA_Z]) + v * np.array([0.0445, 0.0445, 0.0485])))
            a0, a1 = (-0.9 + i * 0.28), (-0.9 + (i + 1) * 0.28)
            dj = lambda a: -0.30 + 0.20 * ((a - 0.2) / 1.1) ** 2
            h = [q(a0, dj(a0) - 0.07), q(a1, dj(a1) - 0.07), q(a1, dj(a1) + 0.07), q(a0, dj(a0) + 0.07)]
            d.yta(h if s < 0 else h[::-1], ruta(LOCK))
    return d.objekt("lock", mat)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    b = bild()
    mat = bpy.data.materials.new("ormhuvud")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Roughness"].default_value = 0.6
    tx = nt.nodes.new("ShaderNodeTexImage")
    tx.image = b
    nt.links.new(tx.outputs["Color"], bsdf.inputs["Base Color"])
    delar = [f(mat) for f in (skalle, kake, tunga, ogon, lock)]
    for o in delar:
        # Normalerna utåt, där delen är sluten.
        o.data.calc_loop_triangles()
        print(o.name, len(o.data.loop_triangles), "trianglar")
    print("summa", sum(len(o.data.loop_triangles) for o in delar))
    bpy.ops.wm.save_as_mainfile(filepath=str(HAR / "ormhuvud.blend"))
    bpy.ops.export_scene.gltf(filepath=str(HAR / "ormhuvud.glb"), export_format="GLB", export_yup=True, export_animations=False)


main()
