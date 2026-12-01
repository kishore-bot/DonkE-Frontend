import type { CampaignDuel, Hero } from '../types';
import { campaign } from './script';

const HERO_KEY = 'donke.campaign.hero';
const clearedKey = (hero: Hero['id']) => 'donke.campaign.cleared.' + hero;

function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Progress lasts for this visit only. */ }
}

export const heroById = (id: string | null | undefined) => campaign.find(hero => hero.id === id);

export const savedHero = () => heroById(read(HERO_KEY));
export const saveHero = (hero: Hero['id']) => write(HERO_KEY, hero);

/** How many chapters, from the first, this browser has cleared for a hero. */
export function clearedCount(hero: Hero) {
  const stored = Number(read(clearedKey(hero.id)));
  return Number.isInteger(stored) && stored > 0 ? Math.min(stored, hero.chapters.length) : 0;
}

/** The hero and chapter a duel refers to, with the chapter that follows it. */
export function findDuel(duel: CampaignDuel) {
  const hero = heroById(duel.heroId);
  const index = hero?.chapters.findIndex(chapter => chapter.id === duel.chapterId) ?? -1;
  return hero && index >= 0 ? { hero, chapter: hero.chapters[index]!, index, next: hero.chapters[index + 1] } : undefined;
}

export function recordClear(duel: CampaignDuel) {
  const found = findDuel(duel);
  if (found && found.index + 1 > clearedCount(found.hero)) {
    write(clearedKey(found.hero.id), String(found.index + 1));
  }
}
