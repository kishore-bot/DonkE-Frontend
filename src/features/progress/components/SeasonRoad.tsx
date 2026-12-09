import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { asset } from '../../../shared/helpers/asset';
import { ROYAL_TRIALS_PACK, royalTrialRewards } from '../../story/content/royalTrials';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { claim } from '../api/progress';
import { roadPosition } from '../helpers/road';
import { shopSlot } from '../helpers/store';
import type { Season } from '../types';
import './season-road.css';

const timeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const coinsText = new Intl.NumberFormat().format;

function SeasonCountdown({ end }: { end: string }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const deadline = new Date(end);
  const remaining = deadline.getTime() - now;
  if (!Number.isFinite(remaining)) return null;
  const days = Math.floor(remaining / 86_400_000);
  const hours = Math.floor(remaining / 3_600_000);
  const minutes = Math.ceil(remaining / 60_000);
  const summary = remaining <= 0 ? 'Season ended'
    : days ? 'Ends in ' + days + (days === 1 ? ' day' : ' days')
      : hours ? 'Ends in ' + hours + (hours === 1 ? ' hour' : ' hours')
        : 'Ends in ' + minutes + (minutes === 1 ? ' minute' : ' minutes');
  return <div className="season-deadline"><CloverIcon name="clock" /><strong>{summary}</strong>
    <time dateTime={end}>{timeFormat.format(deadline)}</time>
  </div>;
}

/**
 * The season as a reward road: one stop per tier along a path that fills as
 * points are earned, milestone chests standing taller, season perks marked
 * under their tier, and a "You" pin on the next stop. The road opens scrolled
 * to the first reward waiting to be claimed, or else to the player's pin.
 */
export function SeasonRoad({ season, token, busy, run, onClaim }: {
  season: Season; token: string; busy: boolean;
  run: (work: () => Promise<void>) => Promise<void>; onClaim: () => void;
}) {
  const [lastClaim, setLastClaim] = useState<{ tier: number; credited: boolean }>();
  const scroller = useRef<HTMLDivElement>(null);
  const claimedTier = (tier: { tier: number; claimed: boolean }) => tier.claimed || tier.tier === lastClaim?.tier;
  const position = roadPosition(season.tiers, season.points);
  const next = season.tiers[position.next];
  const ready = season.tiers.filter(tier => !claimedTier(tier) && tier.points <= season.points);
  const perks = new Map((season.perks ?? []).map(perk => [perk.tier, perk]));
  const focus = ready[0]?.tier ?? next?.tier ?? season.tiers.at(-1)?.tier;

  // Centre the focused stop once the road is laid out (no smooth scroll on open).
  useLayoutEffect(() => {
    const road = scroller.current;
    const stop = road?.querySelector<HTMLElement>('[data-tier="' + focus + '"]');
    if (road && stop) road.scrollLeft = stop.offsetLeft - (road.clientWidth - stop.offsetWidth) / 2;
  }, [focus]);

  return <section className="season-road" aria-label="Season road" style={{
    '--road-art': 'url(' + asset('/art/clover-challenge.webp') + ')',
  } as CSSProperties}>
    <header className="season-road-hero">
      <p className="season-road-kicker">Season road</p>
      <h2>{season.season.theme}</h2>
      {season.season.ends_at && <SeasonCountdown end={season.season.ends_at} />}
      <div className="season-road-level">
        <span className="season-road-badge" aria-label={'Tier ' + position.reached + ' reached'}>
          <small>Tier</small><strong>{position.reached}</strong>
        </span>
        <div className="season-road-meter">
          <p className="season-track-progress">{next ? (next.points - season.points) + ' to tier ' + next.tier : 'Road complete'}</p>
          {next && <progress aria-label={'Progress toward tier ' + next.tier} max={next.points - position.floor}
            value={season.points - position.floor} />}
          <small>{coinsText(season.points)} season points</small>
        </div>
      </div>
    </header>

    {lastClaim?.credited && <p className="store-receipt" role="status"><CloverIcon name="crest" />Tier {lastClaim.tier} reward claimed.</p>}
    {ready.length > 0 && <p className="season-road-ready" role="status">
      <CloverIcon name="crown" />{ready.length === 1 ? '1 reward ready to claim' : ready.length + ' rewards ready to claim'}
    </p>}

    {season.tiers.length ? <div ref={scroller} className="season-road-scroller" tabIndex={0} aria-label="Season tiers">
      <ol className="season-road-track" style={{ '--road-count': season.tiers.length, '--road-progress': position.progress } as CSSProperties}>
        {season.tiers.map((tier, index) => {
          const claimed = claimedTier(tier);
          const locked = tier.points > season.points;
          const reward = tier.reward ? shopSlot(tier.reward) : undefined;
          const royalReward = reward && season.season.pack_key === ROYAL_TRIALS_PACK ? royalTrialRewards.get(tier.tier) : undefined;
          const perk = perks.get(tier.tier);
          return <li key={tier.tier} data-tier={tier.tier} data-milestone={Boolean(reward)}
            data-state={claimed ? 'claimed' : locked ? 'locked' : 'ready'} data-current={index === position.next || undefined}>
            <div className="season-road-reward">
              <span className="season-road-chest" aria-hidden="true"><CloverIcon name={reward?.[1] ?? 'coin'} /></span>
              <strong>{royalReward ?? reward?.[0] ?? tier.coins + ' coins'}</strong>
              {reward && <small>{royalReward && reward[0] + ' · '}+{tier.coins} coins</small>}
            </div>
            <span className="season-road-node" aria-hidden="true">{tier.tier}</span>
            <button type="button" className="season-road-claim" aria-label={'Claim tier ' + tier.tier}
              disabled={busy || locked || claimed} onClick={() => void run(async () => {
                const receipt = await claim(token, season.season.id, 'tiers', tier.tier);
                setLastClaim({ tier: tier.tier, credited: receipt.credited });
                onClaim();
              })}>{claimed ? 'Claimed' : locked ? tier.points + ' pts' : 'Claim'}</button>
            {perk && <span className="season-road-perk" data-active={perk.active}><CloverIcon name="hint" />{perk.title}</span>}
          </li>;
        })}
      </ol>
    </div> : <p className="store-empty">No tier rewards scheduled.</p>}

    {season.bank !== undefined && <div className="season-road-bank">
      <span className="season-road-vault" aria-hidden="true"><CloverIcon name="coin" /></span>
      <div><strong>Season bank · {coinsText(season.bank)} coins</strong>
        <small>A share of every match's coins is saved here and paid out when the season ends.</small></div>
    </div>}
  </section>;
}
