import type { ReactNode } from 'react';
import { suits } from '../../../domain/cards';
import type { Card } from '../../../domain/match';
import { heroFace, isHero } from '../../season/heroes';
import { PlayerTitle } from '../../finals/components/PlayerTitles';
import { asset } from '../../../shared/helpers/asset';
import { characterArt, MatchCharacterAvatar, matchCharacter } from './MatchCharacterAvatar';
import { TurnRing, type TurnClock } from './TurnRing';

import { PlayerLoadout, usePlayerFrame } from '../../progress/components/PlayerEquipment';

export type ArenaPlayerPortrait = 'ember' | 'storm';
export type ArenaPortrait = ArenaPlayerPortrait | 'keeper' | 'yami' | 'luck';

const portraits = {
  ember: { art: 'asta', name: 'Asta', description: 'A Black Bulls swordsman who fights with anti-magic.' },
  storm: { art: 'yuno', name: 'Yuno', description: 'A wind mage with a four-leaf grimoire.' },
  keeper: { art: 'noelle', name: 'Noelle Silva', description: 'A Black Bulls mage who commands water magic.' },
  yami: { art: 'yami', name: 'Yami Sukehiro', description: 'The captain of the Black Bulls and a wielder of Dark Magic.' },
  luck: { art: 'luck', name: 'Luck Voltia', description: 'A Black Bulls mage who fights with Lightning Magic.' },
};

const opponents = ['storm', 'keeper', 'yami', 'luck'] as const;

/** The character's first name, to label a bot drawn with that art. */
export function portraitName(portrait: ArenaPortrait) {
  return portraits[portrait].name.split(' ')[0]!;
}

export function portraitAsset(portrait: ArenaPortrait) {
  return asset('/art/clover-' + portraits[portrait].art + '.webp');
}

export function seatPortrait(relativeSeat: number, player: ArenaPlayerPortrait = 'ember'): ArenaPortrait {
  if (relativeSeat === 1 && player === 'storm') return 'ember';
  return opponents[relativeSeat - 1] ?? player;
}

export type ArenaSeat = {
  /** `null` shows the seat's initial instead of artwork. */
  index: number; name: string; portrait: ArenaPortrait | null; count: number;
  /** An online player, whose season title shows by the name. */
  playerId?: string | null;
  characterId?: string | null; characterName?: string | null;
  status: 'turn' | 'escaped' | 'forfeited' | 'waiting'; bot?: boolean;
  /** Counts the active seat's turn down around its portrait. */
  turnClock?: TurnClock;
  /** Suits this seat is known to be out of. */
  voids?: ReadonlySet<Card['suit']>;
};

/** `reaction` is an emote picture shown over the art of the seat that sent it, clear of the name badge and the trick. */
export function ArenaSeats({ seats, reaction }: { seats: ArenaSeat[]; reaction?: { seat: number; node: ReactNode } }) {
  return <ul className="arena-seats" aria-label="Opponents">
    {seats.map(seat => <li key={seat.index} data-seat={seat.index} data-status={seat.status}
      data-low={seat.count > 0 && seat.count <= 2 && seat.status !== 'escaped' && seat.status !== 'forfeited'}>
      <div className="arena-seat-art">{reaction?.seat === seat.index && reaction.node}{seat.status === 'turn' && seat.turnClock && <TurnRing key={seat.turnClock.key} clock={seat.turnClock} />}{seat.characterId
        ? isHero(seat.characterId) ? <img className="arena-seat-face" decoding="async" src={heroFace(seat.characterId)} alt="" />
        : characterArt(seat.characterId) ? <img decoding="async" src={characterArt(seat.characterId)} alt="" /> : <MatchCharacterAvatar id={seat.characterId} />
        : seat.portrait ? <img decoding="async" src={portraitAsset(seat.portrait)} alt="" />
          : <span className="arena-seat-initial" aria-hidden="true">{seat.name.charAt(0)}</span>}</div>
      <div className="arena-seat-badge">
        <strong>{seat.name}</strong>
        <PlayerTitle playerId={seat.playerId} />
        {(seat.characterName || matchCharacter(seat.characterId)?.name) && <small>{seat.characterName ?? matchCharacter(seat.characterId)?.name}</small>}
        <small>{seat.status === 'escaped' ? 'Escaped' : seat.status === 'forfeited' ? 'Forfeited' : seat.count + (seat.count === 1 ? ' card' : ' cards')}</small>
        {seat.status === 'turn' ? <span>Playing</span> : seat.bot && <span>Bot</span>}
        {seat.voids?.size ? <span className="arena-seat-voids" aria-label={'Out of ' + [...seat.voids].join(', ').toLowerCase()}>
          {[...seat.voids].map(suit => <span key={suit} data-red={suit === 'Hearts' || suit === 'Diamonds'}>{suits[suit]}</span>)}
        </span> : null}
      </div>
    </li>)}
  </ul>;
}

export function PlayerPortrait({ playerId, portrait, name, count, active, playable, characterId, characterName, turnClock }: {
  portrait: ArenaPortrait; name: string; count: number; active: boolean; playable?: number;
  playerId?: string; characterId?: string | null; characterName?: string | null;
  turnClock?: TurnClock;
}) {
  const frame = usePlayerFrame();
  const character = matchCharacter(characterId);
  const label = characterName ?? character?.name;
  const art = characterId ? <MatchCharacterAvatar id={characterId} /> : <img decoding="async" alt="" src={portraitAsset(portrait)} />;
  return <details className="arena-identity" data-player-frame={frame} data-active={active}>
    <summary>
      <span className="portrait-ring">{art}{active && turnClock && <TurnRing key={turnClock.key} clock={turnClock} />}</span>
      <span><strong>{label ? name + ' · ' + label : name}</strong><small>{count} {count === 1 ? 'card' : 'cards'}{playable !== undefined ? ' · ' + playable + ' playable' : ''}</small><PlayerTitle playerId={playerId} /></span>
      <PlayerLoadout compact />
      <span className="arena-character-label">Character</span>
    </summary>
    <div className="arena-character">
      {art}
      <div><strong>{label ?? portraits[portrait].name}</strong>
        {characterId ? character?.role && <p>{character.role}</p> : <p>{portraits[portrait].description}</p>}
      </div>
    </div>
  </details>;
}
