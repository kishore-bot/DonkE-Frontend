import { useEffect, useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import { postChat, readChat } from '../api/chat';
import { MAX_CHAT } from '../helpers/chatLimit';
import type { Message } from '../types';
import './chat.css';

/** One chat channel, a room's or a friend's. It polls while it is on screen. */
export function ChatPanel({ path, title, token, playerId }: {
  path: string; title: string; token: string; playerId: string;
}) {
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
        const page = await readChat(path, token, cursor);
        if (!active) return;
        cursor = page.next_after ?? cursor;
        setReadError('');
        if (page.messages.length) setMessages(previous => [...previous, ...page.messages].slice(-50));
      } catch (failure) {
        if (active) setReadError(failure instanceof Error ? failure.message : 'Could not read the chat.');
      } finally {
        if (active) timer = window.setTimeout(() => void poll(), 1800);
      }
    }
    void poll();
    return () => { active = false; window.clearTimeout(timer); };
  }, [path, token]);

  return <section className="panel chat-panel">
    <h2>{title}</h2>
    {messages.length ? <ul className="chat-messages" aria-label="Recent messages">{messages.map(message => {
      const mine = message.player_id === playerId;
      return <li key={message.id} data-mine={mine}><strong>{mine ? 'You' : message.name}</strong><span>{message.text}</span></li>;
    })}</ul> : <p>No messages yet.</p>}
    <form onSubmit={event => {
      event.preventDefault();
      const text = draft.trim();
      if (text) void run(async () => {
        await postChat(path, token, text);
        setDraft('');
      });
    }}>
      <label className="timeline">Message<input value={draft} onChange={event => setDraft(event.target.value)} maxLength={MAX_CHAT} /></label>
      <button disabled={busy || !draft.trim()}>Send message</button>
    </form>
    {(error || readError) && <p role="alert">{error || readError}</p>}
  </section>;
}
