"""Build the Royal Knights Trials figurines and campaign environments.

Usage: python scripts/generate-royal-models.py <output directory>
"""

import argparse
import math
import runpy
from pathlib import Path
from tempfile import TemporaryDirectory

GEOMETRY = runpy.run_path(str(Path(__file__).with_name("generate-theme-models.py")))
Mesh = GEOMETRY["Mesh"]
colour = GEOMETRY["colour"]
write_glb = GEOMETRY["write_glb"]
rig = runpy.run_path(str(Path(__file__).with_name("rig-season-models.py")))["rig"]

CAST = {
    "asta": ("8b263d", "e8dcbe", "edb891", "f97655", 7),
    "yuno": ("254b4f", "272332", "e4af8b", "8ce5ba", 5),
    "noelle": ("d9e7e4", "c6b3d9", "efc4af", "7ddbdc", 3),
    "langris": ("3b334d", "ac7656", "e5b99b", "eeb471", 4),
    "finral": ("487765", "81874f", "e8b899", "5cd5d1", 5),
    "mimosa": ("587b58", "cf7855", "edb895", "ffbb8d", 3),
}

STAGES = {
    "yuno_night": ("33394f", "635b73", "ffc66b", "Bell Yard"),
    "yuno_candidate": ("978170", "55537e", "ffc783", "Qualifier Lane"),
    "yuno_place": ("365551", "648775", "f0cc76", "Practice Room"),
    "yuno_dungeon": ("294942", "566b60", "99e5bb", "Upper Landing"),
    "asta_exam": ("807065", "725778", "ffbd7d", "Entrance Court"),
    "asta_saussy": ("39566d", "8cabb7", "ffd192", "Evacuation Route"),
    "asta_dungeon": ("352e49", "6d516d", "db9fe4", "Flooded Crossing"),
}


def spell_prop(hero: str):
    x, y, z = 0.51, 0.98, 0.20
    shape = Mesh()
    if hero == "asta":
        shape.box((0.28, 0.92, 0.07), (x + 0.11, y + 0.36, z), roll=-0.24)
        shape.box((0.37, 0.10, 0.13), (x, y - 0.08, z), roll=-0.24)
        shape.box((0.09, 0.32, 0.09), (x - 0.04, y - 0.25, z), roll=-0.24)
    elif hero == "langris":
        for dx, dy, roll in ((0, 0.20, 0.65), (0, -0.20, 0.65), (0.19, 0, -0.65), (-0.19, 0, -0.65)):
            shape.box((0.30, 0.045, 0.08), (x + dx, y + dy, z), roll=roll)
    elif hero in {"yuno", "noelle", "finral"}:
        shape.torus(0.25, 0.019, (x, y + 0.12, z), tilt=math.pi / 2)
        if hero != "finral":
            shape.torus(0.15, 0.016, (x, y + 0.12, z), tilt=0.75)
            shape.lathe([(0, -0.12), (0.08, 0), (0, 0.13)], (x, y + 0.12, z), segments=5)
    else:
        shape.box((0.035, 0.32, 0.035), (x, y - 0.10, z), roll=-0.13)
        for i in range(5):
            angle = i * math.tau / 5
            shape.sphere(0.060, (x + 0.08 * math.cos(angle), y + 0.12 + 0.08 * math.sin(angle), z), rings=5)
    return shape


def figurine(hero: str):
    coat, hair_colour, skin, accent, tufts = CAST[hero]
    head = (0, 1.41, 0.04)
    body = Mesh().lathe([(0, 0.15), (0.31, 0.15), (0.24, 0.55), (0.30, 0.99), (0.13, 1.19), (0, 1.19)], segments=16)
    for side in (-1, 1):
        body.box((0.14, 0.45, 0.16), (side * 0.34, 0.90, 0.03), roll=side * 0.23)
        body.box((0.16, 0.16, 0.23), (side * 0.14, 0.14, 0.10))
    hair = Mesh().lathe([(0.14, 0.03), (0.21, 0.12), (0.16, 0.21), (0, 0.25)], head, segments=16)
    for i in range(tufts):
        x = (i - (tufts - 1) / 2) * 0.055
        height = 0.18 if hero == "asta" else -0.035
        hair.box((0.055, 0.15, 0.07), (x, head[1] + height + 0.015 * (i % 3), 0.18), roll=(i - 2) * 0.24)
    if hero in {"noelle", "mimosa"}:
        hair.lathe([(0.02, -0.42), (0.082, -0.22), (0.10, 0.02), (0.045, 0.15)], (-0.14, 1.40, -0.13), segments=10)
    eyes = Mesh()
    for side in (-1, 1):
        eyes.box((0.045, 0.025, 0.018), (side * 0.072, 1.44, 0.229), roll=side * 0.12)
    trim = Mesh().box((0.44, 0.066, 0.435), (0, 0.53, 0))
    trim.box((0.23, 0.047, 0.036), (0, 1.025, 0.256), roll=-0.40)
    return [
        ("Plinth", Mesh().lathe([(0, -0.07), (0.72, -0.07), (0.72, 0.02), (0.64, 0.08), (0, 0.08)], segments=20), colour("251d32")),
        ("Halo", Mesh().torus(0.55, 0.012, (0, 0.093, 0)), colour(accent, glow=0.35)),
        ("Torso", body, colour(coat)),
        ("Head", Mesh().sphere(0.19, head, rings=10), colour(skin)),
        ("Card", Mesh().box((0.22, 0.31, 0.04), (-0.49, 1.00, 0.19), roll=0.20), colour("eaddc9")),
        ("Prop", spell_prop(hero), colour("302733" if hero == "asta" else accent, glow=0.19)),
        ("Hair", hair, colour(hair_colour)),
        ("Eyes", eyes, colour("202034")),
        ("Trim", trim, colour("d1ac6c", metal=0.43)),
    ]


def stage(stage_id: str):
    stone, trim, light, label = STAGES[stage_id]
    base = Mesh().box((6.2, 0.22, 5.8), (0, -0.17, 0))
    walls, fittings, lamps = Mesh(), Mesh(), Mesh()
    for i in range(7):
        z = i * 0.78 - 2.7
        base.box((0.95, 0.045, 0.75), (0, -0.045, z))
        for side in (-1, 1):
            walls.box((0.27, 0.27, 0.75), (side * 2.3, 0.09, z))
    for x in (-2.3, -1.15, 0, 1.15, 2.3):
        walls.box((0.31, 2.0, 0.43), (x, 1.0, -2.35))
        fittings.box((0.46, 0.17, 0.53), (x, 1.90, -2.35))
        lamps.box((0.19, 0.32, 0.19), (x, 1.69, -2.05))
    props = Mesh()
    if stage_id == "yuno_night":
        props.lathe([(0.40, 0), (0.32, 0.14), (0.20, 0.42), (0, 0.55)], (1.56, 0.11, -0.8), segments=16)
        props.lathe([(0.20, 0), (0.25, 0.28), (0.19, 0.49)], (-1.57, 0.02, -0.7), segments=12)
    elif "dungeon" in stage_id:
        for side in (-1, 1):
            props.lathe([(0.25, 0), (0.35, 0.50), (0, 1.36)], (side * 1.64, 0, -1.1), segments=5)
        fittings.torus(0.37, 0.035, (1.37, 0.70, -0.31), tilt=math.pi / 2)
    elif stage_id == "asta_saussy":
        props.lathe([(0.49, 0), (0.49, 0.30), (0.42, 0.34), (0.40, 0.30), (0.40, 0.07)], (-1.45, 0.02, -0.84), segments=16)
        props.box((0.9, 0.10, 0.50), (1.48, 0.54, -0.42))
        for x in (1.13, 1.83):
            props.box((0.08, 0.48, 0.50), (x, 0.24, -0.42))
    elif stage_id == "yuno_place":
        for x in (-1.70, 0, 1.70):
            props.box((0.65, 1.30, 0.12), (x, 1.22, -2.12), roll=0.18)
        props.box((1.14, 0.10, 0.17), (1.32, 0.45, -0.36))
    else:
        for side in (-1, 1):
            props.box((0.77, 0.13, 1.38), (side * 1.65, 0.14, -0.52))
            props.box((0.14, 1.20, 0.12), (side * 1.77, 0.69, -0.80))
        props.box((0.70, 0.035, 0.70), (0, -0.01, 1.18))
    return [
        ("Stone Floor", base, colour(stone, rough=0.88)),
        ("Pillars and Rails", walls, colour(trim, rough=0.76)),
        ("Fittings", fittings, colour("ad8a66", metal=0.48)),
        ("Lanterns", lamps, colour(light, glow=0.82)),
        (label + " Props", props, colour("9bc6c5" if "dungeon" in stage_id else trim)),
    ]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as scratch:
        raw_model = Path(scratch) / "figurine.glb"
        for hero in CAST:
            write_glb(raw_model, figurine(hero))
            rig(raw_model, args.output / f"royal_{hero}_rig.glb", extra_joints={"Hair": 2, "Eyes": 2, "Trim": 1})
    for stage_id in STAGES:
        write_glb(args.output / f"{stage_id}_stage.glb", stage(stage_id))


if __name__ == "__main__":
    main()
