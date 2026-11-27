import { useEffect, useState } from 'react';
import { request } from '../../shared/http';
import { useApiAction } from '../../shared/useApiAction';

type Message = { id: string; name: string; text: string };
type Page = { messages: Message[]; next_after: string | null };

export function RoomChat({ roomId, token }: { roomId: string; token: string }) {
  const path = '/chat/room:' + encodeURIComponent(roomId);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [readError, setReadError] = useState('');
  const { run, busy, error } = useApiAction();

  useEffect(() => {
    let active = true;
    let timer: number | undefined;
    let cursor: string | null = null;
    async function poll() {
      try {
        const page = await request<Page>(path + (cursor ? '?after=' + encodeURIComponent(cursor) : ''), token);
        if (!active) return;
        cursor = page.next_after ?? cursor;
        setReadError('');
        if (page.messages.length) setMessages(previous => [...previous, ...page.messages].slice(-50));
      } catch (failure) {
        if (active) setReadError(failure instanceof Error ? failure.message : 'Could not read room chat.');
      } finally {
        if (active) timer = window.setTimeout(() => void poll(), 1800);
      }
    }
    void poll();
    return () => { active = false; window.clearTimeout(timer); };
  }, [path, token]);

  return <section className="panel">
    <h2>Room chat</h2>
    {messages.length ? <ul className="player-list" aria-label="Recent messages">{messages.map(message =>
      <li key={message.id}><span><strong>{message.name}</strong> {message.text}</span></li>
    )}</ul> : <p>No messages yet.</p>}
    <form onSubmit={event => {
      event.preventDefault();
      const text = draft.trim();
      if (text) void run(async () => {
        await request(path, token, { text });
        setDraft('');
      });
    }}>
      <label className="timeline">Message<input value={draft} onChange={event => setDraft(event.target.value)} maxLength={400} /></label>
      <button disabled={busy || !draft.trim()}>Send message</button>
    </form>
    {(error || readError) && <p role="alert">{error || readError}</p>}
  </section>;
}
