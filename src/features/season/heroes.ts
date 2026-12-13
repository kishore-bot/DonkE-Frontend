import { asset } from '../../shared/helpers/asset';

/** The free original heroes. Their rigs do not match them, so only 2D art ever draws them. */
export const HERO_IDS = ['spade-shadow', 'heart-flame', 'diamond-crystal', 'club-thorn'] as const;
export type HeroId = (typeof HERO_IDS)[number];

export function isHero(id?: string | null): id is HeroId {
  return HERO_IDS.includes(id as HeroId);
}

const art = (id: HeroId, kind: '' | '-face' | '-mvp') => asset('/art/heroes/hero-' + id + kind + '-v1.webp');

/** The 512x704 portrait. */
export const heroPortrait = (id: HeroId) => art(id, '');
/** The 256px square face crop for avatars. */
export const heroFace = (id: HeroId) => art(id, '-face');
/** The victory pose for the MVP screen. */
export const heroMvp = (id: HeroId) => art(id, '-mvp');
