import { isNonNegativeInteger, isRecord, request } from '../../../shared/api/http';
import type { Hero } from '../types';

type HeroId = Hero['id'];
export type Journal = { starter: HeroId | null; active: HeroId | null; cleared: Record<HeroId, number> };
const hero = (value: unknown) => value === null || value === 'asta' || value === 'yuno';

export async function loadJournal(token: string): Promise<Journal> {
  const data = await request<unknown>('/campaign/me', token);
  if (!isRecord(data) || !hero(data.starter) || !hero(data.active) || !isRecord(data.cleared)
    || !isNonNegativeInteger(data.cleared.asta) || !isNonNegativeInteger(data.cleared.yuno)) throw new Error('Could not read campaign progress.');
  return { starter: data.starter, active: data.active, cleared: { asta: data.cleared.asta, yuno: data.cleared.yuno } };
}
