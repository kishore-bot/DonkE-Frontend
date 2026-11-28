import { useEffect, useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import { loadEmotes, saveEmote } from '../api/season';
import type { Character } from '../types';

import { StoryScene } from '../../story/components/StoryScene';

export function EmoteLoadout({ seasonId, token, packKey, character }: {
  seasonId: string; token: string; packKey: string; character: Character;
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
      <StoryScene key={character.id} scene={{ pack_key: packKey, character }} motion={loadout.selected.motion} signature={signature} />
    </div>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
