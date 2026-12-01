import { useLayoutEffect, useRef } from 'react';
import { useMatchEvents } from '../../table/hooks/useMatchEvents';
import type { Practice } from '../types';

/**
 * The server answers a move with every bot move that followed it. This shows
 * them one at a time so each can be read.
 */
export function usePracticePlayback(session?: Practice) {
  const { current, ahead, caption, receive, restore, skip } = useMatchEvents();
  const shown = useRef('');
  const key = session ? session.game_id + ':' + session.view.version : '';

  useLayoutEffect(() => {
    const previous = shown.current;
    shown.current = key;
    if (!session) {
      restore([]);
      return;
    }
    if (!previous.startsWith(session.game_id + ':')) restore([]);
    if (session.events.length) receive(session.view.version, session.events);
    else restore(session.view.table);
    // One batch per confirmed version.
  }, [key]);

  return { current, ahead, caption, skip, playing: current !== undefined };
}

export type Playback = ReturnType<typeof usePracticePlayback>;
