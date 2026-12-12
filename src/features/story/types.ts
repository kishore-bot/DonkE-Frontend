import type { SceneEmote } from '../../domain/emotes';
import type { Card } from '../../domain/match';
import type { StoryObjective, StoryRoute } from '../../domain/story';
import type { Difficulty, Practice } from '../practice/types';
import type { Character } from '../season/types';

/** One line of dialogue. `attack` plays the speaker's 3D move where there is one. */
export type Line = { who: string; text: string; attack?: boolean; voice?: string };
export type CampaignStage = 'hage' | 'exam' | 'saussy' | 'dungeon';
/** A bundled clip in /videos by file name, or a bucket clip by URL with its still. */
export type FightVideo = { title: string; file: string } | { title: string; src: string; poster: string };
export type StoryChapter = {
  id: string; title: string; place: string; level: Difficulty; stage?: CampaignStage; fight?: FightVideo;
  /** A prebuilt 3D set (GLB URL) shown instead of the procedural stage. */
  set?: string;
  /** Opponent names in seat order, after the player. */
  rivals: string[];
  before: Line[]; win: Line[]; lose: Line[];
};
export type Hero = {
  id: 'asta' | 'yuno'; name: string; magic: string; summary: string;
  portrait: 'ember' | 'storm'; chapters: StoryChapter[];
};
export type Campaign = Hero[];
export type CampaignDuel = { heroId: Hero['id']; chapterId: string };

export type StoryAttempt = Practice & {
  pack_key: string;
  season_id: string;
  chapter_id: string;
  chapter_title: string;
  rival: string;
  character: Character;
  rewards_eligible: boolean;
  rival_memory?: StoryEvent | null;
  rival_target_rating?: number | null;
  rival_intent?: string;
};

export type Comparison = { escaped: boolean; plays: number };
export type StoryEntry =
  | { seasonId: string; character: Character; token?: string; adaptive?: boolean; chapterId?: string; route?: StoryRoute }
  | { resumeToken: string }
  | { archive: { seasonId: string; chapterId: string; token: string } }
  | { challengeCode: string; comparison: Comparison };
export type Challenge = { pack_title: string; rival: string; character: Character; result: Comparison };

export type Receipt = { escaped: boolean; first_clear: boolean; points: number; coins: number; objective?: StoryObjective };
export type AwakeningProgress = { cleared: boolean; points: number; target: number; awakened_character_id: string | null };
export type AwakeningStep = {
  id: string;
  text: string;
  source: string;
  requires: string[];
  status: 'complete' | 'ready' | 'blocked';
};
export type AwakeningPath = AwakeningProgress & { claim_available: boolean; claim_deadline: string; steps: AwakeningStep[] };
export type PendingReward = { season_id: string; title: string };

export type ChapterStatus = 'ready' | 'cleared' | 'scheduled' | 'sign_in' | 'prerequisite';
export type Chapter = {
  chapter_id: string; act: number; title: string; opens_at: string; requires: string | null;
  coins: number; points: number; status: ChapterStatus;
  rival?: string;
  /** The chapter's fixed objective. Null when the player chooses, absent from older APIs. */
  route?: StoryRoute | null;
};

export type DuelEvidence = {
  intent: string; source: string; card: Card; candidate_count: number;
  played_safe_rate: number; best_safe_rate: number;
};
export type StoryEvent = {
  sequence: number; move: number; kind: 'strike' | 'escaped' | 'finished' | 'strike_called' | 'strike_resolved';
  seat?: number | null; recipient?: number | null; cards?: number | null; success?: boolean | null;
};
export type DuelFeedback = { answer: string; citation: string | null; evidence: DuelEvidence | null; replay_event?: StoryEvent };

export type CollectionEntry = {
  season_id: string; title: string; ended_at: string; pack_key: string; character: Character;
  awakened: boolean; chapters: { id: string; title: string }[];
};

export type CueMoment = 'strike' | 'victory' | 'transform';
export type Cue = { caption: string; audioLocale: 'en' | 'ja' | null; audioUrl: string | null };
export type SceneIdentity = Pick<StoryAttempt, 'pack_key' | 'character'>;

export type Highlight = {
  move: number; card: { rank: string; suit: string }; legal_choices: number; played_safe_rate: number;
  alternative_safe_rate: number; played_samples: number; emote: SceneEmote;
};
