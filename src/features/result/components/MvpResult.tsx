import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Card, View } from '../../../domain/match';
import { playSound } from '../../../shared/audio/sfx';
import { cue } from '../../../shared/feedback/cues';
import { asset } from '../../../shared/helpers/asset';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { FxClip } from '../../../shared/ui/FxClip';
import { CardFace } from '../../table/components/CardFace';
import { ordinal, standings, TAUNTS, type SeatInfo, type Standing, type Tally } from '../helpers/standings';
import './mvp.css';

function DonkeyArt() {
  return <img className="mvp-donkey-art" src={asset('art/donkey-mascot-v1.webp')} width={512} height={704} alt="" loading="lazy" decoding="async" draggable={false} />;
}

type Phase = 'mvp' | 'order' | 'donkey';
const PHASE_MS: Record<Phase, number> = { mvp: 2200, order: 1500, donkey: 2300 };

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function Portrait({ item }: { item: Standing }) {
  return item.art ? <img className="mvp-portrait" src={item.art} alt="" decoding="async" draggable={false} />
    : <span className="mvp-portrait mvp-portrait-blank" aria-hidden="true"><CloverIcon name="character" /></span>;
}

function Chips({ chips }: { chips: [string, string | number][] }) {
  return <ul className="mvp-chips" aria-label="Winner stats">
    {chips.map(([label, value]) => <li key={label}><strong>{value}</strong><small>{label}</small></li>)}
  </ul>;
}

/**
 * The end-of-match moment, in the style of a battle-royale MVP screen: the first
 * player to escape in a spotlight, the escape order, the Donkey with the cards
 * left in their hand, then the full board. A tap skips ahead. With reduced
 * motion the stage is skipped and only the static results show.
 */
export function MvpResult({ view, seats, hand, tally, points, finals, rematchLabel = 'Rematch', onRematch, onHome, shareText }: {
  view: View; seats: readonly SeatInfo[]; hand: readonly Card[]; tally?: Tally; points?: number; finals?: boolean;
  rematchLabel?: string; onRematch: () => void; onHome?: () => void; shareText: string;
}) {
  const board = standings(view, seats, tally);
  const mvp = board.find(item => item.place === 1);
  const donkey = board.find(item => item.state === 'donkey');
  const ownDonkey = donkey?.own ?? false;
  // Only your own hand is known; another Donkey's cards stay hidden.
  const slam = ownDonkey ? hand : [];
  const taunt = TAUNTS[(view.version + (donkey?.seat ?? 0)) % TAUNTS.length]!;

  // Only the phases that have something to show. A match with no Donkey skips that one.
  const phases: Phase[] = [...(mvp ? ['mvp' as const] : []), ...(board.some(item => item.place) ? ['order' as const] : []), ...(donkey ? ['donkey' as const] : [])];
  // The victory pose is large; fetch it as the sequence is set up so it is painted when the MVP phase opens.
  const pose = mvp?.pose;
  useEffect(() => { if (pose) { const image = new Image(); image.decoding = 'async'; image.src = pose; void image.decode?.().catch(() => undefined); } }, [pose]);
  const [step, setStep] = useState(() => (reducedMotion() ? phases.length : 0));
  const phase = phases[step];
  const done = () => setStep(phases.length);
  useEffect(() => {
    if (!phase) return;
    const timer = window.setTimeout(() => setStep(value => value + 1), PHASE_MS[phase]);
    return () => window.clearTimeout(timer);
  }, [phase]);
  useEffect(() => {
    if (phase === 'mvp') { playSound('fanfare'); if (mvp?.own) cue('mvp'); }
    else if (phase === 'order') playSound('crown');
    else if (phase === 'donkey') playSound(ownDonkey ? 'donkey' : 'strike');
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const [tauntIndex, setTauntIndex] = useState(0);
  useEffect(() => {
    if (phase !== 'donkey') return;
    const timer = window.setInterval(() => setTauntIndex(value => value + 1), 1100);
    return () => window.clearInterval(timer);
  }, [phase]);
  const liveTaunt = TAUNTS[(view.version + (donkey?.seat ?? 0) + tauntIndex) % TAUNTS.length]!;

  const chips: [string, string | number][] = mvp ? [
    ...(mvp.strikes !== undefined ? [['Strikes made', mvp.strikes] as [string, number]] : []),
    ['Finish', ordinal(1)],
    ...(mvp.plays !== undefined ? [['Cards played', mvp.plays] as [string, number]] : []),
    ...(mvp.own && points !== undefined ? [['Points earned', points] as [string, number]] : []),
  ] : [];

  async function share() {
    const text = mvp ? shareText : 'I just played DonkE.';
    try {
      if (navigator.share) await navigator.share({ title: 'DonkE', text, url: location.origin });
      else await navigator.clipboard?.writeText(text + ' ' + location.origin);
    } catch { /* A dismissed share sheet is not an error. */ }
  }

  const stage = phase && createPortal(
    <div className="mvp-stage" data-phase={phase} role="presentation" onClick={done}>
      <p className="mvp-skip" aria-hidden="true">Tap to skip</p>
      {phase === 'mvp' && mvp && <div className="mvp-hero">
        <span className="mvp-spotlight" aria-hidden="true" />
        <span className="mvp-confetti" aria-hidden="true">{Array.from({ length: 18 }, (_, index) => <i key={index} style={{ '--i': index } as React.CSSProperties} />)}</span>
        <CloverIcon name="crown" />
        {mvp.pose ? <img className="mvp-pose" src={mvp.pose} width={512} height={704} alt="" decoding="async" draggable={false} /> : <Portrait item={mvp} />}
        <p className="mvp-stamp">MVP</p>
        <strong className="mvp-name">{mvp.own ? 'You' : mvp.name}</strong>
        <Chips chips={chips} />
        {finals && <FxClip name="finals-crown-v2" mode="overlay" />}
      </div>}
      {phase === 'order' && <><ol className="mvp-podium" aria-label="Escape order">
        {board.filter(item => item.place && item.place <= 3).map(item => <li key={item.seat} style={{ '--n': item.place } as React.CSSProperties}>
          <span className="mvp-place">{ordinal(item.place!)}</span><Portrait item={item} /><strong>{item.own ? 'You' : item.name}</strong>
        </li>)}
      </ol><FxClip name="escape-glow-v2" mode="overlay" /></>}
      {phase === 'donkey' && donkey && <div className="mvp-donkey">
        <p className="mvp-banner">DONKEY! {ownDonkey ? 'Stuck' : donkey.name + ' is stuck'} with {donkey.cardsLeft} card{donkey.cardsLeft === 1 ? '' : 's'}</p>
        <DonkeyArt />
        {slam.length > 0 && <ul className="mvp-slam" aria-label="Cards left in hand">
          {slam.map((card, index) => <li key={card.suit + card.rank} style={{ '--k': index, '--tilt': (index % 2 ? 1 : -1) * (3 + index * 2) + 'deg' } as React.CSSProperties}>
            <CardFace card={card} />
          </li>)}
        </ul>}
        <p className="mvp-taunt" key={tauntIndex}>{liveTaunt}</p>
        <span className="mvp-laughs" aria-hidden="true">{['HA!', 'HEH', 'HA HA', 'LOL', 'HEE-HAW', 'HA!'].map((word, index) => <b key={index} style={{ '--i': index } as React.CSSProperties}>{word}</b>)}</span>
        <FxClip name="donkey-reveal" mode="overlay" />
      </div>}
    </div>, document.body);

  return <section className="mvp" aria-label="Match results">
    {stage}
    {mvp && <div className="mvp-card">
      <Portrait item={mvp} />
      <div><p className="mvp-stamp mvp-stamp-static">MVP</p><strong>{mvp.own ? 'You' : mvp.name}</strong><small>First to escape</small></div>
      <Chips chips={chips} />
    </div>}
    {donkey && <div className="mvp-banner-static" data-own={ownDonkey}>
      <DonkeyArt />
      <strong>DONKEY! {ownDonkey ? 'Stuck' : donkey.name + ' is stuck'} with {donkey.cardsLeft} card{donkey.cardsLeft === 1 ? '' : 's'}</strong>
      <small>{taunt}</small>
    </div>}
    <ol className="mvp-board" aria-label="Match placements">
      {board.map(item => <li key={item.seat} data-own={item.own} data-state={item.state}>
        <span className="mvp-rank">{item.place ?? (item.state === 'donkey' ? '-' : '.')}</span>
        <Portrait item={item} />
        <strong>{item.own ? 'You' : item.name}</strong>
        <dl>
          <div><dt>Cards left</dt><dd>{item.cardsLeft}</dd></div>
          {item.strikes !== undefined && <div><dt>Strikes</dt><dd>{item.strikes}</dd></div>}
          {item.own && points !== undefined && <div><dt>Points</dt><dd>{points}</dd></div>}
        </dl>
      </li>)}
    </ol>
    <div className="mvp-actions">
      {onHome && <ExpressivePressable className="clover-button" feedback="tap" onPress={onHome}>Home</ExpressivePressable>}
      <ExpressivePressable className="clover-button" feedback="tap" onPress={() => void share()}>Share</ExpressivePressable>
      <ExpressivePressable className="clover-button clover-primary" feedback="confirm" onPress={onRematch}>
        <CloverIcon name="spade" /> {rematchLabel}
      </ExpressivePressable>
    </div>
  </section>;
}
