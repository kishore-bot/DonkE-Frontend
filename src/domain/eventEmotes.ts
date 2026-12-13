import { collectionEmote, type CharacterOutfit } from './characterCollections';
import { donkeyEmoteLabel } from './emotes';

export const eventRewards = [
  { kind: 'tiers', prefix: 'tier', key: '25', style: 'mantle', title: 'Crest mantle', requirement: 'Reach event tier 25' },
  { kind: 'bonus', prefix: 'bonus', key: '1', style: 'sash', title: 'Starlight sash', requirement: 'Earn one streak star' },
] as const;

export type EventCostume = (typeof eventRewards)[number]['style'] | CharacterOutfit;

export function signatureHero(sku: string) {
  return /^signature:([a-z][a-z0-9_-]{0,39}):emote$/.exec(sku)?.[1];
}

export function canPerform(sku: string, character?: string | null) {
  const required = signatureHero(sku);
  return !required || required === character;
}

export function eventReward(sku?: string | null) {
  if (!sku) return undefined;
  const hero = signatureHero(sku);
  if (hero) return { title: hero[0]!.toUpperCase() + hero.slice(1) + ' signature emote', style: 'mantle' as const };
  const [prefix, season, key, slot, extra] = sku.split(':');
  if (!season || slot !== 'emote' || extra !== undefined) return undefined;
  return eventRewards.find(reward => reward.prefix === prefix && reward.key === key);
}

export function cosmeticEmoteLabel(sku: string) {
  return collectionEmote(sku)?.label ?? donkeyEmoteLabel(sku) ?? eventReward(sku)?.title
    ?? ({ 'grimoire_fan:emote': 'Grimoire Fan', 'duelist_salute:emote': 'Duelist Salute' } as Record<string,string>)[sku];
}
