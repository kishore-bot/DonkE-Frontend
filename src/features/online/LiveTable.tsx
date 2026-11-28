import { useEffect, useRef, useState } from 'react';
import { CardFace } from '../table/cards';
import { OnlineResult } from './OnlineResult';
import { MatchTable } from '../table/MatchTable';
import { Narrate } from '../commentary/Narrate';
import { openSocket, type Frame, type Sync } from './api';
import { ApiError } from '../../shared/http';
import { cardKey, type Card, type MatchEvent, type Move } from '../../domain/match';
import type { ThemeId } from '../../shared/themes';

export function LiveTable({ id, token, playerId, theme, onExit }: {
  id: string; token: string; playerId: string; theme: ThemeId; onExit: () => void;
}) {
  const [state, setState] = useState<Sync>();
  const [selected, setSelected] = useState<Card>();
  const [moment, setMoment] = useState<MatchEvent>();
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
              setState(frame);
              setConnected(true);
              setError('');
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
              setMoment(frame.events.findLast(event => ['vettu', 'player_escaped', 'game_finished'].includes(event.event)));
              break;
            case 'ack':
              outstanding.current.shift();
              if (frame.request_id === command.current?.request_id) {
                command.current = null;
                setPending(false);
                setSelected(undefined);
              }
              break;
            case 'error':
              // A failed leave keeps the move that is still waiting for its ack.
              if (outstanding.current.shift() !== 'leave') {
                command.current = null;
                setPending(false);
              }
              setError(frame.code.replaceAll('_', ' '));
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
  }, [id, attempt]);

  function submit() {
    if (!state || !selected || command.current || socket.current?.readyState !== WebSocket.OPEN) return;
    command.current = { card: selected, request_id: crypto.randomUUID(), expected_version: state.version };
    setPending(true);
    outstanding.current.push('play');
    socket.current.send(JSON.stringify({ action: 'play_card', ...command.current }));
  }

  function leave() {
    if (socket.current?.readyState !== WebSocket.OPEN || state?.status === 'finished') { onExit(); return; }
    if (!window.confirm('Leave this match and hand your seat to a bot?')) return;
    const active = socket.current;
    active.addEventListener('message', function confirmLeft({ data }) {
      try { if (JSON.parse(data).type === 'left') { active.removeEventListener('message', confirmLeft); onExit(); } }
      catch { /* Ignore unrelated frames while waiting for confirmation. */ }
    });
    outstanding.current.push('leave');
    active.send(JSON.stringify({ action: 'leave' }));
  }

  const view = state?.view;
  const seat = state?.seats.findIndex(item => item.player_id === playerId);
  const legal = (card: Card) => view?.legal_moves.some(move => cardKey(move) === cardKey(card));
  return <>
    <div className="actions"><p role="status">{state?.status === 'finished' ? 'Match complete' : connected ? 'Live match' : 'Connecting…'}</p><button onClick={leave}>Back to lobby</button></div>
    {error && state?.status !== 'finished' && <p className="error" role="alert">{error} {!connected && <button onClick={() => setAttempt(attempt + 1)}>Reconnect</button>}</p>}
    {state?.status === 'active' && state.admission?.season_title && <p>{state.admission.season_title}</p>}
    {state && view && <>
      <div className="seats">{state.seats.map((item, index) => <div key={index} className={view.turn === index ? 'active' : ''}>
        <strong>{item.display_name}</strong><span>{view.escape_order.includes(index) ? 'Escaped' : view.card_counts[index] + ' cards'}</span>
      </div>)}</div>
      <MatchTable cards={moment?.event === 'vettu' ? moment.pile ?? view.table : view.table} moment={moment} version={state.version} theme={theme} />
      <Narrate moment={moment} />
      {state.status === 'finished' ? <OnlineResult id={id} token={token} theme={theme} /> : <section className="controls">
        <p role="status">{!connected ? 'Restoring the table…' : pending ? 'Sending move…' : view.turn === seat ? 'Your turn' : 'Waiting for the table'}</p>
        <div className="hand" aria-label="Your hand">{view.hand.map(card => <button key={cardKey(card)} aria-label={cardKey(card)}
          disabled={!connected || pending || !legal(card)} aria-pressed={selected && cardKey(selected) === cardKey(card)}
          onClick={() => setSelected(card)}><CardFace card={card} /></button>)}</div>
        <button className="primary wide" disabled={!connected || pending || !selected || !legal(selected)} onClick={submit}>Play card</button>
      </section>}
    </>}
  </>;
}
