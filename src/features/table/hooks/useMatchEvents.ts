import { useCallback, useEffect, useRef, useState } from 'react';
import type { MatchEvent, PlayedCard } from '../../../domain/match';
import { feel } from '../../../shared/feedback/preferences';

export type PresentedEvent = { sequence: number; index: number; event: MatchEvent; cards: PlayedCard[] };

/** How long each move stays on screen, long enough to read who did what. */
const holdMs: Record<string, number> = {
  card_played: 750,
  vettu: 1800,
  trick_discarded: 1000,
  player_escaped: 900,
  turn_timed_out: 900,
  seat_taken_over: 900,
  persona_line: 900,
  game_finished: 600,
};

type Frame = { current?: PresentedEvent; ahead: PresentedEvent[] };
const idle: Frame = { ahead: [] };

/** Play confirmed events in order. A reconnect starts from the latest snapshot. */
export function useMatchEvents() {
  const [frame, setFrame] = useState<Frame>(idle);
  const [caption, setCaption] = useState<MatchEvent>();
  const pending = useRef<PresentedEvent[]>([]);
  const cards = useRef<PlayedCard[]>([]);
  const timer = useRef<number | undefined>(undefined);

  const clear = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
    pending.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  const restore = useCallback((table: PlayedCard[]) => {
    clear();
    cards.current = table;
    setFrame(idle);
    setCaption(undefined);
  }, [clear]);

  /** Jump past the moves still waiting to be shown. */
  const skip = useCallback(() => {
    const last = pending.current.at(-1);
    clear();
    setFrame(idle);
    if (last) setCaption(last.event);
  }, [clear]);

  const receive = useCallback((sequence: number, events: MatchEvent[]) => {
    for (const [index, event] of events.entries()) {
      const { card, seat, pile } = event;
      if (event.event === 'card_played' && seat !== undefined && card) {
        cards.current = [...cards.current, { seat, card }];
      }
      if (holdMs[event.event]) {
        pending.current.push({ sequence, index, event, cards: pile ?? cards.current });
      }
      if (event.event === 'vettu' || event.event === 'trick_discarded') cards.current = [];
    }
    // Keep the most recent events if multiple live batches arrive in a burst.
    if (pending.current.length > 16) pending.current.splice(0, pending.current.length - 16);
    function advance() {
      const next = pending.current.shift();
      if (!next) {
        timer.current = undefined;
        setFrame(idle);
        return;
      }
      setFrame({ current: next, ahead: [...pending.current] });
      setCaption(next.event);
      // The player's chosen move speed: 1x, 1.5x or 2x.
      timer.current = window.setTimeout(advance, holdMs[next.event.event]! / feel().speed);
    }
    if (timer.current === undefined) advance();
    // Moves that arrive during playback join the ones still to be shown.
    else setFrame(shown => ({ ...shown, ahead: [...pending.current] }));
  }, []);

  return { current: frame.current, ahead: frame.ahead, caption, receive, restore, skip };
}
