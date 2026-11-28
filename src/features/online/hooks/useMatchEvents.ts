import { useCallback, useEffect, useRef, useState } from 'react';
import type { MatchEvent, PlayedCard } from '../../../domain/match';

export type PresentedEvent = { sequence: number; index: number; event: MatchEvent; cards: PlayedCard[] };

const holdMs: Record<string, number> = {
  card_played: 280,
  vettu: 900,
  trick_discarded: 650,
  player_escaped: 420,
  turn_timed_out: 420,
  seat_taken_over: 420,
  persona_line: 420,
  game_finished: 550,
};

/** Play confirmed events in order. A reconnect starts from the latest snapshot. */
export function useMatchEvents() {
  const [current, setCurrent] = useState<PresentedEvent>();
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
    setCurrent(undefined);
    setCaption(undefined);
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
        setCurrent(undefined);
        return;
      }
      setCurrent(next);
      setCaption(next.event);
      timer.current = window.setTimeout(advance, holdMs[next.event.event]);
    }
    if (timer.current === undefined) advance();
  }, []);

  return { current, caption, receive, restore };
}
