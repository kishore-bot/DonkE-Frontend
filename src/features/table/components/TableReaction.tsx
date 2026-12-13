import { useEffect } from 'react';
import { playSound } from '../../../shared/audio/sfx';
import { cosmeticEmoteLabel, eventReward } from '../../../domain/eventEmotes';
import { donkeyEmoteArt } from '../../../domain/emotes';
import { asset } from '../../../shared/helpers/asset';
import { collectionEmote } from '../../../domain/characterCollections';
import { EventShowcase } from '../../season/components/EventShowcase';
import { MatchCharacterAvatar } from './MatchCharacterAvatar';
import './collection-reaction.css';

export function TableReaction({ sku, character, performer, player, label, own, place }: {
  /** `seat`: drawn over the sender's seat art instead of the trick area. */
  place?: 'seat';
  sku: string; character?: string | null; performer?: string | null; player: string; label?: string;
  /** True when the sender sits at the bottom of the table (the player's own seat). */
  own?: boolean;
}) {
  useEffect(() => { playSound('pop'); }, []);
  const donkey = donkeyEmoteArt(sku);
  if (donkey) return <div className="donkey-reaction" role="status" data-own={own ?? player === 'You'} data-place={place}>
    <img src={asset(donkey)} alt="" decoding="async" />
    <small>{player} · {label ?? cosmeticEmoteLabel(sku) ?? 'Emote'}</small>
  </div>;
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
