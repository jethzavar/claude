"""Brumaria: escena animada con Lumo encendiendo faroles en el crepúsculo eterno."""
import math, random
from PIL import Image
from sprites import lumo_frame, scale, stamp, PAL

W, H = 192, 108
GROUND = 86
random.seed(7)

def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

SKY_TOP, SKY_MID, SKY_LOW = (18, 12, 38), (58, 34, 82), (150, 78, 98)
STARS = [(random.randrange(W), random.randrange(50)) for _ in range(45)]

def ridge(seed, base, amp, freq):
    r = random.Random(seed)
    ph = [r.random() * 6.28 for _ in range(3)]
    return [int(base + amp * (math.sin(x * freq + ph[0]) * .6 + math.sin(x * freq * 2.3 + ph[1]) * .3
                              + math.sin(x * freq * 5.1 + ph[2]) * .1)) for x in range(W)]

FAR = ridge(1, 58, 9, .03)
NEAR = ridge(2, 70, 6, .05)

# Faroles: x, se enciende en el cuadro n (None = ya encendido)
LAMPS = [(30, None), (100, 14), (168, 34)]

LAMP = [
    "..KKKKK..",
    ".KLLLLLK.",
    ".LxxxxxL.",
    ".LxxxxxL.",
    ".LxxxxxL.",
    ".KLLLLLK.",
    "...KLK...",
] + ["....P...."] * 18 + ["...KPK...", "..KLLLK.."]

TILE_TOP = [(48, 88, 72), (62, 110, 84), (40, 74, 62)]

def background(t):
    img = Image.new('RGBA', (W, H))
    px = img.load()
    for y in range(H):
        f = y / GROUND
        c = lerp(SKY_TOP, SKY_MID, min(f / .55, 1)) if f < .55 else lerp(SKY_MID, SKY_LOW, min((f - .55) / .45, 1))
        # dithering ordenado 2x2 para la transición
        for x in range(W):
            px[x, y] = c + (255,)
    # estrellas parpadeantes
    for i, (sx, sy) in enumerate(STARS):
        if (i + t // 3) % 7:
            px[sx, sy] = (230, 220, 255, 255) if i % 3 else (255, 200, 150, 255)
    # el sol apagado: disco oscuro con halo tenue
    cx, cy, r = 140, 30, 14
    for y in range(cy - r - 3, cy + r + 4):
        for x in range(cx - r - 3, cx + r + 4):
            d = math.hypot(x - cx, y - cy)
            if d <= r:
                px[x, y] = (34, 22, 48, 255) if (x + y) % 5 else (44, 30, 60, 255)
            elif d <= r + 1.3:
                px[x, y] = (200, 120, 110, 255)
            elif d <= r + 3 and (x + y + t) % 3 == 0:
                px[x, y] = (120, 70, 100, 255)
    # montañas
    for x in range(W):
        for y in range(FAR[x], GROUND):
            px[x, y] = (52, 36, 78, 255)
        for y in range(NEAR[x], GROUND):
            px[x, y] = (36, 26, 58, 255)
    # pinos siluetas
    for tx in range(4, W, 23):
        h = 10 + (tx * 7) % 9
        base = GROUND
        for k in range(h):
            half = (h - k) // 3
            for dx in range(-half, half + 1):
                if 0 <= tx + dx < W:
                    px[tx + dx, base - k] = (26, 20, 44, 255)
    # suelo
    for x in range(W):
        for y in range(GROUND, H):
            if y == GROUND:
                c = TILE_TOP[1]
            elif y == GROUND + 1:
                c = TILE_TOP[(x // 2) % 3]
            else:
                d = y - GROUND
                c = (40, 30, 46) if (x * 3 + y * 5) % 11 else (56, 42, 58)
                if d > 10: c = (30, 22, 36)
            px[x, y] = c + (255,)
        if x % 5 == 0:  # briznas
            px[x, GROUND - 1] = TILE_TOP[(x + t // 4) % 2] + (255,)
    return img

def glow(img, cx, cy, radius, strength):
    px = img.load()
    for y in range(max(0, cy - radius), min(H, cy + radius)):
        for x in range(max(0, cx - radius), min(W, cx + radius)):
            d = math.hypot(x - cx, y - cy) / radius
            if d < 1:
                a = (1 - d) ** 2 * strength
                # cuantizado en bandas para mantener el look pixel
                a = round(a * 4) / 4 * .45
                r, g, b, _ = px[x, y]
                px[x, y] = (int(r + (255 - r) * a), int(g + (190 - g) * a * .8), int(b + (90 - b) * a * .4), 255)

def draw_lamp(img, x, lit, t):
    base_y = GROUND - len(LAMP) + 1
    if lit:
        f = 1.0 + .08 * math.sin(t * 1.7 + x)
        glow(img, x + 4, base_y + 3, 22, f)
        stamp(img, LAMP, x, base_y, {'x': 'O' if (t + x) % 5 else 'o'})
    else:
        stamp(img, LAMP, x, base_y, {'x': 'F'})

def mist(img, t):
    """Neblina viva + un espectro de bruma que huye de la luz."""
    px = img.load()
    for band, (yb, sp, col) in enumerate([(GROUND - 6, .5, (170, 150, 200)), (GROUND + 4, -.8, (140, 120, 180))]):
        for x in range(W):
            y0 = yb + int(2 * math.sin((x + t * sp * 3) * .08))
            for y in range(y0, y0 + 3):
                if 0 <= y < H and (x + y + int(t * sp)) % 3 == 0:
                    r, g, b, _ = px[x, y]
                    px[x, y] = (int(r * .6 + col[0] * .4), int(g * .6 + col[1] * .4), int(b * .6 + col[2] * .4), 255)

WISP = [
    "...wwww...",
    "..wWWWWw..",
    ".wWWWWWWw.",
    ".wWKWWKWw.",
    ".wWWWWWWw.",
    "..wWWWWw..",
    "..w.wW.w..",
    ".....w....",
]

def frame(t, total):
    img = background(t)
    lumo_x = int(-28 + (W + 10) * t / total)
    for lx, on in LAMPS:
        lit = on is None or lumo_x + 22 >= lx
        draw_lamp(img, lx, lit, t)
    # Lumo
    step = (t // 2) % 4
    sprite = lumo_frame(step, flicker=t % 3 == 0)
    glow(img, lumo_x + 24, GROUND - 6, 14, 1.0)
    img.alpha_composite(sprite, (lumo_x, GROUND - 30))
    # espectro de bruma flotando, se aleja cuando Lumo se acerca
    wx = 130 + int(10 * math.sin(t * .2)) + max(0, 40 - abs(lumo_x - 120)) // 2
    wy = GROUND - 26 + int(2 * math.sin(t * .5))
    if wx < W - 2:
        stamp(img, WISP, wx, wy)
    mist(img, t)
    return img

if __name__ == '__main__':
    N = 48
    frames = [scale(frame(t, N), 4).convert('P', palette=Image.ADAPTIVE, colors=255) for t in range(N)]
    frames[0].save('brumaria.gif', save_all=True, append_images=frames[1:], duration=110, loop=0, disposal=2)
    scale(frame(22, N), 5).save('brumaria.png')
