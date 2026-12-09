"""Add a rigid-joint skeleton and authored motion clips to the bundled GLBs."""

import json
import math
import struct
from pathlib import Path

MODELS = Path(__file__).resolve().parents[1] / "public/models"
SCALAR = 5126
JOINTS = 5121


def rotation(x=0, y=0, z=0):
    sine = [math.sin(angle / 2) for angle in (x, y, z)]
    cosine = [math.cos(angle / 2) for angle in (x, y, z)]
    sx, sy, sz = sine
    cx, cy, cz = cosine
    return (
        sx * cy * cz - cx * sy * sz,
        cx * sy * cz + sx * cy * sz,
        cx * cy * sz - sx * sy * cz,
        cx * cy * cz + sx * sy * sz,
    )


def rig(source: Path, destination: Path, *, extra_joints: dict[str, int] | None = None) -> None:
    raw = source.read_bytes()
    json_size = struct.unpack_from("<I", raw, 12)[0]
    model = json.loads(raw[20 : 20 + json_size])
    contents = bytearray(raw[28 + json_size :])
    nodes = model["nodes"]
    root = len(nodes)
    joints = [root + offset for offset in range(5)]
    pivots = [
        (0, 0, 0),
        (0, 0.51, 0),
        (0, 1.20, 0),
        (-0.54, 1.10, 0.35),
        (0.48, 0.94, 0.17),
    ]
    for index, (name, parent) in enumerate(
        (
            ("RigRoot", None),
            ("TorsoJoint", 0),
            ("HeadJoint", 1),
            ("CardJoint", 1),
            ("PropJoint", 1),
        )
    ):
        position = pivots[index]
        origin = pivots[parent] if parent is not None else (0, 0, 0)
        nodes.append(
            {
                "name": name,
                "translation": [
                    value - base for value, base in zip(position, origin, strict=True)
                ],
            }
        )
        if parent is not None:
            nodes[joints[parent]].setdefault("children", []).append(joints[index])
    model["scenes"][0]["nodes"].append(root)

    def accessor(values, component, kind, count, *, limits=None):
        contents.extend(b"\x00" * (-len(contents) % 4))
        offset = len(contents)
        contents.extend(values)
        model["bufferViews"].append(
            {"buffer": 0, "byteOffset": offset, "byteLength": len(values)}
        )
        entry = {
            "bufferView": len(model["bufferViews"]) - 1,
            "componentType": component,
            "type": kind,
            "count": count,
        }
        if limits:
            entry.update(min=[limits[0]], max=[limits[1]])
        model["accessors"].append(entry)
        return len(model["accessors"]) - 1

    inverse = b"".join(
        struct.pack("<16f", 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -y, -z, 1)
        for x, y, z in pivots
    )
    model["skins"] = [
        {
            "joints": joints,
            "skeleton": root,
            "inverseBindMatrices": accessor(inverse, SCALAR, "MAT4", 5),
        }
    ]
    mesh_joints = {"Torso": 1, "Head": 2, "Card": 3, "Prop": 4, **(extra_joints or {})}
    for node in nodes[:root]:
        bone = mesh_joints.get(node["name"])
        if bone is None:
            continue
        node["skin"] = 0
        mesh = model["meshes"][node["mesh"]]
        for primitive in mesh["primitives"]:
            attributes = primitive["attributes"]
            count = model["accessors"][attributes["POSITION"]]["count"]
            attributes["JOINTS_0"] = accessor(
                bytes((bone, 0, 0, 0)) * count, JOINTS, "VEC4", count
            )
            attributes["WEIGHTS_0"] = accessor(
                struct.pack("<4f", 1, 0, 0, 0) * count, SCALAR, "VEC4", count
            )

    def clip(name, times, tracks):
        encoded = struct.pack("<" + "f" * len(times), *times)
        time = accessor(
            encoded, SCALAR, "SCALAR", len(times), limits=(times[0], times[-1])
        )
        samplers, channels = [], []
        for bone, path, frames in tracks:
            values = [
                rotation(*frame) if path == "rotation" else frame for frame in frames
            ]
            encoded = b"".join(
                struct.pack("<" + "f" * len(frame), *frame) for frame in values
            )
            result = accessor(
                encoded, SCALAR, "VEC4" if path == "rotation" else "VEC3", len(frames)
            )
            channels.append(
                {
                    "sampler": len(samplers),
                    "target": {"node": joints[bone], "path": path},
                }
            )
            samplers.append(
                {"input": time, "output": result, "interpolation": "LINEAR"}
            )
        return {"name": name, "samplers": samplers, "channels": channels}

    rest = (0, 0, 0)
    model["animations"] = [
        clip("Idle", (0, 1.6, 3.2), [(2, "rotation", [rest, (0.05, 0.15, 0), rest])]),
        clip(
            "Strike",
            (0, 0.24, 0.43, 0.92),
            [
                (
                    1,
                    "rotation",
                    [rest, (0.06, -0.44, -0.09), (-0.14, 0.55, 0.13), rest],
                ),
                (4, "rotation", [rest, (-0.45, -0.5, -0.65), (1.0, 0.45, 0.98), rest]),
            ],
        ),
        clip(
            "Victory",
            (0, 0.28, 0.58, 1.28),
            [
                (0, "translation", [rest, (0, 0.4, 0), (0, 0.15, 0), rest]),
                (4, "rotation", [rest, (0, -0.3, -0.7), (0, 0.2, -1.2), rest]),
            ],
        ),
        clip(
            "Transform",
            (0, 0.35, 0.76, 1.45),
            [
                (0, "rotation", [rest, (0, 1.3, 0), (0, 3.6, 0), (0, 6.28, 0)]),
                (
                    1,
                    "scale",
                    [
                        (1, 1, 1),
                        (0.88, 0.92, 0.88),
                        (1.18, 1.19, 1.18),
                        (1.10, 1.14, 1.10),
                    ],
                ),
                (
                    4,
                    "rotation",
                    [rest, (0, 0.2, 0), (0.4, -0.3, -0.85), (0.3, 0, -0.55)],
                ),
            ],
        ),
    ]
    model["buffers"][0]["byteLength"] = len(contents)
    document = json.dumps(model, separators=(",", ":")).encode()
    document += b" " * (-len(document) % 4)
    result = struct.pack("<4sII", b"glTF", 2, 28 + len(document) + len(contents))
    destination.write_bytes(
        result
        + struct.pack("<I4s", len(document), b"JSON")
        + document
        + struct.pack("<I4s", len(contents), b"BIN\x00")
        + contents
    )


if __name__ == "__main__":
    for name in ("crimson", "tempest"):
        rig(MODELS / f"{name}.glb", MODELS / f"{name}-rig-v1.glb")
