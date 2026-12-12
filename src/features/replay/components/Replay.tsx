import { useEffect, useState } from 'react';
import type { MatchEvent } from '../../../domain/match';
import { asset } from '../../../shared/helpers/asset';
import { useRetryWhenOnline } from '../../../shared/hooks/useOnline';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { ReplayPlayer } from './ReplayPlayer';

/** How long the bundled sample may take before the player is offered a retry. */
const LOAD_TIMEOUT_MS = 15_000;

/** The bundled sample match, playable without signing in or running the backend. */
export function Replay({ theme }: { theme: ThemeId }) {
  const [events, setEvents] = useState<MatchEvent[]>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let timedOut = false;
    const timer = window.setTimeout(() => { timedOut = true; controller.abort(); }, LOAD_TIMEOUT_MS);
    setFailed(false);
    fetch(asset('/sample-match.json'), { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error('Sample missing');
      return response.json();
    }).then(data => setEvents(data.events))
      .catch(() => { if (!controller.signal.aborted || timedOut) setFailed(true); })
      .finally(() => window.clearTimeout(timer));
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [attempt]);
  const retry = () => setAttempt(count => count + 1);
  useRetryWhenOnline(failed, retry);
  if (failed) return <>
    <CloverHeading title="Sample match" icon="replay" character="yuno" />
    <div className="table-problem" role="alert">
      <p>The sample match did not load. Check your connection and try again.</p>
      <div className="table-problem-actions">
        <ExpressivePressable className="clover-button clover-primary" label="Retry" feedback="tap" onPress={retry}>Retry</ExpressivePressable>
      </div>
    </div>
  </>;
  if (!events) return <p role="status">Loading replay…</p>;
  return <ReplayPlayer theme={theme} events={events} title="Sample match" standalone />;
}
