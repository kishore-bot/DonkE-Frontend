import { useEffect, useState } from 'react';
import type { MatchEvent } from '../../../domain/match';
import { asset } from '../../../shared/helpers/asset';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { ReplayPlayer } from './ReplayPlayer';

/** The bundled sample match, playable without signing in or running the backend. */
export function Replay({ theme }: { theme: ThemeId }) {
  const [events, setEvents] = useState<MatchEvent[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(asset('/sample-match.json'), { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error('Sample missing');
      return response.json();
    }).then(data => setEvents(data.events)).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);
  if (failed) return <><CloverHeading title="Sample match" icon="replay" character="yuno" /><p className="error" role="alert">The sample match could not load.</p></>;
  if (!events) return <p role="status">Loading replay…</p>;
  return <ReplayPlayer theme={theme} events={events} title="Sample match" standalone />;
}
