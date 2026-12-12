import { expect, test } from 'bun:test';
import { BLACK_CLOVER_PACK, blackCloverChapters } from '../src/features/story/content/blackClover';

const serverChapterIds = [
  'trial', 'asta_exam', 'asta_saussy', 'asta_dungeon', 'yuno_night', 'yuno_candidate', 'yuno_place', 'yuno_dungeon',
  'capital_after_dark', 'temple_current', 'witches_red_thread', 'chronicle_trial', 'chronicle_rival', 'chronicle_finale',
  'ink_at_roll_call', 'hold_the_door', 'bridge_of_two_names', 'names_in_the_margin', 'heart_under_siege',
  'captains_taken', 'equal_terms', 'spade_resistance', 'union_at_the_gate', 'curse_below_the_gate',
  'star_against_bone', 'dawn_over_spade',
];

test('maps the season pack to its 26 chapters in server order', () => {
  expect(BLACK_CLOVER_PACK).toBe('black-clover-s1');
  expect(serverChapterIds).toHaveLength(26);
  expect([...blackCloverChapters.keys()]).toEqual(serverChapterIds);
});

test('each chapter id matches its key and has before, win and lose lines', () => {
  for (const [key, chapter] of blackCloverChapters) {
    expect(chapter.id).toBe(key);
    expect(chapter.before.length).toBeGreaterThan(0);
    expect(chapter.win.length).toBeGreaterThan(0);
    expect(chapter.lose.length).toBeGreaterThan(0);
  }
});
