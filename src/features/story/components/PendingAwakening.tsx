import { useEffect, useState } from 'react';
import { loadPendingAwakening } from '../api/awakening';
import type { PendingReward } from '../types';
import { StoryProgress } from './StoryProgress';

export function PendingAwakening({ token }: { token: string }) {
  const [pending, setPending] = useState<PendingReward | null>();
  useEffect(() => {
    let active = true;
    void loadPendingAwakening(token)
      .then(result => { if (active) setPending(result); })
      .catch(() => { if (active) setPending(undefined); });
    return () => { active = false; };
  }, [token]);

  return pending && <section className="season-panel" aria-label="Past season reward">
    <h2>{pending.title} final form</h2>
    <StoryProgress seasonId={pending.season_id} token={token} />
  </section>;
}
