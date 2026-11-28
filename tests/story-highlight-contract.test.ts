import { expect, test } from 'bun:test';
import { decodeHighlight } from '../src/features/story/schemas/highlight';

const review = {
  version: 'strike-review-v1',
  move: 26,
  card: { rank: 'ace', suit: 'spades' },
  legal_choices: 3,
  played_safe_rate: 0.98,
  alternative_safe_rate: 0.81,
  played_samples: 189,
  alternative_samples: 37,
  emote: { sku: 'grimoire_fan:emote', title: 'Grimoire Fan', motion: 'flourish' },
};

test('renders a versioned Strike review and accepts an abstention', () => {
  expect(decodeHighlight(null)).toBeNull();
  expect<unknown>(decodeHighlight(review)?.emote).toEqual(review.emote);
});

test('rejects unknown review versions, probabilities and motion cues', () => {
  expect(() => decodeHighlight({ ...review, version: 'next' })).toThrow();
  expect(() => decodeHighlight({ ...review, played_safe_rate: 1.1 })).toThrow();
  expect(() => decodeHighlight({ ...review, emote: { ...review.emote, motion: 'spin' } })).toThrow();
});
