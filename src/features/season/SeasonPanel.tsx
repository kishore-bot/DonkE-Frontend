import { useEffect, useState } from 'react';
import { storyRouteLabels, type StoryRoute } from '../../domain/match';
import { StoryScene } from '../story/StoryScene';
import type { Session } from '../online/Online';
import { EmoteLoadout } from './EmoteLoadout';
import { characterSelection, loadManifest, type Character } from './api';
import { StoryChapters } from '../story/Campaign';
import { StoryProgress } from '../story/StoryProgress';
import type { StoryEntry } from '../story/api';
import './season.css';

const schedule = new Intl.DateTimeFormat(undefined, {
  month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric', timeZone: 'UTC',
});

function Roster({ cast, seasonId, packKey, routes, session, onStory }: {
  cast: Character[]; seasonId: string; packKey: string; routes: StoryRoute[]; session?: Session; onStory: (entry: StoryEntry) => void;
}) {
  const token = session?.access_token;
  const [preview, setPreview] = useState<Character>();
  const [route, setRoute] = useState(routes[0]);
  const [selected, setSelected] = useState<string | null>(null);
  const [signature, setSignature] = useState(0);
  const [loading, setLoading] = useState(Boolean(token));
  const [adaptive, setAdaptive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    void characterSelection(seasonId, token).then(id => {
      if (!cancelled) setSelected(id);
    }).catch(() => {
      if (!cancelled) setError('Could not load your saved character.');
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [seasonId, token]);

  async function choose(id: string) {
    if (!token) {
      setSelected(id);
      return;
    }
    setSaving(true);
    setError('');
    try {
      setSelected(await characterSelection(seasonId, token, id));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save your character.');
    } finally {
      setSaving(false);
    }
  }

  const lead = cast.find(item => item.id === selected) ?? cast[0];
  return <>
    <div className="season-cast" role="group" aria-label="Season characters">
      {cast.map(item => <button key={item.id} type="button" aria-pressed={preview?.id === item.id} onClick={() => {
        setPreview(item);
        setSignature(0);
      }}>
        <strong>{item.name}</strong>
        <span>{selected === item.id ? 'Selected' : item.title}</span>
      </button>)}
    </div>
    {preview && <div className="season-preview">
      <StoryScene key={preview.id} scene={{ pack_key: packKey, character: preview }} signature={signature} />
      <div className="season-actions">
        <button type="button" onClick={() => setSignature(value => value + 1)}>Play preview</button>
        <button type="button" disabled={loading || saving || selected === preview.id} onClick={() => void choose(preview.id)}>
          {loading ? 'Loading choice…' : saving ? 'Saving…' : selected === preview.id ? 'Selected' : 'Choose ' + preview.name}
        </button>
        <button type="button" onClick={() => setPreview(undefined)}>Close preview</button>
      </div>
    </div>}
    {routes.length > 1 ? <label>Story route <select value={route}
      onChange={event => setRoute(routes.find(candidate => candidate === event.target.value) ?? routes[0])}>
      {routes.map(candidate => <option key={candidate} value={candidate}>{storyRouteLabels[candidate]}</option>)}
    </select></label> : route && <p>{storyRouteLabels[route]}</p>}
    <div className="season-actions story-progress">
      <button type="button" disabled={loading || saving} onClick={() => onStory({ seasonId, character: lead, token, adaptive, route })}>
        Play story duel
      </button>
    </div>
    <label><input type="checkbox" checked={adaptive} onChange={event => setAdaptive(event.target.checked)} /> Adaptive rival</label>
    <StoryChapters seasonId={seasonId} token={token} disabled={loading || saving}
      play={chapterId => onStory({ seasonId, chapterId, character: lead, token, adaptive, route })} />
    {token && <EmoteLoadout seasonId={seasonId} token={token} packKey={packKey} character={lead} />}
    {token && <StoryProgress seasonId={seasonId} token={token} characterId={selected} scene={{ pack_key: packKey, character: lead }} />}
    {error && <p role="alert">{error}</p>}
  </>;
}

export function SeasonPanel({ session, onStory }: {
  session?: Session; onStory: (entry: StoryEntry) => void;
}) {
  const [manifest, setManifest] = useState<Awaited<ReturnType<typeof loadManifest>>>();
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
  if (manifest === null || Date.parse(manifest.ends_at) <= Date.now()) return null;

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
