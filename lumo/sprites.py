"""Lumo, el Farolero de Brumaria: sprites en pixel art generados píxel a píxel."""
from PIL import Image

PAL = {
    '.': None,
    'K': (26, 16, 40),     # contorno
    'C': (46, 90, 107),    # capa
    'c': (31, 61, 77),     # capa sombra
    'h': (84, 140, 143),   # capa luz
    'F': (12, 8, 24),      # interior de la capucha
    'E': (255, 240, 180),  # ojo brillo
    'e': (255, 170, 70),   # ojo núcleo
    'A': (214, 196, 150),  # antenas
    'W': (190, 172, 225),  # alas
    'w': (130, 112, 180),  # alas sombra
    'L': (92, 62, 38),     # marco farol
    'O': (255, 214, 100),  # luz farol
    'o': (255, 150, 60),   # luz farol cálida
    'P': (140, 106, 70),   # bastón
    'B': (58, 40, 58),     # botas
    'S': (240, 230, 210),  # bufanda clara
    's': (200, 120, 90),   # bufanda rayas
}

# Cuerpo (filas 0-21), mirando a la derecha. Las piernas se añaden por cuadro.
BODY = [
    "....AA.......AA.....",
    "......A.....A.......",
    ".......A...A........",
    "........KKK.........",
    ".......KhhhKK.......",
    "......KhhhhhhK......",
    ".....KhCCCCCCCK.....",
    "....KhCCCKKKKKCK....",
    "...KWhCCKFFFFFFK....",
    "..KWWCCKFFEeFEeFK...",
    "..KWwCCKFFEEFEEFK...",
    "..KWwCCKFFFFFFFFK...",
    "..KwwCCCKFFFFFFK....",
    "...KwCCCCKKKKKKSK...",
    "...KwCCCSsSsSsSsK...",
    "...KcCCCCCCCCCKKK...",
    "...KcCCCCCCCCKSSK...",
    "...KcCCCCCCCCKSSK...",
    "...KccCCCCCCCCCCK...",
    "...KccCCCCCCCCCCK...",
    "....KccccccccccK....",
    "....KKKKKKKKKKKK....",
]

LEGS = [
    [  # paso A
        ".....KBK....KBK.....",
        ".....KBBK...KBBK....",
        ".....KKKK...KKKK....",
    ],
    [  # pasando
        "......KBK..KBK......",
        "......KBBKKBBK......",
        "......KKKKKKKK......",
    ],
    [  # paso B
        "....KBK......KBK....",
        "....KBBK.....KBBK...",
        "....KKKK.....KKKK...",
    ],
    [  # pasando
        "......KBK..KBK......",
        "......KBBKKBBK......",
        "......KKKKKKKK......",
    ],
]

LANTERN = [
    "PPPPP...",
    "....P...",
    "...KLK..",
    "..KLLLK.",
    "..LOOOL.",
    "..LOoOL.",
    "..LOOOL.",
    "..KLLLK.",
]


def stamp(img, rows, ox, oy, override=None):
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if override and ch in override:
                ch = override[ch]
            col = PAL.get(ch)
            if col:
                img.putpixel((ox + x, oy + y), col + (255,))


def lumo_frame(i, flicker=0):
    """Devuelve un cuadro 32x32 del ciclo de caminar."""
    img = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    bob = 1 if i % 2 == 1 else 0
    stamp(img, BODY, 2, 4 + bob)
    stamp(img, LEGS[i % 4], 2, 26)
    # bastón con farol: sale de la mano (lado derecho del cuerpo)
    ov = {'o': 'O'} if flicker else None
    stamp(img, LANTERN, 18, 19 + bob, ov)
    return img


def scale(img, k):
    return img.resize((img.width * k, img.height * k), Image.NEAREST)


if __name__ == '__main__':
    frames = [lumo_frame(i, flicker=i % 2) for i in range(4)]
    sheet = Image.new('RGBA', (32 * 4, 32), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        sheet.paste(f, (32 * i, 0))
    sheet.save('lumo_sheet_1x.png')
    scale(sheet, 8).save('lumo_sheet.png')
    bg = Image.new('RGBA', (32, 32), (36, 28, 60, 255))
    bg.alpha_composite(frames[0])
    scale(bg, 12).save('lumo_retrato.png')
