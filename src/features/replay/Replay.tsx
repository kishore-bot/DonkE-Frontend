import { useEffect, useMemo, useState } from 'react';
import { MatchTable } from '../table/MatchTable';
import { Narrate } from '../commentary/Narrate';
import type { MatchEvent } from '../../domain/match';
import type { ThemeId } from '../../shared/themes';

import { highlights, indexReplay } from './timeline';

export function Replay({ theme }: { theme: ThemeId }) {
  const [events, setEvents] = useState<MatchEvent[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/sample-match.json', { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error('Sample missing');
      return response.json();
    }).then(data => setEvents(data.events)).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);
  if (failed) return <section><h1>Sample match</h1><p role="alert">The sample match could not load.</p></section>;
  if (!events) return <p role="status">Loading replay…</p>;
  return <ReplayPlayer theme={theme} events={events} title="Sample match" />;
}

export function ReplayPlayer({ theme, events, title }: { theme: ThemeId; events: MatchEvent[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const last = events.length - 1;
    if (!playing || index >= last) return;
    const timer = window.setTimeout(() => {
      const next = index + 1;
      setIndex(next);
      if (next === last) setPlaying(false);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [playing, index, events.length]);
  const timeline = useMemo(() => indexReplay(events), [events]);
  const frame = timeline.frames[index];
  const moment = frame?.event;

  function seek(next: number) { setPlaying(false); setIndex(next); }

  return <section>
    <h1>{title}</h1>
    <p>A replay from the DonkE rules engine.</p>
    {!moment ? <p>No events to replay.</p> : <>
      <MatchTable cards={frame.cards} moment={moment} version={index} theme={theme} />
      <Narrate moment={moment} />
      {moment.outcome && <p role="status">{moment.outcome.reason === 'donkey' ? 'Seat ' + ((moment.outcome.seat ?? 0) + 1) + ' was the Donkey' : moment.outcome.reason === 'all_safe' ? 'Everyone escaped' : moment.outcome.reason === 'time_limit' ? 'Time limit reached' : 'Play limit reached'}</p>}
      <div className="panel">
        <label className="timeline">Event {index + 1} of {events.length}
          <input type="range" min={0} max={events.length - 1} value={index} onChange={event => seek(Number(event.target.value))} />
        </label>
        <div className="actions">
          <button disabled={!index} onClick={() => seek(index - 1)}>Previous</button>
          <button className="primary" onClick={() => {
            if (index === events.length - 1) setIndex(0);
            setPlaying(!playing);
          }}>{playing ? 'Pause' : 'Play'}</button>
          <button disabled={index === events.length - 1} onClick={() => seek(index + 1)}>Next</button>
        </div>
        <div className="actions moments">
          {highlights.map(({ event, label }) => {
            const target = timeline.firstOccurrence.get(event);
            return <button key={event} disabled={target === undefined} onClick={() => {
              if (target !== undefined) seek(target);
            }}>{label}</button>;
          })}
        </div>
      </div>
    </>}
  </section>;
}
