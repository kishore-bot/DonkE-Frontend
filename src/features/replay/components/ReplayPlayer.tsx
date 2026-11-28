import { useEffect, useMemo, useState } from 'react';
import { cardKey } from '../../../domain/cards';
import type { MatchEvent } from '../../../domain/match';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { Narrate } from '../../commentary/components/Narrate';
import { MatchTable } from '../../table/components/MatchTable';
import { eventLabel } from '../../table/helpers/eventLabel';
import { highlights, indexReplay } from '../helpers/timeline';

export function ReplayPlayer({ theme, events, title, standalone = false }: {
  theme: ThemeId; events: MatchEvent[]; title: string; standalone?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  useEffect(() => {
    const last = events.length - 1;
    if (!playing || index >= last) return;
    const timer = window.setTimeout(() => {
      const next = index + 1;
      setIndex(next);
      if (next === last) setPlaying(false);
    }, 1100 / speed);
    return () => window.clearTimeout(timer);
  }, [playing, index, events.length, speed]);
  const timeline = useMemo(() => indexReplay(events), [events]);
  const frame = timeline.frames[index];
  const moment = frame?.event;
  const historyStart = Math.max(0, index - 4);

  function seek(next: number) { setPlaying(false); setIndex(next); }

  return <section className="clover-replay">
    {standalone ? <CloverHeading title={title} icon="replay" description="A replay from the DonKE rules engine." />
      : <h2>{title}</h2>}
    {!moment ? <p>No events to replay.</p> : <>
      <div className="replay-stage"><MatchTable cards={frame.cards} moment={moment} version={index} theme={theme} /></div>
      <Narrate moment={moment} showCaption={false} />
      {moment.outcome && <p role="status">{moment.outcome.reason === 'donkey' ? 'Seat ' + ((moment.outcome.seat ?? 0) + 1) + ' was the Donkey' : moment.outcome.reason === 'all_safe' ? 'Everyone escaped' : moment.outcome.reason === 'time_limit' ? 'Time limit reached' : 'Play limit reached'}</p>}
      <div className="panel">
        <label className="timeline">Event {index + 1} of {events.length}
          <input type="range" min={0} max={events.length - 1} value={index} onChange={event => seek(Number(event.target.value))} />
        </label>
        <div className="actions replay-transport">
          <button disabled={!index} onClick={() => seek(index - 1)}>Previous</button>
          <button className="clover-button clover-primary replay-play" onClick={() => {
            if (index === events.length - 1) setIndex(0);
            setPlaying(!playing);
          }}><CloverIcon name="replay" />{playing ? 'Pause' : 'Play'}</button>
          <button disabled={index === events.length - 1} onClick={() => seek(index + 1)}>Next</button>
          <select aria-label="Playback speed" value={speed} onChange={event => setSpeed(Number(event.target.value))}>
            {[0.75, 1, 1.5, 2].map(rate => <option key={rate} value={rate}>{rate}×</option>)}
          </select>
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
      <section className="panel replay-history" aria-label="Turn history">
        <h2>Turn history</h2>
        <ol>{events.slice(historyStart, index + 1).map((event, offset) => {
          const step = historyStart + offset;
          const description = eventLabel(event) || (event.card && event.seat !== undefined
            ? 'Seat ' + (event.seat + 1) + ' played ' + cardKey(event.card) : event.event.replaceAll('_', ' '));
          return <li key={step}><button type="button" aria-current={step === index ? 'step' : undefined} onClick={() => seek(step)}>
            <span>{step + 1}</span>{description}
          </button></li>;
        })}</ol>
      </section>
    </>}
  </section>;
}
