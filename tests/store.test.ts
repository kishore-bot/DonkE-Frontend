import { expect, test } from 'bun:test';
import { dailyOffers } from '../src/features/progress/helpers/store';
import type { Item } from '../src/features/progress/types';

const offer = (sku: string, details: Partial<Item> = {}): Item => ({
  sku, label: sku, slot: 'card_back', price: 50, available: true, owned: false, equipped: false, ...details,
});

test('daily offers rotate four eligible items at UTC midnight', () => {
  const catalog = [
    ...['sun', 'moon', 'star', 'sky', 'sea', 'rain'].map(sku => offer(sku)),
    offer('festival', { available: false }),
    offer('reward', { price: 0, owned: true }),
  ];
  const midnight = Date.parse('2026-12-09T00:00:00Z');
  const yesterday = dailyOffers(catalog, midnight - 1);
  const today = dailyOffers(catalog, midnight);
  expect(yesterday).toHaveLength(4);
  expect(today).toHaveLength(4);
  expect(new Set(today.map(item => item.sku)).size).toBe(4);
  expect(today.slice(0, 3)).toEqual(yesterday.slice(1));
  expect(today).not.toEqual(yesterday);
  expect(dailyOffers([...catalog].reverse(), midnight + 3_600_000)).toEqual(today);
  expect([...yesterday, ...today].every(item => item.available && item.price > 0)).toBe(true);
});

test('daily offers show the available selection when there are fewer than four', () => {
  const available = offer('plain');
  expect(dailyOffers([offer('festival', { available: false }), available, offer('free', { price: 0 })]))
    .toEqual([available]);
});
