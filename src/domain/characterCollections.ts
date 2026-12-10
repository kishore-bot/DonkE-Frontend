import type { EmoteMotion } from './emotes';

export type CharacterOutfit = 'forgeguard' | 'starweave' | 'pearlguard' | 'nightcoat';
export type CollectionHero = 'asta' | 'yuno' | 'noelle' | 'yami';

type Performance = {
  sku: string;
  label: string;
  motion: EmoteMotion;
  accent: string;
};

type Collection = {
  outfit: CharacterOutfit;
  outfitName: string;
  track: string;
  instrument: string;
  emotes: readonly Performance[];
};

export const collections = {
  asta: {
    outfit: 'forgeguard', outfitName: 'Forgeguard', track: 'Embers at the Forge', instrument: 'Low drums and struck steel',
    emotes: [
      { sku: 'asta_steady_grip_emote', label: 'Steady Grip', motion: 'resolve', accent: 'steady' },
      { sku: 'asta_blade_tap_emote', label: 'Blade Tap', motion: 'salute', accent: 'salute' },
      { sku: 'asta_deck_sparks_emote', label: 'Deck Sparks', motion: 'flourish', accent: 'flourish' },
      { sku: 'asta_cut_clean_emote', label: 'Cut Clean', motion: 'resolve', accent: 'strike' },
      { sku: 'asta_extra_practice_emote', label: 'Extra Practice', motion: 'salute', accent: 'donkey' },
    ],
  },
  yuno: {
    outfit: 'starweave', outfitName: 'Starweave Coat', track: 'Wind Above the Stars', instrument: 'Glass bells and airy sustained tones',
    emotes: [
      { sku: 'yuno_still_center_emote', label: 'Still Center', motion: 'resolve', accent: 'steady' },
      { sku: 'yuno_small_nod_emote', label: 'Small Nod', motion: 'salute', accent: 'salute' },
      { sku: 'yuno_paper_vane_emote', label: 'Paper Vane', motion: 'flourish', accent: 'flourish' },
      { sku: 'yuno_crosswind_emote', label: 'Crosswind', motion: 'flourish', accent: 'strike' },
      { sku: 'yuno_more_to_sort_emote', label: 'More to Sort', motion: 'salute', accent: 'donkey' },
    ],
  },
  noelle: {
    outfit: 'pearlguard', outfitName: 'Pearl-Tide Regalia', track: 'The Tide Holds', instrument: 'A rocking pulse and a rounded water bell',
    emotes: [
      { sku: 'noelle_steady_tide_emote', label: 'Steady Tide', motion: 'resolve', accent: 'steady' },
      { sku: 'noelle_court_bow_emote', label: 'Court Bow', motion: 'salute', accent: 'salute' },
      { sku: 'noelle_tide_ring_emote', label: 'Tide Ring', motion: 'flourish', accent: 'flourish' },
      { sku: 'noelle_breakwater_emote', label: 'Breakwater', motion: 'resolve', accent: 'strike' },
      { sku: 'noelle_room_for_more_emote', label: 'Room for More', motion: 'salute', accent: 'donkey' },
    ],
  },
  yami: {
    outfit: 'nightcoat', outfitName: 'Midnight Captain', track: 'Last Lantern', instrument: 'Dark bass, brushed ticks and an offbeat melody',
    emotes: [
      { sku: 'yami_hold_the_line_emote', label: 'Hold the Line', motion: 'resolve', accent: 'steady' },
      { sku: 'yami_captains_nod_emote', label: 'Captain’s Nod', motion: 'salute', accent: 'salute' },
      { sku: 'yami_lantern_check_emote', label: 'Lantern Check', motion: 'flourish', accent: 'flourish' },
      { sku: 'yami_ink_cut_emote', label: 'Ink Cut', motion: 'resolve', accent: 'strike' },
      { sku: 'yami_keeping_these_emote', label: 'I’m Keeping These', motion: 'salute', accent: 'donkey' },
    ],
  },
} as const satisfies Record<CollectionHero, Collection>;

const bySku = new Map<string, Performance & { hero: CollectionHero }>(Object.entries(collections).flatMap(([hero, collection]) =>
  collection.emotes.map(emote => [emote.sku, { ...emote, hero: hero as CollectionHero }] as const)));

export function collectionEmote(sku: string) {
  return bySku.get(sku);
}
