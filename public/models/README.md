# Theme models

Both themes are original models generated from simple geometry by [`scripts/generate-theme-models.py`](../../scripts/generate-theme-models.py). `crimson.glb` is a lamp keeper with a flame crest and spear. `tempest.glb` is a storm navigator with a tilted orbit and orb staff.

Each static model has six meshes named `Plinth`, `Halo`, `Torso`, `Head`, `Card` and `Prop`, with no skins or clips. The website adds the stage movement and animates `Card` and `Prop` in code.

The versioned `*-rig-v1.glb` models add a rigid-joint skin and named Idle, Strike, Victory and Transform clips to the same geometry. Rebuild both sets after changing a shape:

```sh
python scripts/generate-theme-models.py
python scripts/rig-season-models.py
```

A published rig can replace the bundled model through the season media API. Use only models you made or are licensed to ship, and confirm framing and scale on a phone after replacing one. [glTF animations and skins](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#animations)

The story hub also showcases two original book models, `ember-grimoire.glb` and `storm-grimoire.glb`. Build them with `python scripts/generate-grimoire-models.py`. The renderer animates the named `Card` particles and `Prop` seal at runtime.

The Chapter 1 scene preview uses `chapter-1/asta.glb`, `chapter-1/revchi.glb` and `chapter-1/hage-tower-exterior.glb`, generated from the supplied `build_chapter1.py`. The two rigs have idle, walk, run, attack, cast, hit, victory, defeat and talk clips. The preview plays the supplied attack and cast with a reaction from the other rig. The current season uploader expects separate named Strike and Transform clips, which this prototype still needs.
