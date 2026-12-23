"""Paints the textures of Paweł Manowiecki, the character in the Snowflake office, from the Rocketbox avatars m013 (head, legs)
and m002 (shirt, arms): sky-blue polo shirt with the Snowflake logo, beige chinos and short grey hair. Needs numpy, pillow and svgelements. Glasses and the shape of the face are in public/office.js.

    python tools/make_pawel.py
"""
import re

import numpy as np
import svgelements
from PIL import Image, ImageDraw, ImageFilter

M = 'public/models/'
POLO = '#63b1ea'
LOGO_AT = (570, 576)
COLLAR = [(470, 524), (460, 490), (464, 464), (478, 446), (498, 437), (522, 436), (548, 446), (560, 466), (564, 496), (564, 518), (540, 513), (518, 512), (497, 503), (490, 513)]


def hexed(k):
    return tuple(int(int(POLO[i:i + 2], 16) * k) for i in (1, 3, 5))
ramp = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1)
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def load(name, size=1024):
    im = Image.open(M + name).convert('RGB')
    return np.asarray(im.resize((size, size), Image.LANCZOS), np.float32)


def save(a, name):
    Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(M + name, quality=84, method=6)


def dye(a, lum, mask, colour, mid, contrast=1.0):
    """gives the masked cloth a new colour and keeps its folds; mid is the cloth's usual brightness"""
    k = np.clip(1 + (lum / mid - 1) * contrast, 0, 1.7)[..., None]
    m = mask[..., None]
    return a * (1 - m) + hexc(colour) * k * m


# trousers and shoes come from m013
a = load('m013_body.webp')
y, x = np.mgrid[0:1024, 0:1024]
lum = a @ np.array([.3, .59, .11], np.float32)
r, g = a[..., 0] + 1, a[..., 1] + 1
legs = (y < 471) & ((x < 293) | (x > 735))
shoes = (y > 860) & (x > 215) & (x < 810)
out = dye(a, lum, legs * (1 - ramp(r / g, 1.0, 1.2)), '#ab9672', 66, .42)
out = dye(out, lum, shoes * ramp(r / g, 1.18, 1.4), '#7a4a2c', 82)
Image.fromarray(np.clip(out, 0, 255).astype('uint8')).resize((512, 512), Image.LANCZOS).save(M + 'pawel_legs.webp', quality=86, method=6)

# the shirt and the arms come from m002: the stripes go, the folds stay, and the logo is on the chest
a = load('m002_body.webp')
flat = Image.fromarray(a.astype('uint8')).convert('L').filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(5))
lum = np.asarray(flat, np.float32)
torso = (x > 325) & (x < 700) & (y < 945)
sleeves = (y > 440) & (y < 629) & ((x < 325) | (x > 700))
cloth = np.asarray(Image.fromarray(((torso | sleeves) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)), np.float32) / 255
inside = ((lum < 110) * cloth)[..., None]  # the brown vest under the shirt
arms = ~torso & ~sleeves
out = a.copy()
out[arms] = out[arms] * np.array([1.0, 1.02, .93], np.float32)
k = np.clip(1 + (lum / 205 - 1) * .9, .55, 1.12)[..., None]
out = out * (1 - cloth[..., None]) + hexc(POLO) * (k * (1 - inside) + .8 * inside) * cloth[..., None]
out[(y > 612) & (y < 629) & sleeves] *= .9  # the ribbed edge of the sleeves
im = Image.fromarray(np.clip(out, 0, 255).astype('uint8'))
# the collar: one clean shape over the brown one, and plain cloth around its opening
plain = Image.new('L', im.size)
ImageDraw.Draw(plain).rectangle((450, 430, 574, 556), fill=255)
im.paste(hexed(.99), (0, 0), plain.filter(ImageFilter.GaussianBlur(12)))
big = im.crop((440, 420, 584, 540)).resize((1152, 960), Image.LANCZOS)
draw = ImageDraw.Draw(big)
line = [((px - 440) * 8, (py - 420) * 8) for px, py in COLLAR]
draw.polygon(line, fill=hexed(.9))
draw.line(line + line[:1], fill=hexed(.74), width=9, joint='curve')
im.paste(big.resize((144, 120), Image.LANCZOS), (440, 420))
im.paste(hexed(.92), (325, 884, 700, 945))  # the inside of the collar
logo = re.search(r"const FLAKE = '([^']+)'", open('public/landmarks/logo.js').read()).group(1)
size, big = 34, 8
mark = Image.new('L', (size * big, size * big))
draw = ImageDraw.Draw(mark)
for sub in svgelements.Path(logo).as_subpaths():
    sub = svgelements.Path(sub)
    pts = [sub.point(t / 400) for t in range(401)]
    hole = abs(pts[0].x - 12.3) < 1 and abs(pts[0].y - 11.98) < .1  # the middle of the centre diamond
    draw.polygon([(p.x / 24 * size * big, p.y / 24 * size * big) for p in pts], fill=0 if hole else 255)
im.paste((255, 255, 255), LOGO_AT, mark.resize((size, size), Image.LANCZOS))
draw = ImageDraw.Draw(im)  # the button placket
draw.rectangle((499, 520, 525, 606), outline=hexed(.72), width=2)
for by in (540, 578):
    draw.ellipse((508, by - 4, 516, by + 4), fill=(240, 244, 248), outline=hexed(.6))
im.save(M + 'pawel_top.webp', quality=86, method=6)

a = load('m013_head.webp')
lum = a @ np.array([.3, .59, .11], np.float32)
skin_y = y < 600
face = ((x - 512) / 188) ** 2 + ((y - 330) / 190) ** 2 < 1  # brows, eyes and nose keep their own colours
ears = (((x - 246) / 50) ** 2 + ((y - 360) / 64) ** 2 < 1) | (((x - 780) / 50) ** 2 + ((y - 360) / 64) ** 2 < 1)
dark = np.asarray(Image.fromarray(lum.astype('uint8')).filter(ImageFilter.GaussianBlur(5)), np.float32)
hair = (1 - ramp(dark, 78, 142)) * skin_y * ~face * ~ears * (1 - ramp(y, 440, 500))
hair = np.asarray(Image.fromarray((hair * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
k = np.clip(.72 + (lum - dark) / 70 + dark / 260, .72, 1.45)[..., None]
out = a * (1 - hair[..., None]) + hexc('#9a9692') * k * hair[..., None]
# no shadow of a beard, and warmer skin
chin = np.exp(-(((x - 512) / 230) ** 2 + ((y - 490) / 62) ** 2))[..., None] * skin_y[..., None]
soft = np.asarray(Image.fromarray(np.clip(out, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(9)), np.float32)
out = out * (1 - chin * .75) + (soft * .35 + hexc('#d79a74') * .65) * chin * .75
for cx in (425, 599):
    c = np.exp(-(((x - cx) / 48) ** 2 + ((y - 375) / 34) ** 2))[..., None] * .22
    out = out * (1 - c) + hexc('#e08468') * c
# short sideburns: skin below them
for x0, x1, tone in ((280, 306, out[380:400, 316:326]), (715, 739, out[380:400, 698:708])):
    c = np.zeros((1024, 1024), np.float32)
    c[330:430, x0:x1] = 1
    c = np.asarray(Image.fromarray((c * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(4)), np.float32)[..., None] / 255
    out = out * (1 - c) + tone.mean((0, 1)) * c
# paler lips and clearer eyes
c = np.exp(-(((x - 512) / 58) ** 4 + ((y - 416) / 20) ** 4))[..., None] * .5
out = out * (1 - c) + hexc('#d89478') * c
out[(y > 860) & (x > 200) & (x < 360)] *= 1.22
out[skin_y & (hair < .3)] *= np.array([1.05, 1.01, 1.0], np.float32)
save(out, 'pawel_head.webp')
