import type { CampaignDuel, Hero } from '../types';
import { sagaChapters } from '../content/saga';
import { campaign } from './script';

const HERO_KEY = 'donke.campaign.hero';
const STARTER_KEY = 'donke.campaign.starter';
const clearedKey = (hero: Hero['id']) => 'donke.campaign.cleared.' + hero;
const SAGA_KEY = 'donke.campaign.chronicle.cleared';
const sagaIndex = new Map(sagaChapters.map((chapter, index) => [chapter.id, index]));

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

export function starterHero() {
  return heroById(read(STARTER_KEY)) ?? campaign.find(hero => clearedCount(hero) > 0);
}

export function arcOpen(hero: Hero) {
  const starter = starterHero();
  return !starter || starter.id === hero.id || clearedCount(hero) > 0 || clearedCount(starter) === starter.chapters.length;
}

export function clearedSagaCount() {
  const cleared = Number(read(SAGA_KEY));
  return Number.isInteger(cleared) && cleared > 0 ? Math.min(cleared, sagaChapters.length) : 0;
}

/** The hero and chapter a duel refers to, with the chapter that follows it. */
export function findDuel(duel: CampaignDuel) {
  const hero = heroById(duel.heroId);
  if (!hero) return undefined;
  const chronicleIndex = sagaIndex.get(duel.chapterId);
  if (chronicleIndex !== undefined && sagaChapters[chronicleIndex]?.heroId === duel.heroId) {
    const next = sagaChapters[chronicleIndex + 1];
    return { hero, chapter: sagaChapters[chronicleIndex]!, index: chronicleIndex, chronicle: true,
      next: next && { heroId: next.heroId, chapterId: next.id } };
  }
  const index = hero.chapters.findIndex(chapter => chapter.id === duel.chapterId);
  const next = index >= 0 ? hero.chapters[index + 1] : undefined;
  return index >= 0 ? { hero, chapter: hero.chapters[index]!, index, chronicle: false,
    next: next && { heroId: hero.id, chapterId: next.id } } : undefined;
}

export function beginDuel(duel: CampaignDuel) {
  const found = findDuel(duel);
  if (!found) return undefined;
  if (found.chronicle) return found.index <= clearedSagaCount() ? found : undefined;
  if (!arcOpen(found.hero) || found.index > clearedCount(found.hero)) return undefined;
  if (!starterHero()) write(STARTER_KEY, found.hero.id);
  saveHero(found.hero.id);
  return found;
}

export function recordClear(duel: CampaignDuel) {
  const found = findDuel(duel);
  if (!found) return;
  if (found.chronicle) {
    if (found.index === clearedSagaCount()) write(SAGA_KEY, String(found.index + 1));
  } else if (arcOpen(found.hero) && found.index === clearedCount(found.hero)) {
    write(clearedKey(found.hero.id), String(found.index + 1));
  }
}
