import { campaign } from '../helpers/script';
import type { Hero } from '../types';
import { royalTrials } from './royalTrials';
import { sagaChapters, type SagaChapter } from './saga';

export const BLACK_CLOVER_PACK = 'black-clover-s1';

// Each server chapter id maps to existing dialogue. Lookups throw when a source is missing,
// so a renamed chapter fails at import time instead of showing an empty scene.
function fromCampaign(heroId: Hero['id'], chapterId: string, serverId: string): SagaChapter {
  const chapter = campaign.find(hero => hero.id === heroId)?.chapters.find(c => c.id === chapterId);
  if (!chapter) throw new Error(`Black Clover chapter ${serverId}: missing campaign ${heroId}/${chapterId}`);
  return { ...chapter, id: serverId, heroId };
}

function fromSaga(serverId: string): SagaChapter {
  const chapter = sagaChapters.find(c => c.id === serverId);
  if (!chapter) throw new Error(`Black Clover chapter ${serverId}: missing saga chapter`);
  return { ...chapter, id: serverId };
}

function fromRoyalTrials(trialId: string, serverId: string): SagaChapter {
  const trial = royalTrials.find(t => t.id === trialId);
  if (!trial) throw new Error(`Black Clover chapter ${serverId}: missing royal trial ${trialId}`);
  return { ...trial, id: serverId, heroId: 'asta' };
}

const sources: readonly (readonly [serverId: string, make: () => SagaChapter])[] = [
  // Act 1
  ['trial', () => fromCampaign('asta', 'chains', 'trial')],
  ['asta_exam', () => fromCampaign('asta', 'exam', 'asta_exam')],
  ['asta_saussy', () => fromCampaign('asta', 'saussy', 'asta_saussy')],
  ['asta_dungeon', () => fromCampaign('asta', 'dungeon', 'asta_dungeon')],
  ['yuno_night', () => fromCampaign('yuno', 'night', 'yuno_night')],
  ['yuno_candidate', () => fromCampaign('yuno', 'candidate', 'yuno_candidate')],
  ['yuno_place', () => fromCampaign('yuno', 'place', 'yuno_place')],
  ['yuno_dungeon', () => fromCampaign('yuno', 'dungeon', 'yuno_dungeon')],
  // Act 2
  ['capital_after_dark', () => fromSaga('capital_after_dark')],
  ['temple_current', () => fromSaga('temple_current')],
  ['witches_red_thread', () => fromSaga('witches_red_thread')],
  ['chronicle_trial', () => fromRoyalTrials('trial', 'chronicle_trial')],
  ['chronicle_rival', () => fromRoyalTrials('rival', 'chronicle_rival')],
  ['chronicle_finale', () => fromRoyalTrials('finale', 'chronicle_finale')],
  // Act 3
  ['ink_at_roll_call', () => fromSaga('ink_at_roll_call')],
  ['hold_the_door', () => fromSaga('hold_the_door')],
  ['bridge_of_two_names', () => fromSaga('bridge_of_two_names')],
  ['names_in_the_margin', () => fromSaga('names_in_the_margin')],
  ['heart_under_siege', () => fromSaga('heart_under_siege')],
  ['captains_taken', () => fromSaga('captains_taken')],
  ['equal_terms', () => fromSaga('equal_terms')],
  ['spade_resistance', () => fromSaga('spade_resistance')],
  ['union_at_the_gate', () => fromSaga('union_at_the_gate')],
  ['curse_below_the_gate', () => fromSaga('curse_below_the_gate')],
  ['star_against_bone', () => fromSaga('star_against_bone')],
  ['dawn_over_spade', () => fromSaga('dawn_over_spade')],
];

/** Server chapter id to chapter, in server order. Built once at import: O(26) entries. */
export const blackCloverChapters: ReadonlyMap<string, SagaChapter> = new Map(
  sources.map(([serverId, make]) => [serverId, make()] as const),
);
