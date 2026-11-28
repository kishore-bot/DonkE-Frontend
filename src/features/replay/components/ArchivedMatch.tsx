import { useRef, useState } from 'react';
import type { MatchEvent } from '../../../domain/match';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { archivedEvents, matchAnalysis } from '../api/replay';
import type { MatchAnalysis } from '../types';
import { MatchAnalysisPanel } from './MatchAnalysisPanel';
import { ReplayPlayer } from './ReplayPlayer';

export function ArchivedMatch({ gameId, token, theme }: { gameId: string; token: string; theme: ThemeId }) {
  const [events, setEvents] = useState<MatchEvent[]>();
  const [analysis, setAnalysis] = useState<MatchAnalysis>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const loading = useRef(false);
  async function load(kind: 'replay' | 'analysis') {
    if (loading.current) return;
    loading.current = true;
    setPending(true);
    setError('');
    try {
      if (kind === 'replay') setEvents(await archivedEvents(gameId, token));
      else setAnalysis(await matchAnalysis(gameId, token));
    } catch (failure) {
      const detail = failure instanceof Error ? failure.message : 'Request failed.';
      setError(detail);
    } finally {
      loading.current = false;
      setPending(false);
    }
  }
  return <>
    <div className="actions moments">
      <button disabled={pending} onClick={() => events ? setEvents(undefined) : void load('replay')}>{events ? 'Close replay' : 'Watch replay'}</button>
      <button disabled={pending} onClick={() => analysis ? setAnalysis(undefined) : void load('analysis')}>{analysis ? 'Close analysis' : 'Review my play'}</button>
    </div>
    {pending && <p role="status">Loading match details…</p>}
    {error && <p role="alert">{error}</p>}
    {events && <ReplayPlayer theme={theme} events={events} title="Match replay" />}
    {analysis && <MatchAnalysisPanel analysis={analysis} />}
  </>;
}
