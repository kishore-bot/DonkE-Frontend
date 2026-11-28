"""Build the original 3D relics for the story screen using the theme exporter."""

from math import pi
from pathlib import Path
from runpy import run_path


exporter = run_path(str(Path(__file__).with_name("generate-theme-models.py")))
Mesh = exporter["Mesh"]
colour = exporter["colour"]
write_glb = exporter["write_glb"]
models = exporter["MODELS"]


def grimoire(leather, gilt, magic, storm=False):
    covers = Mesh()
    for depth in (-0.115, 0.115):
        covers.box((1.30, 1.74, 0.10), (0, 0, depth))
    covers.box((0.17, 1.74, 0.29), (-0.62, 0, 0))

    pages = Mesh().box((1.16, 1.58, 0.15), (0.04, 0, 0))
    lines = Mesh()
    for step in range(8):
        depth = (step - 3.5) * 0.017
        for direction in (-1, 1):
            lines.box((1.14, 0.009, 0.007), (0.04, direction * 0.797, depth))
        lines.box((0.007, 1.57, 0.007), (0.62, 0, depth))

    frame = Mesh()
    for y in (-0.72, 0.72):
        frame.box((1.05, 0.025, 0.02), (0, y, 0.174))
    for x in (-0.52, 0.52):
        frame.box((0.026, 1.46, 0.02), (x, 0, 0.174))
        for y in (-0.72, 0.72):
            frame.box((0.13, 0.13, 0.036), (x, y, 0.185), roll=pi / 4)
    frame.torus(0.29, 0.021, (0, 0, 0.193), tilt=pi / 2, sides=8)
    for y in (-0.53, -0.26, 0.0, 0.26, 0.53):
        frame.box((0.19, 0.043, 0.31), (-0.62, y, 0))

    seal = Mesh()
    if storm:
        for x, y in ((0, 0.105), (-0.108, -0.025), (0.108, -0.025)):
            seal.sphere(0.091, (x, y, 0.218), rings=8)
        seal.box((0.04, 0.20, 0.047), (0.0, -0.11, 0.223), roll=-pi / 8)
    else:
        seal.box((0.244, 0.244, 0.082), (0, 0, 0.215), roll=pi / 4)
        seal.box((0.108, 0.108, 0.09), (0.0, 0.0, 0.245), roll=pi / 4)

    sparks = Mesh()
    for index, (x, y) in enumerate(((-0.83, 0.48), (0.79, 0.62), (0.84, -0.37), (-0.73, -0.65))):
        size = 0.038 + (index % 2) * 0.02
        sparks.box((size, size, size), (x, y, 0.22), roll=pi / 4)

    return [
        ("Binding", covers, colour(leather, metal=0.18, rough=0.59)),
        ("Pages", pages, colour("eec89a", rough=0.79)),
        ("PageEdges", lines, colour("9e6347", rough=0.79)),
        ("Filigree", frame, colour(gilt, glow=0.39, metal=0.63, rough=0.29)),
        ("Prop", seal, colour(magic, glow=0.85, metal=0.38, rough=0.21)),
        ("Card", sparks, colour(magic, glow=0.85, metal=0.4)),
    ]


if __name__ == "__main__":
    write_glb(models / "ember-grimoire.glb", grimoire("512038", "fac577", "ff865d"))
    write_glb(models / "storm-grimoire.glb", grimoire("153647", "efe1a1", "70ffe0", storm=True))
