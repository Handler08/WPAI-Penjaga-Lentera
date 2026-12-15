"""Generate flat storybook PNG assets for Penjaga Lentera.

These images are drawn procedurally with Pillow as a self-contained fallback
art set. They use the same filenames the game optionally loads from
assets/images/, so they can be replaced later by images from an image model.
"""

import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

SS = 2
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "images"


def sc(value):
    return int(round(value * SS))


def bbox(draw, method, box, **kwargs):
    getattr(draw, method)([sc(v) for v in box], **kwargs)


def pts(points):
    return [(sc(x), sc(y)) for x, y in points]


def gradient(width, height, top, bottom):
    small = Image.new("RGB", (1, height))
    pixels = []
    for y in range(height):
        t = y / max(1, height - 1)
        pixels.append(tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    small.putdata(pixels)
    return small.resize((width * SS, height * SS), Image.BICUBIC).convert("RGBA")


def add_glow(image, spots, radius=26):
    overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for x, y, r, color in spots:
        draw.ellipse([sc(x - r), sc(y - r), sc(x + r), sc(y + r)], fill=color)
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius * SS // 2))
    image.alpha_composite(overlay)


def draw_face(draw, skin, mouth_color=(122, 63, 47)):
    cx, cy = 256, 212
    # Ears
    bbox(draw, "ellipse", (cx - 98, cy + 2, cx - 76, cy + 38), fill=skin)
    bbox(draw, "ellipse", (cx + 76, cy + 2, cx + 98, cy + 38), fill=skin)
    # Head
    bbox(draw, "ellipse", (cx - 92, cy - 104, cx + 92, cy + 104), fill=skin)
    # Eyes
    for ex in (cx - 42, cx + 42):
        bbox(draw, "ellipse", (ex - 13, cy + 8, ex + 13, cy + 34), fill=(255, 255, 255))
        bbox(draw, "ellipse", (ex - 7, cy + 13, ex + 7, cy + 32), fill=(28, 42, 38))
        bbox(draw, "ellipse", (ex - 2, cy + 15, ex + 3, cy + 21), fill=(255, 255, 255))
    # Brows
    draw.line(pts([(cx - 62, cy - 6), (cx - 24, cy - 12)]), fill=(74, 52, 36), width=sc(4))
    draw.line(pts([(cx + 24, cy - 12), (cx + 62, cy - 6)]), fill=(74, 52, 36), width=sc(4))
    # Nose and smile
    draw.line(pts([(cx + 2, cy + 28), (cx - 3, cy + 48)]), fill=(190, 122, 88), width=sc(3))
    draw.arc([sc(cx - 24), sc(cy + 38), sc(cx + 24), sc(cy + 82)], start=15, end=165, fill=mouth_color, width=sc(4))
    # Blush
    bbox(draw, "ellipse", (cx - 74, cy + 42, cx - 40, cy + 58), fill=(232, 143, 122))
    bbox(draw, "ellipse", (cx + 40, cy + 42, cx + 74, cy + 58), fill=(232, 143, 122))


def portrait_base(cloak, inner):
    img = gradient(512, 512, (22, 72, 66), (7, 38, 36))
    draw = ImageDraw.Draw(img)
    bbox(draw, "ellipse", (70, 60, 442, 430), fill=(20, 82, 72))
    # Neck
    bbox(draw, "rectangle", (232, 292, 280, 372), fill=(222, 166, 124))
    # Shoulders / cloak
    bbox(draw, "ellipse", (72, 348, 440, 570), fill=cloak)
    draw.polygon(pts([(208, 350), (304, 350), (330, 512), (182, 512)]), fill=inner)
    draw.line(pts([(208, 352), (256, 430), (304, 352)]), fill=(12, 34, 30), width=sc(5))
    return img, draw


def save(img, name, size):
    img = img.resize(size, Image.LANCZOS)
    OUT.mkdir(parents=True, exist_ok=True)
    img.save(OUT / name)
    print("wrote", name, img.size)


def portrait_nara():
    img, draw = portrait_base((63, 125, 90), (35, 84, 62))
    skin = (242, 196, 155)
    silver = (207, 200, 184)
    # Bun and back hair
    bbox(draw, "ellipse", (222, 48, 290, 116), fill=silver)
    bbox(draw, "rectangle", (228, 86, 284, 104), fill=(217, 169, 79))
    bbox(draw, "ellipse", (150, 90, 362, 252), fill=silver)
    draw_face(draw, skin)
    # Front silver fringe and side hair
    bbox(draw, "pieslice", (158, 92, 354, 238), start=180, end=360, fill=silver)
    bbox(draw, "ellipse", (148, 150, 196, 330), fill=silver)
    bbox(draw, "ellipse", (316, 150, 364, 330), fill=silver)
    # Gentle wrinkle lines
    draw.line(pts([(214, 196), (236, 200)]), fill=(190, 140, 105), width=sc(2))
    draw.line(pts([(276, 200), (298, 196)]), fill=(190, 140, 105), width=sc(2))
    # Lantern pendant
    draw.line(pts([(218, 356), (256, 398), (294, 356)]), fill=(217, 169, 79), width=sc(4))
    bbox(draw, "rounded_rectangle", (238, 394, 274, 434), radius=sc(7), fill=(255, 201, 94), outline=(107, 74, 42), width=sc(3))
    add_glow(img, [(256, 414, 20, (255, 190, 80, 110))], radius=14)
    save(img, "portrait-nara.png", (512, 512))


def portrait_bimo():
    img, draw = portrait_base((138, 90, 59), (104, 66, 40))
    skin = (238, 184, 138)
    hair = (43, 33, 24)
    draw_face(draw, skin)
    # Messy spiky hair
    spikes = [
        (158, 190), (166, 128), (196, 162), (204, 102), (232, 146),
        (252, 88), (276, 140), (306, 96), (320, 152), (348, 124), (354, 194),
        (320, 176), (292, 196), (256, 180), (220, 198), (186, 180),
    ]
    draw.polygon(pts(spikes), fill=hair)
    bbox(draw, "ellipse", (158, 168, 196, 262), fill=hair)
    bbox(draw, "ellipse", (316, 168, 354, 262), fill=hair)
    # Basket with glowing mushrooms
    draw.polygon(pts([(326, 402), (458, 402), (438, 496), (346, 496)]), fill=(150, 102, 58), outline=(92, 58, 32), width=sc(3))
    for x in (344, 372, 400, 428):
        draw.line(pts([(x, 406), (x - 8, 492)]), fill=(108, 72, 38), width=sc(3))
    for cx_t, cy_t, r in [(352, 398, 24), (392, 386, 28), (432, 398, 22)]:
        bbox(draw, "ellipse", (cx_t - r, cy_t - r // 2, cx_t + r, cy_t + r // 2), fill=(63, 191, 174), outline=(28, 110, 96), width=sc(2))
        bbox(draw, "ellipse", (cx_t - 7, cy_t - 7, cx_t + 7, cy_t + 5), fill=(220, 255, 244))
    add_glow(img, [(392, 396, 34, (110, 255, 210, 90))], radius=18)
    save(img, "portrait-bimo.png", (512, 512))


def portrait_sella():
    img, draw = portrait_base((44, 127, 134), (28, 92, 102))
    skin = (244, 198, 158)
    hair = (55, 35, 26)
    # Long back/side hair behind the shoulders
    bbox(draw, "rounded_rectangle", (138, 150, 200, 430), radius=sc(28), fill=hair)
    bbox(draw, "rounded_rectangle", (312, 150, 374, 430), radius=sc(28), fill=hair)
    draw_face(draw, skin)
    # Hair cap
    bbox(draw, "pieslice", (156, 92, 356, 244), start=180, end=360, fill=hair)
    bbox(draw, "ellipse", (150, 132, 198, 300), fill=hair)
    bbox(draw, "ellipse", (314, 132, 362, 300), fill=hair)
    # Leaf crown
    leaf_colors = [(74, 170, 86), (105, 199, 102), (52, 138, 76)]
    crown_points = [(190, 128), (218, 112), (246, 104), (274, 104), (302, 112), (326, 130)]
    for i, (lx, ly) in enumerate(crown_points):
        bbox(draw, "ellipse", (lx - 16, ly - 10, lx + 16, ly + 12), fill=leaf_colors[i % 3])
    bbox(draw, "ellipse", (244, 122, 268, 146), fill=(255, 207, 94))
    # Yellow scarf
    draw.polygon(pts([(196, 340), (316, 340), (330, 386), (182, 386)]), fill=(246, 196, 78))
    draw.line(pts([(182, 386), (330, 386)]), fill=(196, 142, 38), width=sc(4))
    # Jar with a blue spirit flame
    bbox(draw, "rounded_rectangle", (62, 392, 146, 504), radius=sc(16), fill=(159, 216, 232), outline=(44, 110, 124), width=sc(4))
    bbox(draw, "rectangle", (82, 374, 126, 398), fill=(44, 110, 124))
    draw.polygon(pts([(104, 418), (124, 452), (112, 482), (96, 482), (84, 452)]), fill=(103, 215, 255))
    bbox(draw, "ellipse", (96, 448, 112, 478), fill=(230, 250, 255))
    add_glow(img, [(104, 454, 26, (103, 215, 255, 120))], radius=16)
    save(img, "portrait-sella.png", (512, 512))


def flame(draw, x, y, s=1.0, outer=(103, 215, 255)):
    draw.polygon(pts([
        (x, y - 30 * s), (x + 17 * s, y + 4 * s), (x + 11 * s, y + 26 * s),
        (x - 11 * s, y + 26 * s), (x - 17 * s, y + 4 * s),
    ]), fill=outer)
    draw.ellipse([sc(x - 8 * s), sc(y + 2 * s), sc(x + 8 * s), sc(y + 24 * s)], fill=(235, 252, 255))


def lantern(draw, x, y, s=1.0):
    bbox(draw, "rounded_rectangle", (x - 10 * s, y - 12 * s, x + 10 * s, y + 14 * s), radius=sc(4 * s), fill=(255, 201, 94), outline=(107, 74, 42), width=max(1, sc(2 * s)))


def guardian_tree(size=(512, 640), transparent=True):
    w, h = size
    img = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0) if transparent else (10, 42, 36, 255))
    draw = ImageDraw.Draw(img)
    cx = w // 2
    # Branches behind canopy
    draw.line(pts([(cx, 330), (cx - 130, 210)]), fill=(107, 68, 41), width=sc(20))
    draw.line(pts([(cx, 320), (cx + 135, 205)]), fill=(107, 68, 41), width=sc(20))
    draw.line(pts([(cx, 300), (cx - 55, 165)]), fill=(107, 68, 41), width=sc(16))
    draw.line(pts([(cx, 300), (cx + 60, 160)]), fill=(107, 68, 41), width=sc(16))
    # Trunk and roots
    draw.polygon(pts([(cx - 46, h - 6), (cx + 46, h - 6), (cx + 22, 300), (cx - 22, 300)]), fill=(122, 79, 47))
    draw.polygon(pts([(cx, 300), (cx + 46, h - 6), (cx + 12, h - 6)]), fill=(94, 58, 34))
    draw.polygon(pts([(cx - 44, h - 12), (cx - 105, h + 4), (cx - 24, h - 34)]), fill=(107, 68, 41))
    draw.polygon(pts([(cx + 44, h - 12), (cx + 105, h + 4), (cx + 24, h - 34)]), fill=(107, 68, 41))
    draw.line(pts([(cx - 18, 330), (cx - 12, 520)]), fill=(82, 50, 30), width=sc(4))
    draw.line(pts([(cx + 20, 350), (cx + 24, 530)]), fill=(82, 50, 30), width=sc(3))
    # Canopy cluster
    circles = [
        (cx, 150, 132, (30, 107, 77)), (cx - 118, 214, 86, (24, 92, 68)),
        (cx + 118, 214, 86, (35, 118, 84)), (cx - 68, 102, 80, (45, 138, 95)),
        (cx + 68, 102, 80, (38, 128, 88)), (cx, 228, 96, (27, 99, 72)),
    ]
    for x, y, r, color in circles:
        bbox(draw, "ellipse", (x - r, y - r, x + r, y + r), fill=color)
    highlights = [(cx - 55, 105, 52), (cx + 55, 130, 42), (cx - 120, 190, 34), (cx + 125, 185, 32)]
    for x, y, r in highlights:
        bbox(draw, "ellipse", (x - r, y - r, x + r, y + r), fill=(62, 165, 110))
    # Fruit dots
    for x, y in [(cx - 80, 160), (cx + 30, 120), (cx + 105, 205), (cx - 30, 230), (cx + 145, 155)]:
        bbox(draw, "ellipse", (x - 7, y - 7, x + 7, y + 7), fill=(255, 207, 94))
    # Hanging lanterns
    glow_spots = []
    for lx, ly, drop in [(cx - 120, 282, 42), (cx - 38, 306, 58), (cx + 58, 300, 50), (cx + 132, 274, 38)]:
        draw.line(pts([(lx, ly - drop), (lx, ly)]), fill=(74, 50, 30), width=sc(3))
        lantern(draw, lx, ly + 12)
        glow_spots.append((lx, ly + 12, 18, (255, 190, 80, 120)))
    add_glow(img, glow_spots, radius=12)
    return img


def key_art():
    w, h = 1280, 720
    img = gradient(w, h, (10, 42, 58), (24, 82, 66))
    draw = ImageDraw.Draw(img)
    rng = random.Random(7)
    # Stars / distant lights
    for _ in range(70):
        x = rng.randrange(0, w)
        y = rng.randrange(0, 250)
        r = rng.choice([2, 2, 3])
        bbox(draw, "ellipse", (x - r, y - r, x + r, y + r), fill=(190, 230, 210))
    # Moon glow
    bbox(draw, "ellipse", (1050, 54, 1160, 164), fill=(232, 246, 214))
    # Distant tree line
    for x in range(-40, w + 80, 92):
        trunk_h = rng.randrange(90, 150)
        r = rng.randrange(48, 82)
        draw.rectangle([sc(x), sc(430 - trunk_h), sc(x + 14), sc(438)], fill=(10, 48, 40))
        bbox(draw, "ellipse", (x - r, 430 - trunk_h - r, x + 14 + r, 430 - trunk_h + r), fill=(14, 68, 54))
    # Ground
    bbox(draw, "ellipse", (-160, 500, w + 160, 820), fill=(18, 72, 52))
    # Path to guardian tree
    draw.polygon(pts([(470, 720), (720, 720), (902, 470), (824, 470)]), fill=(154, 122, 78))
    for sx, sy in [(600, 640), (700, 590), (790, 525), (850, 485)]:
        bbox(draw, "ellipse", (sx - 26, sy - 8, sx + 26, sy + 8), fill=(126, 98, 62))
    # Side foreground trees
    for x, y, r in [(-30, 470, 150), (60, 560, 110), (1280, 460, 160), (1210, 580, 115)]:
        draw.rectangle([sc(x - 18), sc(y), sc(x + 18), sc(730)], fill=(8, 38, 31))
        bbox(draw, "ellipse", (x - r, y - r, x + r, y + r), fill=(10, 54, 44))
    # Guardian tree, drawn on its own layer and pasted center-right
    tree = guardian_tree((520, 640), transparent=True)
    img.alpha_composite(tree, (sc(610), sc(40)))
    draw = ImageDraw.Draw(img)
    # Lantern keeper silhouette on the path
    kx, ky = 575, 622
    draw.polygon(pts([(kx - 26, ky + 58), (kx + 26, ky + 58), (kx + 14, ky - 18), (kx - 14, ky - 18)]), fill=(13, 54, 54))
    bbox(draw, "ellipse", (kx - 15, ky - 48, kx + 15, ky - 18), fill=(238, 190, 142))
    draw.line(pts([(kx + 16, ky + 4), (kx + 34, ky + 18)]), fill=(13, 54, 54), width=sc(8))
    lantern(draw, kx + 40, ky + 28, 1.15)
    # Spirit flames and fireflies
    for fx, fy in [(330, 430), (1040, 525), (725, 345)]:
        flame(draw, fx, fy, 1.1)
    for _ in range(36):
        x = rng.randrange(30, w - 30)
        y = rng.randrange(300, 690)
        bbox(draw, "ellipse", (x - 3, y - 3, x + 3, y + 3), fill=(255, 220, 140))
    add_glow(img, [
        (615, 650, 54, (255, 190, 80, 130)),
        (330, 430, 34, (103, 215, 255, 110)),
        (1040, 525, 34, (103, 215, 255, 110)),
        (725, 345, 30, (103, 215, 255, 100)),
        (880, 300, 120, (255, 190, 80, 46)),
    ], radius=20)
    save(img, "key-art.png", (1280, 720))


def main():
    portrait_nara()
    portrait_bimo()
    portrait_sella()
    key_art()
    tree = guardian_tree()
    save(tree, "guardian-tree.png", (512, 640))


if __name__ == "__main__":
    main()
