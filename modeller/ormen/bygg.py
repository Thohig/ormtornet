"""Ormen på guldhögen, byggd i Blender: huvudet, kroppen och halsen.

  Blender -b --factory-startup --python modeller/ormen/bygg.py

Skriver spelets orm (VALD) som klient/public/modeller/ormen.glb, och alla
varianter i orm.blend bredvid skriptet. Bygg sedan om klienten. Måtten är
kartans (orm() i klient/src/modeller.ts): huvudets gångjärn i origo, nosen
mot +z och y uppåt, och kroppens ringar som där. Delarna heter skalle, kake,
tunga, oga0, oga1, lock0, lock1, kropp, pynt och hals, så att koden kan röra
dem.
"""
import math
import pathlib

import bpy
import numpy as np

HAR = pathlib.Path(__file__).resolve().parent
N = 512  # fjällbildens sida

# Varianterna. Färgerna är ryggen, sidan, mönstret och buken; monster säger
# vilket mönster ryggen har. bredd, hojd och bryn är huvudets form mot den
# gröna ormens.
VARIANTER = {
    "gron": dict(rygg=(0.27, 0.35, 0.15), sida=(0.50, 0.50, 0.26), monster="strimma", morkt=(0.10, 0.15, 0.06), buk=(0.58, 0.56, 0.33), oga=(1.0, 0.80, 0.16)),
    "gammal": dict(rygg=(0.27, 0.25, 0.17), sida=(0.42, 0.38, 0.26), monster="mossa", morkt=(0.27, 0.40, 0.10), buk=(0.50, 0.45, 0.32), oga=(1.0, 0.72, 0.14), bredd=1.08, hojd=1.0, bryn=1.35, arr=True, mynt=True),
    "benvit": dict(rygg=(0.80, 0.76, 0.66), sida=(0.80, 0.64, 0.56), monster="ingen", morkt=(0.5, 0.4, 0.4), buk=(0.84, 0.72, 0.64), oga=(0.95, 0.22, 0.16), bredd=0.88, hojd=0.92, bryn=0.35, lock=(0.55, 0.36, 0.34)),
    "svart": dict(rygg=(0.30, 0.30, 0.31), sida=(0.17, 0.17, 0.19), monster="sicksack", morkt=(0.035, 0.035, 0.045), buk=(0.28, 0.27, 0.28), oga=(1.0, 0.24, 0.08), bredd=1.05, hojd=0.90, bryn=1.1),
    "horn": dict(rygg=(0.42, 0.19, 0.10), sida=(0.62, 0.40, 0.17), monster="band", morkt=(0.17, 0.07, 0.05), buk=(0.70, 0.52, 0.26), oga=(1.0, 0.84, 0.25), bredd=1.02, hojd=1.05, bryn=1.5, horn=True, taggar=True),
}
VALD = "gammal"  # varianten som är med i spelet
V = VARIANTER[VALD]  # varianten som byggs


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
        vem = np.where(ny, np.sin(k % kolumner * 127.1 + r % rader * 311.7) * 43758.5453 % 1, vem)
    return bast, vem


def blanda(a, b, f):
    return a + (np.asarray(b) - a) * f[..., None]


def prickig(u, v):
    """Mjuka fläckar som går ihop runt om och längs med."""
    w = 2 * math.pi
    return (np.sin(w * (2 * u + 3 * v) + 1.3) + np.sin(w * (3 * u - 2 * v) + 4.1) + np.sin(w * (-1 * u + 5 * v) + 2.2) + 0.7 * np.sin(w * (5 * u + 7 * v)) + 0.5 * np.sin(w * (9 * u - 11 * v))) / 4.2


def hud(u, v, varv):
    """Ryggens och sidornas färg. u runt (0,5 är ryggen), v längs, varv
    gånger mönstret upprepas."""
    s = (u - 0.5) * 2
    mitt = np.abs(s)
    f = np.zeros(u.shape + (3,)) + V["rygg"]
    f = blanda(f, V["sida"], np.clip((mitt - 0.42) * 2.6, 0, 1))
    slag = V["monster"]
    if slag == "strimma":
        f = blanda(f, V["morkt"], np.clip(1 - np.abs(mitt - 0.14) * 11, 0, 1) * 0.75)
        f = blanda(f, V["morkt"], np.clip(1 - np.abs(mitt - 0.55 - 0.04 * np.sin(v * varv * 2 * math.pi)) * 9, 0, 1) * 0.8)
    elif slag == "sicksack":
        z = np.abs((v * varv) % 1 - 0.5) * 4 - 1
        f = blanda(f, V["morkt"], np.clip((0.19 - np.abs(s - z * 0.15)) * 16, 0, 1))
        f = blanda(f, V["morkt"], np.clip(1 - np.hypot((mitt - 0.55) * 5, (((v * varv + 0.25) * 2) % 1 - 0.5) * 2.6), 0, 1) * 1.5 // 0.5 * 0.5)
    elif slag == "band":
        d = np.abs((v * varv) % 1 - 0.5) * 2
        f = blanda(f, V["morkt"], np.clip((d - 0.52 - mitt * 0.35) * 9, 0, 1))
    elif slag == "mossa":
        m = prickig(u, v * max(1, varv // 3))
        f = blanda(f, (0.17, 0.15, 0.11), np.clip(-m * 1.6, 0, 1) * 0.6)
        f = blanda(f, V["morkt"], np.clip((m - 0.16) * 6, 0, 1) * np.clip((0.75 - mitt) * 5, 0, 1))
    return f


def spara(namn, farg):
    h, b = farg.shape[:2]
    ut = np.ones((h, b, 4), np.float32)
    ut[..., :3] = np.clip(farg, 0, 1)
    i = bpy.data.images.new(namn, b, h)
    i.pixels.foreach_set(ut.ravel())
    i.pack()
    return i


def bild_huvud(namn):
    v, u = np.mgrid[0:N, 0:N] / (N - 1)
    farg = np.zeros((N, N, 3))
    o = v >= 0.5
    lv = (v - 0.5) * 2
    h, vem = fjall(u, lv, 24, 26)
    grund = hud(0.5 + (u - 0.5) * 0.86, lv, 2)
    if V.get("arr"):
        # Ett gammalt ärr över det högra ögat.
        for (u0, v0), (u1, v1) in (((0.66, 0.38), (0.95, 0.66)), ((0.70, 0.52), (0.60, 0.72)), ((0.30, 0.66), (0.42, 0.80))):
            t = np.clip(((u - u0) * (u1 - u0) + (lv - v0) * (v1 - v0)) / ((u1 - u0) ** 2 + (v1 - v0) ** 2), 0, 1)
            d = np.hypot(u - u0 - t * (u1 - u0), lv - v0 - t * (v1 - v0))
            grund = blanda(grund, (0.74, 0.52, 0.44), np.clip((0.017 - d) * 160, 0, 1))
            h = np.where(d < 0.016, 0.75, h)
    farg[o] = (grund * ((0.42 + 0.72 * h) * (0.86 + 0.28 * vem))[..., None])[o]
    k = (v >= 0.25) & (v < 0.5)
    h, vem = fjall(u, (v - 0.25) * 4, 15, 12)
    grund = np.zeros((N, N, 3)) + V["buk"]
    farg[k] = (grund * ((0.55 + 0.5 * h) * (0.93 + 0.14 * vem))[..., None])[k]
    rutor = [(0.36, 0.05, 0.05), (0.90, 0.85, 0.68), V["oga"], (0.02, 0.02, 0.01), V.get("lock", tuple(x * 0.35 for x in V["rygg"])), (0.62, 0.10, 0.10), (0.15, 0.02, 0.02), (0.05, 0.05, 0.03),
             (0.88, 0.66, 0.20), (0.80, 0.80, 0.74), (0.62, 0.52, 0.38), V["sida"], V["rygg"], V["morkt"], V["buk"], (0.34, 0.47, 0.13)]
    for i, f in enumerate(rutor):
        r = (v < 0.25) & (u * 8 >= i % 8) & (u * 8 < i % 8 + 1) & ((v < 0.125) == (i >= 8))
        farg[r] = f
    return spara(namn, farg)


def bild_kropp(namn):
    """En meter kropp som går att upprepa."""
    v, u = np.mgrid[0:512, 0:256]
    v, u = (v + 0.5) / 512, (u + 0.5) / 256
    h, vem = fjall(u, v, 20, 18)
    f = hud(u, v, 3)
    buk = np.clip((np.abs(u - 0.5) * 2 - 0.74) * 14, 0, 1)
    plat = np.clip(((v * 20) % 1) * 3, 0.25, 1)
    f = blanda(f, V["buk"], buk)
    h = h * (1 - buk) + plat * buk
    return spara(namn, f * ((0.45 + 0.68 * h) * (0.88 + 0.24 * vem))[..., None])


def ruta(i):
    return ((i % 8 + 0.5) / 8, 0.06 if i >= 8 else 0.19)


MUNNEN, TAND, OGA, PUPILL, LOCK, TUNGA, SVALG, NASA, GULD, BLIND, HORN, SIDA, RYGG, MORKT, BUK, MOSSA = range(16)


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
    w, t, m = mjuk(z, Z, BREDD) * V.get("bredd", 1), mjuk(z, Z, TOPP) * V.get("hojd", 1), mjuk(z, Z, MUN)
    a = math.pi * (1 - u)
    c, s = math.cos(a), math.sin(a)
    x = w * math.copysign(abs(c) ** 0.72, c)
    y = m + (t - m) * s ** 0.80
    # Ögonbrynen: en skarp ås ovanför ögat, och en grop där ögat sitter.
    sida = abs(c)
    bryn = math.exp(-((z - 0.215) / 0.075) ** 2)
    as_ = bryn * math.exp(-((sida - 0.66) / 0.13) ** 2)
    grop = math.exp(-((z - OGA_Z) / 0.045) ** 2) * math.exp(-((sida - 0.90) / 0.10) ** 2)
    x += math.copysign(0.030 * as_ * V.get("bryn", 1) - 0.032 * grop, c)
    y += 0.034 * as_ * V.get("bryn", 1)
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
            x = mjuk(z, Z, BREDD) * 0.86 * V.get("bredd", 1)
            kon(d, (s * x, 0.006, z), (s * x * 0.97, -0.030, z - 0.010), 0.0075, ruta(TAND), 5)
        klot(d, (s * 0.042, 0.073, 0.437), (0.010, 0.007, 0.012), ruta(NASA), 6, 4)
    if V.get("horn"):
        for s in (-1, 1):
            for bas, spets, r in (((0.105, 0.155, 0.150), (0.190, 0.330, -0.150), 0.034), ((0.165, 0.090, 0.020), (0.270, 0.130, -0.170), 0.024), ((0.185, 0.030, 0.060), (0.270, 0.010, -0.090), 0.018)):
                horn(d, (s * bas[0], *bas[1:]), (s * spets[0], *spets[1:]), r)
        horn(d, (0, 0.085, 0.405), (0, 0.170, 0.370), 0.017)
    return d.objekt("skalle", mat)


def horn(d, bas, spets, r, ruta_=HORN, n=7, led=5):
    """Ett horn som böjer sig uppåt från bas till spets."""
    bas, spets = np.array(bas, float), np.array(spets, float)
    langd = np.linalg.norm(spets - bas)
    t = (spets - bas) / langd
    a = np.cross(t, [0, 1, 0] if abs(t[1]) < 0.9 else [1, 0, 0])
    a /= np.linalg.norm(a)
    c = np.cross(t, a)
    ringar = []
    for i in range(led):
        k = i / led
        m = bas + (spets - bas) * k - np.array([0, 1, 0]) * langd * 0.16 * math.sin(math.pi * k)
        ringar.append([d.horn(*(m + r * (1 - k) ** 0.8 * (a * math.cos(x) + c * math.sin(x)))) for x in np.linspace(0, 2 * math.pi, n, False)])
    topp = d.horn(*spets)
    for i in range(led):
        for j in range(n):
            k = (j + 1) % n
            h = [ringar[i][j], ringar[i][k]] + ([ringar[i + 1][k], ringar[i + 1][j]] if i + 1 < led else [topp])
            d.yta(h, ruta(ruta_))


GANG = (0, -0.02, 0.02)  # käkens gångjärn


def kake(mat):
    d = Del()

    def under(u, v):
        z = langs(0.13 + v * 0.855)
        w, m, h = mjuk(z, Z, BREDD) * 0.93 * V.get("bredd", 1), mjuk(z, Z, MUN) - 0.004, mjuk(z, Z, HAKA)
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
            x = mjuk(z, Z, BREDD) * 0.74 * V.get("bredd", 1)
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


def oga_x():
    return OGA_X * V.get("bredd", 1)


def oga(mat, s):
    d = Del()
    for s in (s,):
        blind = V.get("arr") and s > 0
        klot(d, (s * oga_x(), OGA_Y, OGA_Z), (0.040, 0.040, 0.044), ruta(BLIND if blind else OGA), 12, 8)
        if blind:
            continue
        # Springan till pupill, utanpå ögat och lite framåt.
        rikt = np.array([s * 0.80, 0.10, 0.59])
        rikt /= np.linalg.norm(rikt)
        sida = np.cross([0, 1, 0], rikt)
        sida /= np.linalg.norm(sida)
        upp = np.cross(rikt, sida)
        c = np.array([s * oga_x(), OGA_Y, OGA_Z])
        kant = []
        for a in np.linspace(0, 2 * math.pi, 10, False):
            q = rikt + sida * 0.20 * math.cos(a) + upp * 0.80 * math.sin(a)
            kant.append(d.horn(*(c + q / np.linalg.norm(q) * 0.0455)))
        d.yta(kant, ruta(PUPILL))
    return d.objekt("oga1" if s > 0 else "oga0", mat)


def lock(mat, s):
    d = Del()
    for s in (s,):
        klot(d, (s * (oga_x() - 0.001), OGA_Y, OGA_Z), (0.042, 0.041, 0.046), (0.27, 0.66), 12, 8)
        # Den slutna springan
        for i in range(8):
            def q(a, h):
                v = np.array([s * math.cos(a), h, math.sin(a)])
                return d.horn(*(np.array([s * oga_x(), OGA_Y, OGA_Z]) + v * np.array([0.0445, 0.0445, 0.0485])))
            a0, a1 = (-0.9 + i * 0.28), (-0.9 + (i + 1) * 0.28)
            dj = lambda a: -0.30 + 0.20 * ((a - 0.2) / 1.1) ** 2
            h = [q(a0, dj(a0) - 0.07), q(a1, dj(a1) - 0.07), q(a1, dj(a1) + 0.07), q(a0, dj(a0) + 0.07)]
            d.yta(h if s < 0 else h[::-1], ruta(LOCK))
    return d.objekt("lock1" if s > 0 else "lock0", mat)


# ---- Kroppen: ringarna på guldhögen, som orm() i modeller.ts ----

def kurva():
    """Punkter med lika långt emellan, från svansen till halsen."""
    u = np.linspace(0, 1, 2001)
    r = 0.98 - 0.62 * u
    a = math.pi * 0.25 + u * 4 * math.pi
    p = np.stack([np.sin(a) * r, 0.03 + np.maximum(0, 0.47 * (0.92 - r)) + 0.12, np.cos(a) * r], 1)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
    return lambda f: np.array([np.interp(f * s[-1], s, p[:, i]) for i in range(3)]), s[-1]


def tjock(u):
    k = 0.2 + 0.8 * math.sin(min(1, u * 1.6) * math.pi * 0.5) - 0.15 * max(0, u - 0.8) / 0.2
    return 0.13 * k * (0.35 + 0.65 * min(1, u / 0.06))  # svansen smalnar till en spets


PUNKT, LANGD = kurva()


def ram(u):
    t = PUNKT(min(1, u + 0.002)) - PUNKT(max(0, u - 0.002))
    t /= np.linalg.norm(t)
    sida = np.cross(t, [0, 1, 0])
    sida /= np.linalg.norm(sida)
    return PUNKT(u), sida, np.cross(sida, t)


def pa_kroppen(u, v, ut=1.0):
    """Punkten på skinnet: u runt (0,5 är ryggen) och v längs."""
    c, sida, upp = ram(v)
    a = 2 * math.pi * u
    r = tjock(v) * ut * V.get("tjock", 1)
    return tuple(c + sida * math.sin(a) * r - upp * math.cos(a) * r * 0.8)


def kropp(mat):
    d = Del()
    rutnat(d, pa_kroppen, lambda u, v: (u, v * round(LANGD)), 14, 170, vand=True)
    return d.objekt("kropp", mat)


def hals(mat):
    """Halsen är en enhet lång; koden sträcker den. Ryggen är bakåt."""
    d = Del()
    ut = np.array([math.sqrt(0.5), 0, math.sqrt(0.5)])
    sida = np.array([math.sqrt(0.5), 0, -math.sqrt(0.5)])

    def p(u, v):
        a = 2 * math.pi * u
        r = 0.112 - 0.014 * v
        return tuple((ut * math.cos(a) + sida * math.sin(a)) * r + np.array([0, v, 0]))
    rutnat(d, p, lambda u, v: (u, v), 14, 4)
    return d.objekt("hals", mat)


def pynt(mat):
    """Det som sitter på kroppen: taggar, eller mynt och mossa i fjällen."""
    d = Del()
    slump = np.random.default_rng(7)
    if V.get("taggar"):
        for i in range(44):
            v = 0.07 + i * 0.0205
            h = 0.05 + 0.055 * math.sin(math.pi * min(1, v * 1.1))
            a = np.array(pa_kroppen(0.5, v, 0.9))
            b_ = np.array(pa_kroppen(0.5, max(0, v - 0.014), 1)) + [0, h, 0]
            horn(d, a, b_, 0.020, HORN, 5, 3)
    if V.get("mynt"):
        for _ in range(26):
            v, u = slump.uniform(0.2, 0.97), 0.5 + slump.uniform(-0.24, 0.24)
            c = np.array(pa_kroppen(u, v, 1.0))
            mitt = ram(v)[0]
            n = (c - mitt) / np.linalg.norm(c - mitt) + slump.normal(0, 0.22, 3)
            n /= np.linalg.norm(n)
            a = np.cross(n, [0.3, 0.1, 0.9])
            a /= np.linalg.norm(a)
            e = np.cross(n, a)
            ring = lambda k: [d.horn(*(c + n * k + (a * math.cos(x) + e * math.sin(x)) * 0.036)) for x in np.linspace(0, 2 * math.pi, 9, False)]
            under, over = ring(-0.004), ring(0.011)
            d.yta(over, ruta(GULD))
            for i in range(9):
                j = (i + 1) % 9
                d.yta([under[i], under[j], over[j], over[i]], ruta(GULD))
        for _ in range(34):
            v, u = slump.uniform(0.15, 0.95), 0.5 + slump.uniform(-0.13, 0.13)
            r = slump.uniform(0.018, 0.036)
            klot(d, pa_kroppen(u, v, 0.98), (r, r * 0.6, r), ruta(MOSSA), 6, 4)
    return d.objekt("pynt", mat) if d.p else None


def material(namn, b):
    mat = bpy.data.materials.new(namn)
    mat.use_nodes = True
    nt = mat.node_tree
    tx = nt.nodes.new("ShaderNodeTexImage")
    tx.image = b
    nt.links.new(tx.outputs["Color"], next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED").inputs["Base Color"])
    return mat


def main():
    global V
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for id_, v in VARIANTER.items():
        V = v
        huvud = material(id_ + " huvud", bild_huvud(id_ + "_huvud"))
        skinn = material(id_ + " kropp", bild_kropp(id_ + "_kropp"))
        delar = [f(huvud) for f in (skalle, kake, tunga, pynt)] + [f(huvud, s) for f in (oga, lock) for s in (-1, 1)] + [f(skinn) for f in (kropp, hals)]
        delar = [o for o in delar if o]
        samling = bpy.data.collections.new(id_)
        bpy.context.scene.collection.children.link(samling)
        bpy.ops.object.select_all(action="DESELECT")
        for o in delar:
            o.data.calc_loop_triangles()
            o.name = id_ + "_" + o.name.split(".")[0]
            samling.objects.link(o)
            bpy.context.scene.collection.objects.unlink(o)
            o.select_set(True)
        if id_ == VALD:
            bpy.ops.export_scene.gltf(filepath=str(HAR.parents[1] / "klient/public/modeller/ormen.glb"), export_format="GLB", export_yup=True, export_animations=False, use_selection=True)
        print("ORM", id_, sum(len(o.data.loop_triangles) for o in delar), "trianglar")
    bpy.ops.wm.save_as_mainfile(filepath=str(HAR / "orm.blend"))


main()
