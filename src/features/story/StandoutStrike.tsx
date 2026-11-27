import { lazy, Suspense, useEffect, useState } from 'react';
import { loadHighlight, type StoryAttempt } from './api';

const Stage = lazy(() => import('../home/Stage'));

export function StandoutStrike({ attempt, token }: { attempt: StoryAttempt; token: string }) {
  const [highlight, setHighlight] = useState<Awaited<ReturnType<typeof loadHighlight>>>();
  const [signature, setSignature] = useState(1);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    void loadHighlight(attempt.game_id, token)
      .then(result => { if (active) { setHighlight(result); setFailed(false); } })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt.game_id, token, retry]);

  if (failed) return <section className="season-panel">
    <p role="alert">Could not load the Strike review.</p>
    <button onClick={() => setRetry(value => value + 1)}>Retry review</button>
  </section>;
  if (!highlight) return null;
  const pct = (rate: number) => Math.round(rate * 100) + '%';

  return <section className="season-panel" aria-label="Standout Strike">
    <h2>Standout Strike</h2>
    <p>Move {highlight.move} · {highlight.card.rank} of {highlight.card.suit}</p>
    <p>Estimated chance to avoid the Donkey {pct(highlight.played_safe_rate)}. Another legal option scored {pct(highlight.alternative_safe_rate)}.</p>
    <small>{highlight.legal_choices} legal choices · {highlight.played_samples} samples for your card</small>
    <h3>{highlight.emote.title}</h3>
    {signature > 0 && <div className="season-preview">
      <Suspense fallback={<p role="status">Loading emote…</p>}>
        <Stage theme={attempt.character.stage_theme} modelUrl={attempt.character.model_url} hero
          motion={highlight.emote.motion} signature={signature} />
      </Suspense>
    </div>}
    <div className="season-actions">
      <button onClick={() => setSignature(value => value + 1)}>{signature ? 'Replay emote' : 'Play emote'}</button>
      {signature > 0 && <button onClick={() => setSignature(0)}>Hide animation</button>}
    </div>
  </section>;
}
