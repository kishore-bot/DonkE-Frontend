import type { CSSProperties } from 'react';
import { suits } from '../../../domain/cards';
import type { Card } from '../../../domain/match';
import { heroFace, isHero } from '../../season/heroes';
import { PlayerTitle } from '../../finals/components/PlayerTitles';
import { asset } from '../../../shared/helpers/asset';
import { seatSlot } from '../helpers/stage';
import { characterArt, MatchCharacterAvatar, matchCharacter } from './MatchCharacterAvatar';
import { TurnRing, type TurnClock } from './TurnRing';
import { PlayerLoadout, usePlayerFrame } from '../../progress/components/PlayerEquipment';
import '../styles/stadium.css';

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

/** The small round picture for a seat: the hero's face, the character's art, the seat's portrait, or an initial. */
function SeatArt({ characterId, portrait, name }: { characterId?: string | null; portrait?: ArenaPortrait | null; name: string }) {
  if (characterId) {
    if (isHero(characterId)) return <img className="chip-face" decoding="async" src={heroFace(characterId)} alt="" />;
    const art = characterArt(characterId);
    return art ? <img className="chip-face" decoding="async" src={art} alt="" /> : <MatchCharacterAvatar id={characterId} />;
  }
  return portrait ? <img className="chip-face" decoding="async" src={portraitAsset(portrait)} alt="" />
    : <span className="chip-initial" aria-hidden="true">{name.charAt(0)}</span>;
}

/** The art that pops out for an emote or a Strike: a full portrait where there is one. */
export function seatStageArt(characterId: string | null | undefined, portrait: ArenaPortrait | null | undefined) {
  return (characterId && characterArt(characterId)) || (portrait ? portraitAsset(portrait) : undefined);
}

/**
 * The other players as small round chips along the top arc of the table: a
 * ring around the avatar (it counts the turn down on the active seat), the
 * short name and the number of cards left. `you` and the seat order place each
 * chip; the stadium CSS reads its `--x` and `--y`.
 */
export function ArenaSeats({ seats, you = 0, total, arc = false }: { seats: ArenaSeat[]; you?: number; total?: number; arc?: boolean }) {
  const count = total ?? seats.length + 1;
  return <ul className="seat-chips" aria-label="Opponents" data-arc={arc || undefined}>
    {seats.map(seat => {
      const slot = seatSlot((seat.index - you + count) % count, count);
      const out = seat.status === 'escaped' || seat.status === 'forfeited';
      return <li key={seat.index} data-seat={seat.index} data-seat-anchor={seat.index} data-status={seat.status}
        data-low={seat.count > 0 && seat.count <= 2 && !out}
        style={{ '--x': slot.chip.x + '%', '--y': slot.chip.y + '%' } as CSSProperties}>
        <div className="chip-ring">
          {seat.status === 'turn' && seat.turnClock && <TurnRing key={seat.turnClock.key} clock={seat.turnClock} />}
          <SeatArt characterId={seat.characterId} portrait={seat.portrait} name={seat.name} />
          <b className="chip-count" aria-label={seat.status === 'escaped' ? 'Escaped' : seat.status === 'forfeited' ? 'Forfeited'
            : seat.count + (seat.count === 1 ? ' card' : ' cards')}>{out ? '✓' : seat.count}</b>
        </div>
        <strong className="chip-name">{seat.name}</strong>
        {(seat.bot || out || seat.voids?.size) ? <span className="chip-meta">
          {out ? <em>{seat.status === 'escaped' ? 'Safe' : 'Out'}</em> : seat.bot && <em>Bot</em>}
          {seat.voids?.size ? <span className="chip-voids" aria-label={'Out of ' + [...seat.voids].join(', ').toLowerCase()}>
            {[...seat.voids].map(suit => <span key={suit} data-red={suit === 'Hearts' || suit === 'Diamonds'}>{suits[suit]}</span>)}
          </span> : null}
        </span> : null}
      </li>;
    })}
  </ul>;
}

/** The player's own small chip beside the hand: avatar, name and how many cards are left. */
export function PlayerPortrait({ playerId, portrait, name, count, active, playable, characterId, characterName, turnClock }: {
  portrait: ArenaPortrait; name: string; count: number; active: boolean; playable?: number;
  playerId?: string; characterId?: string | null; characterName?: string | null;
  turnClock?: TurnClock;
}) {
  const frame = usePlayerFrame();
  const label = characterName ?? matchCharacter(characterId)?.name;
  return <div className="own-chip" data-seat-anchor="you" data-player-frame={frame} data-active={active}
    title={label ? name + ' · ' + label : name}>
    <span className="chip-ring">
      {active && turnClock && <TurnRing key={turnClock.key} clock={turnClock} />}
      <SeatArt characterId={characterId} portrait={portrait} name={name} />
      <b className="chip-count" aria-label={count + (count === 1 ? ' card' : ' cards')}>{count}</b>
    </span>
    <span className="own-meta"><strong>{name}</strong>
      <small>{playable !== undefined ? playable + ' playable' : count + (count === 1 ? ' card' : ' cards')}</small>
      <PlayerTitle playerId={playerId} />
    </span>
    <PlayerLoadout compact />
  </div>;
}
