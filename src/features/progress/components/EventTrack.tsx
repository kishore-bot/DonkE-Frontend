import { useEffect, useState } from 'react';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { claim } from '../api/progress';
import { shopSlot } from '../helpers/store';
import type { Season } from '../types';

const timeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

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

export function EventTrack({ season, token, busy, run, onClaim, expanded }: {
  season: Season; token: string; busy: boolean; expanded?: boolean;
  run: (work: () => Promise<void>) => Promise<void>; onClaim: () => void;
}) {
  const [lastClaim, setLastClaim] = useState<{ tier: number; credited: boolean }>();
  const [selectedRange, setSelectedRange] = useState<number>();
  const nextIndex = season.tiers.findIndex(tier => tier.points > season.points);
  const next = season.tiers[nextIndex];
  const previousPoints = season.tiers[nextIndex - 1]?.points ?? 0;
  const ready = season.tiers.filter(tier => !tier.claimed && tier.tier !== lastClaim?.tier && tier.points <= season.points);
  const rangeOf = (tier: number) => Math.floor((tier - 1) / 10);
  const ranges = [...new Set(season.tiers.map(tier => rangeOf(tier.tier)))];
  const currentRange = rangeOf(ready[0]?.tier ?? next?.tier ?? season.tiers.at(-1)?.tier ?? 1);
  const visibleRange = selectedRange !== undefined && ranges.includes(selectedRange) ? selectedRange : currentRange;
  const cards = <>
    {ranges.length > 1 && <div className="season-tier-ranges" role="group" aria-label="Season tier ranges">
      {ranges.map(range => <button type="button" key={range} aria-pressed={range === visibleRange}
        onClick={() => setSelectedRange(range)}>Tiers {range * 10 + 1}–{(range + 1) * 10}</button>)}
    </div>}
    {!ranges.length && <p>No tier rewards scheduled.</p>}
    <ol className="season-tier-grid" start={visibleRange * 10 + 1}>{season.tiers.filter(tier => rangeOf(tier.tier) === visibleRange).map(tier => {
      const claimed = tier.claimed || tier.tier === lastClaim?.tier;
      const locked = tier.points > season.points;
      const reward = tier.reward ? shopSlot(tier.reward) : undefined;
      return <li key={tier.tier} data-milestone={Boolean(reward)} data-state={claimed ? 'claimed' : locked ? 'locked' : 'ready'}>
        <div className="season-tier-heading">
          <strong>Tier {tier.tier}</strong><CloverIcon name={reward?.[1] ?? 'coin'} />
        </div>
        <span>{reward?.[0] ?? tier.coins + ' coins'}</span>
        <small>{reward ? tier.coins + ' coins · ' : ''}{tier.points} pts</small>
        <button type="button" className="primary" aria-label={'Claim tier ' + tier.tier} disabled={busy || locked || claimed} onClick={() => void run(async () => {
          const receipt = await claim(token, season.season.id, 'tiers', tier.tier);
          setLastClaim({ tier: tier.tier, credited: receipt.credited });
          onClaim();
        })}>{claimed ? 'Claimed' : locked ? 'Locked' : 'Claim'}</button>
      </li>;
    })}</ol>
  </>;

  return <section className="panel event-track" aria-label="Season track">
    <div className="season-track-heading">
      <div><h2>Season track</h2><p>{season.season.theme}</p></div>
      <strong>{season.points} pts</strong>
    </div>
    {season.season.ends_at && <SeasonCountdown end={season.season.ends_at} />}
    <p className="season-track-progress">{next ? (next.points - season.points) + ' to tier ' + next.tier : 'Track complete'}</p>
    {next && <progress aria-label={'Progress toward tier ' + next.tier} max={next.points - previousPoints}
      value={season.points - previousPoints} />}
    {lastClaim?.credited && <p className="store-receipt" role="status"><CloverIcon name="crest" />Tier {lastClaim.tier} reward claimed.</p>}
    {expanded ? cards : <details><summary>Tier rewards{ready.length > 0 && ' · ' + ready.length + ' to claim'}</summary>{cards}</details>}
    {!!season.perks?.length && <details><summary>Season perks</summary>
      <ul className="player-list">{season.perks.map(perk => <li key={perk.key}><span>{perk.title}</span>
        <strong>{perk.active ? 'Active' : 'Tier ' + perk.tier}</strong></li>)}</ul>
    </details>}
  </section>;
}
