import { useEffect, useState } from 'react';
import type { Session } from '../../auth/types';
import type { StoryEntry } from '../../story/types';
import { loadManifest } from '../api/season';
import type { Manifest } from '../types';
import '../styles/season.css';
import { Roster } from './Roster';

const schedule = new Intl.DateTimeFormat(undefined, {
  month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric', timeZone: 'UTC',
});

export function SeasonPanel({ session, onStory }: {
  session?: Session; onStory: (entry: StoryEntry) => void;
}) {
  const [manifest, setManifest] = useState<Manifest | null>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    let next: number | undefined;
    async function refresh() {
      try {
        const active = await loadManifest();
        if (cancelled) return;
        setManifest(active);
        setError(false);
      } catch {
        if (cancelled) return;
        setError(true);
      }
      next = window.setTimeout(() => void refresh(), 60_000);
    }
    void refresh();
    return () => {
      cancelled = true;
      window.clearTimeout(next);
    };
  }, [attempt]);

  if (error) return <section className="season-panel" aria-label="Season">
    <p>Season unavailable.</p>
    <button type="button" onClick={() => setAttempt(value => value + 1)}>Retry</button>
  </section>;
  if (manifest === undefined) return <p className="season-panel" role="status">Loading season…</p>;
  if (manifest === null || Date.parse(manifest.ends_at) <= Date.now()) return <section className="season-panel">
    <h2>Seasonal chapters</h2>
    <p>No seasonal campaign is active. The hero stories above are always open.</p>
  </section>;

  return <section className="season-panel" aria-labelledby="season-heading">
    <p className="season-window">Ends {schedule.format(new Date(manifest.ends_at))} UTC</p>
    <h2 id="season-heading">{manifest.pack.title}</h2>
    <p>{manifest.pack.description}</p>
    <Roster
      key={manifest.season_id + ':' + (session?.player.id ?? 'guest')}
      cast={manifest.pack.cast} seasonId={manifest.season_id} packKey={manifest.pack_key} routes={manifest.pack.routes ?? []} session={session} onStory={onStory}
    />
  </section>;
}
