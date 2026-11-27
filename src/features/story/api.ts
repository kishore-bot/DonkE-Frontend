import { ApiError, isDateString, isNonNegativeInteger, isRecord, request } from '../../shared/http';
import type { SceneEmote } from '../../domain/emotes';
import { isSceneEmote } from '../../shared/emoteContract';
import type { Card } from '../../domain/match';
import type { Practice } from '../practice/api';
import type { Character } from '../season/api';

export type StoryAttempt = Practice & {
  pack_key: string;
  season_id: string;
  chapter_id: string;
  chapter_title: string;
  rival: string;
  character: Character;
  rewards_eligible: boolean;
};

type Comparison = { escaped: boolean; plays: number };
export type StoryEntry =
  | { seasonId: string; character: Character; token?: string; adaptive?: boolean; chapterId?: string }
  | { resumeToken: string }
  | { challengeCode: string; comparison: Comparison };
export type Challenge = { pack_title: string; rival: string; character: Character; result: Comparison };

type Receipt = { escaped: boolean; first_clear: boolean; points: number; coins: number };
type Progress = { cleared: boolean; points: number; target: number; awakened_character_id: string | null };
export type AwakeningStep = {
  id: string;
  text: string;
  source: string;
  requires: string[];
  status: 'complete' | 'ready' | 'blocked';
};
export type AwakeningPath = Progress & { claim_available: boolean; claim_deadline: string; steps: AwakeningStep[] };

const challengePath = (code: string) => '/story/challenges/' + encodeURIComponent(code);
export async function startStory(entry: StoryEntry) {
  if ('resumeToken' in entry) {
    const saved = await resumeStory(entry.resumeToken);
    if (!saved) throw new Error('This saved duel has expired.');
    return saved;
  }
  if ('challengeCode' in entry) return request<StoryAttempt>(challengePath(entry.challengeCode) + '/attempts', undefined, {});
  return request<StoryAttempt>('/story/attempts', entry.token, {
    season_id: entry.seasonId, character_id: entry.character.id, adaptive: entry.adaptive, chapter_id: entry.chapterId,
  });
}
type ChapterStatus = 'ready' | 'cleared' | 'scheduled' | 'sign_in' | 'prerequisite';
type Chapter = {
  chapter_id: string; act: number; title: string; opens_at: string; requires: string | null;
  coins: number; points: number; status: ChapterStatus;
};
const chapterStatuses = new Set<string>(['ready', 'cleared', 'scheduled', 'sign_in', 'prerequisite']);
function isChapter(raw: unknown): raw is Chapter {
  return isRecord(raw) && typeof raw.chapter_id === 'string' && typeof raw.title === 'string'
    && (raw.act === 1 || raw.act === 2 || raw.act === 3) && isDateString(raw.opens_at)
    && (raw.requires === null || typeof raw.requires === 'string') && isNonNegativeInteger(raw.coins)
    && isNonNegativeInteger(raw.points) && typeof raw.status === 'string' && chapterStatuses.has(raw.status);
}
export function decodeChapters(raw: unknown): Chapter[] {
  if (!Array.isArray(raw) || !raw.every(isChapter)) throw new Error('Could not read the story map.');
  return raw;
}
export const loadChapters = async (season: string, token?: string) =>
  decodeChapters(await request<unknown>('/seasons/' + encodeURIComponent(season) + '/story/chapters', token));
function isSavedAttempt(raw: unknown): raw is StoryAttempt {
  return isRecord(raw) && typeof raw.game_id === 'string' && typeof raw.access_token === 'string'
    && typeof raw.season_id === 'string' && typeof raw.chapter_id === 'string'
    && typeof raw.chapter_title === 'string' && typeof raw.pack_key === 'string' && typeof raw.rival === 'string'
    && isRecord(raw.character) && typeof raw.character.id === 'string'
    && isRecord(raw.view) && isNonNegativeInteger(raw.view.version) && 'outcome' in raw.view
    && Array.isArray(raw.view.hand) && Array.isArray(raw.view.legal_moves) && Array.isArray(raw.view.card_counts)
    && Array.isArray(raw.view.table) && Array.isArray(raw.view.escape_order)
    && Array.isArray(raw.events) && raw.rewards_eligible === true;
}
export async function resumeStory(token: string) {
  const saved = await request<unknown>('/story/attempts/resume', token);
  if (saved === null || isSavedAttempt(saved)) return saved;
  throw new Error('Could not read the saved story duel.');
}

export const loadChallenge = (code: string) => request<Challenge>(challengePath(code));
export const shareAttempt = (attempt: StoryAttempt) =>
  request<{ code: string }>('/story/attempts/' + encodeURIComponent(attempt.game_id) + '/share', attempt.access_token, {});


const seasonPath = (seasonId: string) => '/seasons/' + encodeURIComponent(seasonId) + '/me';
export const loadAwakeningPath = (seasonId: string, token: string) =>
  request<AwakeningPath>(seasonPath(seasonId) + '/awakening/path', token);
export const loadPendingAwakening = (token: string) =>
  request<{ season_id: string; title: string } | null>('/story/awakening/pending', token);
export const awaken = (seasonId: string, token: string) =>
  request<Progress>(seasonPath(seasonId) + '/awakening', token, {});
export const storyReceipt = (attempt: StoryAttempt, token: string) =>
  request<Receipt>('/story/attempts/' + encodeURIComponent(attempt.game_id) + '/result', token, {
    attempt_token: attempt.access_token,
  });

type DuelEvidence = {
  intent: string; source: string; card: Card; candidate_count: number;
  played_safe_rate: number; best_safe_rate: number;
};
type DuelFeedback = { answer: string; citation: string | null; evidence: DuelEvidence | null };
export const explainDuel = (attempt: StoryAttempt, question?: string) =>
  request<DuelFeedback>('/story/attempts/' + encodeURIComponent(attempt.game_id) + '/coach'
    + (question ? '?question=' + encodeURIComponent(question) : ''), attempt.access_token);

export type CueMoment = 'strike' | 'victory';
export async function loadCue(attempt: StoryAttempt, moment: CueMoment) {
  const path = '/story/cues/' + encodeURIComponent(attempt.pack_key) + '/' + encodeURIComponent(attempt.character.id) + '/' + moment;
  try {
    const cue = await request<{ caption?: unknown; audio_locale?: unknown }>(path);
    if (typeof cue?.caption !== 'string') throw new Error('The scene caption could not be read.');
    const audioLocale = cue.audio_locale === 'en' || cue.audio_locale === 'ja' ? cue.audio_locale : null;
    return { caption: cue.caption, audioLocale, audioUrl: audioLocale ? '/api/v1' + path + '/audio/' + audioLocale : null };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

type Highlight = {
  move: number; card: { rank: string; suit: string }; legal_choices: number; played_safe_rate: number;
  alternative_safe_rate: number; played_samples: number; emote: SceneEmote;
};
const isRate = (value: unknown): value is number => typeof value === 'number' && value >= 0 && value <= 1;
export function decodeHighlight(raw: unknown): Highlight | null {
  if (raw === null) return null;
  if (isRecord(raw) && raw.version === 'strike-review-v1' && isNonNegativeInteger(raw.move)
    && isRecord(raw.card) && typeof raw.card.rank === 'string' && typeof raw.card.suit === 'string'
    && isNonNegativeInteger(raw.legal_choices) && isNonNegativeInteger(raw.played_samples)
    && isRate(raw.played_safe_rate) && isRate(raw.alternative_safe_rate) && isSceneEmote(raw.emote)) {
    return {
      move: raw.move,
      card: { rank: raw.card.rank, suit: raw.card.suit },
      legal_choices: raw.legal_choices,
      played_safe_rate: raw.played_safe_rate,
      alternative_safe_rate: raw.alternative_safe_rate,
      played_samples: raw.played_samples,
      emote: raw.emote,
    };
  }
  throw new Error('Could not read the Strike review.');
}
export const loadHighlight = async (id: string, token: string) =>
  decodeHighlight(await request<unknown>('/story/attempts/' + encodeURIComponent(id) + '/highlight', token));
