import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { Card, Move } from '../../../domain/match';
import { ApiError } from '../../../shared/api/http';
import { requestId } from '../../../shared/helpers/requestId';
import { openSocket } from '../api/match';
import type { Frame, Sync, TableFeedEntry, TableSocialCommand } from '../types';
import { useMatchEvents } from '../../table/hooks/useMatchEvents';

const moveErrors: Record<string, string> = {
  hand_preparation: 'Wait for hand setup to finish before playing.',
  turn_expired: 'Time expired before the move reached the table.',
  stale_version: 'The table advanced. Choose a card from the latest hand.',
  out_of_turn: 'Wait until it is your turn.',
  illegal_card: 'Choose a legal card for this trick.',
};

/** No frame for this long while the page is visible: the socket is half-open, replace it. */
const SILENT_MS = 25_000;
/** Ask the server for a pong after this much quiet, to tell a calm table from a dead link. */
const PROBE_MS = 10_000;

const moveKey = (id: string) => 'donke.live-move:' + id;
function savedMove(id: string): Move | null {
  try {
    const raw = sessionStorage.getItem(moveKey(id));
    const move = raw ? JSON.parse(raw) as Move : null;
    return move && typeof move.request_id === 'string' && typeof move.expected_version === 'number' && move.card ? move : null;
  } catch { return null; }
}
function rememberMove(id: string, move: Move | null) {
  try {
    if (move) sessionStorage.setItem(moveKey(id), JSON.stringify(move));
    else sessionStorage.removeItem(moveKey(id));
  } catch { /* storage off: the move is kept in memory only */ }
}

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
  const [pending, setPending] = useState(() => savedMove(id) !== null);
  const [error, setError] = useState('');
  const [socialError, setSocialError] = useState('');
  const [feed, setFeed] = useState<TableFeedEntry[]>([]);
  const [attempt, setAttempt] = useState(0);
  const cursor = useRef(0);
  const socket = useRef<WebSocket>(null);
  // A move sent just before the tab was frozen or discarded is resent on return.
  const command = useRef<Move | null>(savedMove(id));
  // Commands sent on the current socket, oldest first. The server answers each
  // in order, so an error frame belongs to the oldest one.
  const outstanding = useRef<('play' | 'leave' | 'social' | 'ping')[]>([]);
  const socialReply = useRef<{ failed: boolean; resolve: (sent: boolean) => void }>(null);
  // A refreshed token is used for the next ticket without tearing down the open socket.
  const currentToken = useRef(token);
  useEffect(() => { currentToken.current = token; }, [token]);
  const returnToLobby = useEffectEvent(onExit);

  useEffect(() => {
    let stopped = false;
    let retry: number | undefined;
    let connection: WebSocket | undefined;
    let delay = 700;
    let connecting = false;
    let ended = false;
    let lastFrame = Date.now();
    async function connect() {
      if (connecting || ended) return;
      connecting = true;
      setConnected(false);
      try {
        const opened = await openSocket(currentToken.current, id, cursor.current);
        if (stopped) { opened.close(); return; }
        // Retire the previous socket first, without its handlers: the server
        // closes a replaced link with 4409, which would otherwise read as
        // another tab taking the seat and end the match here.
        const previous = connection;
        if (previous) {
          previous.onmessage = null;
          previous.onclose = null;
          if (previous.readyState !== WebSocket.CLOSED) previous.close();
        }
        connection = opened;
        socket.current = connection;
        outstanding.current = [];
        lastFrame = Date.now();
        let restored = false;
        connection.onmessage = ({ data }) => {
          lastFrame = Date.now();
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
                rememberMove(id, null);
                setPending(false);
                setSelected(undefined);
                setError('');
              }
              break;
            case 'feed':
              if (typeof frame.id === 'string' && Number.isInteger(frame.seat) && frame.seat >= 0 && frame.seat < 5
                && (frame.kind === 'chat' || frame.kind === 'emote') && typeof frame.value === 'string') {
                setFeed(previous => previous.some(item => item.id === frame.id) ? previous : [...previous.slice(-29), frame]);
              }
              break;
            case 'pong':
              if (outstanding.current[0] === 'ping') { outstanding.current.shift(); break; }
              if (outstanding.current[0] === 'social') {
                outstanding.current.shift();
                const reply = socialReply.current;
                socialReply.current = null;
                reply?.resolve(!reply.failed);
              }
              break;
            case 'left':
              returnToLobby();
              break;
            case 'error':
              if (outstanding.current[0] === 'social') {
                if (socialReply.current) socialReply.current.failed = true;
                setSocialError(frame.code === 'chat_muted' ? 'Chat is muted for your account.'
                  : frame.code === 'rate_limited' ? 'Give the table a moment before sending again.'
                  : 'The table could not send that. Please try again.');
                break;
              }
              // A failed leave keeps the move that is still waiting for its ack.
              if (outstanding.current.shift() !== 'leave') {
                command.current = null;
                rememberMove(id, null);
                setPending(false);
              }
              setError(moveErrors[frame.code] ?? frame.code.replaceAll('_', ' '));
              break;
          }
        };
        connection.onclose = ({ code }) => {
          setConnected(false);
          if (stopped) return;
          if (socialReply.current) {
            socialReply.current.resolve(false);
            socialReply.current = null;
            setSocialError('Connection lost. Check the feed before sending again.');
          }
          if (code === 4404) { returnToLobby(); return; }
          if (code === 1000 || code === 4401 || code === 4409) {
            ended = true;
            setError('The live connection ended. Reconnect or return to the lobby.');
            return;
          }
          retry = window.setTimeout(() => void connect(), delay);
          delay = Math.min(delay * 2, 6000);
        };
        connecting = false;
      } catch (failure) {
        connecting = false;
        if (stopped) return;
        const status = failure instanceof ApiError ? failure.status : 0;
        if (status === 401) { setError('Your session ended. Sign in again to rejoin the match.'); return; }
        if (status === 404) { returnToLobby(); return; }
        // Network errors, rate limits and server errors are temporary: keep retrying.
        setError(status === 429 ? 'Too many reconnect attempts. Retrying shortly…' : 'Could not reach the match server. Retrying…');
        retry = window.setTimeout(() => void connect(), status === 429 ? Math.max(delay, 10_000) : delay);
        delay = Math.min(delay * 2, 6000);
      }
    }
    // Back from a locked screen or another app: reconnect now instead of
    // waiting out a backoff, and check that an open socket still answers.
    function wake() {
      if (stopped || ended || document.hidden) return;
      const open = connection?.readyState === WebSocket.OPEN;
      if (!open && connection?.readyState !== WebSocket.CONNECTING) {
        window.clearTimeout(retry);
        delay = 700;
        void connect();
      } else if (open && Date.now() - lastFrame > 2000) probe();
    }
    function probe() {
      if (connection?.readyState !== WebSocket.OPEN || outstanding.current.includes('ping')) return;
      outstanding.current.push('ping');
      connection.send(JSON.stringify({ action: 'ping' }));
    }
    // A socket can die silently (a tunnel, a frozen tab): probe a quiet table
    // and replace a link that stays silent.
    const watchdog = window.setInterval(() => {
      if (stopped || document.hidden || connection?.readyState !== WebSocket.OPEN) return;
      const quiet = Date.now() - lastFrame;
      if (quiet > SILENT_MS) connection.close(4000, 'silent');
      else if (quiet > PROBE_MS) probe();
    }, 5000);
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('pageshow', wake);
    window.addEventListener('online', wake);
    void connect();
    return () => {
      stopped = true;
      window.clearTimeout(retry);
      window.clearInterval(watchdog);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('pageshow', wake);
      window.removeEventListener('online', wake);
      connection?.close();
      socket.current = null;
      socialReply.current?.resolve(false);
      socialReply.current = null;
    };
  }, [id, attempt, receive, restore]);

  /** Plays `swiped`, or the selected card. */
  function submit(swiped?: Card) {
    const card = swiped ?? selected;
    if (!state || state.prepare_until_ms || !card || command.current || socket.current?.readyState !== WebSocket.OPEN) return;
    if (swiped) setSelected(swiped);
    command.current = { card, request_id: requestId(), expected_version: state.version };
    rememberMove(id, command.current);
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
    if (!window.confirm(state?.admission?.finals ? 'Leave this finals match? It will score 0 for you.'
      : 'Leave this match and hand your seat to a bot?')) return;
    outstanding.current.push('leave');
    socket.current.send(JSON.stringify({ action: 'leave' }));
  }

  const reconnect = () => setAttempt(value => value + 1);

  function sendSocial(command: TableSocialCommand) {
    const connection = socket.current;
    if (!connection || connection.readyState !== WebSocket.OPEN || socialReply.current) return Promise.resolve(false);
    setSocialError('');
    // Social commands echo feed entries without an acknowledgement. The
    // server handles frames in order, so this ping marks that command's end.
    return new Promise<boolean>(resolve => {
      socialReply.current = { failed: false, resolve };
      outstanding.current.push('social');
      connection.send(JSON.stringify(command));
      connection.send(JSON.stringify({ action: 'ping' }));
    });
  }

  return { state, selected, setSelected, current, caption, clockOffset, connected, pending, error, submit, leave, reconnect, feed, socialError, sendSocial };
}
