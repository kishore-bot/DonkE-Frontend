import { signatureHero } from '../../../domain/eventEmotes';
import type { CloverMark } from '../../../shared/ui/CloverIcon';
import type { Item } from '../types';

export const shopCategories = [
  ['featured', 'Featured'], ['characters', 'Characters'], ['emote', 'Emotes'],
  ['card_back', 'Card backs'], ['card_skin', 'Card skins'], ['frame', 'Frames'], ['title', 'Titles'],
] as const;
export type ShopCategory = (typeof shopCategories)[number][0];

const slots: Record<string, readonly [string, CloverMark]> = {
  emote: ['Emote', 'emote'], card_back: ['Card back', 'cards'], card_skin: ['Card skin', 'cards'],
  frame: ['Frame', 'character'], title: ['Title', 'crest'],
};

export function shopSlot(slot: string): readonly [string, CloverMark] {
  return slots[slot] ?? [slot.replaceAll('_', ' '), 'crest'];
}

export const shopCharacters = [
  { id: 'asta', name: 'Asta', theme: 'crimson', power: 'Anti-magic' },
  { id: 'yuno', name: 'Yuno', theme: 'tempest', power: 'Wind magic' },
  { id: 'noelle', name: 'Noelle', theme: 'tempest', power: 'Water magic' },
  { id: 'yami', name: 'Yami', theme: 'crimson', power: 'Dark magic' },
] as const;

export function shopCharacter(sku: string) {
  return shopCharacters.find(character => signatureHero(sku) === character.id || sku.startsWith(character.id + '_'));
}

/** Featured offers change at UTC midnight. The server still owns stock and prices. */
export function dailyOffers(catalog: Item[], now = Date.now()) {
  const offers = catalog.filter(item => item.available && item.price > 0)
    .sort((left, right) => left.sku.localeCompare(right.sku, 'en'));
  if (offers.length <= 4) return offers;
  const first = Math.floor(now / 86_400_000) % offers.length;
  return [...offers.slice(first), ...offers.slice(0, first)].slice(0, 4);
}

/** Time left until the offers rotate at the next UTC midnight, as "5h 12m" (or "12m" in the last hour). */
export function untilRotation(now = Date.now()) {
  const minutes = Math.max(1, Math.ceil((86_400_000 - now % 86_400_000) / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours ? hours + 'h ' + (minutes % 60) + 'm' : minutes + 'm';
}
