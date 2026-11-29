import { isRecord, request } from '../../../shared/api/http';
import { isCharacter } from '../../season/schemas/season';
import type { Character } from '../../season/types';

export type PlaySetup = {
  display_name: string;
  display_name_required: boolean;
  character_id: string | null;
  season_id: string | null;
  season_title: string | null;
  season_cast: Character[];
};

const path = '/auth/me/play-setup';
const optionalText = (value: unknown) => value === null || typeof value === 'string';

function decode(value: unknown): PlaySetup {
  if (isRecord(value) && typeof value.display_name === 'string' && typeof value.display_name_required === 'boolean'
    && optionalText(value.character_id) && optionalText(value.season_id) && optionalText(value.season_title)
    && Array.isArray(value.season_cast) && value.season_cast.every(isCharacter)) return value as PlaySetup;
  throw new Error('Could not read your online setup.');
}

export async function loadPlaySetup(token: string) {
  return decode(await request<unknown>(path, token));
}

export async function savePlaySetup(token: string, seasonId: string | null, characterId: string, displayName?: string) {
  return decode(await request<unknown>(path, token, {
    season_id: seasonId, character_id: characterId, display_name: displayName,
  }, 'PUT'));
}
