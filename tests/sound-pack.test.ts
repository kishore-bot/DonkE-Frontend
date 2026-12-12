import { expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import { sampleSets, variant } from '../src/shared/audio/samples';

const loops = ['card-drag-loop', 'ambience-battle', 'music-menu-loop'];

test('every sample in a set ships as Opus, with an MP3 fallback unless it is a loop', () => {
  for (const name of Object.values(sampleSets).flat()) {
    expect(existsSync(`public/audio/sfx/${name}.ogg`)).toBe(true);
    expect(existsSync(`public/audio/sfx/${name}.mp3`)).toBe(!loops.includes(name));
  }
  expect(existsSync('public/audio/sfx/music-menu-loop.ogg')).toBe(true);
});

test('a numbered family never repeats back to back', () => {
  let last = '';
  for (let i = 0; i < 200; i++) {
    const next = variant('card-slam', 3);
    expect(next).not.toBe(last);
    last = next;
  }
});
