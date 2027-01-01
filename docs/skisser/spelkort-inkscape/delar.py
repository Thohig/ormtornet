"""Delarna som motiven i rita.py är byggda av: linjer, mynt, slingor, valv,
händer, vapen. Allt ritas i rutan 0-100, med en mörk kant, en grundton, en
skugga och en ljus linje."""
import math

INK = "#2a1e12"
BRUN, LBRUN, MBRUN = "#6b4a24", "#a8823a", "#4a3018"
STEN, MSTEN, LSTEN = "#8a7f6e", "#5f564a", "#b3a78f"
JARN, LJARN, STAL = "#4a4844", "#8f8b84", "#c9c5bb"
GULD, MGULD, KGULD, LGULD = "#d9a63a", "#a87a22", "#6a4a12", "#f4d684"
GRON, MGRON, LGRON = "#5b6b34", "#3c4a24", "#8a9a52"
ROD, BEN, MBEN = "#8a2a18", "#e6dcc4", "#b8ab8c"
SVART, GUL, HUD = "#140e09", "#ffd23a", "#b98a62"


def n(v):
    t = f"{v:.1f}"
    return t[:-2] if t.endswith(".0") else t


def attr(**k):
    return "".join(f' {a.replace("_", "-")}="{v}"' for a, v in k.items() if v is not None)


def P(d, f="none", s=INK, w=1.4, **k):
    """En yta med kant."""
    if s is None:
        return f"<path{attr(d=d, fill=f, **k)}/>"
    return f'<path{attr(d=d, fill=f, stroke=s, stroke_width=w, stroke_linejoin="round", stroke_linecap="round", **k)}/>'


def F(d, f, **k):
    """En yta utan kant."""
    return P(d, f, None, **k)


def L(d, c=INK, w=1.4, **k):
    return P(d, "none", c, w, **k)


def R(d, c, w, kant=2.6):
    """En tjock linje med mörk kant: ben, rep, fingrar, stavar."""
    return L(d, INK, w + kant) + L(d, c, w)


def E(x, y, rx, ry, f="none", s=INK, w=1.4, **k):
    if s is None:
        return f"<ellipse{attr(cx=x, cy=y, rx=rx, ry=ry, fill=f, **k)}/>"
    return f"<ellipse{attr(cx=x, cy=y, rx=rx, ry=ry, fill=f, stroke=s, stroke_width=w, **k)}/>"


def C(x, y, r, f="none", s=INK, w=1.4, **k):
    return E(x, y, r, r, f, s, w, **k)


def G(inre, x=0, y=0, skala=1, vrid=0, sx=None, **k):
    t = f"translate({n(x)} {n(y)})"
    if vrid:
        t += f" rotate({vrid})"
    if sx is not None:
        t += f" scale({sx} {skala})"
    elif skala != 1:
        t += f" scale({skala})"
    return f"<g{attr(transform=t, **k)}>{inre}</g>"


def spegla(inre, x=50):
    return inre + f'<g transform="translate({2 * x} 0) scale(-1 1)">{inre}</g>'


LJUS = '<circle cx="50" cy="52" r="38" fill="#fff6dc" opacity="0.35"/>'


def skugga(x=50, y=86, rx=34, ry=6):
    return E(x, y, rx, ry, INK, None, opacity=0.2)


def panel(c="#1e1610", op=None):
    return f"<rect{attr(x=4, y=4, width=92, height=92, rx=6, fill=c, opacity=op)}/>"


def vagg(y0=6, y1=94, c=STEN, op=0.3):
    """En mur av block: en enda yta, med några block mörkare."""
    a = b = ""
    y, rad = y0, 0
    while y < y1 - 3:
        h = min(13, y1 - y)
        x = 6
        for i, w in enumerate(([28, 22, 34] if rad % 2 else [16, 30, 24, 12])):
            w = min(w, 94 - x)
            d = f"M{x} {y}h{w}v{n(h)}h-{w}z"
            if (rad * 3 + i) % 5 == 1:
                b += d
            a += d
            x += w + 2
        y += 15
        rad += 1
    return F(a, c, opacity=op) + F(b, INK, opacity=0.1)


def valv(x=50, w=50, topp=18, botten=92, inne=SVART):
    """En välvd öppning med en krans av stenar. Inne är öppningens färg."""
    r = w / 2
    d = f"M{n(x - r)} {botten}V{n(topp + r)}a{n(r)} {n(r)} 0 0 1 {w} 0V{botten}"
    return F(d + "Z", inne) + P(d, "none", INK, 8.5) + P(d, "none", STEN, 6) + \
        f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="6" stroke-dasharray="1 8.5"/>'


def mynt(x, y, rx=9, k=None):
    ry, h = rx * 0.44, rx * 0.33
    return P(f"M{n(x - rx)} {n(y)}v{n(h)}a{n(rx)} {n(ry)} 0 0 0 {n(2 * rx)} 0v-{n(h)}", MGULD, KGULD, 1) + \
        E(n(x), n(y), n(rx), n(ry), GULD, KGULD, 1) + \
        L(f"M{n(x - rx * .55)} {n(y - ry * .25)}a{n(rx * .6)} {n(ry * .55)} 0 0 1 {n(rx * .8)} {n(-ry * .25)}", LGULD, 1)


def mynten(punkter, rx=9):
    return "".join(mynt(x, y, rx) for x, y in punkter)


def hog(x=50, y=86, b=34, h=14):
    """En guldhög: en enda yta med några mynt överst, för bilder där guldet är bakgrund."""
    d = f"M{n(x - b)} {y}C{n(x - b * .8)} {n(y - h * .5)} {n(x - b * .4)} {n(y - h)} {x} {n(y - h)}C{n(x + b * .4)} {n(y - h)} {n(x + b * .8)} {n(y - h * .5)} {n(x + b)} {y}Z"
    m = [(x - b * .55, y - h * .35), (x + b * .5, y - h * .4), (x - b * .1, y - h * .75), (x + b * .15, y - h * .25), (x - b * .8, y - 1), (x + b * .82, y - 1)]
    return P(d, MGULD, KGULD, 1.2) + mynten(m, 6)


def stjarna(x, y, r=7, c="#fff0b0"):
    a = r * .25
    return P(f"M{n(x)} {n(y - r)}L{n(x + a)} {n(y - a)}L{n(x + r)} {n(y)}L{n(x + a)} {n(y + a)}L{n(x)} {n(y + r)}L{n(x - a)} {n(y + a)}L{n(x - r)} {n(y)}L{n(x - a)} {n(y - a)}Z", c, "#c9952e", .6)


def laga(x, y, h):
    """En låga med foten i (x, y)."""
    def ett(s, c, kant):
        H = h * s
        return P(f"M{n(x)} {n(y - H)}C{n(x + H * .12)} {n(y - H * .7)} {n(x + H * .36)} {n(y - H * .55)} {n(x + H * .32)} {n(y - H * .26)}C{n(x + H * .28)} {n(y)} {n(x - H * .28)} {n(y)} {n(x - H * .32)} {n(y - H * .26)}C{n(x - H * .34)} {n(y - H * .45)} {n(x - H * .2)} {n(y - H * .5)} {n(x - H * .18)} {n(y - H * .66)}C{n(x - H * .06)} {n(y - H * .6)} {n(x - H * .04)} {n(y - H * .8)} {n(x)} {n(y - H)}Z", c, kant, 1.2)
    return ett(1, "#e8822a", "#8a3a14") + ett(.68, "#f6b83a", None) + ett(.36, "#fff0b0", None)


# ---- Slingrande kroppar ----

def _spline(pts, k=12):
    q = [pts[0]] + pts + [pts[-1]]
    ut = []
    for i in range(len(pts) - 1):
        a, b, c, d = q[i:i + 4]
        for j in range(k):
            t = j / k
            ut.append(tuple(.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3) for m in (0, 1)))
    return ut + [pts[-1]]


def _mjuk(p):
    s = ""
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        s += "C" + " ".join(n(v) for v in (b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, *c))
    return s


def langs(pts, m):
    """m + 1 punkter jämnt längs en mjuk bana, med normalen i varje."""
    q = _spline(pts)
    langd = [0]
    for a, b in zip(q, q[1:]):
        langd.append(langd[-1] + math.dist(a, b))
    ut = []
    for i in range(m + 1):
        l = i / m * langd[-1]
        j = next((k for k, v in enumerate(langd) if v >= l - 1e-6), len(q) - 1)
        a, b = q[max(0, j - 1)], q[min(len(q) - 1, j + 1)]
        h = math.dist(a, b) or 1
        ut.append((q[j][0], q[j][1], -(b[1] - a[1]) / h, (b[0] - a[0]) / h))
    return ut


def kropp(pts, bredd, c, ljus=None, m=14, kant=INK, w=1.4, sida=1):
    """En kropp från svansen (första punkten) till nacken, bredd i nacken."""
    def yta(lo, hi, m, slut):
        q = langs(pts, m)[:slut]
        A, B = [], []
        for i, (x, y, nx, ny) in enumerate(q):
            r = (.3 + bredd * min(1, i / m * 1.9) ** .7) / 2
            A.append((x + nx * r * hi, y + ny * r * hi))
            B.append((x + nx * r * lo, y + ny * r * lo))
        B.reverse()
        return f"M{n(A[0][0])} {n(A[0][1])}" + _mjuk(A) + f"L{n(B[0][0])} {n(B[0][1])}" + _mjuk(B) + "Z"
    s = P(yta(-1, 1, m, m + 1), c, kant, w)
    if ljus:
        a, b = (.25, .65) if sida > 0 else (-.65, -.25)
        s += F(yta(a, b, m, m), ljus, opacity=.9)
    return s


def ormhuvud(x, y, skala=1, c=GRON, ljus=LGRON, oga="oppet", vrid=0, flip=False, kant=INK):
    """Ormens huvud från sidan, nosen åt vänster."""
    s = P("M20 -7C10 -14 -4 -13 -13 -8C-20 -5 -24 -1 -23 3C-18 8 -6 9 4 8C12 8 18 7 22 4Z", c, kant, 1.4)
    s += F("M14 -8C6 -12 -4 -11 -11 -7C-4 -8 6 -8 14 -8Z", ljus) + L("M-22 3C-13 5 -4 5 4 1", kant, 1.2) + C(-19, -1, .9, kant, None)
    if oga == "slutet":
        s += L("M-9 -4q4 3.5 8 0", kant, 1.5)
    elif oga == "glant":
        s += P("M-9 -3.5Q-5 -6.500 -1 -3.5Q-5 -2 -9 -3.5Z".replace("6.500", "6.5"), GUL, kant, 1) + L("M-5 -5v2", kant, 1)
    else:
        s += P("M-10 -4C-8 -8.5 -2 -8.5 0 -4C-3 -1.5 -7 -1.5 -10 -4Z", GUL, kant, .8) + L("M-5 -6.5v4", kant, 1.4)
    return G(s, x, y, skala, vrid, sx=-skala if flip else None)


def slingor(c, ljus, x=50, y=78, n_=3, b=13):
    """En hoprullad orm: ringar som ligger på varandra."""
    s = ""
    for i in range(n_):
        rx, ry, cy = 34 - i * 8.5, 12 - i * 2.8, y - i * 11
        for w, f, da in ((b + 2.8, INK, None), (b, c, None)):
            s += E(x, n(cy), n(rx), n(ry), "none", f, w)
        s += f'<ellipse{attr(cx=x, cy=n(cy), rx=n(rx), ry=n(ry), fill="none", stroke=ljus, stroke_width=2, stroke_dasharray="2 3.5")}/>'
    return s


def fjall(rader, w=8, c=INK, op=.5, sw=1):
    """Fjäll: rader är (y, x från, antal)."""
    d = "".join(f"M{n(x)} {n(y)}" + f"q{n(w / 2)} {n(w * .7)} {w} 0" * k for y, x, k in rader)
    return L(d, c, sw, opacity=op)


# ---- Folk, ben och händer ----

def figur(x, y, h=40, c=BRUN, kant=INK, ansikte=SVART):
    """En vandrare i kåpa, foten i (x, y)."""
    s = P("M0 -40C7 -40 10 -34 8 -28C13 -22 15 -8 15 0H-15C-15 -8 -13 -22 -8 -28C-10 -34 -7 -40 0 -40Z", c, kant, 1.4)
    s += F("M4 -27C9 -20 11 -8 11 -1H15C15 -8 13 -22 8 -28Z", INK, opacity=.3) + E(0, -31, 4.6, 5.6, ansikte, None) + L("M-2 -22C-4 -14 -4 -8 -5 -1", kant, 1, opacity=.5)
    return G(s, x, y, n2(h / 40))


def n2(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def skalle(x, y, skala=1, c=BEN):
    s = P("M0 -18C-13 -18 -18 -9 -17 0C-17 6 -13 9 -10 11V18H10V11C13 9 17 6 17 0C18 -9 13 -18 0 -18Z", c)
    s += F("M8 -15C15 -11 16 2 10 10V18H5C8 8 11 -4 8 -15Z", MBEN)
    s += E(-7, 0, 4.6, 5.2, SVART, None) + E(7, 0, 4.6, 5.2, SVART, None) + F("M0 5l-2.5 5h5z", SVART) + L("M-5 18v-5M0 18v-5M5 18v-5", INK, 1.2)
    return G(s, x, y, skala)


def hand(x, y, skala=1, vrid=0, c=HUD, arm=BRUN, flip=False, lang=44):
    """En hand som griper nedåt, med ärm. Handleden uppåt."""
    s = R("M-13 0C-16 8 -14 15 -9 19", c, 6.5) + R("M-4.5 4C-6 12 -5 18 -2 23", c, 6.5) + R("M4.5 4C5 12 6 18 6 23", c, 6.5) + R("M12 1C15 8 15 14 13 19", c, 6) + R("M13 -10C20 -6 23 1 21 8", c, 6)
    s += P("M-10 -24C-13 -16 -18 -8 -16 0C-15 6 -8 8 0 8C8 8 15 6 16 0C18 -6 12 -16 10 -24Z", c) + F("M-15.500 1C-13 6 -8 7 0 7C8 7 14 5 15.500 1L12 -1H-12Z".replace(".500", ".5"), c)
    s += L("M-8 -3q2 2 4 0M1 -2q2 2 4 0M8 -4q2 2 4 0", INK, 1, opacity=.6)
    if arm:
        s += P(f"M-13 -{lang}L-15 -22C-8 -18 8 -18 15 -22L13 -{lang}Z", arm) + L("M-14 -27C-7 -23 7 -23 14 -27", INK, 1, opacity=.6)
    return G(s, x, y, skala, vrid, sx=-skala if flip else None)


# ---- Saker ----

def svard(x=50, y=50, vrid=40, skala=1, klinga=STAL, parer=JARN, grepp=BRUN, extra=""):
    """Ett svärd med spetsen uppåt, 88 långt, kring (x, y)."""
    s = P("M0 -46L5 -38V20H-5V-38Z", klinga) + F("M0 -44L4 -37.5V19H0Z", INK, opacity=.22) + L("M-2.500 -36V14".replace(".500", ".5"), "#ffffff", 1, opacity=.7)
    s += R("M0 26V38", grepp, 5) + L("M-2 29l4 2M-2 33l4 2", INK, .9) + R("M-13 22Q0 18 13 22", parer, 4.5) + C(0, 41, 4, parer) + extra
    return G(s, x, y, skala, vrid)


def klocka(x=50, y=46, skala=1, c=MGULD, ljus=GULD, vrid=0, klapp=True):
    s = R("M-5 -23a5 5 0 0 1 10 0", JARN, 3)
    if klapp:
        s += L("M0 12v10", INK, 2.4) + C(0, 25, 4.4, JARN)
    s += P("M-22 18C-15 12 -15 -2 -12 -12C-9 -21 9 -21 12 -12C15 -2 15 12 22 18Z", c) + F("M-15 13C-11 6 -11 -4 -8 -12C-7 -15 -4 -17 -2 -17C-5 -8 -6 4 -7 13Z", ljus)
    s += P("M-23 18C-10 14.5 10 14.5 23 18C10 22 -10 22 -23 18Z", ljus) + L("M-12.5 2Q0 5 12.5 2M-13 6Q0 9 13 6", INK, 1, opacity=.55)
    return G(s, x, y, skala, vrid)


def pung(x=50, y=60, skala=1, c=BRUN, mork=MBRUN):
    s = P("M-7 -15L-12 -26Q-4 -22 0 -25Q5 -21 12 -26L7 -15Z", c) + P("M-7 -15C-22 -6 -28 12 -20 21C-12 27 12 27 20 21C28 12 22 -6 7 -15Z", c)
    s += F("M9 -12C18 -2 19 12 9 24C14 24 18 23 20 21C27 12 22 -5 9 -12Z", mork) + L("M-15 2C-17 8 -17 12 -15 16", "#c89a5a", 2, opacity=.7)
    s += R("M-8 -15Q0 -11 8 -15", LBRUN, 2.4) + L("M5 -13q7 3 6 9", INK, 2)
    return G(s, x, y, skala)


def sten(x, y, w, h, c=STEN, vrid=0):
    return G(P(f"M0 2Q0 0 2 0H{w - 2}Q{w} 0 {w} 2V{h - 2}Q{w} {h} {w - 2} {h}H2Q0 {h} 0 {h - 2}Z", c, INK, 1.2) + L(f"M3 2.5H{n(w * .6)}", LSTEN, 1.2), x, y, 1, vrid)


def spricka(d, w=4, c=SVART):
    return L(d, INK, w + 2, opacity=.35) + L(d, c, w)


def z(x, y, c=BRUN):
    def ett(x, y, s):
        return f"M{n(x)} {n(y)}h{n(s)}l-{n(s)} {n(s)}h{n(s)}"
    return L(ett(x, y, 7) + ett(x + 9, y - 9, 5) + ett(x + 15, y - 16, 3.5), c, 1.8)


def ljud(x, y, c=BRUN, rs=(28, 35)):
    d = ""
    for r in rs:
        a, b = r * .87, r * .5
        d += f"M{n(x - a)} {n(y - b)}A{r} {r} 0 0 0 {n(x - a)} {n(y + b)}M{n(x + a)} {n(y - b)}A{r} {r} 0 0 1 {n(x + a)} {n(y + b)}"
    return L(d, c, 1.8, opacity=.75)
