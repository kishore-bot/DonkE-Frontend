import { lazy, Suspense, useEffect, useState } from 'react';
import { useApiAction } from '../../shared/useApiAction';
import { loadEmotes, saveEmote, type Character } from './api';

const Stage = lazy(() => import('../home/Stage'));

export function EmoteLoadout({ seasonId, token, character }: {
  seasonId: string; token: string; character: Character;
}) {
  const [loadout, setLoadout] = useState<Awaited<ReturnType<typeof loadEmotes>>>();
  const [signature, setSignature] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const { run, busy, error } = useApiAction();

  useEffect(() => {
    let active = true;
    void loadEmotes(seasonId, token)
      .then(result => { if (active) { setLoadout(result); setLoadError(false); } })
      .catch(() => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, [seasonId, token, retry]);

  if (loadError) return <div className="story-progress">
    <p role="alert">Could not load season emotes.</p>
    <button onClick={() => setRetry(value => value + 1)}>Retry emotes</button>
  </div>;
  if (!loadout) return null;

  return <section className="story-progress" aria-label="Season emote">
    <label>Story emote <select disabled={busy} value={loadout.selected.sku ?? ''} onChange={event => {
      const sku = event.currentTarget.value || null;
      void run(async () => { setLoadout(await saveEmote(seasonId, token, sku)); setSignature(0); });
    }}>
      {loadout.options.map(option => <option key={option.sku ?? 'standard'} value={option.sku ?? ''}>{option.title}</option>)}
    </select></label>
    <div className="season-actions">
      <button disabled={busy} onClick={() => setSignature(value => value + 1)}>Preview emote</button>
      {signature > 0 && <button onClick={() => setSignature(0)}>Close emote preview</button>}
    </div>
    {signature > 0 && <div className="season-preview">
      <Suspense fallback={<p role="status">Loading emote preview…</p>}>
        <Stage theme={character.stage_theme} modelUrl={character.model_url} hero
          motion={loadout.selected.motion} signature={signature} />
      </Suspense>
    </div>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
