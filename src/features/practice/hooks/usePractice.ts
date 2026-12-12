import { useRef, useState } from 'react';
import { startStory as createStory } from '../../story/api/attempts';
import type { CampaignDuel, StoryAttempt, StoryEntry } from '../../story/types';
import type { Card, Move } from '../../../domain/match';
import { requestId } from '../../../shared/helpers/requestId';
import { ApiError, isConnectionError } from '../../../shared/api/http';
import { useRetryWhenOnline } from '../../../shared/hooks/useOnline';
import { createPractice, hint, leavePractice, play, snapshot } from '../api/practice';
import { addEvents, emptyTally, type Tally } from '../../result/helpers/standings';
import type { Difficulty, Practice } from '../types';

/** Ends an unfinished plain practice match on the server; story duels keep their saved state. */
function release(session?: Practice | StoryAttempt) {
  if (session && !('chapter_id' in session) && !session.view.outcome) void leavePractice(session).catch(() => {});
}

export function usePractice(token?: string) {
  const [session, setSession] = useState<Practice | StoryAttempt>();
  const [story, setStory] = useState<StoryEntry>();
  const [callStrike, setCallStrike] = useState(false);
  const [selected, setSelected] = useState<Card>();
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Move>();
  const [error, setError] = useState('');
  // Strikes and plays per seat since this match began. Unknown after a resume, so the result hides them.
  const [tally, setTally] = useState<Tally>();
  // Whether the last failure was a lost connection, and the action to repeat.
  const [offline, setOffline] = useState(false);
  const running = useRef(false);
  const last = useRef<() => Promise<void>>(undefined);

  async function run(action: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    last.current = action;
    setBusy(true);
    setError('');
    setOffline(false);
    try { await action(); }
    catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Try again.');
      setOffline(isConnectionError(failure));
    }
    finally { running.current = false; setBusy(false); }
  }
  /** Repeats the action that failed. A move keeps its request ID, so the server never plays it twice. */
  const retry = () => { if (last.current) void run(last.current); };
  // A dropped connection fixes itself: try again the moment the browser is back online.
  useRetryWhenOnline(offline && Boolean(error), retry);

  function reset() {
    setSession(undefined);
    setSelected(undefined);
    setPending(undefined);
    setCallStrike(false);
    setStory(undefined);
    setTally(undefined);
  }

  return {
    session, story, tally, callStrike, setCallStrike, selected, setSelected, busy, pending, error, offline, retry,
    start: (seats: number, level: Difficulty, duel?: CampaignDuel, chronicle = false) => run(async () => {
      release(session);
      reset();
      const created = await createPractice(seats, level, chronicle ? undefined : token, chronicle ? undefined : duel);
      setSession(created);
      setTally(addEvents(emptyTally(seats), created.events));
    }),
    startStory: (entry: StoryEntry) => run(async () => {
      reset();
      const attempt = await createStory(entry);
      setStory('resumeToken' in entry ? {
        seasonId: attempt.season_id, chapterId: attempt.chapter_id, character: attempt.character, token: entry.resumeToken,
      } : entry);
      setSession(attempt);
    }),
    /** Plays `swiped`, or the selected card. An unanswered move is resent first. */
    submit: (swiped?: Card) => {
      // Built here, not inside the action, so a retry resends the same request ID.
      const card = swiped ?? selected;
      const move = pending ?? (session && card && {
        card,
        expected_version: session.view.version,
        request_id: requestId(),
        ...(callStrike && session.can_call_strike ? { call_strike: true } : {}),
      });
      return run(async () => {
        if (!session || !move) return;
        setPending(move);
        const update = await play(session, move);
        setSession({ ...session, ...update });
        setTally(value => value && addEvents(value, update.events));
        setCallStrike(false);
        setPending(undefined);
        setSelected(undefined);
      });
    },
    /** Reopens a table saved before the tab was discarded, at its latest position. */
    resume: (saved: Practice | StoryAttempt, entry?: StoryEntry) => run(async () => {
      reset();
      setStory(entry);
      setSession(saved);
      try {
        const update = await snapshot(saved);
        setSession({ ...saved, ...update });
      } catch (failure) {
        setSession(undefined);
        throw failure instanceof ApiError && failure.status === 404
          ? new Error('That match has ended or expired.') : failure;
      }
    }),
    /** Leaves the table. A plain practice match is ended on the server to free its slot. */
    leave: () => {
      release(session);
      reset();
    },
    resync: () => run(async () => {
      if (!session) return;
      const update = await snapshot(session);
      setSession({ ...session, ...update });
      setCallStrike(false);
      setPending(undefined);
      setSelected(undefined);
    }),
    askHint: () => run(async () => {
      if (!session) return;
      setSelected((await hint(session)).best ?? undefined);
    }),
  };
}
