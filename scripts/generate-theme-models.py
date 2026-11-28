"""Generate DonkE's two original theme models from simple geometry.

Each model has six meshes: Plinth, Halo, Torso, Head, Card and Prop. The last
four sit at the pivots that `rig-season-models.py` skins to its joints, so run
that script afterwards to rebuild the rigged versions:

    python scripts/generate-theme-models.py
    python scripts/rig-season-models.py
"""

import json
import math
import struct
from itertools import pairwise
from pathlib import Path

MODELS = Path(__file__).resolve().parents[1] / "public/models"
FLOAT, USHORT = 5126, 5123
SEGMENTS = 28


def normalize(vector):
    length = math.sqrt(sum(v * v for v in vector)) or 1
    return tuple(v / length for v in vector)


class Mesh:
    def __init__(self):
        self.positions, self.normals, self.indices = [], [], []

    def vertex(self, position, normal):
        self.positions.append(position)
        self.normals.append(normalize(normal))
        return len(self.positions) - 1

    def quad(self, a, b, c, d):
        self.indices += [a, b, c, a, c, d]

    def lathe(self, profile, center=(0, 0, 0), segments=SEGMENTS):
        """Revolve (radius, height) points around the vertical axis through center."""
        cx, cy, cz = center
        for (r0, y0), (r1, y1) in pairwise(profile):
            slope = (y1 - y0, r0 - r1)  # outward normal of the segment
            start = len(self.positions)
            for step in range(segments + 1):
                angle = 2 * math.pi * step / segments
                cos, sin = math.cos(angle), math.sin(angle)
                for radius, height in ((r0, y0), (r1, y1)):
                    self.vertex(
                        (cx + radius * cos, cy + height, cz - radius * sin),
                        (slope[0] * cos, slope[1], -slope[0] * sin),
                    )
            for step in range(segments):
                base = start + 2 * step
                self.quad(base, base + 2, base + 3, base + 1)
        return self

    def sphere(self, radius, center, rings=14):
        arc = [-math.pi / 2 + math.pi * i / rings for i in range(rings + 1)]
        return self.lathe(
            [(radius * math.cos(a), radius * math.sin(a)) for a in arc], center
        )

    def torus(self, radius, tube, center, tilt=0.0, sides=10):
        cx, cy, cz = center
        start = len(self.positions)
        for step in range(SEGMENTS + 1):
            u = 2 * math.pi * step / SEGMENTS
            for side in range(sides + 1):
                v = 2 * math.pi * side / sides
                ring = radius + tube * math.cos(v)
                point = (ring * math.cos(u), tube * math.sin(v), -ring * math.sin(u))
                normal = (
                    math.cos(v) * math.cos(u),
                    math.sin(v),
                    -math.cos(v) * math.sin(u),
                )

                def turn(p):
                    x, y, z = p
                    c, s = math.cos(tilt), math.sin(tilt)
                    return x, y * c - z * s, y * s + z * c

                x, y, z = turn(point)
                self.vertex((cx + x, cy + y, cz + z), turn(normal))
        for step in range(SEGMENTS):
            for side in range(sides):
                a = start + step * (sides + 1) + side
                b = a + sides + 1
                self.quad(a, b, b + 1, a + 1)
        return self

    def box(self, size, center, roll=0.0):
        half = [s / 2 for s in size]
        c, s = math.cos(roll), math.sin(roll)

        def place(x, y, z):
            return (
                center[0] + x * c - y * s,
                center[1] + x * s + y * c,
                center[2] + z,
            )

        for axis in range(3):
            for sign in (-1, 1):
                u, v = (axis + 1) % 3, (axis + 2) % 3
                if sign < 0:
                    u, v = v, u
                normal = [0, 0, 0]
                normal[axis] = sign
                turned = (
                    normal[0] * c - normal[1] * s,
                    normal[0] * s + normal[1] * c,
                    normal[2],
                )
                corners = []
                for du, dv in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    point = [0, 0, 0]
                    point[axis] = sign * half[axis]
                    point[u], point[v] = du * half[u], dv * half[v]
                    corners.append(self.vertex(place(*point), turned))
                self.quad(*corners)
        return self


def colour(code, glow=0.0, metal=0.15, rough=0.55):
    rgb = [int(code[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    linear = [value**2.2 for value in rgb]
    return {
        "pbrMetallicRoughness": {
            "baseColorFactor": [*linear, 1],
            "metallicFactor": metal,
            "roughnessFactor": rough,
        },
        "emissiveFactor": [value * glow for value in linear],
        "doubleSided": True,
    }


def write_glb(path: Path, parts) -> None:
    contents = bytearray()
    model = {
        "asset": {"version": "2.0", "generator": "DonkE theme model generator"},
        "scene": 0,
        "scenes": [{"nodes": list(range(len(parts)))}],
        "nodes": [],
        "meshes": [],
        "materials": [],
        "accessors": [],
        "bufferViews": [],
    }

    def accessor(data, component, kind, count, limits=None):
        contents.extend(b"\x00" * (-len(contents) % 4))
        model["bufferViews"].append(
            {"buffer": 0, "byteOffset": len(contents), "byteLength": len(data)}
        )
        contents.extend(data)
        entry = {
            "bufferView": len(model["bufferViews"]) - 1,
            "componentType": component,
            "type": kind,
            "count": count,
        }
        if limits:
            entry["min"], entry["max"] = limits
        model["accessors"].append(entry)
        return len(model["accessors"]) - 1

    for index, (name, mesh, material) in enumerate(parts):
        count = len(mesh.positions)
        packed = [struct.pack("<3f", *p) for p in mesh.positions]
        rounded = [struct.unpack("<3f", p) for p in packed]
        limits = (
            [min(p[i] for p in rounded) for i in range(3)],
            [max(p[i] for p in rounded) for i in range(3)],
        )
        attributes = {
            "POSITION": accessor(b"".join(packed), FLOAT, "VEC3", count, limits),
            "NORMAL": accessor(
                b"".join(struct.pack("<3f", *n) for n in mesh.normals),
                FLOAT,
                "VEC3",
                count,
            ),
        }
        indices = accessor(
            struct.pack(f"<{len(mesh.indices)}H", *mesh.indices),
            USHORT,
            "SCALAR",
            len(mesh.indices),
        )
        model["materials"].append({"name": name + "Material", **material})
        model["meshes"].append(
            {
                "name": name + "Mesh",
                "primitives": [
                    {"attributes": attributes, "indices": indices, "material": index}
                ],
            }
        )
        model["nodes"].append({"name": name, "mesh": index})

    contents.extend(b"\x00" * (-len(contents) % 4))
    model["buffers"] = [{"byteLength": len(contents)}]
    document = json.dumps(model, separators=(",", ":")).encode()
    document += b" " * (-len(document) % 4)
    header = struct.pack("<4sII", b"glTF", 2, 28 + len(document) + len(contents))
    path.write_bytes(
        header
        + struct.pack("<I4s", len(document), b"JSON")
        + document
        + struct.pack("<I4s", len(contents), b"BIN\x00")
        + contents
    )


# Pivots shared with rig-season-models.py.
HEAD = (0, 1.36, 0)
CARD = (-0.54, 1.10, 0.35)
PROP = (0.48, 0.94, 0.17)
PLINTH = [(0, -0.06), (0.86, -0.06), (0.86, 0.04), (0.74, 0.12), (0, 0.12)]


def crimson():
    """A lamp keeper: a flared robe, a flame crest and a diamond-tipped spear."""
    torso = Mesh().lathe(
        [(0, 0.17), (0.47, 0.17), (0.30, 0.52), (0.21, 0.82), (0.29, 1.02), (0, 1.11)]
    )
    head = Mesh().sphere(0.21, HEAD)
    head.lathe([(0.13, 0.16), (0.07, 0.27), (0, 0.44)], HEAD)
    card = Mesh().box((0.34, 0.48, 0.035), CARD, roll=0.18)
    card.box((0.12, 0.12, 0.045), CARD, roll=0.18 + math.pi / 4)
    x, y, z = PROP
    spear = Mesh().lathe([(0.028, -0.62), (0.028, 0.50)], PROP)
    spear.lathe([(0, 0.46), (0.12, 0.66), (0, 0.94)], (x, y, z), segments=4)
    spear.torus(0.075, 0.018, (x, y + 0.45, z))
    return [
        ("Plinth", Mesh().lathe(PLINTH), colour("24161c", rough=0.8)),
        ("Halo", Mesh().torus(0.64, 0.028, (0, 0.14, 0)), colour("ff635c", glow=0.8)),
        ("Torso", torso, colour("a32c38")),
        ("Head", head, colour("e8b48c")),
        ("Card", card, colour("fff2dd", glow=0.25)),
        ("Prop", spear, colour("ffc668", glow=0.2, metal=0.6, rough=0.35)),
    ]


def tempest():
    """A storm navigator: a straight coat, a tilted orbit and a ringed orb staff."""
    torso = Mesh().lathe(
        [(0, 0.17), (0.34, 0.17), (0.37, 0.30), (0.20, 0.70), (0.31, 1.04), (0, 1.12)]
    )
    head = Mesh().sphere(0.21, HEAD)
    head.torus(0.30, 0.022, (0, 1.50, 0), tilt=0.35)
    card = Mesh().box((0.34, 0.48, 0.035), CARD, roll=-0.14)
    card.box((0.17, 0.05, 0.045), CARD, roll=0.9)
    x, y, z = PROP
    staff = Mesh().lathe([(0.026, -0.66), (0.026, 0.46)], PROP)
    staff.sphere(0.13, (x, y + 0.64, z))
    staff.torus(0.21, 0.02, (x, y + 0.64, z), tilt=1.15)
    halo = Mesh().torus(0.64, 0.024, (0, 0.15, 0))
    halo.torus(0.47, 0.016, (0, 0.20, 0))
    return [
        ("Plinth", Mesh().lathe(PLINTH), colour("171a33", rough=0.8)),
        ("Halo", halo, colour("ffc668", glow=0.75)),
        ("Torso", torso, colour("4a4cab")),
        ("Head", head, colour("d9a27c")),
        ("Card", card, colour("eaf2ff", glow=0.25)),
        ("Prop", staff, colour("7fd6e8", glow=0.45, metal=0.5, rough=0.3)),
    ]


if __name__ == "__main__":
    write_glb(MODELS / "crimson.glb", crimson())
    write_glb(MODELS / "tempest.glb", tempest())
