# Generates public/og-image.jpg (1200x630) for Open Graph / social link previews.
# Requires: pip install Pillow
from PIL import Image, ImageDraw, ImageFont
import os

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROFILE_PHOTO = os.path.join(SCRIPT_DIR, "..", "src", "assets", "profile.jpg")
OUT_PATH = os.path.join(SCRIPT_DIR, "..", "public", "og-image.jpg")

WIDTH, HEIGHT = 1200, 630

BG = (3, 7, 18)  # gray-950
WHITE = (243, 244, 246)  # gray-100
INDIGO = (129, 140, 248)  # indigo-400
MUTED = (107, 114, 128)  # gray-500

ARIAL_BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
ARIAL = "/System/Library/Fonts/Supplemental/Arial.ttf"

name_font = ImageFont.truetype(ARIAL_BOLD, 78)
title_font = ImageFont.truetype(ARIAL, 42)
skills_font = ImageFont.truetype(ARIAL, 24)
domain_font = ImageFont.truetype(ARIAL, 26)

NAME = "Bhavik Tanna"
TITLE = "Principal Engineer"
SKILLS = "Technical Strategy  ·  Full Stack Developer  ·  Technology Leader"
DOMAIN = "bhaviktanna.dev"

AVATAR_DIAMETER = 220
AVATAR_CENTER = (200, HEIGHT // 2)


def make_circular_avatar(path, diameter):
    img = Image.open(path).convert("RGB").resize((diameter, diameter), Image.LANCZOS)
    mask = Image.new("L", (diameter, diameter), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, diameter, diameter), fill=255)
    ring = Image.new("RGBA", (diameter, diameter), (0, 0, 0, 0))
    ring.paste(img, (0, 0), mask)
    return ring


def text_height(font, draw):
    bbox = draw.textbbox((0, 0), "Ag", font=font)
    return bbox[3] - bbox[1]


def build():
    canvas = Image.new("RGB", (WIDTH, HEIGHT), BG)
    draw = ImageDraw.Draw(canvas)

    avatar = make_circular_avatar(PROFILE_PHOTO, AVATAR_DIAMETER)
    avatar_top_left = (AVATAR_CENTER[0] - AVATAR_DIAMETER // 2, AVATAR_CENTER[1] - AVATAR_DIAMETER // 2)
    canvas.paste(avatar, avatar_top_left, avatar)

    text_x = 380
    name_h = text_height(name_font, draw)
    title_h = text_height(title_font, draw)
    skills_h = text_height(skills_font, draw)
    gap1, gap2 = 22, 18

    block_h = name_h + gap1 + title_h + gap2 + skills_h
    y = (HEIGHT - block_h) // 2

    draw.text((text_x, y), NAME, font=name_font, fill=WHITE)
    y += name_h + gap1
    draw.text((text_x, y), TITLE, font=title_font, fill=INDIGO)
    y += title_h + gap2
    draw.text((text_x, y), SKILLS, font=skills_font, fill=MUTED)

    domain_bbox = draw.textbbox((0, 0), DOMAIN, font=domain_font)
    domain_w = domain_bbox[2] - domain_bbox[0]
    draw.text((WIDTH - 60 - domain_w, HEIGHT - 70), DOMAIN, font=domain_font, fill=MUTED)

    canvas.save(OUT_PATH, "JPEG", quality=92)


if __name__ == "__main__":
    build()
    print("done")
