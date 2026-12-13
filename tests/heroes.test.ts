import { describe, expect, test } from 'bun:test';
import { isCharacter } from '../src/features/season/schemas/season';
import { HERO_IDS, heroFace, heroMvp, heroPortrait, isHero } from '../src/features/season/heroes';
import { characterArt } from '../src/features/table/components/MatchCharacterAvatar';
import { standings } from '../src/features/result/helpers/standings';

describe('free heroes', () => {
  test('map to 2D portrait, face and victory pose art', () => {
    expect(HERO_IDS.length).toBe(4);
    for (const id of HERO_IDS) {
      expect(isHero(id)).toBe(true);
      expect(characterArt(id)).toBe(heroPortrait(id));
      expect(heroPortrait(id)).toContain('/art/heroes/hero-' + id + '-v1.webp');
      expect(heroFace(id)).toContain('-face-v1.webp');
      expect(heroMvp(id)).toContain('-mvp-v1.webp');
    }
    expect(isHero('asta')).toBe(false);
    expect(isHero(null)).toBe(false);
  });

  test('the cast schema accepts the free flag and rejects a bad one', () => {
    const hero = { id: 'club-thorn', name: 'Club Thorn', title: 'Vine ranger', stage_theme: 'tempest', model_url: '/models/tempest.glb', free: true };
    expect(isCharacter(hero)).toBe(true);
    expect(isCharacter({ ...hero, free: undefined })).toBe(true);
    expect(isCharacter({ ...hero, free: 'yes' })).toBe(false);
  });

  test('the MVP standing carries the victory pose', () => {
    const view = { version: 1, turn: null, hand: [], legal_moves: [], card_counts: [0, 2], escape_order: [0], table: [], outcome: { reason: 'donkey', seat: 1 } } as never;
    const board = standings(view, [{ name: 'A', pose: heroMvp('heart-flame') }, { name: 'B' }]);
    expect(board[0]!.pose).toContain('hero-heart-flame-mvp-v1.webp');
    expect(board[1]!.pose).toBeUndefined();
  });
});
