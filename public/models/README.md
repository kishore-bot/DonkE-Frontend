# Theme models

- `crimson.glb` is the user-supplied `01_asta_anti_magic_vettu.glb`. It has a static mesh scene. The website animates its stage, card, and blade with transforms.
- `tempest.glb` uses the supplied Yuno wind scene, with code-driven stage movement.

Rigged replacements can include clips named Idle and Action. The website plays the idle loop and previews the action on demand. Confirm framing and scale on a phone after replacing a model.

The versioned `*-rig-v1.glb` models contain a rigid-joint skin and named Idle, Strike, Victory, and Transform clips. They preserve the existing stylized card-table geometry. Regenerate them with `python scripts/rig-season-models.py`. A published rig can replace the bundled model through the season media API. [glTF animations and skins](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#animations)
