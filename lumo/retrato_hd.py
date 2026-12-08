"""Lumo en alta definición (72x72): sombreado por volumen, luz cálida del farol,
luz de contorno fría, oclusión entre capas, dithering y contorno selectivo."""
import math
import numpy as np
from PIL import Image, ImageDraw

S = 72
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .5

# Rampas de color (oscuro -> claro) con desplazamiento de tono
RAMPS = {
    'cloak': [(16, 16, 36), (22, 34, 58), (30, 56, 78), (42, 84, 98), (62, 118, 116), (100, 154, 130), (168, 196, 148)],
    'fur':   [(58, 40, 62), (104, 84, 98), (160, 138, 136), (208, 190, 170), (236, 224, 200), (255, 248, 228)],
    'wing':  [(44, 30, 72), (78, 58, 116), (120, 98, 164), (168, 148, 210), (210, 196, 236)],
    'spot':  [(30, 18, 44), (60, 36, 70), (96, 60, 96)],
    'rust':  [(56, 22, 36), (104, 38, 44), (162, 66, 54), (208, 104, 70), (238, 156, 98)],
    'brass': [(38, 22, 26), (80, 50, 36), (136, 90, 50), (192, 142, 70), (238, 202, 118)],
    'ant':   [(64, 46, 50), (126, 102, 84), (196, 174, 138), (236, 222, 186)],
    'void':  [(8, 6, 16), (14, 9, 26), (24, 15, 38), (40, 22, 44)],
}
WARM = np.array([255, 178, 96])
LIGHT = np.array([57.0, 56.0, 14.0])        # posición del sol-llama dentro del farol


def mask_from(draw_fn):
    im = Image.new('L', (S, S), 0)
    draw_fn(ImageDraw.Draw(im))
    return np.array(im) > 0


def distance(mask):
    """Distancia chamfer al borde de la máscara."""
    INF = 999.0
    d = np.where(mask, INF, 0.0)
    for _ in range(2):
        for y in range(S):
            for x in range(S):
                if d[y, x]:
                    for dy, dx, w in ((-1, 0, 1), (0, -1, 1), (-1, -1, 1.4), (-1, 1, 1.4)):
                        yy, xx = y + dy, x + dx
                        v = d[yy, xx] + w if 0 <= yy < S and 0 <= xx < S else w
                        d[y, x] = min(d[y, x], v)
        for y in range(S - 1, -1, -1):
            for x in range(S - 1, -1, -1):
                if d[y, x]:
                    for dy, dx, w in ((1, 0, 1), (0, 1, 1), (1, 1, 1.4), (1, -1, 1.4)):
                        yy, xx = y + dy, x + dx
                        v = d[yy, xx] + w if 0 <= yy < S and 0 <= xx < S else w
                        d[y, x] = min(d[y, x], v)
    return d


class Canvas:
    def __init__(self):
        self.mat = np.full((S, S), '', dtype=object)
        self.z = np.full((S, S), -1)
        self.h = np.zeros((S, S))
        self.layer = 0

    def add(self, mask, mat, radius=6.0, bump=None):
        d = distance(mask)
        h = np.sqrt(np.clip(d / radius, 0, 1)) * radius
        if bump is not None:
            h = h + bump
        sel = mask
        self.mat[sel] = mat if isinstance(mat, str) else mat[sel]
        self.h[sel] = h[sel]
        self.z[sel] = self.layer
        self.layer += 1


def ellipse(cx, cy, rx, ry):
    return lambda d: d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)


def poly(pts):
    return lambda d: d.polygon(pts, fill=255)


def build(blink=False):
    c = Canvas()
    yy, xx = np.mgrid[0:S, 0:S]

    # Alas (detrás)
    wl = mask_from(poly([(3, 44), (7, 34), (14, 33), (20, 42), (20, 62), (10, 66), (3, 58)]))
    wr = mask_from(poly([(54, 40), (62, 33), (69, 38), (70, 50), (64, 60), (56, 56)]))
    c.add(wl | wr, 'wing', 8)
    spot = (((xx - 10) ** 2 + (yy - 49) ** 2) <= 10) | (((xx - 64) ** 2 + (yy - 44) ** 2) <= 6)
    wd = distance(wl | wr)
    veins = mask_from(lambda d: [d.line((19, 52, ex, ey), fill=255) for ex, ey in ((4, 46), (8, 36), (15, 34), (6, 62))]
                      + [d.line((56, 50, ex, ey), fill=255) for ex, ey in ((62, 34), (69, 42), (65, 58))])
    c.mat[(wl | wr) & (((wd > 1) & (wd <= 2.2)) | veins)] = 'spot'
    c.mat[spot & (wl | wr)] = 'spot'
    dotc = (((xx - 10) ** 2 + (yy - 49) ** 2) <= 2) | (((xx - 64) ** 2 + (yy - 44) ** 2) <= 1)
    c.mat[dotc & (wl | wr)] = 'fur'

    # Cuerpo / capa con pliegues
    body = mask_from(poly([(9, 72), (12, 60), (20, 50), (50, 50), (60, 60), (63, 72)]))
    folds = 1.4 * np.sin(xx * .7 + yy * .15) * (yy > 56)
    c.add(body, 'cloak', 8, folds)

    # Bufanda con rayas y cola colgante
    scarf = mask_from(lambda d: (d.polygon([(15, 55), (24, 50), (48, 50), (57, 55), (55, 60), (46, 57), (26, 57), (17, 61)], fill=255),
                                 d.polygon([(20, 58), (27, 57), (29, 70), (22, 71)], fill=255)))
    stripes = np.where(((xx + yy // 2) // 3) % 2 == 0, 'rust', 'fur').astype(object)
    c.add(scarf, stripes, 3)

    # Collar de pelusa (polilla)
    fur = mask_from(lambda d: [d.ellipse((x - r, y - r, x + r, y + r), fill=255)
                               for x, y, r in ((21, 47, 5), (27, 49, 5), (33, 50, 5), (39, 50, 5), (45, 49, 5), (50, 47, 4), (16, 44, 3), (54, 44, 3))])
    c.add(fur, 'fur', 5, 1.2 * np.sin(xx * 1.3) * np.cos(yy * 1.1))

    # Capucha con punta caída hacia atrás
    hood = mask_from(lambda d: (d.ellipse((14, 13, 54, 49), fill=255),
                                d.polygon([(16, 26), (17, 15), (21, 8), (26, 4), (31, 4), (35, 8), (42, 15)], fill=255)))
    c.add(hood, 'cloak', 10)

    # Abertura de la cara (vacío)
    face = mask_from(ellipse(39, 32, 12, 10))
    c.add(face, 'void', 6)
    c.h[face] = -c.h[face] * .5  # hundido

    # Ojos
    eyes = []
    for ex, ey, rx, ry in ((34, 32, 4.4, 4.6), (44, 32, 3.6, 4.4)):
        e = ((xx - ex) / rx) ** 2 + ((yy - ey) / ry) ** 2
        eyes.append((ex, ey, e))
    # Antenas plumosas
    ant = np.zeros((S, S), bool)
    antd = np.zeros((S, S), bool)
    for p0, p1, p2 in (((28, 9), (24, 2), (16, 2)), ((37, 11), (44, 2), (54, 3))):
        prev = None
        for i in range(41):
            t = i / 40
            x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0]
            y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]
            xi, yi = int(round(x)), int(round(y))
            ant[yi, xi] = True
            if prev and i % 3 == 0 and 0.2 < t < .97:
                dx, dy = x - prev[0], y - prev[1]
                n = math.hypot(dx, dy) or 1
                px_, py_ = -dy / n, dx / n
                for s in (1, -1):
                    for k in (1, 2):
                        bx, by = int(round(x + s * px_ * k - dx / n * k * .6)), int(round(y + s * py_ * k - dy / n * k * .6))
                        if 0 <= bx < S and 0 <= by < S:
                            antd[by, bx] = True
            prev = (x, y)
    c.add(ant, 'ant', 1)
    sel = antd & (c.z < c.layer - 1)
    c.mat[sel] = 'ant'
    c.z[sel] = c.layer
    c.layer += 1

    # Brazo y manopla
    arm = mask_from(poly([(47, 66), (50, 55), (55, 47), (60, 48), (58, 56), (54, 66)]))
    c.add(arm, 'cloak', 4)
    mit = mask_from(ellipse(57, 45, 3.5, 3))
    c.add(mit, 'rust', 3, 0.5 * ((xx + yy) % 2))

    # Farol
    ring = mask_from(lambda d: d.ellipse((54, 38, 60, 44), outline=255))
    cap = mask_from(poly([(53, 47), (56, 44), (59, 44), (62, 47)]))
    frame = mask_from(lambda d: d.rectangle((52, 47, 63, 64), fill=255))
    base = mask_from(lambda d: d.rectangle((51, 64, 64, 66), fill=255))
    c.add(ring | cap | frame | base, 'brass', 2)
    glass = mask_from(lambda d: d.rectangle((54, 49, 61, 62), fill=255))
    c.mat[glass] = 'glass'
    c.mat[glass & (xx == 57) & (yy % 1 == 0)] = 'brass'
    c.mat[(xx == 57) & glass & ((yy < 52) | (yy > 59))] = 'brass'
    return c, eyes, face, glass, blink


def render(blink=False, flick=0.0):
    c, eyes, face, glass, _ = build(blink)
    yy, xx = np.mgrid[0:S, 0:S]
    # normales desde el mapa de alturas
    hs = c.h.copy()
    for _ in range(2):
        p = np.pad(hs, 1, mode='edge')
        hs = sum(p[1 + dy:S + 1 + dy, 1 + dx:S + 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1)) / 9
        hs = np.where(c.mat != '', hs, hs)
    gy, gx = np.gradient(hs)
    N = np.dstack([-gx, -gy, np.ones((S, S)) * .9])
    N /= np.linalg.norm(N, axis=2, keepdims=True)

    out = np.zeros((S, S, 3))
    # fondo: damero apagado + halo cálido del farol en bandas con dithering
    chk = ((xx // 8 + yy // 8) % 2).astype(float)
    bg = np.array([62, 40, 82]) * (1 - chk[..., None]) + np.array([74, 48, 96]) * chk[..., None]
    dist = np.hypot(xx - LIGHT[0], yy - LIGHT[1])
    halo = np.clip(1 - dist / (40 + 3 * flick), 0, 1) ** 1.6 + BAYER[yy % 4, xx % 4] * .12
    halo = np.floor(halo * 4) / 4
    bg = bg + (np.array([200, 90, 80]) - bg) * (halo[..., None] * .45)
    out[:] = bg

    Lp = np.dstack([LIGHT[0] - xx, LIGHT[1] - yy, LIGHT[2] - c.h])
    dl = np.linalg.norm(Lp, axis=2)
    Lp /= dl[..., None]
    warm = np.clip((N * Lp).sum(2), 0, 1) * np.clip(1.25 - dl / (44 + 3 * flick), 0, 1) ** 1.3 * 1.5
    key = np.clip((N * np.array([-.55, -.6, .58])).sum(2), 0, 1)
    rim = np.clip(-N[..., 0], 0, 1) * (1 - N[..., 2]) * 2.2

    for y in range(S):
        for x in range(S):
            m = c.mat[y, x]
            if not m:
                continue
            if m == 'glass':
                d = math.hypot(x - 57.5, y - 56)
                col = (255, 252, 230) if d < 2 else (255, 226, 130) if d < 3.6 else (255, 178, 70) if d < 5.5 + flick else (226, 120, 52)
                out[y, x] = col
                continue
            ramp = RAMPS[m]
            v = .1 + .6 * key[y, x] + .9 * warm[y, x] + .35 * rim[y, x]
            # oclusión: si un vecino está en una capa superior, sombra
            for dy, dx in ((-1, 0), (0, -1), (0, 1), (-2, 0)):
                yy2, xx2 = y + dy, x + dx
                if 0 <= yy2 < S and 0 <= xx2 < S and c.z[yy2, xx2] > c.z[y, x] and c.mat[yy2, xx2] not in ('ant',):
                    v -= .28
                    break
            v += BAYER[y % 4][x % 4] * (.0 if m == 'void' else .08)
            idx = int(np.clip(v, 0, .999) * len(ramp))
            col = np.array(ramp[idx], float)
            w = warm[y, x]
            if w > .35 and m != 'void':
                col = col + (WARM - col) * (.18 if w < .7 else .34)
            if rim[y, x] > .45 and m in ('cloak', 'wing', 'fur'):
                col = col + (np.array([150, 170, 230]) - col) * .25
            out[y, x] = col

    # ojos brillantes
    for i, (ex, ey, e) in enumerate(eyes):
        if blink:
            lid = (np.abs(yy - ey - 1) <= 0) & (e <= 1.6)
            out[lid] = (255, 190, 90)
            continue
        out[e <= 1.0] = (230, 110, 40)
        out[e <= .72] = (255, 170, 60)
        out[e <= .42] = (255, 222, 130)
        px, py = ex + (1 if i == 0 else .5), ey + .5
        pupil = (np.abs(xx - px) <= .6) & (np.abs(yy - py) <= 1.6)
        out[pupil & (e <= 1)] = (40, 16, 30)
        out[int(ey - 2), int(ex - 2)] = (255, 255, 245)
        out[int(ey - 2), int(ex - 1)] = (255, 250, 220)
        out[int(ey - 1), int(ex - 2)] = (255, 250, 220)
        out[int(ey + 2), int(ex + 2)] = (255, 236, 180)
    # resplandor de los ojos dentro de la capucha
    for ex, ey, e in eyes:
        g = face & (e > 1.0) & (e < 2.6) & ((xx + yy) % 2 == 0)
        out[g] = out[g] * .55 + np.array([130, 50, 40]) * .45

    # mechones del collar de pelusa: borde inferior de cada bucle más oscuro
    for fx, fy, r in ((21, 47, 5), (27, 49, 5), (33, 50, 5), (39, 50, 5), (45, 49, 5), (50, 47, 4)):
        dd = np.hypot(xx - fx, yy - fy)
        sel = (c.mat == 'fur') & (dd > r - 1.3) & (dd <= r + .5) & (yy > fy) & (c.z == c.z[fy + 3, fx])
        out[sel] = out[sel] * .72
        sel2 = (c.mat == 'fur') & (np.abs(dd - 2) < .5) & (yy < fy) & (xx < fx) & (c.z == c.z[fy + 3, fx])
        out[sel2] = out[sel2] * .7 + 255 * .3

    # puntadas en el borde de la capucha
    for k in range(0, 360, 22):
        a = math.radians(k)
        sx, sy = int(round(39 + 13.6 * math.cos(a))), int(round(32 + 11.6 * math.sin(a)))
        if c.mat[sy, sx] == 'cloak':
            out[sy, sx] = out[sy, sx] * .4 + np.array([220, 200, 160]) * .6

    # contorno exterior selectivo: cálido cerca del farol, frío lejos
    fig = c.mat != ''
    res = out.copy()
    for y in range(S):
        for x in range(S):
            if fig[y, x]:
                continue
            if any(0 <= y + dy < S and 0 <= x + dx < S and fig[y + dy, x + dx] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                near = math.hypot(x - LIGHT[0], y - LIGHT[1]) < 20
                res[y, x] = (70, 26, 30) if near else (10, 6, 20)
    # contorno interior en los bordes de capa (líneas de separación)
    for y in range(1, S - 1):
        for x in range(1, S - 1):
            if fig[y, x] and c.mat[y, x] not in ('glass',) and c.z[y - 1, x] > c.z[y, x] + 0 and c.mat[y - 1, x] in ('fur', 'cloak', 'rust') and c.mat[y, x] in ('cloak', 'wing'):
                res[y, x] = res[y, x] * .55
    # margen superior para que respiren las antenas
    PAD = 6
    full = np.zeros((S + PAD, S, 3))
    for y in range(PAD):
        for x in range(S):
            full[y, x] = (62, 40, 82) if ((x // 8 + (y - PAD) // 8) % 2 == 0) else (74, 48, 96)
            if y == PAD - 1 and fig[0, x]:
                full[y, x] = (10, 6, 20)
    full[PAD:] = res
    return Image.fromarray(full.clip(0, 255).astype(np.uint8))


def big(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


if __name__ == '__main__':
    base = render()
    base.save('lumo_hd_1x.png')
    big(base, 8).save('lumo_hd.png')
    seq = []
    for t in range(16):
        seq.append(big(render(blink=t in (9, 10), flick=(t * 7 % 5) / 4), 6))
    seq[0].save('lumo_hd_idle.gif', save_all=True, append_images=seq[1:], duration=[140] * 16, loop=0)
