import { expect, test } from 'bun:test';
import { readFileSync, statSync } from 'node:fs';
import { campaign } from '../src/features/story/helpers/script';

const publicFiles = new URL('../public/', import.meta.url);

test('each Asta chapter ships a fight and a voice clip for every Asta line', () => {
  const asta = campaign.find(hero => hero.id === 'asta')!;
  const fights = new Set<string>();
  const clips = new Set<string>();

  for (const chapter of asta.chapters) {
    expect(chapter.stage).toBeDefined();
    expect(chapter.fight).toBeDefined();
    const fight = chapter.fight!;
    if (!('file' in fight)) throw new Error(chapter.id + ' should ship its own fight video');
    expect(fights.has(fight.file)).toBe(false);
    fights.add(fight.file);
    const video = new URL('videos/' + fight.file + '.webm', publicFiles);
    expect(statSync(video).size).toBeGreaterThan(0);

    for (const phase of [chapter.before, chapter.win, chapter.lose]) {
      const lines = phase.filter(line => line.who === 'Asta');
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) {
        expect(line.voice).toBeDefined();
        const clip = line.voice!;
        expect(clips.has(clip)).toBe(false);
        clips.add(clip);
        const wav = readFileSync(new URL('audio/asta/' + clip + '.wav', publicFiles));
        expect(wav.toString('ascii', 0, 4)).toBe('RIFF');
        expect(wav.toString('ascii', 8, 12)).toBe('WAVE');
        expect(wav.length).toBeGreaterThan(44);
      }
    }
  }
});

test('each Yuno chapter plays its set and motion comic from the season bucket', () => {
  const yuno = campaign.find(hero => hero.id === 'yuno')!;
  for (const chapter of yuno.chapters) {
    const base = '/api/v1/story/packs/royal-trials-v1/assets/yuno_' + chapter.id;
    expect(chapter.set).toBe(base + '_stage');
    expect(chapter.fight).toEqual({ title: expect.any(String), src: base + '_fight', poster: base + '_still' });
  }
});
