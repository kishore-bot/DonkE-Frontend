import { useEffect, useState } from 'react';
import { storyRouteLabels, type StoryRoute } from '../../../domain/story';
import type { Session } from '../../auth/types';
import { StoryChapters } from '../../story/components/StoryChapters';
import { StoryProgress } from '../../story/components/StoryProgress';
import { StoryScene } from '../../story/components/StoryScene';
import { BLACK_CLOVER_PACK } from '../../story/content/blackClover';
import { ROYAL_TRIALS_PACK } from '../../story/content/royalTrials';
import type { StoryEntry } from '../../story/types';
import { characterSelection } from '../api/season';
import type { Character } from '../types';
import { EmoteLoadout } from './EmoteLoadout';

export function Roster({ cast, seasonId, packKey, routes, session, onStory }: {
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

  const chosen = cast.find(item => item.id === selected);
  const lead = chosen ?? cast[0];
  // The story map above this panel plays every Black Clover chapter.
  const onMap = packKey === BLACK_CLOVER_PACK;
  // These packs fix each chapter's route, so there is no route to choose or free duel to start.
  const fixedRoutes = onMap || packKey === ROYAL_TRIALS_PACK;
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
    {!fixedRoutes && (routes.length > 1 ? <label>Story route <select value={route}
      onChange={event => setRoute(routes.find(candidate => candidate === event.target.value) ?? routes[0])}>
      {routes.map(candidate => <option key={candidate} value={candidate}>{storyRouteLabels[candidate]}</option>)}
    </select></label> : route && <p>{storyRouteLabels[route]}</p>)}
    {!fixedRoutes && <div className="season-actions story-progress">
      <button type="button" disabled={loading || saving} onClick={() => onStory({ seasonId, character: lead, token, adaptive, route })}>
        Play story duel
      </button>
    </div>}
    {!onMap && <>
      <label><input type="checkbox" checked={adaptive} onChange={event => setAdaptive(event.target.checked)} /> Adaptive rival</label>
      <StoryChapters seasonId={seasonId} packKey={packKey} routes={routes} token={token} disabled={loading || saving}
        play={(chapterId, chapterRoute) => onStory({ seasonId, chapterId, character: lead, token, adaptive, route: chapterRoute ?? route })} />
    </>}
    {token && <EmoteLoadout key={seasonId + token} seasonId={seasonId} token={token} packKey={packKey} character={loading ? undefined : chosen} />}
    {token && <StoryProgress seasonId={seasonId} token={token} characterId={selected} scene={{ pack_key: packKey, character: lead }} />}
    {error && <p role="alert">{error}</p>}
  </>;
}
