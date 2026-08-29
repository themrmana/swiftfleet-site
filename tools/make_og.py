"""Generate the 1200x630 Open Graph card for swiftfleet.ca.

Deliberately kept as a script so the card can be regenerated after the
headline or the brand colours change. Run:  python make_og.py
"""
from PIL import Image, ImageDraw, ImageFont
import math
import os

W, H = 1200, 630
BG = (13, 42, 69)
INK = (255, 255, 255)
MUTE = (169, 188, 205)
ACCENT = (217, 164, 65)
SIGNAL = (217, 164, 65)

FONT_DIR = r"C:\Windows\Fonts"
bold = os.path.join(FONT_DIR, "georgiab.ttf")
semi = os.path.join(FONT_DIR, "seguisb.ttf")
reg = os.path.join(FONT_DIR, "segoeui.ttf")

f_head = ImageFont.truetype(bold, 78)
f_brand = ImageFont.truetype(bold, 34)
f_sub = ImageFont.truetype(reg, 30)
f_eye = ImageFont.truetype(semi, 21)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

# Soft amber glow in the lower right, matching the .commit card on the site.
glow = Image.new("RGB", (W, H), BG)
gd = ImageDraw.Draw(glow)
cx, cy, R = 1150, 690, 460
for i in range(R, 0, -4):
    t = 1 - (i / R)
    a = (t ** 2.4) * 0.16
    col = tuple(int(BG[k] + (SIGNAL[k] - BG[k]) * a) for k in range(3))
    gd.ellipse([cx - i, cy - i, cx + i, cy + i], fill=col)
img = Image.blend(img, glow, 1.0)
d = ImageDraw.Draw(img)

PAD = 82

# Brand mark: the same open clock as the favicon.
mx, my, mr = PAD + 22, PAD + 22, 21
d.arc([mx - mr, my - mr, mx + mr, my + mr], start=-58, end=270, fill=ACCENT, width=5)
d.line([mx, my - 13, mx, my], fill=ACCENT, width=5)
d.line([mx, my, mx + 10, my + 6], fill=ACCENT, width=5)

d.text((PAD + 58, PAD + 4), "Swift", font=f_brand, fill=INK)
w_swift = d.textlength("Swift ", font=f_brand)
d.text((PAD + 58 + w_swift, PAD + 4), "Fleet", font=f_brand, fill=MUTE)

# Eyebrow
d.rectangle([PAD, 208, PAD + 64, 212], fill=ACCENT)
d.text((PAD, 236), "C O M M E R C I A L   F L E E T   D I S P O S A L", font=f_eye, fill=MUTE)

# Headline
lines = ["Send us your list.", "Get a firm offer", "in 24 hours."]
y = 278
for ln in lines:
    d.text((PAD, y), ln, font=f_head, fill=INK)
    y += 92

# Rule and footer line
d.line([PAD, 548, W - PAD, 548], fill=(35, 73, 111), width=1)
d.text((PAD, 566), "Canada and the United States", font=f_sub, fill=MUTE)

label = "swiftfleet.ca"
lw = d.textlength(label, font=f_sub)
d.text((W - PAD - lw, 566), label, font=f_sub, fill=ACCENT)

out = os.path.normpath(os.path.join(
    os.path.dirname(os.path.abspath(__file__)), "..", "assets", "img", "og.png"))
img.save(out, "PNG", optimize=True)
print("wrote", out, os.path.getsize(out), "bytes")
