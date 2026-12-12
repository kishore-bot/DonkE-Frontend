import { useEffect } from 'react';
import { playSound } from '../../../shared/audio/sfx';
import { cosmeticEmoteLabel, eventReward } from '../../../domain/eventEmotes';
import { collectionEmote } from '../../../domain/characterCollections';
import { EventShowcase } from '../../season/components/EventShowcase';
import { MatchCharacterAvatar } from './MatchCharacterAvatar';
import './collection-reaction.css';

export function TableReaction({ sku, character, performer, player, label }: {
  sku: string; character?: string | null; performer?: string | null; player: string; label?: string;
}) {
  useEffect(() => { playSound('pop'); }, []);
  const performance = collectionEmote(sku);
  if (performance) return <div className="collection-reaction" role="status"
    data-collection-hero={performance.hero} data-accent={performance.accent}>
    <span className="collection-reaction-portrait"><MatchCharacterAvatar id={performance.hero} /><i aria-hidden="true" /></span>
    <span><small>{player}{performer && ' · ' + performer}</small><strong>{label ?? performance.label}</strong></span>
  </div>;
  if (eventReward(sku) && performer) return <div className="event-reaction">
    <EventShowcase id={character} name={performer} sku={sku} player={player} />
  </div>;

  const motion = sku === 'grimoire_fan:emote' ? 'flourish' : sku === 'duelist_salute:emote' ? 'salute' : 'resolve';
  return <p className="arena-reaction" role="status" data-motion={motion}>
    {character && <MatchCharacterAvatar id={character} />}
    {player}{performer && ' · ' + performer} · {label ?? cosmeticEmoteLabel(sku) ?? 'Emote'}
  </p>;
}
