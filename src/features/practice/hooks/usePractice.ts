import { useRef, useState } from 'react';
import { startStory as createStory } from '../../story/api/attempts';
import type { CampaignDuel, StoryAttempt, StoryEntry } from '../../story/types';
import type { Card, Move } from '../../../domain/match';
import { requestId } from '../../../shared/helpers/requestId';
import { ApiError } from '../../../shared/api/http';
import { createPractice, hint, leavePractice, play, snapshot } from '../api/practice';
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
  const running = useRef(false);

  async function run(action: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError('');
    try { await action(); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Try again.'); }
    finally { running.current = false; setBusy(false); }
  }

  function reset() {
    setSession(undefined);
    setSelected(undefined);
    setPending(undefined);
    setCallStrike(false);
    setStory(undefined);
  }

  return {
    session, story, callStrike, setCallStrike, selected, setSelected, busy, pending, error,
    start: (seats: number, level: Difficulty, duel?: CampaignDuel, chronicle = false) => run(async () => {
      release(session);
      reset();
      setSession(await createPractice(seats, level, chronicle ? undefined : token, chronicle ? undefined : duel));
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
    submit: (swiped?: Card) => run(async () => {
      if (!session) return;
      const card = swiped ?? selected;
      const move = pending ?? (card && {
        card,
        expected_version: session.view.version,
        request_id: requestId(),
        ...(callStrike && session.can_call_strike ? { call_strike: true } : {}),
      });
      if (!move) return;
      setPending(move);
      const update = await play(session, move);
      setSession({ ...session, ...update });
      setCallStrike(false);
      setPending(undefined);
      setSelected(undefined);
    }),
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
