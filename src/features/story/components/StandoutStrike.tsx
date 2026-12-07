import { useEffect, useState } from 'react';
import { loadHighlight } from '../api/attempts';
import type { Highlight, StoryAttempt } from '../types';
import { eventReward } from '../../../domain/eventEmotes';
import { EventShowcase } from '../../season/components/EventShowcase';
import { StoryScene } from './StoryScene';

export function StandoutStrike({ attempt, token }: { attempt: StoryAttempt; token: string }) {
  const [highlight, setHighlight] = useState<Highlight | null>();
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
    <h3>{eventReward(highlight.emote.sku)?.title ?? highlight.emote.title}</h3>
    {signature > 0 && <div className="season-preview">
      {highlight.emote.sku && <EventShowcase key={signature} id={attempt.character.id} name={attempt.character.name} sku={highlight.emote.sku} />}
      <StoryScene scene={attempt} costume={eventReward(highlight.emote.sku)?.style} motion={highlight.emote.motion} signature={signature} />
    </div>}
    <div className="season-actions">
      <button onClick={() => setSignature(value => value + 1)}>{signature ? 'Replay emote' : 'Play emote'}</button>
      {signature > 0 && <button onClick={() => setSignature(0)}>Hide animation</button>}
    </div>
  </section>;
}
