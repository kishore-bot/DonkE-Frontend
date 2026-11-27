import { expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { AnimationMixer, SkinnedMesh } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

for (const theme of ['crimson', 'tempest']) {
  test(theme + ' uses a skeleton and an authored transformation', async () => {
    const contents = await readFile(new URL('../public/models/' + theme + '-rig-v1.glb', import.meta.url));
    const source = Uint8Array.from(contents).buffer;
    const asset = await new GLTFLoader().parseAsync(source, '');
    const meshes: SkinnedMesh[] = [];
    asset.scene.traverse(node => { if (node instanceof SkinnedMesh) meshes.push(node); });
    expect(meshes.length).toBe(4);
    expect(meshes[0].skeleton.bones.length).toBe(5);
    expect(asset.animations.map(clip => clip.name)).toEqual(['Idle', 'Strike', 'Victory', 'Transform']);

    const torso = asset.scene.getObjectByName('TorsoJoint')!;
    const base = torso.scale.x;
    const mixer = new AnimationMixer(asset.scene);
    mixer.clipAction(asset.animations[3]).play();
    mixer.update(.8);
    expect(torso.scale.x).not.toBe(base);
  });
}
