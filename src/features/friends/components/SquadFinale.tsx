import { useEffect, useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';

import { loadSquads, updateSquad } from '../api/squads';

const utc = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });

export function SquadFinale({ token, canEnroll, openStory }: {
  token: string; canEnroll: boolean; openStory: () => void;
}) {
  const [data, setData] = useState<Awaited<ReturnType<typeof loadSquads>>>();
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const { run, busy, error } = useApiAction();

  useEffect(() => {
    let active = true;
    loadSquads(token).then(result => {
      if (active) { setData(result); setLoadError(false); }
    }).catch(() => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, [token, retry]);

  function change(season: string, claim: boolean) {
    void run(async () => {
      await updateSquad(token, season, claim);
      setData(await loadSquads(token));
    });
  }

  if (loadError) return <section className="panel">
    <h2>Squad finale</h2><p role="alert">Could not load your squad.</p>
    <button onClick={() => setRetry(value => value + 1)}>Retry squad</button>
  </section>;
  if (!data || (!data.active_season_id && !data.squads.length)) return null;
  const activeId = data.active_season_id;
  const enrolled = data.squads.some(squad => squad.season_id === activeId);

  return <section className="panel" aria-label="Squad finale">
    <h2>Squad finale</h2>
    {activeId && !enrolled && <>
      <p>Enroll two to four party members. Each member must escape a story duel started after enrollment.</p>
      {canEnroll
        ? <button disabled={busy} onClick={() => change(activeId, false)}>Enroll squad</button>
        : <p>The party leader enrolls the squad.</p>}
    </>}
    {data.squads.map(squad => <div key={squad.season_id}>
      <h3>{squad.title}</h3>
      <p role="status">{squad.completed} of {squad.target} squad clears</p>
      <p>{squad.contributed ? 'Your clear counted.' : 'Your clear is still needed.'}</p>
      <p>{squad.coins} coins · {squad.cosmetic}</p>
      <p>Claim by <time dateTime={squad.claim_deadline}>{utc.format(new Date(squad.claim_deadline))} UTC</time></p>
      <div className="player-actions">
        {squad.season_id === activeId && !squad.contributed && <button onClick={openStory}>Go to story duel</button>}
        <button disabled={busy || !squad.can_claim} onClick={() => change(squad.season_id, true)}>
          {squad.claimed ? 'Squad gift claimed' : 'Claim squad gift'}
        </button>
      </div>
    </div>)}
    {error && <p role="alert">{error}</p>}
  </section>;
}
