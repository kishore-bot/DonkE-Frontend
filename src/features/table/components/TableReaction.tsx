import { cosmeticEmoteLabel, eventReward } from '../../../domain/eventEmotes';
import { EventShowcase } from '../../season/components/EventShowcase';
import { MatchCharacterAvatar } from './MatchCharacterAvatar';

export function TableReaction({ sku, character, performer, player, label }: {
  sku: string; character?: string | null; performer?: string | null; player: string; label?: string;
}) {
  if (eventReward(sku) && performer) return <div className="event-reaction">
    <EventShowcase id={character} name={performer} sku={sku} player={player} />
  </div>;

  const motion = sku === 'grimoire_fan:emote' ? 'flourish' : sku === 'duelist_salute:emote' ? 'salute' : 'resolve';
  return <p className="arena-reaction" role="status" data-motion={motion}>
    {character && <MatchCharacterAvatar id={character} />}
    {player}{performer && ' · ' + performer} · {label ?? cosmeticEmoteLabel(sku) ?? 'Emote'}
  </p>;
}
