import { asset } from '../../../shared/helpers/asset';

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

export function portraitAsset(portrait: ArenaPortrait) {
  return asset('/art/clover-' + portraits[portrait].art + '.webp');
}

export function seatPortrait(relativeSeat: number, player: ArenaPlayerPortrait = 'ember'): ArenaPortrait {
  if (relativeSeat === 1 && player === 'storm') return 'ember';
  return opponents[relativeSeat - 1] ?? player;
}

export type ArenaSeat = {
  index: number; name: string; portrait: ArenaPortrait; count: number;
  status: 'turn' | 'escaped' | 'forfeited' | 'waiting'; bot?: boolean;
};

export function ArenaSeats({ seats }: { seats: ArenaSeat[] }) {
  return <ul className="arena-seats" aria-label="Opponents">
    {seats.map(seat => <li key={seat.index} data-status={seat.status}>
      <div className="arena-seat-art"><img src={portraitAsset(seat.portrait)} alt="" /></div>
      <div className="arena-seat-badge">
        <strong>{seat.name}</strong>
        <small>{seat.status === 'escaped' ? 'Escaped' : seat.status === 'forfeited' ? 'Forfeited' : seat.count + ' cards'}</small>
        {seat.status === 'turn' ? <span>Playing</span> : seat.bot && <span>Bot</span>}
      </div>
    </li>)}
  </ul>;
}

export function PlayerPortrait({ portrait, name, count, active, playable }: {
  portrait: ArenaPortrait; name: string; count: number; active: boolean; playable?: number;
}) {
  return <details className="arena-identity" data-active={active}>
    <summary>
      <img alt="" src={portraitAsset(portrait)} />
      <span><strong>{name}</strong><small>{count} cards{playable !== undefined ? ' · ' + playable + ' playable' : ''}</small></span>
      <span className="arena-character-label">Character</span>
    </summary>
    <div className="arena-character">
      <img alt="" src={portraitAsset(portrait)} />
      <div><strong>{portraits[portrait].name}</strong><p>{portraits[portrait].description}</p></div>
    </div>
  </details>;
}
