import { useEffect, useState } from 'react';
import { storyRouteLabels } from '../../../domain/story';
import { storyReceipt } from '../api/attempts';
import type { Receipt, StoryAttempt } from '../types';

export function StoryReceipt({ attempt, token, challenge, archived, onCleared }: {
  attempt: StoryAttempt; token?: string; challenge?: boolean; archived?: boolean;
  /** Called once the server has recorded this duel as a clear. */
  onCleared?: () => void;
}) {
  const [receipt, setReceipt] = useState<Receipt>();
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!token || !attempt.rewards_eligible) return;
    let active = true;
    setError('');
    void storyReceipt(attempt, token)
      .then(result => {
        if (!active) return;
        setReceipt(result);
        if (result.escaped && result.objective?.met !== false) onCleared?.();
      })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Reward confirmation is unavailable.'); });
    return () => { active = false; };
  }, [attempt, token, retry]);

  if (archived) return <p>Archived chapter replay.</p>;
  if (challenge) return <p>Shared challenges are open for replay at any time before the link expires.</p>;
  if (!attempt.rewards_eligible || !token) return <p>Sign in before a duel to earn first-clear rewards.</p>;
  if (error) return <div role="alert"><p>{error}</p><button type="button" onClick={() => setRetry(value => value + 1)}>Retry result</button></div>;
  if (!receipt) return <p role="status">Confirming result…</p>;
  if (receipt.escaped && receipt.objective && !receipt.objective.met) {
    return <p>Objective incomplete · {storyRouteLabels[receipt.objective.route]}</p>;
  }
  if (receipt.first_clear) return <p>First clear · +{receipt.coins} coins · +{receipt.points} season points</p>;
  return <p>{receipt.escaped ? 'Duel cleared. First-clear rewards already claimed.' : 'Escape the duel to earn first-clear rewards.'}</p>;
}
