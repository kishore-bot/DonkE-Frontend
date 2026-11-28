import { expect, test } from 'bun:test';
import { decodeManifest } from '../src/features/season/schemas/season';

const manifest = {
  season_id: 'season-one',
  pack_key: 'grimoire-awakening-v1',
  starts_at: '2026-11-27T00:00:00Z',
  ends_at: '2026-12-18T00:00:00Z',
  pack: {
    anime_id: 'grimoire-awakening',
    title: 'Grimoire Awakening',
    description: 'Choose a duelist.',
    cast: [{
      id: 'ashblade', name: 'Ashblade', title: 'Crimson duelist',
      stage_theme: 'crimson', model_url: '/models/crimson.glb',
    }],
  },
};

test('parses the published cast and the off-season response', () => {
  expect<unknown>(decodeManifest(manifest)).toEqual(manifest);
  expect(decodeManifest(null)).toBeNull();
});

test('rejects an invalid schedule or preview model path', () => {
  expect(() => decodeManifest({ ...manifest, ends_at: 'yesterday' })).toThrow();
  const cast = [{ ...manifest.pack.cast[0], model_url: '//example.test/rogue.glb' }];
  expect(() => decodeManifest({ ...manifest, pack: { ...manifest.pack, cast } })).toThrow();
});
