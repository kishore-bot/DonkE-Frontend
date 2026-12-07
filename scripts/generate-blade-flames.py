"""Build the looping black-flame mesh used by the home sword and Asta's sword hand."""
import json
import math
import random
import struct
from pathlib import Path

rng = random.Random(4107)
tau = 2 * math.pi
# Each strip folds from a hot leading edge through a dark spine to a violet rim.
lanes = (-1.0, -.75, -.3, .52, .87, 1.0)
palette = [(1, .08, .16), (.32, .009, .046), (.009, .003, .018),
           (.018, .004, .032), (.24, .012, .08), (.8, .075, .23)]
poses = [[] for _ in range(4)]
colors, indices = [], []
for strip in range(24):
    side = (-1, 1)[strip % 2]
    root = (strip // 2 + rng.uniform(0, .65)) / 13
    height = rng.uniform(.16, .34)
    width = rng.uniform(.024, .05)
    reach = rng.uniform(.035, .16)
    twist = rng.uniform(-math.pi, math.pi)
    phase = rng.uniform(0, tau)
    start = len(colors)
    for row in range(13):
        t = row / 12
        envelope = .012 + math.sin(math.pi * (.08 + .92*t)) ** .78
        for lane, color in zip(lanes, palette):
            colors.append(color)
            for k, vertices in enumerate(poses):
                wave = math.sin(phase + k*tau/4 - 6*t)
                curl = side * (.027 + reach*t + t*(.054*wave + .028*math.sin(8*t+phase)))
                radius = width * envelope * lane
                vertices.append((curl + radius*math.cos(twist*.5),
                                 root + height*t + t*t*.065*math.cos(phase+k*tau/4-4*t),
                                 .045*math.sin(twist) + radius*math.sin(twist*.5)
                                 + .016*(1-lane*lane)*envelope + .045*wave*t))
        if row:
            for col in range(len(lanes)-1):
                i = start + (row-1)*len(lanes) + col
                j = i + len(lanes)
                indices.extend((i, i+1, j, i+1, j+1, j))

binary = bytearray()
views, accessors = [], []
def accessor(rows, fmt='f', kind='VEC3'):
    flat = [v for row in rows for v in row]
    binary.extend(bytes(-len(binary) % 4))
    packed = struct.pack('<' + str(len(flat)) + fmt, *flat)
    # Bounds must enclose the encoded float32 values.
    width = len(rows[0])
    values = struct.unpack('<' + str(len(flat)) + fmt, packed)
    columns = [values[index::width] for index in range(width)]
    views.append(dict(buffer=0, byteOffset=len(binary), byteLength=len(packed)))
    binary.extend(packed)
    accessors.append(dict(bufferView=len(views)-1, componentType=5126 if fmt=='f' else 5123,
                          count=len(rows), type=kind, min=list(map(min, columns)), max=list(map(max, columns))))
    return len(accessors)-1

primitive = dict(attributes=dict(POSITION=accessor(poses[0]), COLOR_0=accessor(colors)),
                 indices=accessor([(i,) for i in indices], 'H', 'SCALAR'), material=0)
primitive['targets'] = [dict(POSITION=accessor([tuple(b-a for a,b in zip(base, pose))
                                                for base,pose in zip(poses[0], frame)])) for frame in poses[1:]]
times = accessor([(t,) for t in (0, .6, 1.2, 1.8, 2.4)], kind='SCALAR')
weights = accessor([(int(k==phase),) for phase in (0,1,2,3,0) for k in (1,2,3)], kind='SCALAR')
binary.extend(bytes(-len(binary) % 4))
doc = dict(asset=dict(version='2.0'), extensionsUsed=['KHR_materials_unlit'], scene=0,
           scenes=[dict(nodes=[0])], nodes=[dict(name='BladeFire',mesh=0)],
           meshes=[dict(primitives=[primitive],weights=[0,0,0])],
           materials=[dict(name='Obsidian and ember',doubleSided=True,extensions={'KHR_materials_unlit':{}})],
           animations=[dict(name='Black flame',samplers=[dict(input=times,output=weights,interpolation='LINEAR')],
                            channels=[dict(sampler=0,target=dict(node=0,path='weights'))])],
           buffers=[dict(byteLength=len(binary))],bufferViews=views,accessors=accessors)
header = json.dumps(doc,separators=(',',':')).encode()
header += b' ' * (-len(header) % 4)
path = Path(__file__).resolve().parents[1] / 'public/models/blade-fire.glb'
path.write_bytes(struct.pack('<4sII', b'glTF',2,28+len(header)+len(binary)) +
                 struct.pack('<I4s',len(header),b'JSON') + header +
                 struct.pack('<I4s',len(binary),b'BIN\0') + binary)
