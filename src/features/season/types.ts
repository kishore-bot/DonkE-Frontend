import type { SceneEmote } from '../../domain/emotes';
import type { StoryRoute } from '../../domain/story';

export type Character = {
  id: string;
  name: string;
  title: string;
  stage_theme: 'crimson' | 'tempest';
  model_url: string;
  /** A free original hero, drawn from 2D art only. */
  free?: boolean;
};

export type Manifest = {
  season_id: string;
  pack_key: string;
  starts_at: string;
  ends_at: string;
  pack: { anime_id: string; title: string; description: string; cast: Character[]; routes?: StoryRoute[] };
};

export type EmoteOptions = { selected: SceneEmote; options: SceneEmote[] };
