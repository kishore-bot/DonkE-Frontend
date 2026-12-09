import { expect, test } from 'bun:test';
import { isPackAsset, packAsset } from '../src/features/season/helpers/packAsset';
import { cardSkinArt, rivalPortrait } from '../src/features/story/content/royalTrials';

test('season files resolve to the API redirect for their pack', () => {
  expect(packAsset('royal-trials-v1', 'royal_asta_rig')).toBe('/api/v1/story/packs/royal-trials-v1/assets/royal_asta_rig');
  expect(isPackAsset('/api/v1/story/packs/royal-trials-v1/assets/royal_asta_rig')).toBe(true);
  expect(isPackAsset('https://example.com/api/v1/story/packs/royal-trials-v1/assets/x')).toBe(false);
  expect(isPackAsset('/api/v1/story/packs/royal-trials-v1/assets/../admin')).toBe(false);
});

test('only skins and rivals with bucket art get an image', () => {
  expect(cardSkinArt('asta_cinder_cut_skin')).toBe('/api/v1/story/packs/royal-trials-v1/assets/asta_cinder_cut_skin');
  expect(cardSkinArt('monsoon_back')).toBeUndefined();
  expect(cardSkinArt(undefined)).toBeUndefined();
  expect(rivalPortrait('Heath')).toBe('/api/v1/story/packs/royal-trials-v1/assets/heath_portrait');
  expect(rivalPortrait('Sekke')).toBeUndefined();
});
