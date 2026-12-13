import { asset } from '../../../shared/helpers/asset';
import { CloverIcon, type CloverMark } from '../../../shared/ui/CloverIcon';
import { heroFace, heroPortrait, isHero } from '../../season/heroes';
import { storyRoster } from '../../story/roster';

const artwork = new Set(['asta', 'yuno', 'noelle', 'yami', 'luck']);
const marks: Record<keyof typeof storyRoster, CloverMark> = { 'Black Bulls': 'crest', 'Golden Dawn': 'clover', 'Other leads': 'crown' };
const roster = new Map(Object.entries(marks).flatMap(([group, mark]) =>
  storyRoster[group as keyof typeof storyRoster].map(item => [item.id, { ...item, mark }] as const)));

export function matchCharacter(id?: string | null) {
  return id ? roster.get(id) : undefined;
}

export function characterArt(id: string) {
  if (isHero(id)) return heroPortrait(id);
  if (id === 'ashblade') return asset('/art/crimson.webp');
  if (id === 'stormscribe' || id === 'gale') return asset('/art/tempest.webp');
  return artwork.has(id) ? asset('/art/clover-' + id + '.webp')
    : roster.has(id) ? asset('/art/event-roster/' + id + '.webp') : undefined;
}

export function MatchCharacterAvatar({ id }: { id: string }) {
  const art = isHero(id) ? heroFace(id) : characterArt(id);
  return <span className="match-character-avatar" aria-hidden="true">
    {art ? <img decoding="async" alt="" src={art} />
      : <CloverIcon name={matchCharacter(id)?.mark ?? 'character'} />}
  </span>;
}
