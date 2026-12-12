import { useEffect, useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import { claim, loadSeasonGifts } from '../api/progress';

const utc = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });

export function SeasonGiftInbox({ token, onClaim }: { token: string; onClaim: () => void }) {
  const [seasons, setSeasons] = useState<Awaited<ReturnType<typeof loadSeasonGifts>>>();
  const [retry, setRetry] = useState(0);
  const [loadError, setLoadError] = useState('');
  const { run, busy, error } = useApiAction();

  useEffect(() => {
    let active = true;
    loadSeasonGifts(token).then(result => {
      if (active) { setSeasons(result); setLoadError(''); }
    }).catch(() => {
      if (active) setLoadError('Could not load season rewards.');
    });
    return () => { active = false; };
  }, [token, retry]);

  if (loadError) return <section className="panel">
    <h2>Season rewards</h2>
    <p role="alert">{loadError}</p>
    <button onClick={() => setRetry(value => value + 1)}>Retry rewards</button>
  </section>;
  if (!seasons || !seasons.length) return null;

  return <section className="panel" aria-label="Season rewards">
    <h2>Season rewards</h2>
    {seasons.map(season => <div key={season.season_id}>
      <h3>{season.title}</h3>
      <p>Claim by <time dateTime={season.claim_deadline}>{utc.format(new Date(season.claim_deadline))} UTC</time></p>
      <ul className="player-list">
        {season.gifts.map(gift => {
          const contents = [gift.coins ? gift.coins + ' coins' : '', gift.points ? gift.points + ' season points' : '', gift.cosmetic?.replaceAll('_', ' ')]
            .filter(Boolean).join(' · ');
          return <li key={gift.kind + ':' + gift.key + ':' + (gift.week ?? '')}>
            <span><strong>{gift.act ? 'Week ' + gift.act + ' · ' : ''}{gift.title}</strong><small>{contents}</small></span>
            <button disabled={busy || gift.claimed} aria-label={(gift.claimed ? 'Claimed ' : 'Claim ') + (gift.act ? 'Week ' + gift.act + ' ' : '') + gift.title}
              onClick={() => void run(async () => {
                await claim(token, season.season_id, gift.kind, gift.key, gift.week ?? undefined);
                onClaim();
                setSeasons(undefined);
                setRetry(value => value + 1);
              })}>{gift.claimed ? 'Claimed' : 'Claim'}</button>
          </li>;
        })}
      </ul>
    </div>)}
    {error && <p role="alert">{error}</p>}
  </section>;
}
