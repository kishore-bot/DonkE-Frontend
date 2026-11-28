import { expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { Box3, Mesh, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

for (const theme of ['crimson', 'tempest']) {
  test(theme + ' static model has the named parts the stage animates', async () => {
    const contents = await readFile(new URL('../public/models/' + theme + '.glb', import.meta.url));
    const asset = await new GLTFLoader().parseAsync(Uint8Array.from(contents).buffer, '');
    const names: string[] = [];
    asset.scene.traverse(node => { if (node instanceof Mesh) names.push(node.name); });
    expect(names).toEqual(['Plinth', 'Halo', 'Torso', 'Head', 'Card', 'Prop']);
    // No clips: the stage moves Card and Prop procedurally.
    expect(asset.animations).toEqual([]);
    const size = new Box3().setFromObject(asset.scene).getSize(new Vector3());
    expect(size.y).toBeGreaterThan(1.4);
    expect(Math.max(size.x, size.y, size.z)).toBeLessThan(3);
  });
}
