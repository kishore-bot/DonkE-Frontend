import { useEffect, useRef, useState } from 'react';
import type { Card, Move } from '../../../domain/match';
import { ApiError } from '../../../shared/api/http';
import { openSocket } from '../api/match';
import type { Frame, Sync } from '../types';
import { useMatchEvents } from './useMatchEvents';

const moveErrors: Record<string, string> = {
  hand_preparation: 'Wait for hand setup to finish before playing.',
  turn_expired: 'Time expired before the move reached the table.',
  stale_version: 'The table advanced. Choose a card from the latest hand.',
  out_of_turn: 'Wait until it is your turn.',
  illegal_card: 'Choose a legal card for this trick.',
};

/**
 * The live match socket: connects with a fresh ticket, resumes from the last
 * applied event, retries temporary failures with backoff and resends a pending
 * move with the same request id after a reconnect.
 */
export function useLiveMatch(id: string, token: string, onExit: () => void) {
  const [state, setState] = useState<Sync>();
  const [selected, setSelected] = useState<Card>();
  const { current, caption, receive, restore } = useMatchEvents();
  const [clockOffset, setClockOffset] = useState(0);
  const [connected, setConnected] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const cursor = useRef(0);
  const socket = useRef<WebSocket>(null);
  const command = useRef<Move | null>(null);
  // Commands sent on the current socket, oldest first. The server answers each
  // in order, so an error frame belongs to the oldest one.
  const outstanding = useRef<('play' | 'leave')[]>([]);
  // A refreshed token is used for the next ticket without tearing down the open socket.
  const currentToken = useRef(token);
  useEffect(() => { currentToken.current = token; }, [token]);

  useEffect(() => {
    let stopped = false;
    let retry: number | undefined;
    let connection: WebSocket | undefined;
    let delay = 700;
    async function connect() {
      setConnected(false);
      try {
        connection = await openSocket(currentToken.current, id, cursor.current);
        if (stopped) { connection.close(); return; }
        socket.current = connection;
        outstanding.current = [];
        let restored = false;
        connection.onmessage = ({ data }) => {
          let frame: Frame;
          try { frame = JSON.parse(data) as Frame; }
          catch { setError('The match sent an unreadable update.'); return; }
          switch (frame.type) {
            case 'state_sync':
              cursor.current = Math.max(cursor.current, frame.sequence);
              if (!restored) restore(frame.view.table);
              if (typeof frame.server_now_ms === 'number') setClockOffset(frame.server_now_ms - Date.now());
              setState(frame);
              setConnected(true);
              if (!restored) setError('');
              delay = 700;
              if (!restored && command.current && connection?.readyState === WebSocket.OPEN) {
                outstanding.current.push('play');
                connection.send(JSON.stringify({ action: 'play_card', ...command.current }));
              }
              restored = true;
              break;
            case 'events':
              if (frame.sequence <= cursor.current) break;
              cursor.current = frame.sequence;
              if (restored) receive(frame.sequence, frame.events);
              break;
            case 'ack':
              outstanding.current.shift();
              if (frame.request_id === command.current?.request_id) {
                command.current = null;
                setPending(false);
                setSelected(undefined);
                setError('');
              }
              break;
            case 'error':
              // A failed leave keeps the move that is still waiting for its ack.
              if (outstanding.current.shift() !== 'leave') {
                command.current = null;
                setPending(false);
              }
              setError(moveErrors[frame.code] ?? frame.code.replaceAll('_', ' '));
              break;
          }
        };
        connection.onclose = ({ code }) => {
          setConnected(false);
          if (stopped) return;
          if (code === 1000 || code === 4401 || code === 4404 || code === 4409) {
            setError('The live connection ended. Reconnect or return to the lobby.');
            return;
          }
          retry = window.setTimeout(() => void connect(), delay);
          delay = Math.min(delay * 2, 6000);
        };
      } catch (failure) {
        if (stopped) return;
        const status = failure instanceof ApiError ? failure.status : 0;
        if (status === 401) { setError('Your session ended. Sign in again to rejoin the match.'); return; }
        if (status === 404) { setError('This match is no longer available.'); return; }
        // Network errors, rate limits and server errors are temporary: keep retrying.
        setError(status === 429 ? 'Too many reconnect attempts. Retrying shortly…' : 'Could not reach the match server. Retrying…');
        retry = window.setTimeout(() => void connect(), status === 429 ? Math.max(delay, 10_000) : delay);
        delay = Math.min(delay * 2, 6000);
      }
    }
    void connect();
    return () => {
      stopped = true;
      window.clearTimeout(retry);
      connection?.close();
      socket.current = null;
    };
  }, [id, attempt, receive, restore]);

  function submit() {
    if (!state || state.prepare_until_ms || !selected || command.current || socket.current?.readyState !== WebSocket.OPEN) return;
    command.current = { card: selected, request_id: crypto.randomUUID(), expected_version: state.version };
    setPending(true);
    outstanding.current.push('play');
    socket.current.send(JSON.stringify({ action: 'play_card', ...command.current }));
  }

  function leave() {
    if (outstanding.current.includes('leave')) return;
    if (state?.status === 'finished') { onExit(); return; }
    if (socket.current?.readyState !== WebSocket.OPEN) {
      setError('Reconnect before leaving the match.');
      return;
    }
    if (!window.confirm('Leave this match and hand your seat to a bot?')) return;
    const active = socket.current;
    active.addEventListener('message', function confirmLeft({ data }) {
      try { if (JSON.parse(data).type === 'left') { active.removeEventListener('message', confirmLeft); onExit(); } }
      catch { /* Ignore unrelated frames while waiting for confirmation. */ }
    });
    outstanding.current.push('leave');
    active.send(JSON.stringify({ action: 'leave' }));
  }

  const reconnect = () => setAttempt(attempt + 1);

  return { state, selected, setSelected, current, caption, clockOffset, connected, pending, error, submit, leave, reconnect };
}
