"""Export Royal Knights Trials art, cosmetic textures and motion-comic clips.

Run with Pillow and imageio-ffmpeg installed. Supply source illustrations as
asset-id=path arguments after the output directory.
"""

import argparse
import math
import random
import subprocess
from pathlib import Path

from imageio_ffmpeg import get_ffmpeg_exe
from PIL import Image, ImageDraw, ImageOps

PALETTES = {
    "asta": ("321b27", "d45d51", "f5dbc0"),
    "yuno": ("163b3c", "81bca4", "e3efe4"),
    "noelle": ("163c59", "77b7c6", "eff2ec"),
    "yami": ("2c233b", "bb8765", "e8daca"),
    "black_bulls": ("37282a", "b87064", "f2e2ba"),
    "golden_dawn": ("292f52", "c7a46d", "f3ead3"),
    "royal": ("35213b", "d6ae70", "ffefca"),
    "langris": ("2c263d", "cd926d", "f4dcc3"),
    "finral": ("183c3b", "4bbaa6", "dbf0dc"),
    "mimosa": ("294235", "d28c62", "f9e5b9"),
    "vishu": ("333b2a", "e5c15c", "fff5b5"),
    "onam": ("382954", "d8a469", "f6ceba"),
    "christmas": ("252a4d", "f4a874", "fff0be"),
}

SKINS = {
    "asta_cinder_cut_skin": "asta", "yuno_windfold_skin": "yuno",
    "noelle_tideglass_skin": "noelle", "yami_after_hours_skin": "yami",
    "black_bulls_workshop_skin": "black_bulls", "golden_dawn_daybreak_skin": "golden_dawn",
}
BACKS = {
    "asta_cinder_ledger_back": "asta", "yuno_vane_back": "yuno",
    "noelle_tide_seal_back": "noelle", "yami_night_watch_back": "yami",
    "onam_pookalam_seal_back": "onam", "christmas_window_lantern_back": "christmas",
    "royal_referee_seal_back": "royal",
}
FRAMES = {
    "asta_forge_frame": "asta", "yuno_updraft_frame": "yuno",
    "noelle_pearl_frame": "noelle", "yami_late_watch_frame": "yami",
    "vishu_kani_light_frame": "vishu", "royal_final_bell_frame": "royal",
}
CHARMS = {
    "royal_asta_forge_tag_charm": "asta", "royal_yuno_silver_vane_charm": "yuno",
    "royal_noelle_pearl_drop_charm": "noelle", "royal_langris_brass_aperture_charm": "langris",
    "royal_finral_open_gate_charm": "finral", "royal_mimosa_seed_locket_charm": "mimosa",
}
RIVALS = {"revchi", "heath", "mars", "lotus", "salim"}
FIGHTS = {"night", "candidate", "place", "dungeon"}


def save_webp(image, path, limit):
    for quality in range(92, 31, -8):
        image.save(path, quality=quality, method=6)
        if path.stat().st_size < limit:
            return
    raise ValueError(f"{path.name} exceeds {limit} bytes")


def motif(draw, x, y, radius, accent, pale, hero):
    if hero in {"royal", "onam", "noelle", "finral"}:
        for step in range(3):
            r = radius * (1 - step * 0.20)
            draw.arc((x-r, y-r, x+r, y+r), 33 + step * 20, 345 - step * 5,
                     fill=accent if step % 2 == 0 else pale, width=max(2, round(radius / 13)))
        if hero == "onam":
            for i in range(12):
                t = i * math.tau / 12
                u, v = x + radius * 0.72 * math.cos(t), y + radius * 0.72 * math.sin(t)
                draw.ellipse((u-6, v-6, u+6, v+6), fill=pale)
    elif hero in {"mimosa", "vishu"}:
        for i in range(6):
            t = i * math.tau / 6
            u, v = x + radius * 0.63 * math.cos(t), y + radius * 0.63 * math.sin(t)
            a = radius * 0.31
            draw.ellipse((u-a, v-a, u+a, v+a), fill=accent, outline=pale, width=2)
    elif hero == "christmas":
        points = []
        for i in range(8):
            a = i * math.tau / 8
            r = radius if i % 2 == 0 else radius * 0.31
            points.append((x + r * math.cos(a), y + r * math.sin(a)))
        draw.polygon(points, fill=pale, outline=accent, width=3)
    elif hero == "langris":
        draw.polygon([(x, y-radius), (x+radius, y), (x, y+radius), (x-radius, y)], outline=accent, width=5)
        draw.line((x-radius/2, y+radius/2, x+radius/2, y-radius/2), fill=pale, width=3)
    else:
        draw.polygon([(x+radius, y-radius/2), (x+radius/4, y+radius), (x-radius, y-radius/4)],
                     fill=accent, outline=pale, width=3)
        draw.line((x-radius, y-radius/4, x+radius/4, y+radius), fill=pale, width=2)


def cosmetic(kind, hero, size):
    dark, accent, pale = ("#" + value for value in PALETTES[hero])
    w, h = size
    im = Image.new("RGBA", size, pale if kind == "skin" else dark if kind == "back" else (0, 0, 0, 0))
    draw = ImageDraw.Draw(im, "RGBA")
    if kind in {"skin", "back"}:
        edge = max(5, w // 23)
        draw.rounded_rectangle((edge, edge, w-edge, h-edge), radius=edge,
                               outline=accent, width=max(2, w // 135))
        corners = ((edge*2, edge*2), (w-edge*2, edge*2), (w-edge*2, h-edge*2), (edge*2, h-edge*2))
        for x, y in corners:
            draw.ellipse((x-edge/4, y-edge/4, x+edge/4, y+edge/4), fill=accent)
        if kind == "skin":
            # The rank and suit remain live UI drawn over this low-contrast stock.
            wash = Image.new("RGBA", size)
            wash_draw = ImageDraw.Draw(wash)
            for i in range(9):
                r = w * (0.16 + i * 0.032)
                wash_draw.arc((w/2-r, h/2-r, w/2+r, h/2+r), 15+i*9, 275,
                              fill=(*bytes.fromhex(accent[1:]), 44), width=4)
            return Image.alpha_composite(im, wash)
        motif(draw, w/2, h/2, w*0.31, accent, pale, hero)
        for i in range(4):
            y = h * (0.15 + i * 0.23)
            draw.line((w*0.11, y, w*0.17, y), fill=accent, width=2)
            draw.line((w*0.83, y, w*0.89, y), fill=accent, width=2)
    elif kind == "frame":
        for i, color in enumerate((dark, accent, pale)):
            j = 7 + i * 5
            draw.rounded_rectangle((j, j, w-j-1, h-j-1), radius=w//8, outline=color, width=4)
        for x, y in ((26, 26), (w-27, 26), (26, h-27), (w-27, h-27)):
            motif(draw, x, y, 10, accent, pale, hero)
    else:
        draw.rounded_rectangle((14, 14, w-14, h-14), radius=25, fill=dark, outline=accent, width=3)
        motif(draw, w/2, h/2, w*0.29, accent, pale, hero)
    return im


def fight_video(image, output, chapter):
    """Edit five portrait shots from one original plate, with animated mana."""
    width, height, fps = 432, 648, 24
    shot_ends = (2, 4, 7, 10, 12)
    angles = ((.50, .51, 1.02), (.67, .47, 1.30), (.35, .54, 1.25),
              (.54, .65, 1.14), (.50, .52, 1.03))
    rng = random.Random(chapter)
    motes = [(rng.random(), rng.random(), rng.random(), rng.randint(2, 5)) for _ in range(18)]
    command = [get_ffmpeg_exe(), "-hide_banner", "-loglevel", "error", "-y",
               "-f", "rawvideo", "-pixel_format", "rgb24", "-video_size", f"{width}x{height}",
               "-framerate", str(fps), "-i", "pipe:0", "-an", "-c:v", "libvpx-vp9",
               "-crf", "34", "-b:v", "760k", "-maxrate", "850k", "-bufsize", "850k",
               "-pix_fmt", "yuv420p", "-deadline", "good",
               "-cpu-used", "4", str(output)]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as ffmpeg:
        for i in range(12 * fps):
            t = i / fps
            shot = next(j for j, end in enumerate(shot_ends) if t < end)
            start = 0 if shot == 0 else shot_ends[shot - 1]
            phase = (t - start) / (shot_ends[shot] - start)
            x, y, zoom = angles[shot]
            b = image.width / (zoom + 0.045 * phase)
            a = b * height / width
            left = min(image.width - b, max(0, image.width*x - b/2))
            top = min(image.height - a, max(0, image.height*y - a/2))
            frame = image.resize((width, height), Image.Resampling.LANCZOS, (left, top, left+b, top+a)).convert("RGB")
            overlay = ImageDraw.Draw(frame, "RGBA")
            for mx, my, speed, s in motes:
                px = width * ((mx + t * (0.040 + speed * 0.036)) % 1)
                py = height * ((my - t * (0.020 + speed * 0.026)) % 1)
                overlay.ellipse((px-s, py-s, px+s, py+s), fill=(132, 246, 214, 50 + shot*16))
            if shot == 3:
                for j in range(3):
                    drift = phase * 107 + j * 12
                    overlay.arc((25-drift, 215+j*18, 465-drift, 620+j*18),
                                200, 318, fill=(159, 253, 217, 112-j*25), width=3+j)
            ffmpeg.stdin.write(frame.tobytes())
        ffmpeg.stdin.close()
        if ffmpeg.wait() or output.stat().st_size > 1_500_000:
            raise RuntimeError(f"WebM export failed or exceeded budget: {output.name}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("sources", nargs="*", metavar="asset-id=path")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for kind, items, size, limit in (
        ("skin", SKINS, (1024, 1024), 150_000), ("back", BACKS, (256, 384), 40_000),
        ("frame", FRAMES, (256, 256), 35_000), ("charm", CHARMS, (128, 128), 20_000),
    ):
        for sku, hero in items.items():
            save_webp(cosmetic(kind, hero, size), args.output / f"{sku}.webp", limit)
    for source in args.sources:
        name, path = source.split("=", 1)
        with Image.open(path) as original:
            original = original.convert("RGB")
            if name in RIVALS:
                square = ImageOps.fit(original, (512, 512), method=Image.Resampling.LANCZOS)
                save_webp(square, args.output / f"{name}_portrait.webp", 80_000)
            elif name in FIGHTS:
                portrait = ImageOps.fit(original, (864, 1296), method=Image.Resampling.LANCZOS)
                save_webp(portrait.resize((600, 900)), args.output / f"yuno_{name}_still.webp", 145_000)
                fight_video(portrait, args.output / f"yuno_{name}_fight.webm", name)
            elif name == "key":
                hero = ImageOps.fit(original, (768, 1152), method=Image.Resampling.LANCZOS)
                save_webp(hero, args.output / "royal_trials_key_art.webp", 180_000)
            else:
                parser.error(f"Unknown asset id: {name}")


if __name__ == "__main__":
    main()
