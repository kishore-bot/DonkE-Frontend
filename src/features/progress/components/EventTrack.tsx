import { claim } from '../api/progress';
import type { Season } from '../types';

export function EventTrack({ season, token, busy, run, onClaim }: {
  season: Season; token: string; busy: boolean;
  run: (work: () => Promise<void>) => Promise<void>; onClaim: () => void;
}) {
  const next = season.tiers.find(tier => tier.points > season.points);
  const ready = season.tiers.filter(tier => !tier.claimed && tier.points <= season.points).length;
  return <section className="panel event-track" aria-label="Event reward track">
    <h2>{season.season.theme}</h2>
    <p>{season.points} season points · {next ? (next.points - season.points) + ' to tier ' + next.tier : 'Track complete'}</p>
    {next && <progress aria-label={'Progress toward tier ' + next.tier} max={next.points} value={season.points} />}
    {season.season.ends_at && <small>Ends <time dateTime={season.season.ends_at}>{new Date(season.season.ends_at).toLocaleString()}</time></small>}
    <details><summary>Tier rewards{ready > 0 && ' · ' + ready + ' to claim'}</summary>
      <ul className="player-list">{season.tiers.map(tier => {
        const locked = tier.points > season.points;
        return <li key={tier.tier}><span><strong>Tier {tier.tier} · {tier.coins} coins</strong>
          <small>{tier.points} points{tier.reward && ' · ' + tier.reward.replaceAll('_', ' ')}</small></span>
          <button aria-label={'Claim tier ' + tier.tier} disabled={busy || locked || tier.claimed} onClick={() => void run(async () => {
            await claim(token, season.season.id, 'tiers', tier.tier);
            onClaim();
          })}>{tier.claimed ? 'Claimed' : locked ? 'Locked' : 'Claim'}</button></li>;
      })}</ul>
    </details>
    {!!season.perks?.length && <details><summary>Season perks</summary>
      <ul className="player-list">{season.perks.map(perk => <li key={perk.key}><span>{perk.title}</span>
        <strong>{perk.active ? 'Active' : 'Tier ' + perk.tier}</strong></li>)}</ul>
    </details>}
  </section>;
}
