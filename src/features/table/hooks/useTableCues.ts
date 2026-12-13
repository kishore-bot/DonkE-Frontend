import { useEffect, useRef } from 'react';
import { installAudio } from '../../../shared/audio/engine';
import type { View } from '../../../domain/match';
import { preloadSamples } from '../../../shared/audio/samples';
import { setMusicIntensity } from '../../../shared/audio/music';
import { cue } from '../../../shared/feedback/cues';
import type { OverlayName } from '../../../shared/helpers/fxMode';
import type { PresentedEvent } from './useMatchEvents';

/**
 * Turns what happens at the table into sound, vibration and the announcer's
 * voice, for practice and live tables alike. Events are cued as they are shown
 * (not when they arrive), so the feedback lines up with the animation.
 */
export function useTableCues({ view, current, playing, you, error, onFx }: {
  view?: View; current?: PresentedEvent; playing: boolean; you: number; error?: string;
  /** Plays a one-shot clip above the table, such as the Strike burst. */
  onFx?: (name: OverlayName) => void;
}) {
  const cued = useRef('');
  const lowSeats = useRef(new Set<number>());
  const wasYourTurn = useRef(false);
  const started = useRef<number | undefined>(undefined);
  // The table listens for the first touch itself, so the announcer is never waiting on the lazy audio chunk.
  useEffect(() => installAudio(), []);
  // The table's sounds are fetched as it mounts, the result sounds right after; slow connections skip this.
  useEffect(() => { preloadSamples('table'); preloadSamples('result'); }, []);

  // One cue per shown event.
  useEffect(() => {
    if (!current) return;
    const key = current.sequence + ':' + current.index;
    if (cued.current === key) return;
    cued.current = key;
    const { event } = current;
    switch (event.event) {
      case 'card_played': cue('impact'); break;
      case 'trick_discarded': cue('clash'); break;
      case 'vettu':
        cue(event.cutter === you ? 'strike-you' : 'strike');
        onFx?.('vettu-burst-v2');
        if (event.receiver === you) window.setTimeout(() => cue('pickup-you'), 450);
        break;
      case 'player_escaped':
        cue(event.seat === you ? 'escape-you' : 'escape-other');
        onFx?.('escape-glow-v2');
        break;
      case 'game_finished': {
        const outcome = event.outcome;
        if (outcome?.reason === 'all_safe') cue('all-safe');
        else if (outcome?.reason === 'donkey') cue(outcome.seat === you ? 'donkey-you' : 'donkey-other');
        break;
      }
    }
  }, [current, you, onFx]);

  // The deal, your turn, last cards and the music's tension follow the settled view.
  useEffect(() => {
    if (!view || playing) return;
    if (view.version === 0 && started.current === undefined && !view.outcome) cue('match-start');
    started.current ??= view.version;
    const yourTurn = view.turn === you && !view.outcome;
    if (yourTurn && !wasYourTurn.current) cue('your-turn');
    wasYourTurn.current = yourTurn;
    view.card_counts.forEach((count, seat) => {
      if (count === 1 && !view.escape_order.includes(seat) && !lowSeats.current.has(seat)) {
        lowSeats.current.add(seat);
        cue('last-card');
      }
    });
    const active = view.card_counts.filter((count, seat) => count > 0 && !view.escape_order.includes(seat));
    const fewest = Math.min(...active);
    setMusicIntensity(view.outcome ? 0 : active.length <= 2 || fewest <= 2 ? 3 : fewest <= 5 ? 2 : 1);
  }, [view, playing, you]);

  useEffect(() => { if (error) cue('error'); }, [error]);
  useEffect(() => () => setMusicIntensity(0), []);
}
